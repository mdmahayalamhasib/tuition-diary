import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Student } from '../../students/entities/student.entity';

@Entity('class_logs')
export class ClassLog {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => Student, { nullable: false })
  @JoinColumn({ name: 'student_id' })
  student!: Student;

  @Column({ name: 'class_date', type: 'date' })
  classDate!: string;

  @Column({ type: 'text' })
  topic!: string;
}