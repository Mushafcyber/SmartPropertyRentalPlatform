import { useCallback, useEffect, useState } from 'react';
import { api, getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import EmptyState from '../components/EmptyState';
import Pagination from '../components/Pagination';
import StatusBadge from '../components/StatusBadge';
import { formatDate, titleCase } from '../utils/format';

const ROLES = ['tenant', 'owner', 'admin'];

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [queryInput, setQueryInput] = useState('');
  const [query, setQuery] = useState('');
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [updating, setUpdating] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    const params = new URLSearchParams({ page: String(page), limit: '10' });
    if (query) params.set('q', query);
    if (role) params.set('role', role);
    api
      .get(`/users?${params.toString()}`)
      .then(({ data }) => {
        setUsers(data.data || []);
        setMeta(data.meta);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [page, query, role]);

  useEffect(() => {
    load();
  }, [load]);

  const applySearch = (event) => {
    event.preventDefault();
    setPage(1);
    setQuery(queryInput.trim());
  };

  const updateRole = async (target, nextRole) => {
    setError('');
    setSuccess('');
    setUpdating(`${target.id}-role`);
    try {
      const { data } = await api.patch(`/users/${target.id}/role`, { role: nextRole });
      setUsers((current) => current.map((item) => (item.id === target.id ? data : item)));
      setSuccess(`${data.name} is now a ${nextRole}.`);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUpdating(null);
    }
  };

  const toggleStatus = async (target) => {
    setError('');
    setSuccess('');
    setUpdating(`${target.id}-status`);
    try {
      const { data } = await api.patch(`/users/${target.id}/status`, {
        isActive: !target.isActive,
      });
      setUsers((current) => current.map((item) => (item.id === target.id ? data : item)));
      setSuccess(`${data.name} is now ${data.isActive ? 'active' : 'inactive'}.`);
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
          <h1 className="h2 mb-1">User management</h1>
          <p className="text-secondary mb-0">Search accounts, change roles and control access.</p>
        </div>
        <span className="badge text-bg-light border align-self-start">
          {meta?.total ?? 0} accounts
        </span>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <form className="row g-2 mb-4" onSubmit={applySearch}>
        <div className="col-md-5">
          <div className="input-group">
            <span className="input-group-text bg-white">
              <i className="bi bi-search" />
            </span>
            <input
              className="form-control"
              placeholder="Search by name or email..."
              value={queryInput}
              onChange={(event) => setQueryInput(event.target.value)}
            />
            <button className="btn btn-outline-primary" type="submit">
              Search
            </button>
          </div>
        </div>
        <div className="col-md-3">
          <select
            className="form-select"
            value={role}
            aria-label="Filter by role"
            onChange={(event) => {
              setRole(event.target.value);
              setPage(1);
            }}
          >
            <option value="">All roles</option>
            {ROLES.map((item) => (
              <option key={item} value={item}>
                {titleCase(item)}
              </option>
            ))}
          </select>
        </div>
        {(query || role) && (
          <div className="col-md-auto">
            <button
              className="btn btn-outline-secondary"
              type="button"
              onClick={() => {
                setQuery('');
                setQueryInput('');
                setRole('');
                setPage(1);
              }}
            >
              Clear filters
            </button>
          </div>
        )}
      </form>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status" />
        </div>
      ) : users.length === 0 ? (
        <EmptyState
          icon="bi-people"
          title="No accounts match"
          text="Try a different name, email or role."
        />
      ) : (
        <>
          <div className="card border-0">
            <div className="table-responsive">
              <table className="table align-middle mb-0 admin-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Joined</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((item) => {
                    const isSelf = item.id === currentUser?.id;
                    return (
                      <tr key={item.id}>
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            <span className="avatar-circle avatar-sm">
                              {item.name?.charAt(0)?.toUpperCase() || 'U'}
                            </span>
                            <div>
                              <div className="fw-semibold small">
                                {item.name}
                                {isSelf && (
                                  <span className="badge text-bg-light border ms-2">You</span>
                                )}
                              </div>
                              <div className="small text-secondary">{item.email}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <StatusBadge status={item.role} />
                        </td>
                        <td>
                          <span
                            className={`badge ${item.isActive ? 'text-bg-success' : 'text-bg-secondary'}`}
                          >
                            {item.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="small text-secondary">{formatDate(item.createdAt)}</td>
                        <td className="text-end">
                          <div className="d-flex flex-wrap justify-content-end gap-2">
                            <select
                              className="form-select form-select-sm w-auto"
                              value={item.role}
                              disabled={isSelf || updating === `${item.id}-role`}
                              aria-label={`Role for ${item.name}`}
                              onChange={(event) => updateRole(item, event.target.value)}
                            >
                              {ROLES.map((option) => (
                                <option key={option} value={option}>
                                  {titleCase(option)}
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              className={`btn btn-sm ${
                                item.isActive ? 'btn-outline-danger' : 'btn-outline-success'
                              }`}
                              disabled={isSelf || updating === `${item.id}-status`}
                              onClick={() => toggleStatus(item)}
                            >
                              {updating === `${item.id}-status` ? (
                                <span className="spinner-border spinner-border-sm" />
                              ) : item.isActive ? (
                                'Deactivate'
                              ) : (
                                'Activate'
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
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
