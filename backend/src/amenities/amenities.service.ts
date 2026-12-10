import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Amenity } from '../entities/amenity.entity';
import { buildMeta } from '../common/pagination';

@Injectable()
export class AmenitiesService {
  constructor(
    @InjectRepository(Amenity) private readonly amenitiesRepository: Repository<Amenity>,
  ) {}

  async findAll() {
    const amenities = await this.amenitiesRepository.find({ order: { name: 'ASC' } });
    return {
      data: amenities.map((amenity) => ({ id: amenity.id, name: amenity.name })),
      meta: buildMeta(amenities.length, 1, Math.max(amenities.length, 1)),
    };
  }
}
