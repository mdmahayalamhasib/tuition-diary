import { IsInt, IsNotEmpty, IsPositive, IsString } from 'class-validator';

export class CreateStudentDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsString()
  @IsNotEmpty()
  classLevel!: string;

  @IsInt()
  @IsPositive()
  guardianId!: number;
}