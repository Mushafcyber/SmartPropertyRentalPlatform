import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditService } from '../audit/audit.service';
import { buildMeta, getPageParams } from '../common/pagination';
import { NotificationsService } from '../notifications/notifications.service';
import { Comment } from '../entities/comment.entity';
import { CommunityPost } from '../entities/community-post.entity';
import { User } from '../entities/user.entity';
import {
  CreateCommentDto,
  CreatePostDto,
  QueryPostsDto,
} from './dto/community.dto';

@Injectable()
export class CommunityService {
  constructor(
    @InjectRepository(CommunityPost)
    private readonly postsRepository: Repository<CommunityPost>,
    @InjectRepository(Comment)
    private readonly commentsRepository: Repository<Comment>,
    private readonly notificationsService: NotificationsService,
    private readonly auditService: AuditService,
  ) {}

  async findAll(query: QueryPostsDto) {
    const { page, limit, skip } = getPageParams(query.page, query.limit);
    const qb = this.postsRepository
      .createQueryBuilder('post')
      .leftJoinAndSelect('post.author', 'author')
      .loadRelationCountAndMap('post.commentCount', 'post.comments');

    if (query.q) {
      qb.andWhere('(post.title ILIKE :q OR post.content ILIKE :q)', {
        q: `%${query.q.trim()}%`,
      });
    }

    qb.orderBy('post.createdAt', 'DESC').skip(skip).take(limit);
    const [posts, total] = await qb.getManyAndCount();

    return {
      data: posts.map((post) => this.serializePost(post)),
      meta: buildMeta(total, page, limit),
    };
  }

  async findOne(id: number) {
    const post = await this.postsRepository
      .createQueryBuilder('post')
      .leftJoinAndSelect('post.author', 'author')
      .leftJoinAndSelect('post.comments', 'comment')
      .leftJoinAndSelect('comment.author', 'commentAuthor')
      .where('post.id = :id', { id })
      .orderBy('comment.createdAt', 'ASC')
      .getOne();

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    return {
      ...this.serializePost(post),
      comments: (post.comments || []).map((comment) => this.serializeComment(comment)),
    };
  }

  async create(userId: number, dto: CreatePostDto) {
    const post = await this.postsRepository.save(
      this.postsRepository.create({
        authorId: userId,
        title: dto.title.trim(),
        content: dto.content.trim(),
      }),
    );
    const saved = await this.postsRepository.findOne({
      where: { id: post.id },
      relations: { author: true },
    });
    return this.serializePost(saved);
  }

  async addComment(userId: number, postId: number, dto: CreateCommentDto) {
    const post = await this.postsRepository.findOne({
      where: { id: postId },
      relations: { author: true },
    });
    if (!post) {
      throw new NotFoundException('Post not found');
    }

    const comment = await this.commentsRepository.save(
      this.commentsRepository.create({
        postId,
        authorId: userId,
        content: dto.content.trim(),
      }),
    );

    const saved = await this.commentsRepository.findOne({
      where: { id: comment.id },
      relations: { author: true },
    });

    if (post.authorId !== userId) {
      const commenter = await this.commentsRepository.manager.findOne(User, {
        where: { id: userId },
      });
      await this.notificationsService.create(
        post.authorId,
        'comment',
        `${commenter?.name || 'Someone'} commented on your post "${post.title}".`,
      );
    }

    return this.serializeComment(saved);
  }

  async remove(id: number, userId: number, role: string) {
    const post = await this.postsRepository.findOne({ where: { id } });
    if (!post) {
      throw new NotFoundException('Post not found');
    }
    if (post.authorId !== userId && role !== 'admin') {
      throw new ForbiddenException('You can only delete your own posts');
    }

    await this.postsRepository.remove(post);
    if (role === 'admin') {
      await this.auditService.log(userId, 'POST_DELETED', 'post', id);
    }
    return { message: 'Post deleted' };
  }

  private serializePost(post: CommunityPost) {
    return {
      id: post.id,
      authorId: post.authorId,
      title: post.title,
      content: post.content,
      createdAt: post.createdAt,
      author: post.author ? { id: post.author.id, name: post.author.name } : null,
      commentCount: post.commentCount ?? post.comments?.length ?? 0,
    };
  }

  private serializeComment(comment: Comment) {
    return {
      id: comment.id,
      postId: comment.postId,
      authorId: comment.authorId,
      content: comment.content,
      createdAt: comment.createdAt,
      author: comment.author ? { id: comment.author.id, name: comment.author.name } : null,
    };
  }
}
