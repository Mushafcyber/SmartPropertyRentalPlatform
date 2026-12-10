import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, getErrorMessage } from '../api/client';
import StatusBadge from '../components/StatusBadge';
import { formatDate, formatRent, truncate } from '../utils/format';

export default function OwnerDashboardPage() {
  const [properties, setProperties] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      api.get('/properties/mine?limit=100'),
      api.get('/enquiries/received?limit=100'),
    ])
      .then(([propertyResponse, enquiryResponse]) => {
        setProperties(propertyResponse.data.data || []);
        setEnquiries(enquiryResponse.data.data || []);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status" />
      </div>
    );
  }

  const stats = {
    total: properties.length,
    available: properties.filter((item) => item.status === 'available').length,
    rented: properties.filter((item) => item.status === 'rented').length,
    inactive: properties.filter((item) => item.status === 'inactive').length,
    pending: enquiries.filter((item) => item.status === 'pending').length,
    enquiries: enquiries.length,
  };

  return (
    <div className="container py-4 py-lg-5">
      <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
        <div>
          <span className="section-kicker">Owner workspace</span>
          <h1 className="h2 mb-1">Dashboard</h1>
          <p className="text-secondary mb-0">
            A quick view of your listings and the enquiries that need attention.
          </p>
        </div>
        <Link to="/owner/properties/new" className="btn btn-primary">
          <i className="bi bi-plus-lg me-1" /> Add property
        </Link>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="row g-3 mb-4">
        {[
          { label: 'Total listings', value: stats.total, icon: 'bi-buildings', tone: 'primary' },
          { label: 'Available', value: stats.available, icon: 'bi-check-circle', tone: 'success' },
          { label: 'Pending enquiries', value: stats.pending, icon: 'bi-hourglass-split', tone: 'warning' },
          { label: 'All enquiries', value: stats.enquiries, icon: 'bi-chat-left-text', tone: 'info' },
        ].map((item) => (
          <div className="col-6 col-lg-3" key={item.label}>
            <div className="card border-0 stat-card h-100">
              <div className="card-body">
                <div className={`stat-icon text-bg-${item.tone}`}>
                  <i className={`bi ${item.icon}`} />
                </div>
                <div className="fs-3 fw-bold">{item.value}</div>
                <div className="small text-secondary">{item.label}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-4">
        <div className="col-lg-7">
          <div className="card border-0 h-100">
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h2 className="h6 mb-0">Recent listings</h2>
                <Link to="/owner/properties" className="small fw-semibold">
                  Manage all
                </Link>
              </div>
              {properties.length === 0 ? (
                <div className="text-center py-4">
                  <p className="text-secondary">You have not created a listing yet.</p>
                  <Link to="/owner/properties/new" className="btn btn-sm btn-primary">
                    Create your first listing
                  </Link>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table align-middle mb-0">
                    <thead>
                      <tr>
                        <th>Property</th>
                        <th>Rent</th>
                        <th>Status</th>
                        <th />
                      </tr>
                    </thead>
                    <tbody>
                      {properties.slice(0, 5).map((property) => (
                        <tr key={property.id}>
                          <td>
                            <div className="fw-semibold small">{property.title}</div>
                            <div className="small text-secondary">
                              {property.city} | {formatDate(property.createdAt)}
                            </div>
                          </td>
                          <td className="small">{formatRent(property.rent)}</td>
                          <td>
                            <StatusBadge status={property.status} />
                          </td>
                          <td className="text-end">
                            <Link
                              to={`/owner/properties/${property.id}/edit`}
                              className="btn btn-sm btn-outline-primary"
                            >
                              Edit
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="card border-0 h-100">
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h2 className="h6 mb-0">Latest enquiries</h2>
                <Link to="/owner/enquiries" className="small fw-semibold">
                  View all
                </Link>
              </div>
              {enquiries.length === 0 ? (
                <p className="small text-secondary mb-0">No enquiries received yet.</p>
              ) : (
                <div className="d-flex flex-column gap-3">
                  {enquiries.slice(0, 4).map((enquiry) => (
                    <div key={enquiry.id} className="border-bottom pb-2">
                      <div className="d-flex justify-content-between gap-2">
                        <span className="fw-semibold small">
                          {enquiry.tenant?.name || 'Tenant'}
                        </span>
                        <StatusBadge status={enquiry.status} />
                      </div>
                      <div className="small text-secondary">
                        {enquiry.property?.title || `Property #${enquiry.propertyId}`}
                      </div>
                      <div className="small mt-1">{truncate(enquiry.message, 100)}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="card border-0 mt-4">
        <div className="card-body p-4">
          <h2 className="h6 mb-3">Listing health</h2>
          <div className="d-flex flex-wrap gap-4 small text-secondary mb-2">
            <span>Rented: {stats.rented}</span>
            <span>Inactive: {stats.inactive}</span>
          </div>
          <div className="progress" style={{ height: 10 }}>
            <div
              className="progress-bar bg-success"
              style={{ width: `${stats.total ? (stats.available / stats.total) * 100 : 0}%` }}
              title="Available"
            />
            <div
              className="progress-bar bg-info"
              style={{ width: `${stats.total ? (stats.rented / stats.total) * 100 : 0}%` }}
              title="Rented"
            />
            <div
              className="progress-bar bg-secondary"
              style={{ width: `${stats.total ? (stats.inactive / stats.total) * 100 : 0}%` }}
              title="Inactive"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
