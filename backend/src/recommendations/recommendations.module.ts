import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Amenity } from '../entities/amenity.entity';
import { Property } from '../entities/property.entity';
import { TenantPreference } from '../entities/tenant-preference.entity';
import { PreferencesController } from './preferences.controller';
import { PreferencesService } from './preferences.service';
import { RecommendationsController } from './recommendations.controller';
import { RecommendationsService } from './recommendations.service';

@Module({
  imports: [TypeOrmModule.forFeature([TenantPreference, Property, Amenity])],
  controllers: [PreferencesController, RecommendationsController],
  providers: [PreferencesService, RecommendationsService],
})
export class RecommendationsModule {}
