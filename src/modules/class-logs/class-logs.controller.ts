import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Req,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import { JwtGuard } from '../../common/guard/jwt.guard';
import type { User } from '../auth/entities/user.entity';
import { ClassLogsService } from './class-logs.service';
import { CreateClassLogDto } from './dto/create-class-log.dto';

@Controller('class-logs')
@UseGuards(JwtGuard)
export class ClassLogsController {
  constructor(private readonly classLogsService: ClassLogsService) {}

  @Post()
  create(
    @Body(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
    dto: CreateClassLogDto,
    @Req() request: { user: Pick<User, 'id' | 'role'> },
  ) {
    return this.classLogsService.create(dto, request.user);
  }

  @Get()
  findMine(@Req() request: { user: Pick<User, 'id' | 'role'> }) {
    return this.classLogsService.findMine(request.user);
  }

  @Get('students/:studentId/count')
  countForMonth(
    @Param('studentId', ParseIntPipe) studentId: number,
    @Query('month') month: string,
    @Req() request: { user: Pick<User, 'id' | 'role'> },
  ) {
    return this.classLogsService.countForMonth(studentId, month, request.user);
  }
}