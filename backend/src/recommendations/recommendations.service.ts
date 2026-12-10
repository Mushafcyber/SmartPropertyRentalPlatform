import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Property } from '../entities/property.entity';
import { TenantPreference } from '../entities/tenant-preference.entity';
import { serializeProperty } from '../properties/property.serializer';
import { scoreProperty } from './recommendation.scoring';

@Injectable()
export class RecommendationsService {
  constructor(
    @InjectRepository(Property)
    private readonly propertiesRepository: Repository<Property>,
    @InjectRepository(TenantPreference)
    private readonly preferencesRepository: Repository<TenantPreference>,
  ) {}

  async forTenant(tenantId: number) {
    const preference = await this.preferencesRepository.findOne({ where: { tenantId } });
    if (!preference) {
      throw new BadRequestException('Set your preferences before requesting recommendations');
    }

    const properties = await this.propertiesRepository.find({
      where: { status: 'available' },
      relations: {
        owner: true,
        images: true,
        propertyAmenities: { amenity: true },
      },
      order: { createdAt: 'DESC' },
    });

    return properties
      .map((property) => {
        const result = scoreProperty(
          {
            minBudget: preference.minBudget,
            maxBudget: preference.maxBudget,
            city: preference.city,
            type: preference.type,
            bedrooms: preference.bedrooms,
            amenityIds: preference.amenityIds || [],
          },
          {
            rent: property.rent,
            city: property.city,
            type: property.type,
            bedrooms: property.bedrooms,
            amenityIds: (property.propertyAmenities || []).map((pa) => pa.amenityId),
          },
        );
        return {
          property: serializeProperty(property),
          score: result.score,
          reasons: result.reasons,
        };
      })
      .sort((a, b) => b.score - a.score || b.property.id - a.property.id);
  }
}
