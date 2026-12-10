import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { roleHome } from '../utils/format';
import { validateEmail, validatePassword } from '../utils/validation';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [touched, setTouched] = useState({ email: false, password: false });
  const [submitting, setSubmitting] = useState(false);

  const validateField = (field, values) =>
    field === 'email' ? validateEmail(values.email) : validatePassword(values.password);

  const updateField = (field, value) => {
    const values = { ...form, [field]: value };
    setForm(values);
    setFieldErrors((current) => ({
      ...current,
      [field]: touched[field] ? validateField(field, values) : '',
    }));
  };

  const handleBlur = (field, value) => {
    const values = { ...form, [field]: value };
    setForm(values);
    setTouched((current) => ({ ...current, [field]: true }));
    setFieldErrors((current) => ({
      ...current,
      [field]: validateField(field, values),
    }));
  };

  const validateForm = (values) => {
    setTouched({ email: true, password: true });
    const next = {
      email: validateField('email', values),
      password: validateField('password', values),
    };
    setFieldErrors(next);
    return !next.email && !next.password;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    // Read the DOM values as well as React state: password managers can
    // autofill the fields without firing React's change events.
    const elements = event.currentTarget.elements;
    const values = {
      email: elements.email.value,
      password: elements.password.value,
    };
    setForm(values);
    if (!validateForm(values)) return;

    setSubmitting(true);
    try {
      const user = await login(values.email.trim(), values.password);
      const destination = location.state?.from || roleHome(user.role);
      navigate(destination, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-md-9 col-lg-7 col-xl-5">
            <div className="card auth-card border-0">
              <div className="card-body p-4 p-md-5">
                <span className="section-kicker">Welcome back</span>
                <h1 className="h3 mb-2">Log in to SmartRent</h1>
                <p className="text-secondary small mb-4">
                  Tenants, owners and administrators use the same secure login.
                </p>

                {error && <div className="alert alert-danger py-2">{error}</div>}

                <form onSubmit={handleSubmit} noValidate>
                  <div className="mb-3">
                    <label className="form-label" htmlFor="email">
                      Email address
                    </label>
                    <input
                      id="email"
                      type="email"
                      className={`form-control form-control-lg ${fieldErrors.email ? 'is-invalid' : ''}`}
                      autoComplete="email"
                      maxLength="150"
                      required
                      value={form.email}
                      onChange={(event) => updateField('email', event.target.value)}
                      onBlur={(event) => handleBlur('email', event.target.value)}
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby={fieldErrors.email ? 'email-error' : undefined}
                    />
                    {fieldErrors.email && (
                      <div id="email-error" className="invalid-feedback d-block">
                        {fieldErrors.email}
                      </div>
                    )}
                  </div>
                  <div className="mb-4">
                    <label className="form-label" htmlFor="password">
                      Password
                    </label>
                    <input
                      id="password"
                      type="password"
                      className={`form-control form-control-lg ${fieldErrors.password ? 'is-invalid' : ''}`}
                      autoComplete="current-password"
                      required
                      minLength="6"
                      maxLength="72"
                      value={form.password}
                      onChange={(event) => updateField('password', event.target.value)}
                      onBlur={(event) => handleBlur('password', event.target.value)}
                      aria-invalid={Boolean(fieldErrors.password)}
                      aria-describedby={fieldErrors.password ? 'password-error' : undefined}
                    />
                    {fieldErrors.password && (
                      <div id="password-error" className="invalid-feedback d-block">
                        {fieldErrors.password}
                      </div>
                    )}
                  </div>
                  <button className="btn btn-primary btn-lg w-100" type="submit" disabled={submitting}>
                    {submitting ? 'Logging in...' : 'Log in'}
                  </button>
                </form>

                <p className="text-center small text-secondary mt-4 mb-0">
                  New here?{' '}
                  <Link to="/register" className="fw-semibold">
                    Create an account
                  </Link>
                </p>

                <div className="demo-box mt-4">
                  <div className="small fw-semibold mb-1">
                    <i className="bi bi-info-circle me-1" /> Seed accounts for demonstration
                  </div>
                  <div className="small text-secondary">
                    tenant@rental.test / Tenant@123
                    <br />
                    owner@rental.test / Owner@123
                    <br />
                    admin@rental.test / Admin@123
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
