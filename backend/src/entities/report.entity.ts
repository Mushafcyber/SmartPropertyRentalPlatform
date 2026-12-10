import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from './user.entity';
import { ReportStatus, ReportTargetType } from './enums';

@Index('idx_reports_status', ['status'])
@Index('idx_reports_created_at', ['createdAt'])
@Entity('reports')
export class Report {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'reporter_id' })
  reporterId: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'reporter_id' })
  reporter: User;

  @Column({ name: 'target_type', length: 20 })
  targetType: ReportTargetType;

  @Column({ name: 'target_id', type: 'integer' })
  targetId: number;

  @Column({ type: 'text' })
  reason: string;

  @Column({ length: 20, default: 'open' })
  status: ReportStatus;

  @Column({ name: 'created_at', type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;
}
