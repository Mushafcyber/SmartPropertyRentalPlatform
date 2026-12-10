import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from '../entities/notification.entity';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { buildMeta, getPageParams } from '../common/pagination';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private readonly notificationsRepository: Repository<Notification>,
  ) {}

  async create(userId: number, type: string, message: string): Promise<Notification> {
    const notification = this.notificationsRepository.create({ userId, type, message });
    return this.notificationsRepository.save(notification);
  }

  async list(userId: number, query: PaginationQueryDto) {
    const { page, limit, skip } = getPageParams(query.page, query.limit);
    const [data, total] = await this.notificationsRepository.findAndCount({
      where: { userId },
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
    });
    return { data, meta: buildMeta(total, page, limit) };
  }

  async markRead(userId: number, id: number): Promise<Notification> {
    const notification = await this.notificationsRepository.findOne({
      where: { id, userId },
    });
    if (!notification) {
      throw new NotFoundException('Notification not found');
    }
    if (!notification.isRead) {
      notification.isRead = true;
      await this.notificationsRepository.save(notification);
    }
    return notification;
  }

  async markAllRead(userId: number) {
    const result = await this.notificationsRepository.update(
      { userId, isRead: false },
      { isRead: true },
    );
    return {
      message: 'All notifications marked as read',
      updated: result.affected ?? 0,
    };
  }
}
