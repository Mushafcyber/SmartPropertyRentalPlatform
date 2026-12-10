import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, getErrorMessage } from '../api/client';
import { formatDate } from '../utils/format';

function StatTile({ label, value, icon, tone }) {
  return (
    <div className="col-6 col-lg-3">
      <div className="card border-0 stat-card h-100">
        <div className="card-body">
          <div className={`stat-icon text-bg-${tone}`}>
            <i className={`bi ${icon}`} />
          </div>
          <div className="fs-3 fw-bold">{value}</div>
          <div className="small text-secondary">{label}</div>
        </div>
      </div>
    </div>
  );
}

function CountRow({ label, value, total, tone = 'primary' }) {
  const percent = total ? Math.round((value / total) * 100) : 0;
  return (
    <div className="mb-3">
      <div className="d-flex justify-content-between small mb-1">
        <span>{label}</span>
        <span className="fw-semibold">{value}</span>
      </div>
      <div className="progress" style={{ height: 6 }}>
        <div className={`progress-bar bg-${tone}`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloadError, setDownloadError] = useState('');
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    api
      .get('/admin/stats')
      .then(({ data }) => setStats(data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const downloadReport = async () => {
    setDownloadError('');
    setDownloading(true);
    try {
      const response = await api.get('/admin/report/pdf', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'smart-rental-report.pdf';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setDownloadError(getErrorMessage(err));
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status" />
      </div>
    );
  }

  return (
    <div className="container py-4 py-lg-5">
      <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
        <div>
          <span className="section-kicker">Administration</span>
          <h1 className="h2 mb-1">Platform overview</h1>
          <p className="text-secondary mb-0">
            Key counts across users, listings, enquiries, community and moderation.
          </p>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <Link to="/admin/users" className="btn btn-outline-primary btn-sm">
            <i className="bi bi-people me-1" /> Manage users
          </Link>
          <Link to="/admin/reports" className="btn btn-outline-primary btn-sm">
            <i className="bi bi-flag me-1" /> Reports
            {stats?.reports?.open > 0 && (
              <span className="badge text-bg-danger ms-1">{stats.reports.open}</span>
            )}
          </Link>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={downloadReport}
            disabled={downloading}
          >
            <i className="bi bi-file-earmark-pdf me-1" />
            {downloading ? 'Preparing...' : 'Download PDF report'}
          </button>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {downloadError && <div className="alert alert-danger">{downloadError}</div>}

      <div className="row g-3 mb-4">
        <StatTile label="Total users" value={stats.users.total} icon="bi-people" tone="primary" />
        <StatTile label="Active users" value={stats.users.active} icon="bi-person-check" tone="success" />
        <StatTile label="Properties" value={stats.properties.total} icon="bi-buildings" tone="info" />
        <StatTile label="Open reports" value={stats.reports.open} icon="bi-flag" tone="danger" />
      </div>

      <div className="row g-4">
        <div className="col-lg-4">
          <div className="card border-0 h-100">
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h2 className="h6 mb-0">Users</h2>
                <Link to="/admin/users" className="small fw-semibold">
                  Manage
                </Link>
              </div>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <span className="fs-3 fw-bold">{stats.users.total}</span>
                <span className="badge text-bg-light border">{stats.users.active} active</span>
              </div>
              <CountRow label="Tenants" value={stats.users.tenants} total={stats.users.total} tone="primary" />
              <CountRow label="Owners" value={stats.users.owners} total={stats.users.total} tone="info" />
              <CountRow label="Administrators" value={stats.users.admins} total={stats.users.total} tone="danger" />
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card border-0 h-100">
            <div className="card-body p-4">
              <h2 className="h6 mb-3">Properties</h2>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <span className="fs-3 fw-bold">{stats.properties.total}</span>
                <span className="badge text-bg-success">{stats.properties.available} available</span>
              </div>
              <CountRow label="Available" value={stats.properties.available} total={stats.properties.total} tone="success" />
              <CountRow label="Rented" value={stats.properties.rented} total={stats.properties.total} tone="info" />
              <CountRow label="Inactive" value={stats.properties.inactive} total={stats.properties.total} tone="secondary" />
              <div className="small text-secondary border-top pt-2">
                Houses {stats.properties.houses} | Apartments {stats.properties.apartments} | Rooms{' '}
                {stats.properties.rooms} | Shops {stats.properties.shops}
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card border-0 h-100">
            <div className="card-body p-4">
              <h2 className="h6 mb-3">Enquiries</h2>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <span className="fs-3 fw-bold">{stats.enquiries.total}</span>
                <span className="badge text-bg-warning">{stats.enquiries.pending} pending</span>
              </div>
              <CountRow label="Pending" value={stats.enquiries.pending} total={stats.enquiries.total} tone="warning" />
              <CountRow label="Accepted" value={stats.enquiries.accepted} total={stats.enquiries.total} tone="success" />
              <CountRow label="Rejected" value={stats.enquiries.rejected} total={stats.enquiries.total} tone="danger" />
              <CountRow label="Closed" value={stats.enquiries.closed} total={stats.enquiries.total} tone="dark" />
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4 mt-1">
        <div className="col-lg-6">
          <div className="card border-0 h-100">
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h2 className="h6 mb-0">Community &amp; moderation</h2>
                <Link to="/admin/reports" className="small fw-semibold">
                  Moderate
                </Link>
              </div>
              <div className="row text-center g-3">
                <div className="col-3">
                  <div className="fs-4 fw-bold">{stats.community.posts}</div>
                  <div className="small text-secondary">Posts</div>
                </div>
                <div className="col-3">
                  <div className="fs-4 fw-bold">{stats.community.comments}</div>
                  <div className="small text-secondary">Comments</div>
                </div>
                <div className="col-3">
                  <div className="fs-4 fw-bold">{stats.reports.open}</div>
                  <div className="small text-secondary">Open reports</div>
                </div>
                <div className="col-3">
                  <div className="fs-4 fw-bold">{stats.favourites}</div>
                  <div className="small text-secondary">Favourites</div>
                </div>
              </div>
              <div className="small text-secondary border-top mt-3 pt-3">
                Resolved reports: {stats.reports.resolved} | Dismissed: {stats.reports.dismissed}
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="card border-0 h-100">
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h2 className="h6 mb-0">Administration shortcuts</h2>
                <span className="small text-secondary">{formatDate(new Date().toISOString())}</span>
              </div>
              <div className="d-grid gap-2">
                <Link to="/admin/users" className="btn btn-outline-primary text-start">
                  <i className="bi bi-people me-2" /> Users, roles and account status
                </Link>
                <Link to="/admin/reports" className="btn btn-outline-primary text-start">
                  <i className="bi bi-flag me-2" /> Reports and moderation queue
                </Link>
                <Link to="/admin/audit" className="btn btn-outline-primary text-start">
                  <i className="bi bi-journal-text me-2" /> Administrative audit log
                </Link>
                <button className="btn btn-outline-primary text-start" type="button" onClick={downloadReport}>
                  <i className="bi bi-file-earmark-pdf me-2" /> Export platform summary PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
