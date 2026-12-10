import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, getErrorMessage } from '../api/client';
import EmptyState from '../components/EmptyState';
import Pagination from '../components/Pagination';
import StatusBadge from '../components/StatusBadge';
import { formatDate, formatRent } from '../utils/format';

export default function OwnerEnquiriesPage() {
  const [enquiries, setEnquiries] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [updating, setUpdating] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    api
      .get(`/enquiries/received?page=${page}&limit=8`)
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

  const updateStatus = async (enquiry, status) => {
    setError('');
    setSuccess('');
    setUpdating(`${enquiry.id}-${status}`);
    try {
      const { data } = await api.patch(`/enquiries/${enquiry.id}/status`, { status });
      setEnquiries((current) =>
        current.map((item) => (item.id === enquiry.id ? data : item)),
      );
      setSuccess(`Enquiry #${enquiry.id} marked as ${status}.`);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUpdating(null);
    }
  };

  return (
    <div className="container py-4 py-lg-5">
      <div className="mb-4">
        <span className="section-kicker">Rental conversations</span>
        <h1 className="h2 mb-1">Received enquiries</h1>
        <p className="text-secondary mb-0">
          Respond to prospective tenants and keep each enquiry status accurate.
        </p>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status" />
        </div>
      ) : enquiries.length === 0 ? (
        <EmptyState
          icon="bi-chat-square-text"
          title="No enquiries received"
          text="When a tenant contacts you about one of your listings, the message will appear here."
        />
      ) : (
        <>
          <div className="d-flex flex-column gap-3">
            {enquiries.map((enquiry) => (
              <div className="card border-0" key={enquiry.id}>
                <div className="card-body p-4">
                  <div className="d-flex flex-wrap justify-content-between gap-2 mb-2">
                    <div>
                      <div className="d-flex align-items-center gap-2 flex-wrap">
                        <span className="fw-semibold">
                          {enquiry.tenant?.name || 'Tenant'}
                        </span>
                        <StatusBadge status={enquiry.status} />
                      </div>
                      <div className="small text-secondary">
                        {enquiry.tenant?.email || 'No email'} | Enquiry #{enquiry.id} |{' '}
                        {formatDate(enquiry.createdAt)}
                      </div>
                    </div>
                    <div className="text-md-end">
                      <Link
                        to={`/properties/${enquiry.propertyId}`}
                        className="small fw-semibold text-decoration-none"
                      >
                        {enquiry.property?.title || `Property #${enquiry.propertyId}`}
                      </Link>
                      <div className="small text-secondary">
                        {enquiry.property?.city} |{' '}
                        {enquiry.property ? `${formatRent(enquiry.property.rent)} / month` : ''}
                      </div>
                    </div>
                  </div>

                  <div className="enquiry-message p-3 my-3">{enquiry.message}</div>

                  <div className="d-flex flex-wrap gap-2">
                    {['accepted', 'rejected', 'closed'].map((status) => (
                      <button
                        key={status}
                        type="button"
                        className={`btn btn-sm ${
                          enquiry.status === status
                            ? 'btn-secondary disabled'
                            : status === 'accepted'
                              ? 'btn-success'
                              : status === 'rejected'
                                ? 'btn-outline-danger'
                                : 'btn-outline-secondary'
                        }`}
                        disabled={enquiry.status === status || updating === `${enquiry.id}-${status}`}
                        onClick={() => updateStatus(enquiry, status)}
                      >
                        {updating === `${enquiry.id}-${status}` ? (
                          <span className="spinner-border spinner-border-sm me-1" />
                        ) : null}
                        Mark {status}
                      </button>
                    ))}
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
