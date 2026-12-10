import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { AuditService } from '../audit/audit.service';
import { buildMeta, getPageParams } from '../common/pagination';
import { NotificationsService } from '../notifications/notifications.service';
import { User, UserRole } from '../entities';
import {
  AdminUsersQueryDto,
  UpdateProfileDto,
  UpdateRoleDto,
  UpdateStatusDto,
} from './dto/users.dto';
import { toPublicUser } from './user.serializer';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly usersRepository: Repository<User>,
    private readonly auditService: AuditService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async getProfile(userId: number) {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return toPublicUser(user);
  }

  async updateProfile(userId: number, dto: UpdateProfileDto) {
    const user = await this.usersRepository
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.id = :userId', { userId })
      .getOne();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (dto.email) {
      const email = dto.email.trim().toLowerCase();
      const existing = await this.usersRepository.findOne({ where: { email } });
      if (existing && existing.id !== userId) {
        throw new ConflictException('Email is already registered');
      }
      user.email = email;
    }

    if (dto.name) {
      user.name = dto.name.trim();
    }

    if (dto.newPassword) {
      if (!dto.currentPassword) {
        throw new BadRequestException('Current password is required to set a new password');
      }
      const matches = await bcrypt.compare(dto.currentPassword, user.passwordHash);
      if (!matches) {
        throw new BadRequestException('Current password is incorrect');
      }
      user.passwordHash = await bcrypt.hash(dto.newPassword, 10);
    }

    await this.usersRepository.save(user);
    return toPublicUser(user);
  }

  async listUsers(query: AdminUsersQueryDto) {
    const { page, limit, skip } = getPageParams(query.page, query.limit);
    const qb = this.usersRepository.createQueryBuilder('user');

    if (query.q) {
      qb.andWhere('(user.name ILIKE :q OR user.email ILIKE :q)', {
        q: `%${query.q.trim()}%`,
      });
    }
    if (query.role) {
      qb.andWhere('user.role = :role', { role: query.role });
    }
    if (query.isActive !== undefined) {
      qb.andWhere('user.isActive = :isActive', { isActive: query.isActive });
    }

    qb.orderBy('user.createdAt', 'DESC').skip(skip).take(limit);
    const [users, total] = await qb.getManyAndCount();

    return {
      data: users.map(toPublicUser),
      meta: buildMeta(total, page, limit),
    };
  }

  async updateRole(adminId: number, userId: number, dto: UpdateRoleDto) {
    if (adminId === userId) {
      throw new BadRequestException('You cannot change your own role');
    }
    const user = await this.findUser(userId);
    const previousRole = user.role;
    user.role = dto.role;
    await this.usersRepository.save(user);

    await this.auditService.log(adminId, 'USER_ROLE_CHANGED', 'user', userId);
    await this.notificationsService.create(
      userId,
      'account',
      `Your account role was changed from ${previousRole} to ${dto.role}.`,
    );
    return toPublicUser(user);
  }

  async updateStatus(adminId: number, userId: number, dto: UpdateStatusDto) {
    if (adminId === userId) {
      throw new BadRequestException('You cannot change the status of your own account');
    }
    const user = await this.findUser(userId);
    user.isActive = dto.isActive;
    await this.usersRepository.save(user);

    await this.auditService.log(adminId, 'USER_STATUS_CHANGED', 'user', userId);
    await this.notificationsService.create(
      userId,
      'account',
      `Your account has been ${dto.isActive ? 'activated' : 'deactivated'} by an administrator.`,
    );
    return toPublicUser(user);
  }

  private async findUser(userId: number): Promise<User> {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }
}
