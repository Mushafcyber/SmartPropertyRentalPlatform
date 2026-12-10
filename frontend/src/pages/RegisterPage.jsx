import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { roleHome } from '../utils/format';
import {
  normalizeName,
  validateEmail,
  validateName,
  validatePassword,
} from '../utils/validation';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'tenant',
  });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [touched, setTouched] = useState({
    name: false,
    email: false,
    password: false,
    confirmPassword: false,
  });
  const [submitting, setSubmitting] = useState(false);

  const validateField = (field, values) => {
    switch (field) {
      case 'name':
        return validateName(values.name);
      case 'email':
        return validateEmail(values.email);
      case 'password':
        return validatePassword(values.password);
      case 'confirmPassword':
        if (!values.confirmPassword) return 'Please confirm your password.';
        if (values.password !== values.confirmPassword) return 'Passwords do not match.';
        return '';
      default:
        return '';
    }
  };

  const updateField = (field, value) => {
    const values = { ...form, [field]: value };
    setForm(values);
    setFieldErrors((current) => {
      const next = {
        ...current,
        [field]: touched[field] ? validateField(field, values) : '',
      };
      // Keep the confirmation message in sync while either password changes.
      if (field === 'password' && touched.confirmPassword) {
        next.confirmPassword = validateField('confirmPassword', values);
      }
      if (field === 'confirmPassword' && touched.password) {
        next.password = validateField('password', values);
      }
      return next;
    });
  };

  const handleBlur = (field, value) => {
    const values = { ...form, [field]: value };
    setForm(values);
    setTouched((current) => ({ ...current, [field]: true }));
    setFieldErrors((current) => {
      const next = {
        ...current,
        [field]: validateField(field, values),
      };
      if (field === 'password' && touched.confirmPassword) {
        next.confirmPassword = validateField('confirmPassword', values);
      }
      return next;
    });
  };

  const validateForm = (values) => {
    setTouched({
      name: true,
      email: true,
      password: true,
      confirmPassword: true,
    });
    const next = {
      name: validateField('name', values),
      email: validateField('email', values),
      password: validateField('password', values),
      confirmPassword: validateField('confirmPassword', values),
    };
    setFieldErrors(next);
    return !next.name && !next.email && !next.password && !next.confirmPassword;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    // Password managers may autofill without firing React change events.
    const elements = event.currentTarget.elements;
    const values = {
      name: elements.name.value,
      email: elements.email.value,
      password: elements.password.value,
      confirmPassword: elements.confirmPassword.value,
    };
    setForm((current) => ({ ...current, ...values }));
    if (!validateForm(values)) return;

    setSubmitting(true);
    try {
      const user = await register({
        name: normalizeName(values.name),
        email: values.email.trim(),
        password: values.password,
        role: form.role,
      });
      navigate(roleHome(user.role), { replace: true });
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
          <div className="col-md-10 col-lg-8 col-xl-6">
            <div className="card auth-card border-0">
              <div className="card-body p-4 p-md-5">
                <span className="section-kicker">Join the platform</span>
                <h1 className="h3 mb-2">Create your account</h1>
                <p className="text-secondary small mb-4">
                  Choose a tenant account to search and enquire, or an owner account to publish
                  listings. Administrator accounts are provisioned by the seed script only.
                </p>

                {error && <div className="alert alert-danger py-2">{error}</div>}

                <form onSubmit={handleSubmit} noValidate>
                  <div className="mb-3">
                    <label className="form-label" htmlFor="name">
                      Full name
                    </label>
                    <input
                      id="name"
                      className={`form-control ${fieldErrors.name ? 'is-invalid' : ''}`}
                      required
                      minLength="2"
                      maxLength="100"
                      value={form.name}
                      onChange={(event) => updateField('name', event.target.value)}
                      onBlur={(event) => handleBlur('name', event.target.value)}
                      aria-invalid={Boolean(fieldErrors.name)}
                      aria-describedby={fieldErrors.name ? 'name-error' : undefined}
                    />
                    {fieldErrors.name && (
                      <div id="name-error" className="invalid-feedback d-block">
                        {fieldErrors.name}
                      </div>
                    )}
                  </div>
                  <div className="mb-3">
                    <label className="form-label" htmlFor="email">
                      Email address
                    </label>
                    <input
                      id="email"
                      type="email"
                      className={`form-control ${fieldErrors.email ? 'is-invalid' : ''}`}
                      autoComplete="email"
                      maxLength="150"
                      required
                      value={form.email}
                      onChange={(event) => updateField('email', event.target.value)}
                      onBlur={(event) => handleBlur('email', event.target.value)}
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby={fieldErrors.email ? 'register-email-error' : undefined}
                    />
                    {fieldErrors.email && (
                      <div id="register-email-error" className="invalid-feedback d-block">
                        {fieldErrors.email}
                      </div>
                    )}
                  </div>

                  <div className="mb-3">
                    <span className="form-label d-block">I want to join as</span>
                    <div className="row g-2">
                      <div className="col-6">
                        <button
                          type="button"
                          className={`role-choice w-100 ${form.role === 'tenant' ? 'active' : ''}`}
                          onClick={() => setForm({ ...form, role: 'tenant' })}
                        >
                          <i className="bi bi-search" />
                          <span className="fw-semibold">Tenant</span>
                          <span className="small text-secondary">Search &amp; enquire</span>
                        </button>
                      </div>
                      <div className="col-6">
                        <button
                          type="button"
                          className={`role-choice w-100 ${form.role === 'owner' ? 'active' : ''}`}
                          onClick={() => setForm({ ...form, role: 'owner' })}
                        >
                          <i className="bi bi-house-add" />
                          <span className="fw-semibold">Owner</span>
                          <span className="small text-secondary">List properties</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="row g-3 mb-4">
                    <div className="col-sm-6">
                      <label className="form-label" htmlFor="password">
                        Password
                      </label>
                      <input
                        id="password"
                        type="password"
                        className={`form-control ${fieldErrors.password ? 'is-invalid' : ''}`}
                        autoComplete="new-password"
                        required
                        minLength="6"
                        maxLength="72"
                        value={form.password}
                        onChange={(event) => updateField('password', event.target.value)}
                        onBlur={(event) => handleBlur('password', event.target.value)}
                        aria-invalid={Boolean(fieldErrors.password)}
                        aria-describedby={
                          fieldErrors.password ? 'register-password-error' : undefined
                        }
                      />
                      {fieldErrors.password && (
                        <div id="register-password-error" className="invalid-feedback d-block">
                          {fieldErrors.password}
                        </div>
                      )}
                    </div>
                    <div className="col-sm-6">
                      <label className="form-label" htmlFor="confirmPassword">
                        Confirm password
                      </label>
                      <input
                        id="confirmPassword"
                        type="password"
                        className={`form-control ${fieldErrors.confirmPassword ? 'is-invalid' : ''}`}
                        autoComplete="new-password"
                        required
                        minLength="6"
                        maxLength="72"
                        value={form.confirmPassword}
                        onChange={(event) => updateField('confirmPassword', event.target.value)}
                        onBlur={(event) => handleBlur('confirmPassword', event.target.value)}
                        aria-invalid={Boolean(fieldErrors.confirmPassword)}
                        aria-describedby={
                          fieldErrors.confirmPassword ? 'confirm-password-error' : undefined
                        }
                      />
                      {fieldErrors.confirmPassword && (
                        <div id="confirm-password-error" className="invalid-feedback d-block">
                          {fieldErrors.confirmPassword}
                        </div>
                      )}
                    </div>
                  </div>

                  <button className="btn btn-primary btn-lg w-100" type="submit" disabled={submitting}>
                    {submitting ? 'Creating account...' : 'Create account'}
                  </button>
                </form>

                <p className="text-center small text-secondary mt-4 mb-0">
                  Already registered?{' '}
                  <Link to="/login" className="fw-semibold">
                    Log in
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
