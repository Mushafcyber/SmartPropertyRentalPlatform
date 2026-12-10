import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { PropertyImage } from './property-image.entity';
import { PropertyAmenity } from './property-amenity.entity';
import { User } from './user.entity';
import { PropertyStatus, PropertyType } from './enums';

@Index('idx_properties_city', ['city'])
@Index('idx_properties_rent', ['rent'])
@Index('idx_properties_type', ['type'])
@Index('idx_properties_status', ['status'])
@Index('idx_properties_owner', ['ownerId'])
@Index('idx_properties_created_at', ['createdAt'])
@Entity('properties')
export class Property {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 150 })
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'integer' })
  rent: number;

  @Column({ length: 200 })
  address: string;

  @Column({ length: 100 })
  city: string;

  @Column({ length: 20 })
  type: PropertyType;

  @Column({ type: 'integer', default: 0 })
  bedrooms: number;

  @Column({ type: 'integer', default: 0 })
  bathrooms: number;

  @Column({ length: 20, default: 'available' })
  status: PropertyStatus;

  @Column({ name: 'owner_id' })
  ownerId: number;

  @ManyToOne(() => User, { onDelete: 'RESTRICT', nullable: false })
  @JoinColumn({ name: 'owner_id' })
  owner: User;

  @Column({ name: 'created_at', type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @OneToMany(() => PropertyImage, (image) => image.property)
  images: PropertyImage[];

  @OneToMany(() => PropertyAmenity, (pa) => pa.property)
  propertyAmenities: PropertyAmenity[];
}
