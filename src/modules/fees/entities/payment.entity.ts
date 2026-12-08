import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { MonthlyFee } from './monthly-fee.entity';

@Entity('payments')
export class Payment {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => MonthlyFee, { nullable: false })
  @JoinColumn({ name: 'monthly_fee_id' })
  monthlyFee!: MonthlyFee;

  @Column({ name: 'amount_paisa', type: 'integer' })
  amountPaisa!: number;

  @Column({ name: 'paid_on', type: 'date' })
  paidOn!: string;
}