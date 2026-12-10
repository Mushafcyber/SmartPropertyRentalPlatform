import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditService } from '../audit/audit.service';
import { buildMeta, getPageParams } from '../common/pagination';
import { NotificationsService } from '../notifications/notifications.service';
import { CommunityPost } from '../entities/community-post.entity';
import { Property } from '../entities/property.entity';
import { Report } from '../entities/report.entity';
import { User } from '../entities/user.entity';
import {
  CreateReportDto,
  QueryReportsDto,
  UpdateReportDto,
} from './dto/reports.dto';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Report) private readonly reportsRepository: Repository<Report>,
    @InjectRepository(Property) private readonly propertiesRepository: Repository<Property>,
    @InjectRepository(CommunityPost)
    private readonly postsRepository: Repository<CommunityPost>,
    @InjectRepository(User) private readonly usersRepository: Repository<User>,
    private readonly notificationsService: NotificationsService,
    private readonly auditService: AuditService,
  ) {}

  async create(reporterId: number, dto: CreateReportDto) {
    if (dto.targetType === 'property') {
      const exists = await this.propertiesRepository.exist({ where: { id: dto.targetId } });
      if (!exists) throw new NotFoundException('Reported property not found');
    } else {
      const exists = await this.postsRepository.exist({ where: { id: dto.targetId } });
      if (!exists) throw new NotFoundException('Reported post not found');
    }

    const report = await this.reportsRepository.save(
      this.reportsRepository.create({
        reporterId,
        targetType: dto.targetType,
        targetId: dto.targetId,
        reason: dto.reason.trim(),
        status: 'open',
      }),
    );

    const admins = await this.usersRepository.find({
      where: { role: 'admin', isActive: true },
      select: { id: true },
    });
    await Promise.all(
      admins.map((admin) =>
        this.notificationsService.create(
          admin.id,
          'report',
          `New report #${report.id} submitted for ${dto.targetType} #${dto.targetId}.`,
        ),
      ),
    );

    return this.serialize(report);
  }

  async findAll(query: QueryReportsDto) {
    const { page, limit, skip } = getPageParams(query.page, query.limit);
    const qb = this.reportsRepository
      .createQueryBuilder('report')
      .leftJoinAndSelect('report.reporter', 'reporter');

    if (query.status) {
      qb.andWhere('report.status = :status', { status: query.status });
    }
    if (query.targetType) {
      qb.andWhere('report.targetType = :targetType', { targetType: query.targetType });
    }

    qb.orderBy('report.createdAt', 'DESC').skip(skip).take(limit);
    const [reports, total] = await qb.getManyAndCount();

    return {
      data: reports.map((report) => this.serialize(report)),
      meta: buildMeta(total, page, limit),
    };
  }

  async update(adminId: number, id: number, dto: UpdateReportDto) {
    const report = await this.reportsRepository.findOne({
      where: { id },
      relations: { reporter: true },
    });
    if (!report) {
      throw new NotFoundException('Report not found');
    }

    report.status = dto.status;
    await this.reportsRepository.save(report);

    await this.auditService.log(
      adminId,
      `REPORT_${dto.status.toUpperCase()}`,
      'report',
      report.id,
    );
    await this.notificationsService.create(
      report.reporterId,
      'report_status',
      `Your report #${report.id} has been ${dto.status}.`,
    );

    return this.serialize(report);
  }

  private serialize(report: Report) {
    return {
      id: report.id,
      reporterId: report.reporterId,
      targetType: report.targetType,
      targetId: report.targetId,
      reason: report.reason,
      status: report.status,
      createdAt: report.createdAt,
      reporter: report.reporter
        ? {
            id: report.reporter.id,
            name: report.reporter.name,
            email: report.reporter.email,
          }
        : null,
    };
  }
}
