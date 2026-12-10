import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Favourite } from '../entities/favourite.entity';
import { Property } from '../entities/property.entity';
import { FavouritesController } from './favourites.controller';
import { FavouritesService } from './favourites.service';

@Module({
  imports: [TypeOrmModule.forFeature([Favourite, Property])],
  controllers: [FavouritesController],
  providers: [FavouritesService],
})
export class FavouritesModule {}
