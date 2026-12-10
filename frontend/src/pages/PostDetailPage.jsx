import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import { formatDateTime } from '../utils/format';

export default function PostDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [comment, setComment] = useState('');
  const [posting, setPosting] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [success, setSuccess] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    api
      .get(`/posts/${id}`)
      .then(({ data }) => setPost(data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const addComment = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    setPosting(true);
    try {
      await api.post(`/posts/${id}/comments`, { content: comment });
      setComment('');
      setSuccess('Comment added.');
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setPosting(false);
    }
  };

  const removePost = async () => {
    if (!window.confirm('Delete this post and all of its comments?')) return;
    try {
      await api.delete(`/posts/${id}`);
      navigate('/community');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const submitReport = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post('/reports', {
        targetType: 'post',
        targetId: Number(id),
        reason: reportReason,
      });
      setReportReason('');
      setShowReport(false);
      setSuccess('Report submitted to the administrators.');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status" />
      </div>
    );
  }

  if (error && !post) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">{error}</div>
        <Link to="/community" className="btn btn-outline-primary">
          Back to community
        </Link>
      </div>
    );
  }

  const canDelete = user && (user.id === post.authorId || user.role === 'admin');

  return (
    <div className="container py-4 py-lg-5">
      <nav aria-label="breadcrumb" className="mb-3">
        <ol className="breadcrumb small">
          <li className="breadcrumb-item">
            <Link to="/community">Community</Link>
          </li>
          <li className="breadcrumb-item active" aria-current="page">
            {post.title}
          </li>
        </ol>
      </nav>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="row g-4">
        <div className="col-lg-9">
          <article className="card border-0">
            <div className="card-body p-4 p-md-5">
              <div className="d-flex flex-wrap justify-content-between gap-2 mb-3">
                <h1 className="h3 mb-0">{post.title}</h1>
                {canDelete && (
                  <button className="btn btn-sm btn-outline-danger" type="button" onClick={removePost}>
                    <i className="bi bi-trash me-1" /> Delete
                  </button>
                )}
              </div>
              <div className="d-flex align-items-center gap-2 small text-secondary mb-4">
                <span className="avatar-circle avatar-sm">
                  {post.author?.name?.charAt(0)?.toUpperCase() || 'U'}
                </span>
                <span>{post.author?.name || 'User'}</span>
                <span>|</span>
                <span>{formatDateTime(post.createdAt)}</span>
              </div>
              <p className="post-content">{post.content}</p>

              {user && (
                <div className="d-flex gap-2 mt-4">
                  <button
                    className="btn btn-sm btn-outline-secondary"
                    type="button"
                    onClick={() => setShowReport((value) => !value)}
                  >
                    <i className="bi bi-flag me-1" /> Report post
                  </button>
                </div>
              )}

              {showReport && user && (
                <form className="border rounded-3 p-3 bg-light mt-3" onSubmit={submitReport}>
                  <label className="form-label" htmlFor="post-report-reason">
                    Report reason
                  </label>
                  <textarea
                    id="post-report-reason"
                    className="form-control"
                    rows="3"
                    minLength="5"
                    maxLength="1000"
                    required
                    value={reportReason}
                    onChange={(event) => setReportReason(event.target.value)}
                  />
                  <button className="btn btn-danger btn-sm mt-2" type="submit">
                    Submit report
                  </button>
                </form>
              )}
            </div>
          </article>

          <div className="card border-0 mt-4">
            <div className="card-body p-4">
              <h2 className="h6 mb-3">
                {post.comments?.length || 0} comment{post.comments?.length === 1 ? '' : 's'}
              </h2>

              {post.comments?.length ? (
                <div className="d-flex flex-column gap-3 mb-4">
                  {post.comments.map((item) => (
                    <div className="comment-item" key={item.id}>
                      <div className="d-flex justify-content-between gap-2 mb-1">
                        <span className="fw-semibold small">
                          {item.author?.name || 'User'}
                        </span>
                        <span className="small text-secondary">
                          {formatDateTime(item.createdAt)}
                        </span>
                      </div>
                      <p className="small mb-0">{item.content}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="small text-secondary">No comments yet. Start the discussion.</p>
              )}

              {user ? (
                <form onSubmit={addComment}>
                  <label className="form-label" htmlFor="new-comment">
                    Add a comment
                  </label>
                  <textarea
                    id="new-comment"
                    className="form-control"
                    rows="3"
                    required
                    minLength="1"
                    maxLength="1000"
                    value={comment}
                    onChange={(event) => setComment(event.target.value)}
                  />
                  <button className="btn btn-primary btn-sm mt-2" type="submit" disabled={posting}>
                    {posting ? 'Posting...' : 'Post comment'}
                  </button>
                </form>
              ) : (
                <div className="alert alert-light border mb-0 small">
                  <Link to="/login" state={{ from: `/community/${post.id}` }} className="fw-semibold">
                    Log in
                  </Link>{' '}
                  to join the discussion.
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="col-lg-3">
          <div className="card border-0 sticky-lg-top">
            <div className="card-body p-4">
              <h2 className="h6">Community guidelines</h2>
              <ul className="small text-secondary ps-3 mb-0">
                <li className="mb-2">Be respectful and avoid personal attacks.</li>
                <li className="mb-2">Do not post private contact details of others.</li>
                <li className="mb-2">Keep rental advice factual and clearly labelled.</li>
                <li>Report content that looks fraudulent or abusive.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
