import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, getErrorMessage } from '../api/client';

export default function NewPostPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', content: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const { data } = await api.post('/posts', {
        title: form.title.trim(),
        content: form.content.trim(),
      });
      navigate(`/community/${data.id}`);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-4 py-lg-5">
      <nav aria-label="breadcrumb" className="mb-3">
        <ol className="breadcrumb small">
          <li className="breadcrumb-item">
            <Link to="/community">Community</Link>
          </li>
          <li className="breadcrumb-item active" aria-current="page">
            New post
          </li>
        </ol>
      </nav>

      <div className="row justify-content-center">
        <div className="col-lg-8">
          <div className="card border-0">
            <div className="card-body p-4 p-md-5">
              <span className="section-kicker">Start a discussion</span>
              <h1 className="h3 mb-4">Create a community post</h1>

              {error && <div className="alert alert-danger">{error}</div>}

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label" htmlFor="post-title">
                    Title
                  </label>
                  <input
                    id="post-title"
                    className="form-control form-control-lg"
                    required
                    minLength="3"
                    maxLength="150"
                    placeholder="e.g. Advice on renting near NUST"
                    value={form.title}
                    onChange={(event) => setForm({ ...form, title: event.target.value })}
                  />
                </div>
                <div className="mb-4">
                  <label className="form-label" htmlFor="post-content">
                    Content
                  </label>
                  <textarea
                    id="post-content"
                    className="form-control"
                    rows="8"
                    required
                    minLength="10"
                    maxLength="5000"
                    placeholder="Share your question or local information..."
                    value={form.content}
                    onChange={(event) => setForm({ ...form, content: event.target.value })}
                  />
                  <div className="form-text">{form.content.length}/5000 characters</div>
                </div>
                <div className="d-flex gap-2">
                  <button className="btn btn-primary" type="submit" disabled={submitting}>
                    {submitting ? 'Publishing...' : 'Publish post'}
                  </button>
                  <Link to="/community" className="btn btn-outline-secondary">
                    Cancel
                  </Link>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
