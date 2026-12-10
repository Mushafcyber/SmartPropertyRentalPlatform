import { Transform } from 'class-transformer';
import { IsEmail, IsIn, IsString, Length, Matches, MaxLength, MinLength } from 'class-validator';
import { NAME_MESSAGE, NAME_PATTERN, normalizeName } from '../../common/name.rule';
import { IsRealName } from '../../common/validators/real-name.validator';
import { REGISTER_ROLES, UserRole } from '../../entities/enums';

export class RegisterDto {
  @Transform(({ value }) => normalizeName(value))
  @IsString()
  @Length(2, 100)
  @Matches(NAME_PATTERN, { message: NAME_MESSAGE })
  @IsRealName()
  name: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsEmail()
  @MaxLength(150)
  email: string;

  @IsString()
  @MinLength(6)
  @MaxLength(72)
  password: string;

  @IsIn(REGISTER_ROLES)
  role: UserRole;
}
