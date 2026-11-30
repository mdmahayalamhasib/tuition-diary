import {
  IsDateString,
  IsInt,
  IsPositive,
  IsString,
  Matches,
} from 'class-validator';

export class CreateClassLogDto {
  @IsInt()
  @IsPositive()
  studentId!: number;

  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'classDate must use YYYY-MM-DD format',
  })
  @IsDateString({ strict: true })
  classDate!: string;

  @IsString()
  @Matches(/\S/, { message: 'topic must contain text' })
  topic!: string;
}