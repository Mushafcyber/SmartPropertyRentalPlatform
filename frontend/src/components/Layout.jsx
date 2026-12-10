import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { titleCase } from '../utils/format';

function navClass({ isActive }) {
  return `nav-link${isActive ? ' active' : ''}`;
}

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    let active = true;
    if (!user) {
      setUnread(0);
      return undefined;
    }
    api
      .get('/notifications?limit=100')
      .then(({ data }) => {
        if (active) {
          setUnread((data.data || []).filter((item) => !item.isRead).length);
        }
      })
      .catch(() => {
        if (active) setUnread(0);
      });
    return () => {
      active = false;
    };
  }, [user, location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/');
    const collapse = document.getElementById('mainNav');
    if (collapse?.classList.contains('show')) {
      collapse.classList.remove('show');
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <nav className="navbar navbar-expand-xl navbar-dark app-navbar sticky-top">
        <div className="container">
          <Link className="navbar-brand d-flex align-items-center gap-2" to="/">
            <span className="brand-mark">
              <i className="bi bi-house-door-fill" />
            </span>
            <span>
              Smart<span className="text-warning">Rent</span>
            </span>
          </Link>
          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#mainNav"
            aria-controls="mainNav"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon" />
          </button>

          <div className="collapse navbar-collapse" id="mainNav">
            <ul className="navbar-nav me-auto mb-2 mb-lg-0">
              <li className="nav-item">
                <NavLink className={navClass} to="/" end>
                  Home
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className={navClass} to="/properties">
                  Properties
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className={navClass} to="/community">
                  Community
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className={navClass} to="/compare">
                  Compare
                </NavLink>
              </li>

              {user?.role === 'tenant' && (
                <>
                  <li className="nav-item">
                    <NavLink className={navClass} to="/recommendations">
                      For You
                    </NavLink>
                  </li>
                  <li className="nav-item">
                    <NavLink className={navClass} to="/favourites">
                      Favourites
                    </NavLink>
                  </li>
                  <li className="nav-item">
                    <NavLink className={navClass} to="/enquiries">
                      My Enquiries
                    </NavLink>
                  </li>
                </>
              )}

              {user?.role === 'owner' && (
                <>
                  <li className="nav-item">
                    <NavLink className={navClass} to="/owner" end>
                      Dashboard
                    </NavLink>
                  </li>
                  <li className="nav-item">
                    <NavLink className={navClass} to="/owner/properties">
                      My Listings
                    </NavLink>
                  </li>
                  <li className="nav-item">
                    <NavLink className={navClass} to="/owner/enquiries">
                      Received Enquiries
                    </NavLink>
                  </li>
                </>
              )}

              {user?.role === 'admin' && (
                <li className="nav-item">
                  <NavLink className={navClass} to="/admin">
                    Admin Console
                  </NavLink>
                </li>
              )}
            </ul>

            <ul className="navbar-nav align-items-lg-center gap-lg-2">
              {user ? (
                <>
                  <li className="nav-item">
                    <NavLink
                      className="nav-link position-relative"
                      to="/notifications"
                      aria-label="Notifications"
                    >
                      <i className="bi bi-bell fs-5" />
                      {unread > 0 && (
                        <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-warning text-dark">
                          {unread > 99 ? '99+' : unread}
                        </span>
                      )}
                    </NavLink>
                  </li>
                  <li className="nav-item dropdown">
                    <button
                      className="btn btn-sm btn-outline-light dropdown-toggle d-flex align-items-center gap-2"
                      type="button"
                      data-bs-toggle="dropdown"
                      aria-expanded="false"
                    >
                      <span className="avatar-circle">
                        {user.name?.charAt(0)?.toUpperCase() || 'U'}
                      </span>
                      <span className="d-none d-lg-inline">{user.name}</span>
                    </button>
                    <ul className="dropdown-menu dropdown-menu-end shadow">
                      <li className="px-3 py-2">
                        <div className="fw-semibold">{user.name}</div>
                        <div className="small text-secondary">{user.email}</div>
                        <span className="badge text-bg-light border mt-1">
                          {titleCase(user.role)}
                        </span>
                      </li>
                      <li>
                        <hr className="dropdown-divider" />
                      </li>
                      <li>
                        <Link className="dropdown-item" to="/profile">
                          <i className="bi bi-person me-2" /> My profile
                        </Link>
                      </li>
                      <li>
                        <Link className="dropdown-item" to="/notifications">
                          <i className="bi bi-bell me-2" /> Notifications
                        </Link>
                      </li>
                      <li>
                        <button className="dropdown-item text-danger" type="button" onClick={handleLogout}>
                          <i className="bi bi-box-arrow-right me-2" /> Log out
                        </button>
                      </li>
                    </ul>
                  </li>
                </>
              ) : (
                <>
                  <li className="nav-item">
                    <NavLink className={navClass} to="/login">
                      Log in
                    </NavLink>
                  </li>
                  <li className="nav-item">
                    <Link className="btn btn-sm btn-warning fw-semibold" to="/register">
                      Create account
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>
      </nav>

      <main className="flex-grow-1">
        <Outlet />
      </main>

      <footer className="app-footer mt-5">
        <div className="container py-4">
          <div className="row g-3 align-items-center">
            <div className="col-md-8">
              <div className="fw-semibold text-white">
                Smart Property Rental and Community Platform
              </div>
              <div className="small text-white-50">
                CS-301L Full Stack Web Development Lab - Air University Islamabad
              </div>
            </div>
            <div className="col-md-4 text-md-end small text-white-50">
              React 18 | NestJS 10 | PostgreSQL | TypeORM
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
