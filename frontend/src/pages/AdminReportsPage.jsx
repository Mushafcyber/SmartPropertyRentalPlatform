import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, getErrorMessage } from '../api/client';
import EmptyState from '../components/EmptyState';
import Pagination from '../components/Pagination';
import StatusBadge from '../components/StatusBadge';
import { formatDate, truncate } from '../utils/format';

export default function AdminReportsPage() {
  const [reports, setReports] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('open');
  const [targetType, setTargetType] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [updating, setUpdating] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    const params = new URLSearchParams({ page: String(page), limit: '10' });
    if (status) params.set('status', status);
    if (targetType) params.set('targetType', targetType);
    api
      .get(`/reports?${params.toString()}`)
      .then(({ data }) => {
        setReports(data.data || []);
        setMeta(data.meta);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [page, status, targetType]);

  useEffect(() => {
    load();
  }, [load]);

  const moderate = async (report, nextStatus) => {
    setError('');
    setSuccess('');
    setUpdating(`${report.id}-${nextStatus}`);
    try {
      const { data } = await api.patch(`/reports/${report.id}`, { status: nextStatus });
      setReports((current) => current.map((item) => (item.id === report.id ? data : item)));
      setSuccess(`Report #${report.id} is now ${nextStatus}.`);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUpdating(null);
    }
  };

  return (
    <div className="container py-4 py-lg-5">
      <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
        <div>
          <span className="section-kicker">Administration</span>
          <h1 className="h2 mb-1">Moderation queue</h1>
          <p className="text-secondary mb-0">
            Review reports submitted against listings and community posts.
          </p>
        </div>
        <span className="badge text-bg-light border align-self-start">
          {meta?.total ?? 0} reports
        </span>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="d-flex flex-wrap gap-2 mb-4">
        <select
          className="form-select form-select-sm w-auto"
          value={status}
          aria-label="Filter by report status"
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
        >
          <option value="">All statuses</option>
          <option value="open">Open</option>
          <option value="resolved">Resolved</option>
          <option value="dismissed">Dismissed</option>
        </select>
        <select
          className="form-select form-select-sm w-auto"
          value={targetType}
          aria-label="Filter by target type"
          onChange={(event) => {
            setTargetType(event.target.value);
            setPage(1);
          }}
        >
          <option value="">All targets</option>
          <option value="property">Properties</option>
          <option value="post">Posts</option>
        </select>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status" />
        </div>
      ) : reports.length === 0 ? (
        <EmptyState
          icon="bi-shield-check"
          title="No reports in this view"
          text="The moderation queue is clear for the selected filters."
        />
      ) : (
        <>
          <div className="d-flex flex-column gap-3">
            {reports.map((report) => (
              <div className="card border-0" key={report.id}>
                <div className="card-body p-4">
                  <div className="d-flex flex-wrap justify-content-between gap-2 mb-2">
                    <div className="d-flex flex-wrap align-items-center gap-2">
                      <span className="fw-semibold">Report #{report.id}</span>
                      <StatusBadge status={report.status} />
                      <span className="badge text-bg-light border text-capitalize">
                        {report.targetType}
                      </span>
                    </div>
                    <span className="small text-secondary">{formatDate(report.createdAt)}</span>
                  </div>

                  <p className="mb-2">{report.reason}</p>

                  <div className="small text-secondary mb-3">
                    Reported by {report.reporter?.name || 'Unknown'} ({report.reporter?.email || 'n/a'})
                    {' | '}
                    {report.targetType === 'property' ? (
                      <Link to={`/properties/${report.targetId}`} className="fw-semibold">
                        Open property #{report.targetId}
                      </Link>
                    ) : (
                      <Link to={`/community/${report.targetId}`} className="fw-semibold">
                        Open post #{report.targetId}
                      </Link>
                    )}
                  </div>

                  {report.status === 'open' ? (
                    <div className="d-flex flex-wrap gap-2">
                      <button
                        type="button"
                        className="btn btn-sm btn-success"
                        disabled={Boolean(updating)}
                        onClick={() => moderate(report, 'resolved')}
                      >
                        {updating === `${report.id}-resolved` ? (
                          <span className="spinner-border spinner-border-sm me-1" />
                        ) : (
                          <i className="bi bi-check2-circle me-1" />
                        )}
                        Resolve
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-secondary"
                        disabled={Boolean(updating)}
                        onClick={() => moderate(report, 'dismissed')}
                      >
                        {updating === `${report.id}-dismissed` ? (
                          <span className="spinner-border spinner-border-sm me-1" />
                        ) : (
                          <i className="bi bi-x-circle me-1" />
                        )}
                        Dismiss
                      </button>
                    </div>
                  ) : (
                    <div className="small text-secondary">
                      Outcome recorded: {truncate(report.status, 40)}. Moderation is final in this view.
                    </div>
                  )}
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
