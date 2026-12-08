import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Student } from '../../students/entities/student.entity';

@Entity('weak_topics')
export class WeakTopic {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => Student, { nullable: false })
  @JoinColumn({ name: 'student_id' })
  student!: Student;

  @Column({ type: 'text' })
  topic!: string;

  @Column({ name: 'practice_plan', type: 'text' })
  practicePlan!: string;

  @Column({ name: 'is_resolved', type: 'boolean', default: false })
  isResolved!: boolean;
}