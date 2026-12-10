import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Amenity } from '../entities/amenity.entity';
import { TenantPreference } from '../entities/tenant-preference.entity';
import { PutPreferencesDto } from './dto/preferences.dto';

@Injectable()
export class PreferencesService {
  constructor(
    @InjectRepository(TenantPreference)
    private readonly preferencesRepository: Repository<TenantPreference>,
    @InjectRepository(Amenity)
    private readonly amenitiesRepository: Repository<Amenity>,
  ) {}

  async get(tenantId: number) {
    const preference = await this.preferencesRepository.findOne({ where: { tenantId } });
    if (!preference) {
      throw new NotFoundException('Preferences not found. Set your preferences first.');
    }
    return this.serialize(preference);
  }

  async put(tenantId: number, dto: PutPreferencesDto) {
    if (dto.minBudget > dto.maxBudget) {
      throw new BadRequestException('minBudget cannot be greater than maxBudget');
    }

    const amenityIds = [...new Set(dto.amenityIds || [])];
    if (amenityIds.length > 0) {
      const count = await this.amenitiesRepository.count({ where: { id: In(amenityIds) } });
      if (count !== amenityIds.length) {
        throw new BadRequestException('One or more amenities do not exist');
      }
    }

    let preference = await this.preferencesRepository.findOne({ where: { tenantId } });
    if (!preference) {
      preference = this.preferencesRepository.create({ tenantId });
    }

    preference.minBudget = dto.minBudget;
    preference.maxBudget = dto.maxBudget;
    preference.city = dto.city.trim();
    preference.type = dto.type;
    preference.bedrooms = dto.bedrooms;
    preference.amenityIds = amenityIds;

    const saved = await this.preferencesRepository.save(preference);
    return this.serialize(saved);
  }

  private serialize(preference: TenantPreference) {
    return {
      id: preference.id,
      tenantId: preference.tenantId,
      minBudget: preference.minBudget,
      maxBudget: preference.maxBudget,
      city: preference.city,
      type: preference.type,
      bedrooms: preference.bedrooms,
      amenityIds: preference.amenityIds || [],
    };
  }
}
