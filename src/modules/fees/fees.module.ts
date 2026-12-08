import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Student } from '../students/entities/student.entity';
import { CreateMonthlyFeeDto } from './dto/create-monthly-fee.dto';
import { MonthlyFee } from './entities/monthly-fee.entity';
import { FeesController } from './fees.controller';
import { FeesService } from './fees.service';
import { Payment } from './entities/payment.entity';

@Module({
  imports: [TypeOrmModule.forFeature([MonthlyFee, Student, Payment])],
  controllers: [FeesController],
  providers: [FeesService],
})
export class FeesModule {}