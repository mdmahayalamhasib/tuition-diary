import { IsInt, IsPositive, IsString, Matches } from 'class-validator';

export class CreateWeakTopicDto {
  @IsInt()
  @IsPositive()
  studentId!: number;

  @IsString()
  @Matches(/\S/, { message: 'topic must contain text' })
  topic!: string;

  @IsString()
  @Matches(/\S/, { message: 'practicePlan must contain text' })
  practicePlan!: string;
}