import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, assetUrl, getErrorMessage } from '../api/client';
import EmptyState from '../components/EmptyState';
import StatusBadge from '../components/StatusBadge';
import {
  clearCompare,
  formatDate,
  formatRent,
  getCompareIds,
  removeCompare,
  titleCase,
} from '../utils/format';

const ROWS = [
  ['Monthly rent', (property) => formatRent(property.rent)],
  ['City', (property) => property.city],
  ['Address', (property) => property.address],
  ['Type', (property) => titleCase(property.type)],
  ['Bedrooms', (property) => property.bedrooms],
  ['Bathrooms', (property) => property.bathrooms],
  ['Status', (property) => <StatusBadge status={property.status} />],
  ['Owner', (property) => property.owner?.name || 'Owner'],
  ['Listed', (property) => formatDate(property.createdAt)],
  [
    'Amenities',
    (property) =>
      property.amenities?.length ? (
        <div className="d-flex flex-wrap gap-1">
          {property.amenities.map((amenity) => (
            <span className="badge amenity-badge" key={amenity.id}>
              {amenity.name}
            </span>
          ))}
        </div>
      ) : (
        <span className="text-secondary small">None listed</span>
      ),
  ],
];

export default function ComparePage() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [ids, setIds] = useState(() => getCompareIds());

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError('');
      const currentIds = getCompareIds();
      setIds(currentIds);
      if (currentIds.length === 0) {
        setProperties([]);
        setLoading(false);
        return;
      }
      try {
        const results = await Promise.all(
          currentIds.map((id) =>
            api
              .get(`/properties/${id}`)
              .then(({ data }) => data)
              .catch(() => null),
          ),
        );
        if (active) {
          const available = results.filter(Boolean);
          if (available.length < currentIds.length) {
            setError('One or more properties in your comparison are no longer available.');
          }
          setProperties(available);
        }
      } catch (err) {
        if (active) setError(getErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const handleRemove = (id) => {
    const next = removeCompare(id);
    setIds(next);
    setProperties((current) => current.filter((property) => property.id !== id));
    setError('');
  };

  const handleClear = () => {
    clearCompare();
    setIds([]);
    setProperties([]);
    setError('');
  };

  return (
    <div className="container py-4 py-lg-5">
      <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
        <div>
          <span className="section-kicker">Shortlist tool</span>
          <h1 className="h2 mb-1">Compare properties</h1>
          <p className="text-secondary mb-0">
            Compare up to three rentals side by side on rent, location, space and amenities.
          </p>
        </div>
        {ids.length > 0 && (
          <button type="button" className="btn btn-outline-secondary btn-sm" onClick={handleClear}>
            <i className="bi bi-x-circle me-1" /> Clear comparison
          </button>
        )}
      </div>

      {error && <div className="alert alert-warning">{error}</div>}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status" />
        </div>
      ) : properties.length === 0 ? (
        <EmptyState
          icon="bi-columns-gap"
          title="Nothing to compare yet"
          text="Add up to three properties from the listings page or any property detail page."
          action={
            <Link to="/properties" className="btn btn-primary">
              Browse properties
            </Link>
          }
        />
      ) : (
        <div className="card border-0">
          <div className="table-responsive">
            <table className="table align-middle mb-0 compare-table">
              <thead>
                <tr>
                  <th className="compare-label">Property</th>
                  {properties.map((property) => (
                    <th key={property.id} className="compare-column">
                      <div className="compare-head">
                        {property.images?.[0] ? (
                          <img
                            src={assetUrl(property.images[0].url)}
                            alt={property.title}
                            className="compare-image"
                          />
                        ) : (
                          <div className="compare-image compare-image-placeholder">
                            <i className="bi bi-building" />
                          </div>
                        )}
                        <Link to={`/properties/${property.id}`} className="fw-semibold d-block mt-2">
                          {property.title}
                        </Link>
                        <button
                          type="button"
                          className="btn btn-sm btn-link text-danger p-0 mt-1"
                          onClick={() => handleRemove(property.id)}
                        >
                          Remove
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ROWS.map(([label, render]) => (
                  <tr key={label}>
                    <th className="compare-label">{label}</th>
                    {properties.map((property) => (
                      <td key={property.id}>{render(property)}</td>
                    ))}
                  </tr>
                ))}
                <tr>
                  <th className="compare-label">Description</th>
                  {properties.map((property) => (
                    <td key={property.id} className="small text-secondary compare-description">
                      {property.description}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
