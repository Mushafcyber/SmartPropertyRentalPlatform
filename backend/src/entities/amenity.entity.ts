import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { PropertyAmenity } from './property-amenity.entity';

@Entity('amenities')
export class Amenity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 80, unique: true })
  name: string;

  @OneToMany(() => PropertyAmenity, (pa) => pa.amenity)
  propertyAmenities: PropertyAmenity[];
}
