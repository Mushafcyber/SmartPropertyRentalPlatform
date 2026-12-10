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
import { Public } from '../common/decorators/public.decorator';
import { AuthUser } from '../common/interfaces/auth-user.interface';
import {
  CreateCommentDto,
  CreatePostDto,
  QueryPostsDto,
} from './dto/community.dto';
import { CommunityService } from './community.service';

@Controller('posts')
export class CommunityController {
  constructor(private readonly communityService: CommunityService) {}

  @Public()
  @Get()
  findAll(@Query() query: QueryPostsDto) {
    return this.communityService.findAll(query);
  }

  @Post()
  create(@CurrentUser() user: AuthUser, @Body() dto: CreatePostDto) {
    return this.communityService.create(user.id, dto);
  }

  @Public()
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.communityService.findOne(id);
  }

  @Post(':id/comments')
  addComment(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreateCommentDto,
  ) {
    return this.communityService.addComment(user.id, id, dto);
  }

  @Delete(':id')
  remove(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    return this.communityService.remove(id, user.id, user.role);
  }
}
