import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Req,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import { JwtGuard } from '../../common/guard/jwt.guard';
import type { User } from '../auth/entities/user.entity';
import { CreateMonthlyFeeDto } from './dto/create-monthly-fee.dto';
import { FeesService } from './fees.service';
import { CreatePaymentDto } from './dto/create-payment.dto';

@Controller('fees')
@UseGuards(JwtGuard)
export class FeesController {
  constructor(private readonly feesService: FeesService) {}

  @Post()
  create(
    @Body(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
    dto: CreateMonthlyFeeDto,
    @Req() request: { user: Pick<User, 'id' | 'role'> },
  ) {
    return this.feesService.create(dto, request.user);
  }

  @Post(':feeId/payments')
  recordPayment(
    @Param('feeId', ParseIntPipe) feeId: number,
    @Body(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
    dto: CreatePaymentDto,
    @Req() request: { user: Pick<User, 'id' | 'role'> },
  ) {
    return this.feesService.recordPayment(feeId, dto, request.user);
  }

  @Get(':feeId')
  getSummary(
    @Param('feeId', ParseIntPipe) feeId: number,
    @Req() request: { user: Pick<User, 'id' | 'role'> },
  ) {
    return this.feesService.getSummary(feeId, request.user);
  }

  @Get(':feeId/payments')
  getPaymentHistory(
    @Param('feeId', ParseIntPipe) feeId: number,
    @Req() request: { user: Pick<User, 'id' | 'role'> },
  ) {
    return this.feesService.getPaymentHistory(feeId, request.user);
  }

  @Get()
  findMine(@Req() request: { user: Pick<User, 'id' | 'role'> }) {
    return this.feesService.findMine(request.user);
  }
}