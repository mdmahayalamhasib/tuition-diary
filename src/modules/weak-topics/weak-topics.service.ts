import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { User } from '../auth/entities/user.entity';
import { Student } from '../students/entities/student.entity';
import { CreateWeakTopicDto } from './dto/create-weak-topic.dto';
import { WeakTopic } from './entities/weak-topic.entity';

@Injectable()
export class WeakTopicsService {
  constructor(
    @InjectRepository(WeakTopic)
    private readonly weakTopics: Repository<WeakTopic>,

    @InjectRepository(Student)
    private readonly students: Repository<Student>,
  ) {}

  async create(
    dto: CreateWeakTopicDto,
    currentUser: Pick<User, 'id' | 'role'>,
  ) {
    if (currentUser.role !== 'ROLE_TUTOR') {
      throw new ForbiddenException('Only tutors can add weak topics');
    }

    const student = await this.students.findOneBy({
      id: dto.studentId,
      tutor: { id: currentUser.id },
    });

    if (!student) {
      throw new NotFoundException('Student not found');
    }

    const weakTopic = this.weakTopics.create({
      student,
      topic: dto.topic.trim(),
      practicePlan: dto.practicePlan.trim(),
    });

    const saved = await this.weakTopics.save(weakTopic);

    return {
      id: saved.id,
      studentId: student.id,
      topic: saved.topic,
      practicePlan: saved.practicePlan,
      isResolved: saved.isResolved,
    };
  }

  findMine(currentUser: Pick<User, 'id' | 'role'>) {
    const { id, role } = currentUser;

    if (role !== 'ROLE_TUTOR' && role !== 'ROLE_GUARDIAN') {
      throw new ForbiddenException('Only tutors and guardians can view weak topics');
    }

    const studentFilter =
      role === 'ROLE_TUTOR' ? { tutor: { id } } : { guardian: { id } };

    return this.weakTopics.find({
      where: { student: studentFilter },
      relations: { student: true },
      select: {
        id: true,
        topic: true,
        practicePlan: true,
        isResolved: true,
        student: { id: true, name: true },
      },
      order: { isResolved: 'ASC', id: 'DESC' },
    });
  }

  async resolve(weakTopicId: number, currentUser: Pick<User, 'id' | 'role'>) {
    if (currentUser.role !== 'ROLE_TUTOR') {
      throw new ForbiddenException('Only tutors can resolve weak topics');
    }

    const weakTopic = await this.weakTopics.findOneBy({
      id: weakTopicId,
      student: { tutor: { id: currentUser.id } },
    });

    if (!weakTopic) {
      throw new NotFoundException('Weak topic not found');
    }

    weakTopic.isResolved = true;
    const saved = await this.weakTopics.save(weakTopic);

    return { id: saved.id, isResolved: saved.isResolved };
  }
}