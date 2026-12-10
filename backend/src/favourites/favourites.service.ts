import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { buildMeta, getPageParams } from '../common/pagination';
import { Favourite } from '../entities/favourite.entity';
import { Property } from '../entities/property.entity';
import { serializeProperty } from '../properties/property.serializer';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';

@Injectable()
export class FavouritesService {
  constructor(
    @InjectRepository(Favourite)
    private readonly favouritesRepository: Repository<Favourite>,
    @InjectRepository(Property)
    private readonly propertiesRepository: Repository<Property>,
  ) {}

  async list(tenantId: number, query: PaginationQueryDto) {
    const { page, limit, skip } = getPageParams(query.page, query.limit);
    const [favourites, total] = await this.favouritesRepository.findAndCount({
      where: { tenantId },
      relations: {
        property: {
          owner: true,
          images: true,
          propertyAmenities: { amenity: true },
        },
      },
      order: { id: 'DESC' },
      skip,
      take: limit,
    });

    return {
      data: favourites.map((favourite) => ({
        id: favourite.id,
        propertyId: favourite.propertyId,
        property: serializeProperty(favourite.property),
      })),
      meta: buildMeta(total, page, limit),
    };
  }

  async add(tenantId: number, propertyId: number) {
    const property = await this.propertiesRepository.findOne({ where: { id: propertyId } });
    if (!property) {
      throw new NotFoundException('Property not found');
    }

    const existing = await this.favouritesRepository.findOne({
      where: { tenantId, propertyId },
    });
    if (existing) {
      return { id: existing.id, tenantId, propertyId };
    }

    const favourite = await this.favouritesRepository.save(
      this.favouritesRepository.create({ tenantId, propertyId }),
    );
    return { id: favourite.id, tenantId: favourite.tenantId, propertyId: favourite.propertyId };
  }

  async remove(tenantId: number, propertyId: number) {
    const favourite = await this.favouritesRepository.findOne({
      where: { tenantId, propertyId },
    });
    if (!favourite) {
      throw new NotFoundException('Favourite not found');
    }
    await this.favouritesRepository.remove(favourite);
    return { message: 'Favourite removed' };
  }
}
