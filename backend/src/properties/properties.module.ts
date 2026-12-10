import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Amenity } from '../entities/amenity.entity';
import { PropertyAmenity } from '../entities/property-amenity.entity';
import { PropertyImage } from '../entities/property-image.entity';
import { Property } from '../entities/property.entity';
import { PropertiesController } from './properties.controller';
import { PropertiesService } from './properties.service';

@Module({
  imports: [TypeOrmModule.forFeature([Property, PropertyImage, Amenity, PropertyAmenity])],
  controllers: [PropertiesController],
  providers: [PropertiesService],
  exports: [PropertiesService],
})
export class PropertiesModule {}
