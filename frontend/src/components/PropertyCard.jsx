import { useState } from 'react';
import { Link } from 'react-router-dom';
import { assetUrl } from '../api/client';
import { formatRent, getCompareIds, titleCase, toggleCompare } from '../utils/format';
import StatusBadge from './StatusBadge';

export default function PropertyCard({ property, extra, showCompare = true }) {
  const [inCompare, setInCompare] = useState(() => getCompareIds().includes(property.id));
  const [compareMessage, setCompareMessage] = useState('');
  const cover = property.images?.[0]?.url;
  const propertyImages = {
  '2 marla house': '/images/2-marla.jpeg',
  'Penthouse Apartment in Clifton': '/images/penthouse.jpeg',
  'Cozy Room in Satellite Town': '/images/cozy-room.jpeg',
  '3-Bed House in DHA Phase 2': '/images/dha-house.jpeg',
  'Modern 1-Bed Apartment in Gulberg': '/images/gulberg-apartment.jpeg',
  'Ground Floor Shop in Blue Area': '/images/blue-area-shop.jpeg',
};

const imageSrc = cover
  ? assetUrl(cover)
  : propertyImages[property.title];

  const handleCompare = () => {
    const result = toggleCompare(property.id);
    setInCompare(result.ids.includes(property.id));
    setCompareMessage(result.limitReached ? 'Compare list is limited to 3 properties.' : '');
  };

  return (
    <article className="card property-card h-100">
      <div className="property-cover">
        {imageSrc ? (
  <img
    src={imageSrc}
    alt={cover ? property.title : 'Sample property photo'}
    loading="lazy"
  />
) : (
  <div className="property-cover-placeholder">
    <i className="bi bi-buildings" />
    <span>Photos coming soon</span>
  </div>
)}
        <StatusBadge status={property.status} className="position-absolute top-0 start-0 m-3" />
        {showCompare && (
          <button
            type="button"
            className={`btn btn-sm compare-btn position-absolute top-0 end-0 m-3 ${
              inCompare ? 'btn-warning' : 'btn-light'
            }`}
            onClick={handleCompare}
            title="Add to comparison"
          >
            <i className={`bi ${inCompare ? 'bi-check2-square' : 'bi-square'} me-1`} />
            {inCompare ? 'Added' : 'Compare'}
          </button>
        )}
      </div>

      <div className="card-body d-flex flex-column">
        <div className="d-flex justify-content-between align-items-start gap-2">
          <h3 className="h6 property-title mb-1">
            <Link to={`/properties/${property.id}`} className="stretched-link-title">
              {property.title}
            </Link>
          </h3>
        </div>
        <div className="small text-secondary mb-2">
          <i className="bi bi-geo-alt me-1" />
          {property.city}
          {property.address ? ` - ${property.address}` : ''}
        </div>
        <div className="rent-line mb-2">
          {formatRent(property.rent)}
          <span className="small text-secondary fw-normal"> / month</span>
        </div>

        <div className="d-flex flex-wrap gap-2 small text-secondary mb-3">
          <span>
            <i className="bi bi-door-closed me-1" />
            {property.bedrooms} bed
          </span>
          <span>
            <i className="bi bi-droplet me-1" />
            {property.bathrooms} bath
          </span>
          <span className="text-capitalize">
            <i className="bi bi-house me-1" />
            {property.type}
          </span>
        </div>

        <div className="d-flex flex-wrap gap-1 mb-3">
          {(property.amenities || []).slice(0, 3).map((amenity) => (
            <span key={amenity.id} className="badge amenity-badge">
              {amenity.name}
            </span>
          ))}
          {(property.amenities || []).length > 3 && (
            <span className="badge amenity-badge">
              +{property.amenities.length - 3}
            </span>
          )}
        </div>

        {extra}

        <div className="mt-auto d-flex justify-content-between align-items-center pt-2">
          <span className="small text-secondary">
            {property.owner?.name ? `By ${property.owner.name}` : titleCase(property.type)}
          </span>
          <Link to={`/properties/${property.id}`} className="btn btn-sm btn-outline-primary">
            View details <i className="bi bi-arrow-right ms-1" />
          </Link>
        </div>
        {compareMessage && <div className="small text-danger mt-2">{compareMessage}</div>}
      </div>
    </article>
  );
}
