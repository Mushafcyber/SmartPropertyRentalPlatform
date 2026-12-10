import { Body, Controller, Get, Put } from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { AuthUser } from '../common/interfaces/auth-user.interface';
import { PutPreferencesDto } from './dto/preferences.dto';
import { PreferencesService } from './preferences.service';

@Controller('preferences')
@Roles('tenant')
export class PreferencesController {
  constructor(private readonly preferencesService: PreferencesService) {}

  @Get()
  get(@CurrentUser() user: AuthUser) {
    return this.preferencesService.get(user.id);
  }

  @Put()
  put(@CurrentUser() user: AuthUser, @Body() dto: PutPreferencesDto) {
    return this.preferencesService.put(user.id, dto);
  }
}
