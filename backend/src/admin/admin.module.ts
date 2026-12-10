import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditLog } from '../entities/audit-log.entity';
import { Comment } from '../entities/comment.entity';
import { CommunityPost } from '../entities/community-post.entity';
import { Favourite } from '../entities/favourite.entity';
import { Property } from '../entities/property.entity';
import { RentalEnquiry } from '../entities/rental-enquiry.entity';
import { Report } from '../entities/report.entity';
import { User } from '../entities/user.entity';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      Property,
      RentalEnquiry,
      CommunityPost,
      Comment,
      Report,
      Favourite,
      AuditLog,
    ]),
  ],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
