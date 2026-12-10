import { useCallback, useEffect, useState } from 'react';
import { api, getErrorMessage } from '../api/client';
import EmptyState from '../components/EmptyState';
import Pagination from '../components/Pagination';
import { formatDateTime } from '../utils/format';

export default function AdminAuditPage() {
  const [logs, setLogs] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    api
      .get(`/admin/audit-logs?page=${page}&limit=15`)
      .then(({ data }) => {
        setLogs(data.data || []);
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
      <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
        <div>
          <span className="section-kicker">Administration</span>
          <h1 className="h2 mb-1">Audit log</h1>
          <p className="text-secondary mb-0">
            A read-only record of sensitive administrative actions.
          </p>
        </div>
        <span className="badge text-bg-light border align-self-start">
          {meta?.total ?? 0} entries
        </span>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status" />
        </div>
      ) : logs.length === 0 ? (
        <EmptyState
          icon="bi-journal-text"
          title="No audit entries yet"
          text="Role changes, account status updates, moderation decisions and exports appear here."
        />
      ) : (
        <>
          <div className="card border-0">
            <div className="table-responsive">
              <table className="table align-middle mb-0 admin-table">
                <thead>
                  <tr>
                    <th>When</th>
                    <th>Administrator</th>
                    <th>Action</th>
                    <th>Target</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => (
                    <tr key={log.id}>
                      <td className="small text-secondary">{formatDateTime(log.createdAt)}</td>
                      <td>
                        {log.admin ? (
                          <>
                            <div className="fw-semibold small">{log.admin.name}</div>
                            <div className="small text-secondary">{log.admin.email}</div>
                          </>
                        ) : (
                          <span className="small text-secondary">System</span>
                        )}
                      </td>
                      <td>
                        <span className="badge text-bg-light border font-monospace">
                          {log.action}
                        </span>
                      </td>
                      <td className="small text-secondary text-capitalize">
                        {log.targetType || 'n/a'}
                        {log.targetId ? ` #${log.targetId}` : ''}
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
