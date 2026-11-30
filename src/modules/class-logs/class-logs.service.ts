import {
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
}