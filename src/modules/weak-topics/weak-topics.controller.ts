import {
  Body,
  Controller,
  Post,
  Get,
  Req,
  Param,
  Patch,
  ParseIntPipe,

  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import { JwtGuard } from '../../common/guard/jwt.guard';
import type { User } from '../auth/entities/user.entity';
import { CreateWeakTopicDto } from './dto/create-weak-topic.dto';
import { WeakTopicsService } from './weak-topics.service';

@Controller('weak-topics')
@UseGuards(JwtGuard)
export class WeakTopicsController {
  constructor(private readonly weakTopicsService: WeakTopicsService) {}

  @Post()
  create(
    @Body(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
    dto: CreateWeakTopicDto,
    @Req() request: { user: Pick<User, 'id' | 'role'> },
  ) {
    return this.weakTopicsService.create(dto, request.user);
  }

  @Get()
  findMine(@Req() request: { user: Pick<User, 'id' | 'role'> }) {
    return this.weakTopicsService.findMine(request.user);
  }

  @Patch(':id/resolve')
  resolve(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: { user: Pick<User, 'id' | 'role'> },
  ) {
    return this.weakTopicsService.resolve(id, request.user);
  }
}