import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Response } from 'express';
import PDFDocument from 'pdfkit';
import { Repository } from 'typeorm';
import { AuditService } from '../audit/audit.service';
import { buildMeta, getPageParams } from '../common/pagination';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { AuditLog } from '../entities/audit-log.entity';
import { Comment } from '../entities/comment.entity';
import { CommunityPost } from '../entities/community-post.entity';
import { Favourite } from '../entities/favourite.entity';
import { Property } from '../entities/property.entity';
import { RentalEnquiry } from '../entities/rental-enquiry.entity';
import { Report } from '../entities/report.entity';
import { User } from '../entities/user.entity';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User) private readonly usersRepository: Repository<User>,
    @InjectRepository(Property) private readonly propertiesRepository: Repository<Property>,
    @InjectRepository(RentalEnquiry)
    private readonly enquiriesRepository: Repository<RentalEnquiry>,
    @InjectRepository(CommunityPost)
    private readonly postsRepository: Repository<CommunityPost>,
    @InjectRepository(Comment) private readonly commentsRepository: Repository<Comment>,
    @InjectRepository(Report) private readonly reportsRepository: Repository<Report>,
    @InjectRepository(Favourite)
    private readonly favouritesRepository: Repository<Favourite>,
    @InjectRepository(AuditLog)
    private readonly auditRepository: Repository<AuditLog>,
    private readonly auditService: AuditService,
  ) {}

  async getStats() {
    const [
      totalUsers,
      tenants,
      owners,
      admins,
      activeUsers,
      totalProperties,
      available,
      rented,
      inactive,
      houses,
      apartments,
      rooms,
      shops,
      totalEnquiries,
      pending,
      accepted,
      rejected,
      closed,
      posts,
      comments,
      openReports,
      resolvedReports,
      dismissedReports,
      favourites,
    ] = await Promise.all([
      this.usersRepository.count(),
      this.usersRepository.count({ where: { role: 'tenant' } }),
      this.usersRepository.count({ where: { role: 'owner' } }),
      this.usersRepository.count({ where: { role: 'admin' } }),
      this.usersRepository.count({ where: { isActive: true } }),
      this.propertiesRepository.count(),
      this.propertiesRepository.count({ where: { status: 'available' } }),
      this.propertiesRepository.count({ where: { status: 'rented' } }),
      this.propertiesRepository.count({ where: { status: 'inactive' } }),
      this.propertiesRepository.count({ where: { type: 'house' } }),
      this.propertiesRepository.count({ where: { type: 'apartment' } }),
      this.propertiesRepository.count({ where: { type: 'room' } }),
      this.propertiesRepository.count({ where: { type: 'shop' } }),
      this.enquiriesRepository.count(),
      this.enquiriesRepository.count({ where: { status: 'pending' } }),
      this.enquiriesRepository.count({ where: { status: 'accepted' } }),
      this.enquiriesRepository.count({ where: { status: 'rejected' } }),
      this.enquiriesRepository.count({ where: { status: 'closed' } }),
      this.postsRepository.count(),
      this.commentsRepository.count(),
      this.reportsRepository.count({ where: { status: 'open' } }),
      this.reportsRepository.count({ where: { status: 'resolved' } }),
      this.reportsRepository.count({ where: { status: 'dismissed' } }),
      this.favouritesRepository.count(),
    ]);

    return {
      users: { total: totalUsers, tenants, owners, admins, active: activeUsers },
      properties: {
        total: totalProperties,
        available,
        rented,
        inactive,
        houses,
        apartments,
        rooms,
        shops,
      },
      enquiries: { total: totalEnquiries, pending, accepted, rejected, closed },
      community: { posts, comments },
      reports: { open: openReports, resolved: resolvedReports, dismissed: dismissedReports },
      favourites,
    };
  }

  async auditLogs(query: PaginationQueryDto) {
    const { page, limit, skip } = getPageParams(query.page, query.limit);
    const [logs, total] = await this.auditRepository.findAndCount({
      relations: { admin: true },
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
    });

    return {
      data: logs.map((log) => ({
        id: log.id,
        adminId: log.adminId,
        action: log.action,
        targetType: log.targetType,
        targetId: log.targetId,
        createdAt: log.createdAt,
        admin: log.admin
          ? { id: log.admin.id, name: log.admin.name, email: log.admin.email }
          : null,
      })),
      meta: buildMeta(total, page, limit),
    };
  }

  async generatePdf(adminId: number, res: Response) {
    const stats = await this.getStats();
    const recentReports = await this.reportsRepository.find({
      order: { createdAt: 'DESC' },
      take: 8,
    });
    await this.auditService.log(adminId, 'REPORT_EXPORTED', 'report', null);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="platform-report.pdf"');

    const doc = new PDFDocument({ size: 'A4', margin: 50 });
    doc.pipe(res);

    doc.fontSize(20).text('Smart Property Rental & Community Platform', { align: 'center' });
    doc.moveDown(0.3);
    doc.fontSize(11).fillColor('#555555').text('Platform Summary Report', { align: 'center' });
    doc.fontSize(9).text(`Generated: ${new Date().toISOString()}`, { align: 'center' });
    doc.moveDown(1.2);
    doc.fillColor('#000000');

    doc.fontSize(14).text('Users');
    doc.fontSize(10).text(`Total: ${stats.users.total}   Active: ${stats.users.active}   Tenants: ${stats.users.tenants}   Owners: ${stats.users.owners}   Admins: ${stats.users.admins}`);
    doc.moveDown(0.8);

    doc.fontSize(14).text('Properties');
    doc.fontSize(10).text(`Total: ${stats.properties.total}   Available: ${stats.properties.available}   Rented: ${stats.properties.rented}   Inactive: ${stats.properties.inactive}`);
    doc.fontSize(10).text(`Houses: ${stats.properties.houses}   Apartments: ${stats.properties.apartments}   Rooms: ${stats.properties.rooms}   Shops: ${stats.properties.shops}`);
    doc.moveDown(0.8);

    doc.fontSize(14).text('Rental Enquiries');
    doc.fontSize(10).text(`Total: ${stats.enquiries.total}   Pending: ${stats.enquiries.pending}   Accepted: ${stats.enquiries.accepted}   Rejected: ${stats.enquiries.rejected}   Closed: ${stats.enquiries.closed}`);
    doc.moveDown(0.8);

    doc.fontSize(14).text('Community and Moderation');
    doc.fontSize(10).text(`Posts: ${stats.community.posts}   Comments: ${stats.community.comments}   Favourites: ${stats.favourites}`);
    doc.fontSize(10).text(`Open reports: ${stats.reports.open}   Resolved: ${stats.reports.resolved}   Dismissed: ${stats.reports.dismissed}`);
    doc.moveDown(0.8);

    doc.fontSize(14).text('Recent Reports');
    if (recentReports.length === 0) {
      doc.fontSize(10).text('No reports submitted.');
    } else {
      recentReports.forEach((report) => {
        doc
          .fontSize(9)
          .text(
            `#${report.id}  ${report.targetType} #${report.targetId}  [${report.status}]  ${report.reason.slice(0, 90)}`,
          );
      });
    }

    doc.moveDown(1.5);
    doc.fontSize(8).fillColor('#777777').text('Generated by the Smart Rental admin module.', {
      align: 'center',
    });
    doc.end();
  }
}
