import { Transform, Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsString,
  MaxLength,
  Min,
  MinLength,
  IsOptional,
} from 'class-validator';
import {
  REPORT_STATUSES,
  REPORT_TARGET_TYPES,
  ReportStatus,
  ReportTargetType,
} from '../../entities/enums';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';

export class CreateReportDto {
  @IsIn(REPORT_TARGET_TYPES)
  targetType: ReportTargetType;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  targetId: number;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(5)
  @MaxLength(1000)
  reason: string;
}

export class UpdateReportDto {
  @IsIn(REPORT_STATUSES)
  status: ReportStatus;
}

export class QueryReportsDto extends PaginationQueryDto {
  @IsOptional()
  @IsIn(REPORT_STATUSES)
  status?: ReportStatus;

  @IsOptional()
  @IsIn(REPORT_TARGET_TYPES)
  targetType?: ReportTargetType;
}
