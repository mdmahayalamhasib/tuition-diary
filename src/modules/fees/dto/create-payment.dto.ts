import { IsDateString, IsInt, IsPositive, Matches, Max } from 'class-validator';

export class CreatePaymentDto {
  @IsInt()
  @IsPositive()
  @Max(2147483647)
  amountPaisa!: number;

  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'paidOn must use YYYY-MM-DD format',
  })
  @IsDateString({ strict: true })
  paidOn!: string;
}