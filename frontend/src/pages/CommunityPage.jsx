import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import EmptyState from '../components/EmptyState';
import Pagination from '../components/Pagination';
import { formatDate, truncate } from '../utils/format';

export default function CommunityPage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [queryInput, setQueryInput] = useState('');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    const params = new URLSearchParams({ page: String(page), limit: '8' });
    if (query) params.set('q', query);
    api
      .get(`/posts?${params.toString()}`)
      .then(({ data }) => {
        setPosts(data.data || []);
        setMeta(data.meta);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [page, query]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSearch = (event) => {
    event.preventDefault();
    setPage(1);
    setQuery(queryInput.trim());
  };

  return (
    <div className="container py-4 py-lg-5">
      <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
        <div>
          <span className="section-kicker">Local knowledge</span>
          <h1 className="h2 mb-1">Community discussion</h1>
          <p className="text-secondary mb-0">
            Ask about neighbourhoods, share practical advice and help other renters and owners.
          </p>
        </div>
        {user ? (
          <Link to="/community/new" className="btn btn-primary">
            <i className="bi bi-plus-lg me-1" /> New post
          </Link>
        ) : (
          <Link to="/login" className="btn btn-outline-primary">
            Log in to post
          </Link>
        )}
      </div>

      <form className="row g-2 mb-4" onSubmit={handleSearch}>
        <div className="col-md-8 col-lg-6">
          <div className="input-group">
            <span className="input-group-text bg-white">
              <i className="bi bi-search" />
            </span>
            <input
              className="form-control"
              placeholder="Search posts by title or content..."
              value={queryInput}
              onChange={(event) => setQueryInput(event.target.value)}
            />
            <button className="btn btn-outline-primary" type="submit">
              Search
            </button>
            {query && (
              <button
                className="btn btn-outline-secondary"
                type="button"
                onClick={() => {
                  setQueryInput('');
                  setQuery('');
                  setPage(1);
                }}
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </form>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status" />
        </div>
      ) : posts.length === 0 ? (
        <EmptyState
          icon="bi-people"
          title={query ? 'No posts match your search' : 'No community posts yet'}
          text={query ? 'Try a different keyword.' : 'Start the first discussion about your area.'}
          action={
            user ? (
              <Link to="/community/new" className="btn btn-primary">
                Create a post
              </Link>
            ) : null
          }
        />
      ) : (
        <>
          <div className="d-flex flex-column gap-3">
            {posts.map((post) => (
              <article className="card border-0 community-card" key={post.id}>
                <div className="card-body p-4">
                  <div className="d-flex flex-wrap justify-content-between gap-2 mb-2">
                    <Link
                      to={`/community/${post.id}`}
                      className="h5 text-decoration-none mb-0"
                    >
                      {post.title}
                    </Link>
                    <span className="badge text-bg-light border align-self-start">
                      <i className="bi bi-chat-dots me-1" />
                      {post.commentCount} comment{post.commentCount === 1 ? '' : 's'}
                    </span>
                  </div>
                  <p className="text-secondary mb-3">{truncate(post.content, 240)}</p>
                  <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 small text-secondary">
                    <span>
                      <span className="avatar-circle avatar-sm me-2">
                        {post.author?.name?.charAt(0)?.toUpperCase() || 'U'}
                      </span>
                      {post.author?.name || 'User'} | {formatDate(post.createdAt)}
                    </span>
                    <Link to={`/community/${post.id}`} className="fw-semibold">
                      Read discussion <i className="bi bi-arrow-right ms-1" />
                    </Link>
                  </div>
                </div>
              </article>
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
