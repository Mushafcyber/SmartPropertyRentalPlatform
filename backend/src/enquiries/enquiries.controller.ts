import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { AuthUser } from '../common/interfaces/auth-user.interface';
import { CreateEnquiryDto, UpdateEnquiryStatusDto } from './dto/enquiries.dto';
import { EnquiriesService } from './enquiries.service';

@Controller('enquiries')
export class EnquiriesController {
  constructor(private readonly enquiriesService: EnquiriesService) {}

  @Post()
  @Roles('tenant')
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateEnquiryDto) {
    return this.enquiriesService.create(user.id, user.name, dto);
  }

  @Get('mine')
  @Roles('tenant')
  findMine(@CurrentUser() user: AuthUser, @Query() query: PaginationQueryDto) {
    return this.enquiriesService.findMine(user.id, query);
  }

  @Get('received')
  @Roles('owner')
  findReceived(@CurrentUser() user: AuthUser, @Query() query: PaginationQueryDto) {
    return this.enquiriesService.findReceived(user.id, query);
  }

  @Patch(':id/status')
  @Roles('owner')
  updateStatus(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateEnquiryStatusDto,
  ) {
    return this.enquiriesService.updateStatus(id, user.id, dto);
  }
}
