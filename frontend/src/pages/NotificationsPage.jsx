import { useCallback, useEffect, useState } from 'react';
import { api, getErrorMessage } from '../api/client';
import EmptyState from '../components/EmptyState';
import Pagination from '../components/Pagination';
import { formatDateTime, titleCase } from '../utils/format';

const TYPE_ICONS = {
  enquiry: 'bi-chat-left-text',
  enquiry_status: 'bi-arrow-repeat',
  comment: 'bi-chat-dots',
  report: 'bi-flag',
  report_status: 'bi-shield-check',
  account: 'bi-person-gear',
  welcome: 'bi-stars',
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    api
      .get(`/notifications?page=${page}&limit=10`)
      .then(({ data }) => {
        setNotifications(data.data || []);
        setMeta(data.meta);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [page]);

  useEffect(() => {
    load();
  }, [load]);

  const markRead = async (notification) => {
    if (notification.isRead) return;
    setError('');
    try {
      const { data } = await api.patch(`/notifications/${notification.id}/read`);
      setNotifications((current) =>
        current.map((item) => (item.id === notification.id ? data : item)),
      );
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const markAllRead = async () => {
    setError('');
    setSuccess('');
    try {
      const { data } = await api.patch('/notifications/read-all');
      setNotifications((current) => current.map((item) => ({ ...item, isRead: true })));
      setSuccess(`${data.updated} notification${data.updated === 1 ? '' : 's'} marked as read.`);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const unread = notifications.filter((item) => !item.isRead).length;

  return (
    <div className="container py-4 py-lg-5">
      <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
        <div>
          <span className="section-kicker">Activity</span>
          <h1 className="h2 mb-1">Notifications</h1>
          <p className="text-secondary mb-0">
            Enquiry updates, comments, moderation outcomes and account changes.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-outline-primary btn-sm"
          onClick={markAllRead}
          disabled={unread === 0}
        >
          <i className="bi bi-check2-all me-1" /> Mark all as read
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status" />
        </div>
      ) : notifications.length === 0 ? (
        <EmptyState
          icon="bi-bell-slash"
          title="No notifications yet"
          text="You will see updates here when someone enquires, comments or moderates content."
        />
      ) : (
        <>
          <div className="card border-0">
            <div className="list-group list-group-flush">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`list-group-item notification-item ${
                    notification.isRead ? '' : 'unread'
                  }`}
                >
                  <div className="d-flex gap-3">
                    <div className="notification-icon">
                      <i className={`bi ${TYPE_ICONS[notification.type] || 'bi-bell'}`} />
                    </div>
                    <div className="flex-grow-1">
                      <div className="d-flex flex-wrap justify-content-between gap-2">
                        <span className="badge text-bg-light border">
                          {titleCase(notification.type.replace('_', ' '))}
                        </span>
                        <span className="small text-secondary">
                          {formatDateTime(notification.createdAt)}
                        </span>
                      </div>
                      <p className="mb-1 mt-2">{notification.message}</p>
                      {!notification.isRead && (
                        <button
                          type="button"
                          className="btn btn-sm btn-link p-0 small"
                          onClick={() => markRead(notification)}
                        >
                          Mark as read
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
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
