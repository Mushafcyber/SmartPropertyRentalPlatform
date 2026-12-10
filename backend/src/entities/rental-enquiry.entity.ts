import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from './user.entity';
import { Property } from './property.entity';
import { EnquiryStatus } from './enums';

@Index('idx_enquiries_tenant', ['tenantId'])
@Index('idx_enquiries_property', ['propertyId'])
@Index('idx_enquiries_status', ['status'])
@Index('idx_enquiries_created_at', ['createdAt'])
@Index('uq_pending_enquiry', ['tenantId', 'propertyId'], {
  unique: true,
  where: `"status" = 'pending'`,
})
@Entity('rental_enquiries')
export class RentalEnquiry {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'tenant_id' })
  tenantId: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tenant_id' })
  tenant: User;

  @Column({ name: 'property_id' })
  propertyId: number;

  @ManyToOne(() => Property, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'property_id' })
  property: Property;

  @Column({ type: 'text' })
  message: string;

  @Column({ length: 20, default: 'pending' })
  status: EnquiryStatus;

  @Column({ name: 'created_at', type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;
}
