import { IsInt, IsPositive, IsString, Matches, Max, Min } from 'class-validator';

export class CreateMonthlyFeeDto {
  @IsInt()
  @IsPositive()
  studentId!: number;

  @IsString()
  @Matches(/^[1-9]\d{3}-(0[1-9]|1[0-2])$/, {
    message: 'billingMonth must use YYYY-MM format',
  })
  billingMonth!: string;

  @IsInt()
  @Min(0)
  @Max(2147483647)
  amountPaisa!: number;
}