import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Student } from '../students/entities/student.entity';
import { WeakTopic } from './entities/weak-topic.entity';
import { WeakTopicsController } from './weak-topics.controller';
import { WeakTopicsService } from './weak-topics.service';

@Module({
  imports: [TypeOrmModule.forFeature([WeakTopic, Student])],
  controllers: [WeakTopicsController],
  providers: [WeakTopicsService],
})
export class WeakTopicsModule {}