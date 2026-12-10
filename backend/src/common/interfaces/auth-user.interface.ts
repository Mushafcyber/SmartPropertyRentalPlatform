import { UserRole } from '../../entities/enums';

export interface AuthUser {
  id: number;
  email: string;
  role: UserRole;
  name?: string;
}

export interface JwtPayload {
  sub: number;
  email: string;
  role: UserRole;
}
