import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Comment } from '../entities/comment.entity';
import { CommunityPost } from '../entities/community-post.entity';
import { CommunityController } from './community.controller';
import { CommunityService } from './community.service';

@Module({
  imports: [TypeOrmModule.forFeature([CommunityPost, Comment])],
  controllers: [CommunityController],
  providers: [CommunityService],
})
export class CommunityModule {}
