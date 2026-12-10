import { Column, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import { User } from './user.entity';
import { PropertyType } from './enums';

@Entity('tenant_preferences')
export class TenantPreference {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'tenant_id', unique: true })
  tenantId: number;

  @OneToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tenant_id' })
  tenant: User;

  @Column({ name: 'min_budget', type: 'integer' })
  minBudget: number;

  @Column({ name: 'max_budget', type: 'integer' })
  maxBudget: number;

  @Column({ length: 100 })
  city: string;

  @Column({ length: 20 })
  type: PropertyType;

  @Column({ type: 'integer', default: 0 })
  bedrooms: number;

  @Column('int', { name: 'amenity_ids', array: true, default: () => "'{}'" })
  amenityIds: number[];
}
