import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-8 col-lg-6 text-center">
          <div className="error-code">404</div>
          <h1 className="h3 mb-2">We could not find that page</h1>
          <p className="text-secondary mb-4">
            The link may be outdated, or the property or discussion may have been removed.
          </p>
          <div className="d-flex flex-wrap justify-content-center gap-2">
            <Link to="/" className="btn btn-primary">
              Back to home
            </Link>
            <Link to="/properties" className="btn btn-outline-secondary">
              Browse properties
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
