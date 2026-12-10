import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { buildMeta, getPageParams } from '../common/pagination';
import { NotificationsService } from '../notifications/notifications.service';
import { Property } from '../entities/property.entity';
import { RentalEnquiry } from '../entities/rental-enquiry.entity';
import { serializePropertySummary } from '../properties/property.serializer';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { CreateEnquiryDto, UpdateEnquiryStatusDto } from './dto/enquiries.dto';

@Injectable()
export class EnquiriesService {
  constructor(
    @InjectRepository(RentalEnquiry)
    private readonly enquiriesRepository: Repository<RentalEnquiry>,
    @InjectRepository(Property)
    private readonly propertiesRepository: Repository<Property>,
    private readonly notificationsService: NotificationsService,
  ) {}

  async create(tenantId: number, tenantName: string, dto: CreateEnquiryDto) {
    const property = await this.propertiesRepository.findOne({
      where: { id: dto.propertyId },
      relations: { owner: true },
    });
    if (!property) {
      throw new NotFoundException('Property not found');
    }
    if (property.status !== 'available') {
      throw new BadRequestException('This property is not currently available');
    }

    const existing = await this.enquiriesRepository.findOne({
      where: { tenantId, propertyId: dto.propertyId, status: 'pending' },
    });
    if (existing) {
      throw new ConflictException(
        'You already have a pending enquiry for this property',
      );
    }

    let enquiry: RentalEnquiry;
    try {
      enquiry = await this.enquiriesRepository.save(
        this.enquiriesRepository.create({
          tenantId,
          propertyId: dto.propertyId,
          message: dto.message.trim(),
          status: 'pending',
        }),
      );
    } catch (error) {
      if (this.isUniqueViolation(error)) {
        throw new ConflictException(
          'You already have a pending enquiry for this property',
        );
      }
      throw error;
    }

    await this.notificationsService.create(
      property.ownerId,
      'enquiry',
      `${tenantName || 'A tenant'} submitted an enquiry for "${property.title}".`,
    );

    return this.serialize(await this.findEnquiry(enquiry.id));
  }

  async findMine(tenantId: number, query: PaginationQueryDto) {
    const { page, limit, skip } = getPageParams(query.page, query.limit);
    const [enquiries, total] = await this.enquiriesRepository.findAndCount({
      where: { tenantId },
      relations: { property: { images: true } },
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
    });
    return {
      data: enquiries.map((enquiry) => this.serialize(enquiry)),
      meta: buildMeta(total, page, limit),
    };
  }

  async findReceived(ownerId: number, query: PaginationQueryDto) {
    const { page, limit, skip } = getPageParams(query.page, query.limit);
    const [enquiries, total] = await this.enquiriesRepository.findAndCount({
      where: { property: { ownerId } },
      relations: { property: { images: true }, tenant: true },
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
    });
    return {
      data: enquiries.map((enquiry) => this.serialize(enquiry)),
      meta: buildMeta(total, page, limit),
    };
  }

  async updateStatus(id: number, ownerId: number, dto: UpdateEnquiryStatusDto) {
    const enquiry = await this.enquiriesRepository.findOne({
      where: { id },
      relations: { property: true },
    });
    if (!enquiry) {
      throw new NotFoundException('Enquiry not found');
    }
    if (enquiry.property.ownerId !== ownerId) {
      throw new ForbiddenException('You can only manage enquiries for your own properties');
    }

    enquiry.status = dto.status;
    await this.enquiriesRepository.save(enquiry);

    await this.notificationsService.create(
      enquiry.tenantId,
      'enquiry_status',
      `Your enquiry for "${enquiry.property.title}" was marked as ${dto.status}.`,
    );

    return this.serialize(await this.findEnquiry(id));
  }

  private async findEnquiry(id: number): Promise<RentalEnquiry> {
    const enquiry = await this.enquiriesRepository.findOne({
      where: { id },
      relations: { property: { images: true }, tenant: true },
    });
    if (!enquiry) {
      throw new NotFoundException('Enquiry not found');
    }
    return enquiry;
  }

  private isUniqueViolation(error: unknown): boolean {
    if (!(error instanceof QueryFailedError)) return false;
    const driverError = error.driverError as { code?: string } | undefined;
    return driverError?.code === '23505';
  }

  private serialize(enquiry: RentalEnquiry) {
    return {
      id: enquiry.id,
      tenantId: enquiry.tenantId,
      propertyId: enquiry.propertyId,
      message: enquiry.message,
      status: enquiry.status,
      createdAt: enquiry.createdAt,
      tenant: enquiry.tenant
        ? { id: enquiry.tenant.id, name: enquiry.tenant.name, email: enquiry.tenant.email }
        : null,
      property: enquiry.property ? serializePropertySummary(enquiry.property) : null,
    };
  }
}
