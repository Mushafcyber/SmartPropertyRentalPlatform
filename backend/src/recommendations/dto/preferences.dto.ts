import { Type } from 'class-transformer';
import {
  ArrayUnique,
  IsArray,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { PROPERTY_TYPES, PropertyType } from '../../entities/enums';

export class PutPreferencesDto {
  @Type(() => Number)
  @IsInt()
  @Min(0)
  minBudget: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  maxBudget: number;

  @IsString()
  @MinLength(2)
  @MaxLength(100)
  city: string;

  @IsIn(PROPERTY_TYPES)
  type: PropertyType;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(50)
  bedrooms: number;

  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @Type(() => Number)
  @IsInt({ each: true })
  amenityIds?: number[];
}
