import { Controller, Get, Query, Res } from '@nestjs/common';
import { Response } from 'express';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { AuthUser } from '../common/interfaces/auth-user.interface';
import { AdminService } from './admin.service';

@Controller('admin')
@Roles('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('stats')
  stats() {
    return this.adminService.getStats();
  }

  @Get('audit-logs')
  auditLogs(@Query() query: PaginationQueryDto) {
    return this.adminService.auditLogs(query);
  }

  @Get('report/pdf')
  pdf(@CurrentUser() user: AuthUser, @Res() res: Response) {
    return this.adminService.generatePdf(user.id, res);
  }
}
