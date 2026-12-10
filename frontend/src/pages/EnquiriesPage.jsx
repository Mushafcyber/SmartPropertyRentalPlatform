import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, assetUrl, getErrorMessage } from '../api/client';
import EmptyState from '../components/EmptyState';
import Pagination from '../components/Pagination';
import StatusBadge from '../components/StatusBadge';
import { formatDate, formatRent, truncate } from '../utils/format';

export default function EnquiriesPage() {
  const [enquiries, setEnquiries] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    api
      .get(`/enquiries/mine?page=${page}&limit=8`)
      .then(({ data }) => {
        setEnquiries(data.data || []);
        setMeta(data.meta);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [page]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="container py-4 py-lg-5">
      <div className="mb-4">
        <span className="section-kicker">Rental conversations</span>
        <h1 className="h2 mb-1">My enquiries</h1>
        <p className="text-secondary mb-0">
          Track every message you have sent to property owners and its current status.
        </p>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status" />
        </div>
      ) : enquiries.length === 0 ? (
        <EmptyState
          icon="bi-chat-left-text"
          title="You have not sent any enquiries"
          text="Open a property and use the contact form to ask the owner about availability or a visit."
          action={
            <Link to="/properties" className="btn btn-primary">
              Browse properties
            </Link>
          }
        />
      ) : (
        <>
          <div className="d-flex flex-column gap-3">
            {enquiries.map((enquiry) => (
              <div className="card border-0 enquiry-card" key={enquiry.id}>
                <div className="card-body p-3 p-md-4">
                  <div className="row g-3 align-items-center">
                    <div className="col-auto">
                      {enquiry.property?.images?.[0] ? (
                        <img
                          className="enquiry-thumb"
                          src={assetUrl(enquiry.property.images[0].url)}
                          alt={enquiry.property.title}
                        />
                      ) : (
                        <div className="enquiry-thumb enquiry-thumb-placeholder">
                          <i className="bi bi-building" />
                        </div>
                      )}
                    </div>
                    <div className="col">
                      <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                        <Link
                          to={`/properties/${enquiry.propertyId}`}
                          className="fw-semibold text-decoration-none"
                        >
                          {enquiry.property?.title || `Property #${enquiry.propertyId}`}
                        </Link>
                        <StatusBadge status={enquiry.status} />
                      </div>
                      <div className="small text-secondary mb-2">
                        <i className="bi bi-geo-alt me-1" />
                        {enquiry.property?.city || 'Property removed'} |{' '}
                        {enquiry.property ? `${formatRent(enquiry.property.rent)} / month` : ''} |
                        Enquiry #{enquiry.id}
                      </div>
                      <p className="mb-1 small">&ldquo;{truncate(enquiry.message, 220)}&rdquo;</p>
                      <div className="small text-secondary">
                        <i className="bi bi-clock me-1" />
                        Sent {formatDate(enquiry.createdAt)}
                      </div>
                    </div>
                    <div className="col-md-auto">
                      <Link
                        to={`/properties/${enquiry.propertyId}`}
                        className="btn btn-sm btn-outline-primary"
                      >
                        View property
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4">
            <Pagination meta={meta} onPageChange={setPage} />
          </div>
        </>
      )}
    </div>
  );
}
