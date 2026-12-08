import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import type { User } from '../auth/entities/user.entity';
import { Student } from '../students/entities/student.entity';
import { CreateMonthlyFeeDto } from './dto/create-monthly-fee.dto';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { MonthlyFee } from './entities/monthly-fee.entity';
import { Payment } from './entities/payment.entity';

@Injectable()
export class FeesService {
  constructor(
    @InjectRepository(MonthlyFee)
    private readonly monthlyFees: Repository<MonthlyFee>,

    @InjectRepository(Student)
    private readonly students: Repository<Student>,
  ) {}

  async create(
    dto: CreateMonthlyFeeDto,
    currentUser: Pick<User, 'id' | 'role'>,
  ) {
    if (currentUser.role !== 'ROLE_TUTOR') {
      throw new ForbiddenException('Only tutors can set monthly fees');
    }

    const student = await this.students.findOneBy({
      id: dto.studentId,
      tutor: { id: currentUser.id },
    });

    if (!student) {
      throw new NotFoundException('Student not found');
    }

    const fee = this.monthlyFees.create({
      student,
      billingMonth: `${dto.billingMonth}-01`,
      amountPaisa: dto.amountPaisa,
    });

    try {
      const saved = await this.monthlyFees.save(fee);

      return {
        id: saved.id,
        studentId: student.id,
        billingMonth: dto.billingMonth,
        amountPaisa: saved.amountPaisa,
      };
    } catch (error) {
      if (error instanceof QueryFailedError) {
        const { code, constraint } = error.driverError as {
          code?: string;
          constraint?: string;
        };

        if (
          code === '23505' &&
          constraint === 'uq_monthly_fees_student_month'
        ) {
          throw new ConflictException(
            'A fee already exists for this student and month',
          );
        }
      }

      throw error;
    }
  }

  async recordPayment(
    feeId: number,
    dto: CreatePaymentDto,
    currentUser: Pick<User, 'id' | 'role'>,
  ) {
    if (currentUser.role !== 'ROLE_TUTOR') {
      throw new ForbiddenException('Only tutors can record payments');
    }

    return this.monthlyFees.manager.transaction(async (manager) => {
      const fee = await manager
        .getRepository(MonthlyFee)
        .createQueryBuilder('fee')
        .innerJoin('fee.student', 'student')
        .where('fee.id = :feeId', { feeId })
        .andWhere('student.tutor_id = :tutorId', { tutorId: currentUser.id })
        .setLock('pessimistic_write', undefined, ['fee'])
        .getOne();

      if (!fee) {
        throw new NotFoundException('Monthly fee not found');
      }

      const payments = manager.getRepository(Payment);

      const totals = await payments
        .createQueryBuilder('payment')
        .select('COALESCE(SUM(payment.amount_paisa), 0)', 'paid')
        .where('payment.monthly_fee_id = :feeId', { feeId: fee.id })
        .getRawOne<{ paid: string }>();

      const paidBefore = Number(totals?.paid ?? 0);
      const dueBefore = fee.amountPaisa - paidBefore;

      if (dto.amountPaisa > dueBefore) {
        throw new BadRequestException('Payment exceeds the remaining balance');
      }

      const payment = payments.create({
        monthlyFee: fee,
        amountPaisa: dto.amountPaisa,
        paidOn: dto.paidOn,
      });

      const saved = await payments.save(payment);

      return {
        id: saved.id,
        feeId: fee.id,
        amountPaisa: saved.amountPaisa,
        paidOn: saved.paidOn,
        paidPaisa: paidBefore + saved.amountPaisa,
        duePaisa: dueBefore - saved.amountPaisa,
      };
    });
  }

  async getSummary(feeId: number, currentUser: Pick<User, 'id' | 'role'>) {
    const { id, role } = currentUser;

      if (role !== 'ROLE_TUTOR' && role !== 'ROLE_GUARDIAN') {
        throw new ForbiddenException('Only tutors and guardians can view fees');
      }

      const studentFilter =
        role === 'ROLE_TUTOR' ? { tutor: { id } } : { guardian: { id } };

      const fee = await this.monthlyFees.findOneBy({
        id: feeId,
        student: studentFilter,
      });

      if (!fee) {
        throw new NotFoundException('Monthly fee not found');
      }

      const totals = await this.monthlyFees.manager
        .getRepository(Payment)
        .createQueryBuilder('payment')
        .select('COALESCE(SUM(payment.amount_paisa), 0)', 'paid')
        .where('payment.monthly_fee_id = :feeId', { feeId })
        .getRawOne<{ paid: string }>();

      const paidPaisa = Number(totals?.paid ?? 0);

      return {
        feeId: fee.id,
        billingMonth: fee.billingMonth.slice(0, 7),
        amountPaisa: fee.amountPaisa,
        paidPaisa,
        duePaisa: fee.amountPaisa - paidPaisa,
      };
    }

    async getPaymentHistory(
      feeId: number,
      currentUser: Pick<User, 'id' | 'role'>,
    ) {
      const { id, role } = currentUser;

      if (role !== 'ROLE_TUTOR' && role !== 'ROLE_GUARDIAN') {
        throw new ForbiddenException(
          'Only tutors and guardians can view payment history',
        );
      }

      const studentFilter =
        role === 'ROLE_TUTOR' ? { tutor: { id } } : { guardian: { id } };

      const fee = await this.monthlyFees.findOne({
        select: { id: true },
        where: { id: feeId, student: studentFilter },
      });

      if (!fee) {
        throw new NotFoundException('Monthly fee not found');
      }

      return this.monthlyFees.manager.getRepository(Payment).find({
        select: { id: true, amountPaisa: true, paidOn: true },
        where: { monthlyFee: { id: fee.id } },
        order: { paidOn: 'DESC', id: 'DESC' },
      });
    }

    async findMine(currentUser: Pick<User, 'id' | 'role'>) {
      const { id, role } = currentUser;

      if (role !== 'ROLE_TUTOR' && role !== 'ROLE_GUARDIAN') {
        throw new ForbiddenException('Only tutors and guardians can view fees');
      }

      const studentFilter =
        role === 'ROLE_TUTOR' ? { tutor: { id } } : { guardian: { id } };

      const fees = await this.monthlyFees.find({
        where: { student: studentFilter },
        relations: { student: true },
        select: {
          id: true,
          billingMonth: true,
          amountPaisa: true,
          student: { id: true, name: true },
        },
        order: { billingMonth: 'DESC', id: 'DESC' },
      });

      return fees.map((fee) => ({
        feeId: fee.id,
        studentId: fee.student.id,
        studentName: fee.student.name,
        billingMonth: fee.billingMonth.slice(0, 7),
        amountPaisa: fee.amountPaisa,
      }));
  }
}