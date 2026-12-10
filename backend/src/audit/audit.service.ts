import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog } from '../entities/audit-log.entity';

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(AuditLog) private readonly auditRepository: Repository<AuditLog>,
  ) {}

  async log(
    adminId: number,
    action: string,
    targetType: string | null = null,
    targetId: number | null = null,
  ): Promise<AuditLog> {
    const entry = this.auditRepository.create({ adminId, action, targetType, targetId });
    return this.auditRepository.save(entry);
  }
}
