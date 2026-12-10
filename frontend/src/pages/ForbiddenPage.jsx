import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { roleHome } from '../utils/format';

export default function ForbiddenPage() {
  const { user } = useAuth();
  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-8 col-lg-6 text-center">
          <div className="error-code">403</div>
          <h1 className="h3 mb-2">This area is not available for your account</h1>
          <p className="text-secondary mb-4">
            Your role does not have permission to open this page. If you believe this is a
            mistake, contact an administrator.
          </p>
          <div className="d-flex flex-wrap justify-content-center gap-2">
            {user ? (
              <Link to={roleHome(user.role)} className="btn btn-primary">
                Go to my dashboard
              </Link>
            ) : (
              <Link to="/login" className="btn btn-primary">
                Log in
              </Link>
            )}
            <Link to="/" className="btn btn-outline-secondary">
              Back to home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
