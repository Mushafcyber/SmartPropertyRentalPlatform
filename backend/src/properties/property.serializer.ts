import { Property } from '../entities/property.entity';
import { PropertyImage } from '../entities/property-image.entity';
import { uploadUrl } from '../common/uploads';

export interface SerializedImage {
  id: number;
  url: string;
}

export interface SerializedAmenity {
  id: number;
  name: string;
}

export function serializeImages(images: PropertyImage[] | undefined): SerializedImage[] {
  return [...(images || [])]
    .sort((a, b) => a.id - b.id)
    .map((image) => ({ id: image.id, url: uploadUrl(image.path) }));
}

export function serializeProperty(property: Property) {
  const amenities: SerializedAmenity[] = (property.propertyAmenities || [])
    .map((pa) => pa.amenity)
    .filter((amenity) => !!amenity)
    .map((amenity) => ({ id: amenity.id, name: amenity.name }))
    .sort((a, b) => a.name.localeCompare(b.name));

  return {
    id: property.id,
    title: property.title,
    description: property.description,
    rent: property.rent,
    address: property.address,
    city: property.city,
    type: property.type,
    bedrooms: property.bedrooms,
    bathrooms: property.bathrooms,
    status: property.status,
    ownerId: property.ownerId,
    createdAt: property.createdAt,
    owner: property.owner
      ? { id: property.owner.id, name: property.owner.name }
      : null,
    images: serializeImages(property.images),
    amenities,
  };
}

export function serializePropertySummary(property: Property) {
  return {
    id: property.id,
    title: property.title,
    city: property.city,
    rent: property.rent,
    type: property.type,
    bedrooms: property.bedrooms,
    bathrooms: property.bathrooms,
    status: property.status,
    images: serializeImages(property.images),
  };
}
