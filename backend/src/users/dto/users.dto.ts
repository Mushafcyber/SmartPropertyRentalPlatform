import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsEmail,
  IsIn,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { NAME_MESSAGE, NAME_PATTERN, normalizeName } from '../../common/name.rule';
import { IsRealName } from '../../common/validators/real-name.validator';
import { USER_ROLES, UserRole } from '../../entities/enums';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';

export class UpdateProfileDto {
  @IsOptional()
  @Transform(({ value }) => normalizeName(value))
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  @Matches(NAME_PATTERN, { message: NAME_MESSAGE })
  @IsRealName()
  name?: string;

  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsEmail()
  @MaxLength(150)
  email?: string;

  @IsOptional()
  @IsString()
  @MaxLength(72)
  currentPassword?: string;

  @IsOptional()
  @IsString()
  @MinLength(6)
  @MaxLength(72)
  newPassword?: string;
}

export class UpdateRoleDto {
  @IsIn(USER_ROLES)
  role: UserRole;
}

export class UpdateStatusDto {
  @IsBoolean()
  isActive: boolean;
}

export class AdminUsersQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsIn(USER_ROLES)
  role?: UserRole;

  @IsOptional()
  @IsString()
  q?: string;

  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true' || value === true) return true;
    if (value === 'false' || value === false) return false;
    return value;
  })
  @IsBoolean()
  isActive?: boolean;
}
