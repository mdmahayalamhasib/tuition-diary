import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../../auth/entities/user.entity';

@Entity('students')
export class Student {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'varchar' })
  name!: string;

  @Column({ name: 'class_level', type: 'varchar' })
  classLevel!: string;

  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({ name: 'tutor_id' })
  tutor!: User;

  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({ name: 'guardian_id' })
  guardian!: User;
}