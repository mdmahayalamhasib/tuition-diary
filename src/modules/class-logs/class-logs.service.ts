import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { User } from '../auth/entities/user.entity';
import { Student } from '../students/entities/student.entity';
import { CreateClassLogDto } from './dto/create-class-log.dto';
import { ClassLog } from './entities/class-log.entity';

@Injectable()
export class ClassLogsService {
  constructor(
    @InjectRepository(ClassLog)
    private readonly classLogs: Repository<ClassLog>,

    @InjectRepository(Student)
    private readonly students: Repository<Student>,
  ) {}

  async create(dto: CreateClassLogDto, currentUser: Pick<User, 'id' | 'role'>) {
    if (currentUser.role !== 'ROLE_TUTOR') {
      throw new ForbiddenException('Only tutors can record classes');
    }

    const student = await this.students.findOneBy({
      id: dto.studentId,
      tutor: { id: currentUser.id },
    });

    if (!student) {
      throw new NotFoundException('Student not found');
    }

    const classLog = this.classLogs.create({
      student,
      classDate: dto.classDate,
      topic: dto.topic.trim(),
    });

    const saved = await this.classLogs.save(classLog);

    return {
      id: saved.id,
      studentId: student.id,
      classDate: saved.classDate,
      topic: saved.topic,
    };
  }

  findMine(currentUser: Pick<User, 'id' | 'role'>) {
    const studentFilter = this.studentFilterFor(currentUser);

    return this.classLogs.find({
      where: { student: studentFilter },
      relations: { student: true },
      select: {
        id: true,
        classDate: true,
        topic: true,
        student: { id: true, name: true },
      },
      order: { classDate: 'DESC', id: 'DESC' },
    });
  }

  async countForMonth(
    studentId: number,
    month: string,
    currentUser: Pick<User, 'id' | 'role'>,
  ) {
    const studentFilter = this.studentFilterFor(currentUser);

    if (
      typeof month !== 'string' ||
      !/^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(month)
    ) {
      throw new BadRequestException('Use month in YYYY-MM format');
    }

    const student = await this.students.findOne({
      where: { id: studentId, ...studentFilter },
      select: { id: true },
    });

    if (!student) {
      throw new NotFoundException('Student not found');
    }

    const totalClasses = await this.classLogs
      .createQueryBuilder('log')
      .where('log.student_id = :studentId', { studentId })
      .andWhere('log.class_date >= CAST(:start AS date)')
      .andWhere("log.class_date < CAST(:start AS date) + INTERVAL '1 month'")
      .setParameter('start', `${month}-01`)
      .getCount();

    return { studentId, month, totalClasses };
  }

  private studentFilterFor(currentUser: Pick<User, 'id' | 'role'>) {
    if (currentUser.role === 'ROLE_TUTOR') {
      return { tutor: { id: currentUser.id } };
    }

    if (currentUser.role === 'ROLE_GUARDIAN') {
      return { guardian: { id: currentUser.id } };
    }

    throw new ForbiddenException('Only tutors and guardians can view class logs');
  }
}