import { useEffect, useState } from 'react';
import { api, getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import { formatDate, titleCase } from '../utils/format';
import {
  normalizeName,
  validateEmail,
  validateName,
  validatePassword,
} from '../utils/validation';

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [profile, setProfile] = useState({ name: user?.name || '', email: user?.email || '' });
  const [profileError, setProfileError] = useState('');
  const [profileFieldErrors, setProfileFieldErrors] = useState({ name: '', email: '' });
  const [profileTouched, setProfileTouched] = useState({ name: false, email: false });
  const [profileSuccess, setProfileSuccess] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    if (user) {
      setProfile({ name: user.name, email: user.email });
    }
  }, [user]);

  const validateProfileField = (field, values) =>
    field === 'name' ? validateName(values.name) : validateEmail(values.email);

  const updateProfileField = (field, value) => {
    const values = { ...profile, [field]: value };
    setProfile(values);
    setProfileFieldErrors((current) => ({
      ...current,
      [field]: profileTouched[field] ? validateProfileField(field, values) : '',
    }));
  };

  const handleProfileBlur = (field, value) => {
    const values = { ...profile, [field]: value };
    setProfile(values);
    setProfileTouched((current) => ({ ...current, [field]: true }));
    setProfileFieldErrors((current) => ({
      ...current,
      [field]: validateProfileField(field, values),
    }));
  };

  const saveProfile = async (event) => {
    event.preventDefault();
    setProfileError('');
    setProfileSuccess('');
    const nameError = validateName(profile.name);
    const emailError = validateEmail(profile.email);
    setProfileTouched({ name: true, email: true });
    setProfileFieldErrors({ name: nameError, email: emailError });
    if (nameError || emailError) {
      return;
    }

    setSavingProfile(true);
    try {
      await api.patch('/users/profile', {
        name: normalizeName(profile.name),
        email: profile.email.trim(),
      });
      await refreshUser();
      setProfileSuccess('Profile updated successfully.');
    } catch (err) {
      setProfileError(getErrorMessage(err));
    } finally {
      setSavingProfile(false);
    }
  };

  const changePassword = async (event) => {
    event.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');
    if (!passwords.currentPassword) {
      setPasswordError('Current password is required.');
      return;
    }
    const passwordError = validatePassword(passwords.newPassword, 'New password');
    if (passwordError) {
      setPasswordError(passwordError);
      return;
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }
    setSavingPassword(true);
    try {
      await api.patch('/users/profile', {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setPasswordSuccess('Password changed successfully.');
    } catch (err) {
      setPasswordError(getErrorMessage(err));
    } finally {
      setSavingPassword(false);
    }
  };

  if (!user) return null;

  return (
    <div className="container py-4 py-lg-5">
      <div className="mb-4">
        <span className="section-kicker">Account</span>
        <h1 className="h2 mb-0">My profile</h1>
      </div>

      <div className="row g-4">
        <div className="col-lg-4">
          <div className="card border-0">
            <div className="card-body p-4 text-center">
              <div className="avatar-circle avatar-xl mx-auto mb-3">
                {user.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <h2 className="h5 mb-1">{user.name}</h2>
              <p className="small text-secondary mb-2">{user.email}</p>
              <StatusBadge status={user.role} />
              <hr />
              <div className="small text-secondary">
                <div className="d-flex justify-content-between mb-1">
                  <span>Account type</span>
                  <span className="text-capitalize">{titleCase(user.role)}</span>
                </div>
                <div className="d-flex justify-content-between mb-1">
                  <span>Member since</span>
                  <span>{formatDate(user.createdAt)}</span>
                </div>
                <div className="d-flex justify-content-between">
                  <span>Status</span>
                  <span>{user.isActive ? 'Active' : 'Inactive'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-8">
          <div className="card border-0">
            <div className="card-body p-4">
              <h2 className="h6 mb-3">Profile information</h2>
              {profileError && <div className="alert alert-danger py-2">{profileError}</div>}
              {profileSuccess && <div className="alert alert-success py-2">{profileSuccess}</div>}
              <form onSubmit={saveProfile}>
                <div className="row g-3 mb-3">
                  <div className="col-sm-6">
                    <label className="form-label" htmlFor="profile-name">
                      Full name
                    </label>
                    <input
                      id="profile-name"
                      className={`form-control ${profileFieldErrors.name ? 'is-invalid' : ''}`}
                      required
                      minLength="2"
                      maxLength="100"
                      value={profile.name}
                      onChange={(event) => updateProfileField('name', event.target.value)}
                      onBlur={(event) => handleProfileBlur('name', event.target.value)}
                      aria-invalid={Boolean(profileFieldErrors.name)}
                      aria-describedby={profileFieldErrors.name ? 'profile-name-error' : undefined}
                    />
                    {profileFieldErrors.name && (
                      <div id="profile-name-error" className="invalid-feedback d-block">
                        {profileFieldErrors.name}
                      </div>
                    )}
                  </div>
                  <div className="col-sm-6">
                    <label className="form-label" htmlFor="profile-email">
                      Email address
                    </label>
                    <input
                      id="profile-email"
                      type="email"
                      className={`form-control ${profileFieldErrors.email ? 'is-invalid' : ''}`}
                      required
                      maxLength="150"
                      value={profile.email}
                      onChange={(event) => updateProfileField('email', event.target.value)}
                      onBlur={(event) => handleProfileBlur('email', event.target.value)}
                      aria-invalid={Boolean(profileFieldErrors.email)}
                      aria-describedby={
                        profileFieldErrors.email ? 'profile-email-error' : undefined
                      }
                    />
                    {profileFieldErrors.email && (
                      <div id="profile-email-error" className="invalid-feedback d-block">
                        {profileFieldErrors.email}
                      </div>
                    )}
                  </div>
                </div>
                <button className="btn btn-primary" type="submit" disabled={savingProfile}>
                  {savingProfile ? 'Saving...' : 'Save profile'}
                </button>
              </form>
            </div>
          </div>

          <div className="card border-0 mt-4">
            <div className="card-body p-4">
              <h2 className="h6 mb-3">Change password</h2>
              {passwordError && <div className="alert alert-danger py-2">{passwordError}</div>}
              {passwordSuccess && <div className="alert alert-success py-2">{passwordSuccess}</div>}
              <form onSubmit={changePassword}>
                <div className="row g-3 mb-3">
                  <div className="col-md-4">
                    <label className="form-label" htmlFor="currentPassword">
                      Current password
                    </label>
                    <input
                      id="currentPassword"
                      type="password"
                      className="form-control"
                      required
                      maxLength="72"
                      autoComplete="current-password"
                      value={passwords.currentPassword}
                      onChange={(event) =>
                        setPasswords({ ...passwords, currentPassword: event.target.value })
                      }
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label" htmlFor="newPassword">
                      New password
                    </label>
                    <input
                      id="newPassword"
                      type="password"
                      className="form-control"
                      required
                      minLength="6"
                      maxLength="72"
                      autoComplete="new-password"
                      value={passwords.newPassword}
                      onChange={(event) =>
                        setPasswords({ ...passwords, newPassword: event.target.value })
                      }
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label" htmlFor="confirmNewPassword">
                      Confirm new password
                    </label>
                    <input
                      id="confirmNewPassword"
                      type="password"
                      className="form-control"
                      required
                      minLength="6"
                      maxLength="72"
                      autoComplete="new-password"
                      value={passwords.confirmPassword}
                      onChange={(event) =>
                        setPasswords({ ...passwords, confirmPassword: event.target.value })
                      }
                    />
                  </div>
                </div>
                <button className="btn btn-outline-primary" type="submit" disabled={savingPassword}>
                  {savingPassword ? 'Updating...' : 'Update password'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
