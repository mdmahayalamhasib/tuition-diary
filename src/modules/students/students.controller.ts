import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import { JwtGuard } from '../../common/guard/jwt.guard';
import type { User } from '../auth/entities/user.entity';
import { CreateStudentDto } from './dto/create-student.dto';
import { StudentsService } from './students.service';

@Controller('students')
@UseGuards(JwtGuard)
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @Post()
  create(
    @Body(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
    dto: CreateStudentDto,
    @Req() request: { user: Pick<User, 'id' | 'role'> },
  ) {
    return this.studentsService.create(dto, request.user);
  }

  @Get()
  findMine(@Req() request: { user: Pick<User, 'id' | 'role'> }) {
    return this.studentsService.findMine(request.user);
  }
}