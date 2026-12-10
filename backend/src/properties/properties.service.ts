import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { readFile, unlink } from 'fs/promises';
import { join } from 'path';
import { DataSource, In, Repository } from 'typeorm';
import { AuditService } from '../audit/audit.service';
import { buildMeta, getPageParams } from '../common/pagination';
import { uploadRoot } from '../common/uploads';
import { Amenity } from '../entities/amenity.entity';
import { PropertyAmenity } from '../entities/property-amenity.entity';
import { PropertyImage } from '../entities/property-image.entity';
import { Property } from '../entities/property.entity';
import { UserRole } from '../entities/enums';
import {
  CreatePropertyDto,
  QueryPropertiesDto,
  UpdatePropertyDto,
} from './dto/properties.dto';
import { serializeProperty } from './property.serializer';

@Injectable()
export class PropertiesService {
  constructor(
    @InjectRepository(Property) private readonly propertiesRepository: Repository<Property>,
    @InjectRepository(PropertyImage)
    private readonly imagesRepository: Repository<PropertyImage>,
    @InjectRepository(Amenity) private readonly amenitiesRepository: Repository<Amenity>,
    private readonly dataSource: DataSource,
    private readonly auditService: AuditService,
  ) {}

  async findAll(query: QueryPropertiesDto) {
    const { page, limit, skip } = getPageParams(query.page, query.limit);
    const qb = this.propertiesRepository
      .createQueryBuilder('property')
      .leftJoinAndSelect('property.owner', 'owner')
      .leftJoinAndSelect('property.images', 'images')
      .leftJoinAndSelect('property.propertyAmenities', 'propertyAmenity')
      .leftJoinAndSelect('propertyAmenity.amenity', 'amenity');

    if (query.q) {
      qb.andWhere(
        '(property.title ILIKE :q OR property.description ILIKE :q OR property.address ILIKE :q OR property.city ILIKE :q)',
        { q: `%${query.q.trim()}%` },
      );
    }
    if (query.city) {
      qb.andWhere('property.city ILIKE :city', { city: `%${query.city.trim()}%` });
    }
    if (query.minRent !== undefined) {
      qb.andWhere('property.rent >= :minRent', { minRent: query.minRent });
    }
    if (query.maxRent !== undefined) {
      qb.andWhere('property.rent <= :maxRent', { maxRent: query.maxRent });
    }
    if (query.type) {
      qb.andWhere('property.type = :type', { type: query.type });
    }
    if (query.bedrooms !== undefined) {
      qb.andWhere('property.bedrooms >= :bedrooms', { bedrooms: query.bedrooms });
    }

    const amenityIds = this.parseAmenityIds(query.amenities);
    if (amenityIds.length > 0) {
      qb.andWhere(
        `property.id IN (
          SELECT pa_filter.property_id
          FROM property_amenities pa_filter
          WHERE pa_filter.amenity_id IN (:...amenityIds)
          GROUP BY pa_filter.property_id
          HAVING COUNT(DISTINCT pa_filter.amenity_id) = :amenityCount
        )`,
        { amenityIds, amenityCount: amenityIds.length },
      );
    }

    const sortColumns: Record<string, string> = {
      createdAt: 'property.createdAt',
      rent: 'property.rent',
      bedrooms: 'property.bedrooms',
      title: 'property.title',
    };
    const order = (query.order || 'desc').toUpperCase() as 'ASC' | 'DESC';
    qb.orderBy(sortColumns[query.sortBy || 'createdAt'], order).addOrderBy(
      'property.id',
      'DESC',
    );

    qb.skip(skip).take(limit);
    const [properties, total] = await qb.getManyAndCount();

    return {
      data: properties.map(serializeProperty),
      meta: buildMeta(total, page, limit),
    };
  }

  async findMine(ownerId: number, page?: number, limit?: number) {
    const params = getPageParams(page, limit);
    const [properties, total] = await this.propertiesRepository.findAndCount({
      where: { ownerId },
      relations: {
        owner: true,
        images: true,
        propertyAmenities: { amenity: true },
      },
      order: { createdAt: 'DESC' },
      skip: params.skip,
      take: params.limit,
    });

    return {
      data: properties.map(serializeProperty),
      meta: buildMeta(total, params.page, params.limit),
    };
  }

  async findOne(id: number) {
    const property = await this.findEntity(id);
    return serializeProperty(property);
  }

  async create(ownerId: number, dto: CreatePropertyDto) {
    const amenityIds = await this.validateAmenities(dto.amenityIds);

    const property = await this.dataSource.transaction(async (manager) => {
      const entity = manager.create(Property, {
        title: dto.title.trim(),
        description: dto.description.trim(),
        rent: dto.rent,
        address: dto.address.trim(),
        city: dto.city.trim(),
        type: dto.type,
        bedrooms: dto.bedrooms,
        bathrooms: dto.bathrooms,
        status: dto.status || 'available',
        ownerId,
      });
      const saved = await manager.save(Property, entity);
      await this.replaceAmenities(manager, saved.id, amenityIds);
      return saved;
    });

    return this.findOne(property.id);
  }

  async update(id: number, userId: number, dto: UpdatePropertyDto) {
    const property = await this.propertiesRepository.findOne({ where: { id } });
    if (!property) {
      throw new NotFoundException('Property not found');
    }
    this.assertOwner(property, userId);

    const amenityIds =
      dto.amenityIds !== undefined ? await this.validateAmenities(dto.amenityIds) : undefined;

    await this.dataSource.transaction(async (manager) => {
      if (dto.title !== undefined) property.title = dto.title.trim();
      if (dto.description !== undefined) property.description = dto.description.trim();
      if (dto.rent !== undefined) property.rent = dto.rent;
      if (dto.address !== undefined) property.address = dto.address.trim();
      if (dto.city !== undefined) property.city = dto.city.trim();
      if (dto.type !== undefined) property.type = dto.type;
      if (dto.bedrooms !== undefined) property.bedrooms = dto.bedrooms;
      if (dto.bathrooms !== undefined) property.bathrooms = dto.bathrooms;
      if (dto.status !== undefined) property.status = dto.status;

      await manager.save(Property, property);
      if (amenityIds !== undefined) {
        await this.replaceAmenities(manager, property.id, amenityIds);
      }
    });

    return this.findOne(id);
  }

  async remove(id: number, userId: number, role: UserRole) {
    const property = await this.findEntity(id);
    if (property.ownerId !== userId && role !== 'admin') {
      throw new ForbiddenException('You do not own this property');
    }

    const imagePaths = (property.images || []).map((image) => image.path);
    await this.propertiesRepository.remove(property);
    await Promise.all(imagePaths.map((path) => this.deleteFile(path)));

    if (role === 'admin') {
      await this.auditService.log(userId, 'PROPERTY_DELETED', 'property', id);
    }
    return { message: 'Property deleted' };
  }

  async addImages(
    propertyId: number,
    userId: number,
    files: Express.Multer.File[],
  ) {
    if (!files || files.length === 0) {
      throw new BadRequestException('At least one image is required in the "images" field');
    }
    const property = await this.findEntity(propertyId);

    try {
      this.assertOwner(property, userId);
      await this.assertImageContents(files);
    } catch (error) {
      await this.deleteFiles(files);
      throw error;
    }

    const images = files.map((file) =>
      this.imagesRepository.create({ propertyId, path: file.filename }),
    );
    try {
      await this.imagesRepository.save(images);
    } catch (error) {
      await this.deleteFiles(files);
      throw error;
    }

    return this.findOne(propertyId);
  }

  async removeImage(propertyId: number, imageId: number, userId: number) {
    const property = await this.findEntity(propertyId);
    this.assertOwner(property, userId);

    const image = await this.imagesRepository.findOne({
      where: { id: imageId, propertyId },
    });
    if (!image) {
      throw new NotFoundException('Image not found');
    }

    await this.imagesRepository.remove(image);
    await this.deleteFile(image.path);
    return { message: 'Image deleted' };
  }

  private async findEntity(id: number): Promise<Property> {
    const property = await this.propertiesRepository.findOne({
      where: { id },
      relations: {
        owner: true,
        images: true,
        propertyAmenities: { amenity: true },
      },
    });
    if (!property) {
      throw new NotFoundException('Property not found');
    }
    return property;
  }

  private assertOwner(property: Property, userId: number) {
    if (property.ownerId !== userId) {
      throw new ForbiddenException('You do not own this property');
    }
  }

  /**
   * Check the real file signature, not just the browser-supplied MIME type.
   * This stops a renamed non-image file from being stored as a listing photo.
   */
  private async assertImageContents(files: Express.Multer.File[]) {
    for (const file of files) {
      const buffer = await readFile(join(uploadRoot(), file.filename));
      const isJpeg =
        buffer.length >= 3 &&
        buffer[0] === 0xff &&
        buffer[1] === 0xd8 &&
        buffer[2] === 0xff;
      const isPng =
        buffer.length >= 8 &&
        buffer.subarray(0, 8).equals(
          Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
        );
      const isWebp =
        buffer.length >= 12 &&
        buffer.toString('ascii', 0, 4) === 'RIFF' &&
        buffer.toString('ascii', 8, 12) === 'WEBP';

      if (!isJpeg && !isPng && !isWebp) {
        throw new BadRequestException(
          'Uploaded file is not a valid JPG, PNG or WEBP image',
        );
      }
    }
  }

  private async deleteFiles(files: Express.Multer.File[]) {
    await Promise.all(files.map((file) => this.deleteFile(file.filename)));
  }

  private async validateAmenities(amenityIds?: number[]): Promise<number[]> {
    if (!amenityIds || amenityIds.length === 0) return [];
    const uniqueIds = [...new Set(amenityIds)];
    const count = await this.amenitiesRepository.count({ where: { id: In(uniqueIds) } });
    if (count !== uniqueIds.length) {
      throw new BadRequestException('One or more amenities do not exist');
    }
    return uniqueIds;
  }

  private async replaceAmenities(
    manager: import('typeorm').EntityManager,
    propertyId: number,
    amenityIds: number[],
  ) {
    await manager.delete(PropertyAmenity, { propertyId });
    if (amenityIds.length === 0) return;
    const rows = amenityIds.map((amenityId) =>
      manager.create(PropertyAmenity, { propertyId, amenityId }),
    );
    await manager.save(PropertyAmenity, rows);
  }

  private parseAmenityIds(amenities?: string): number[] {
    if (!amenities) return [];
    const parts = amenities.split(',').map((value) => value.trim());
    if (parts.some((value) => !/^\d+$/.test(value) || Number(value) < 1)) {
      throw new BadRequestException('amenities must be a comma-separated list of positive IDs');
    }
    return [...new Set(parts.map((value) => Number(value)))];
  }

  private async deleteFile(path: string) {
    const fullPath = join(uploadRoot(), path);
    try {
      await unlink(fullPath);
    } catch {
      // The database record is removed even if the file was already missing.
    }
  }
}
