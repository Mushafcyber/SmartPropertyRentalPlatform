import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CommunityPost } from '../entities/community-post.entity';
import { Property } from '../entities/property.entity';
import { Report } from '../entities/report.entity';
import { User } from '../entities/user.entity';
import { ReportsController } from './reports.controller';
import { ReportsService } from './reports.service';

@Module({
  imports: [TypeOrmModule.forFeature([Report, Property, CommunityPost, User])],
  controllers: [ReportsController],
  providers: [ReportsService],
})
export class ReportsModule {}
