import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { Student } from '../../students/entities/student.entity';

@Entity('monthly_fees')
@Unique('uq_monthly_fees_student_month', ['student', 'billingMonth'])
export class MonthlyFee {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => Student, { nullable: false })
  @JoinColumn({ name: 'student_id' })
  student!: Student;

  @Column({ name: 'billing_month', type: 'date' })
  billingMonth!: string;

  @Column({ name: 'amount_paisa', type: 'integer' })
  amountPaisa!: number;
}