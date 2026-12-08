import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Student } from '../students/entities/student.entity';
import { ClassLogsController } from './class-logs.controller';
import { ClassLogsService } from './class-logs.service';
import { ClassLog } from './entities/class-log.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ClassLog, Student])],
  controllers: [ClassLogsController],
  providers: [ClassLogsService],
})
export class ClassLogsModule {}