import { Controller, Get } from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { AuthUser } from '../common/interfaces/auth-user.interface';
import { RecommendationsService } from './recommendations.service';

@Controller('recommendations')
@Roles('tenant')
export class RecommendationsController {
  constructor(private readonly recommendationsService: RecommendationsService) {}

  @Get()
  forTenant(@CurrentUser() user: AuthUser) {
    return this.recommendationsService.forTenant(user.id);
  }
}
