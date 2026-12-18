import { ApiPropertyOptional } from '@nestjs/swagger';
import { EVENT_COVERS, type EventCover } from '../event-cover';
import { Transform } from 'class-transformer';
import {
  IsDateString,
  IsInt,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Min,
} from 'class-validator';

export class CreateEventDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ enum: EVENT_COVERS, nullable: true })
  @IsOptional()
  @IsIn(EVENT_COVERS)
  cover?: EventCover | null;

  @IsDateString({ strict: true, strictSeparator: true })
  @Matches(/T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/)
  startDate!: string;

  @IsDateString({ strict: true, strictSeparator: true })
  @Matches(/T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/)
  endDate!: string;

  @IsUUID()
  locationId!: string;

  @IsUUID()
  categoryId!: string;

  @IsInt()
  @Min(1)
  capacity!: number;
}
