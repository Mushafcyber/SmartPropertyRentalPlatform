import { Transform, Type } from 'class-transformer';
import { IsIn, IsInt, IsString, MaxLength, Min, MinLength } from 'class-validator';
import { EnquiryStatus } from '../../entities/enums';

export const ENQUIRY_UPDATE_STATUSES: EnquiryStatus[] = ['accepted', 'rejected', 'closed'];

export class CreateEnquiryDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  propertyId: number;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(5)
  @MaxLength(1000)
  message: string;
}

export class UpdateEnquiryStatusDto {
  @IsIn(ENQUIRY_UPDATE_STATUSES)
  status: EnquiryStatus;
}
