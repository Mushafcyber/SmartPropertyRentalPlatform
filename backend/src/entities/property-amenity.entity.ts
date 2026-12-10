import { Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { Amenity } from './amenity.entity';
import { Property } from './property.entity';

@Index('idx_property_amenities_amenity', ['amenityId'])
@Entity('property_amenities')
export class PropertyAmenity {
  @PrimaryColumn({ name: 'property_id' })
  propertyId: number;

  @PrimaryColumn({ name: 'amenity_id' })
  amenityId: number;

  @ManyToOne(() => Property, (property) => property.propertyAmenities, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'property_id' })
  property: Property;

  @ManyToOne(() => Amenity, (amenity) => amenity.propertyAmenities, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'amenity_id' })
  amenity: Amenity;
}
