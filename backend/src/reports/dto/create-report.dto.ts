import { IsString, Matches, MaxLength } from 'class-validator';

export class CreateReportDto {
  @IsString()
  @MaxLength(500)
  @Matches(/\S/)
  reason!: string;
}
