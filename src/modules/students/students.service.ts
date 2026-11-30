import {
  BadRequestException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../auth/entities/user.entity';
import { CreateStudentDto } from './dto/create-student.dto';
import { Student } from './entities/student.entity';

@Injectable()
export class StudentsService {
  constructor(
    @InjectRepository(Student)
    private readonly students: Repository<Student>,

    @InjectRepository(User)
    private readonly users: Repository<User>,
  ) {}

  async create(dto: CreateStudentDto, currentUser: Pick<User, 'id' | 'role'>) {
    if (currentUser.role !== 'ROLE_TUTOR') {
      throw new ForbiddenException('Only tutors can add students');
    }

    const guardian = await this.users.findOneBy({
      id: dto.guardianId,
    });

    if (!guardian || guardian.role !== 'ROLE_GUARDIAN') {
      throw new BadRequestException('Please select a valid guardian');
    }

    const student = this.students.create({
      name: dto.name,
      classLevel: dto.classLevel,
      tutor: { id: currentUser.id },
      guardian: { id: guardian.id },
    });

    const saved = await this.students.save(student);

    return {
      id: saved.id,
      name: saved.name,
      classLevel: saved.classLevel,
      tutorId: currentUser.id,
      guardianId: guardian.id,
    };
  }

  findMine(currentUser: Pick<User, 'id' | 'role'>) {
    const { id, role } = currentUser;

    if (role !== 'ROLE_TUTOR' && role !== 'ROLE_GUARDIAN') {
      throw new ForbiddenException('Only tutors and guardians can view students');
    }

    const where =
      role === 'ROLE_TUTOR'
        ? { tutor: { id } }
        : { guardian: { id } };

    return this.students.find({
      where,
      select: {
        id: true,
        name: true,
        classLevel: true,
      },
      order: { id: 'ASC' },
    });
  }
}