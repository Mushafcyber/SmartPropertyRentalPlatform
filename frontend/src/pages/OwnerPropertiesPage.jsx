import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, assetUrl, getErrorMessage } from '../api/client';
import EmptyState from '../components/EmptyState';
import Pagination from '../components/Pagination';
import StatusBadge from '../components/StatusBadge';
import { formatDate, formatRent } from '../utils/format';

export default function OwnerPropertiesPage() {
  const [properties, setProperties] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    api
      .get(`/properties/mine?page=${page}&limit=8`)
      .then(({ data }) => {
        setProperties(data.data || []);
        setMeta(data.meta);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [page]);

  useEffect(() => {
    load();
  }, [load]);

  const remove = async (property) => {
    if (!window.confirm(`Delete "${property.title}"? This also removes its images.`)) {
      return;
    }
    setDeleting(property.id);
    setError('');
    try {
      await api.delete(`/properties/${property.id}`);
      if (properties.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        load();
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="container py-4 py-lg-5">
      <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
        <div>
          <span className="section-kicker">Inventory</span>
          <h1 className="h2 mb-1">My listings</h1>
          <p className="text-secondary mb-0">
            Create, update and control the availability of your rental properties.
          </p>
        </div>
        <Link to="/owner/properties/new" className="btn btn-primary">
          <i className="bi bi-plus-lg me-1" /> Add property
        </Link>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status" />
        </div>
      ) : properties.length === 0 ? (
        <EmptyState
          icon="bi-house-add"
          title="No listings yet"
          text="Create your first property listing, add photos, and start receiving enquiries."
          action={
            <Link to="/owner/properties/new" className="btn btn-primary">
              Add property
            </Link>
          }
        />
      ) : (
        <>
          <div className="card border-0">
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead>
                  <tr>
                    <th>Property</th>
                    <th>Type</th>
                    <th>Rent</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {properties.map((property) => (
                    <tr key={property.id}>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          {property.images?.[0] ? (
                            <img
                              src={assetUrl(property.images[0].url)}
                              alt={property.title}
                              className="table-thumb"
                            />
                          ) : (
                            <div className="table-thumb table-thumb-placeholder">
                              <i className="bi bi-building" />
                            </div>
                          )}
                          <div>
                            <Link
                              to={`/properties/${property.id}`}
                              className="fw-semibold small text-decoration-none"
                            >
                              {property.title}
                            </Link>
                            <div className="small text-secondary">
                              <i className="bi bi-geo-alt me-1" />
                              {property.city}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="small text-capitalize">{property.type}</td>
                      <td className="small">{formatRent(property.rent)}</td>
                      <td>
                        <StatusBadge status={property.status} />
                      </td>
                      <td className="small text-secondary">{formatDate(property.createdAt)}</td>
                      <td className="text-end">
                        <div className="btn-group btn-group-sm">
                          <Link
                            to={`/owner/properties/${property.id}/edit`}
                            className="btn btn-outline-primary"
                            aria-label={`Edit ${property.title}`}
                            title="Edit listing"
                          >
                            <i className="bi bi-pencil" />
                          </Link>
                          <button
                            type="button"
                            className="btn btn-outline-danger"
                            onClick={() => remove(property)}
                            disabled={deleting === property.id}
                            aria-label={`Delete ${property.title}`}
                            title="Delete listing"
                          >
                            {deleting === property.id ? (
                              <span className="spinner-border spinner-border-sm" />
                            ) : (
                              <i className="bi bi-trash" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="mt-4">
            <Pagination meta={meta} onPageChange={setPage} />
          </div>
        </>
      )}
    </div>
  );
}
