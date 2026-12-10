import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { AuthUser } from '../common/interfaces/auth-user.interface';
import { FavouritesService } from './favourites.service';

@Controller('favourites')
@Roles('tenant')
export class FavouritesController {
  constructor(private readonly favouritesService: FavouritesService) {}

  @Get()
  list(@CurrentUser() user: AuthUser, @Query() query: PaginationQueryDto) {
    return this.favouritesService.list(user.id, query);
  }

  @Post(':propertyId')
  add(
    @CurrentUser() user: AuthUser,
    @Param('propertyId', ParseIntPipe) propertyId: number,
  ) {
    return this.favouritesService.add(user.id, propertyId);
  }

  @Delete(':propertyId')
  remove(
    @CurrentUser() user: AuthUser,
    @Param('propertyId', ParseIntPipe) propertyId: number,
  ) {
    return this.favouritesService.remove(user.id, propertyId);
  }
}
