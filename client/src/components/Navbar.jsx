import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const CITIES = ['All', 'Mumbai', 'Bengaluru', 'New Delhi'];

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, selectedCity, changeCity, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar navbar-expand-lg sticky-top im-navbar py-2">
      <div className="container">
        <Link className="navbar-brand d-flex align-items-center gap-2 text-white fw-bold brand-font fs-4" to="/">
          <span className="im-brand-badge">
            <i className="bi bi-film fs-5" />
          </span>
          <span>
            I<span style={{ color: 'var(--im-accent)' }}>Movies</span>
          </span>
        </Link>

        <button
          className="navbar-toggler border-0 text-white"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#imoviesNav"
          aria-controls="imoviesNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <i className="bi bi-list fs-2" />
        </button>

        <div className="collapse navbar-collapse" id="imoviesNav">
          <ul className="navbar-nav me-auto ms-lg-4 gap-lg-1 my-2 my-lg-0">
            <li className="nav-item">
              <NavLink className="nav-link im-nav-link" to="/" end>
                Home
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link im-nav-link" to="/movies">
                Movies
              </NavLink>
            </li>
            {isAuthenticated && (
              <li className="nav-item">
                <NavLink className="nav-link im-nav-link" to="/bookings">
                  My Bookings
                </NavLink>
              </li>
            )}
            {isAdmin && (
              <li className="nav-item">
                <NavLink className="nav-link im-nav-link" to="/admin">
                  <i className="bi bi-speedometer2 me-1" />
                  Admin
                </NavLink>
              </li>
            )}
          </ul>

          <div className="d-flex flex-column flex-lg-row align-items-lg-center gap-2">
            {/* City selector */}
            <div className="dropdown">
              <button
                className="btn btn-sm btn-im-ghost dropdown-toggle d-flex align-items-center gap-2"
                type="button"
                data-bs-toggle="dropdown"
                aria-expanded="false"
              >
                <i className="bi bi-geo-alt-fill" style={{ color: 'var(--im-accent)' }} />
                <span>{selectedCity === 'All' ? 'All Cities' : selectedCity}</span>
              </button>
              <ul className="dropdown-menu dropdown-menu-end dropdown-menu-dark border-secondary-subtle shadow">
                {CITIES.map((city) => (
                  <li key={city}>
                    <button
                      type="button"
                      className={`dropdown-item ${selectedCity === city ? 'active' : ''}`}
                      onClick={() => changeCity(city)}
                    >
                      {city === 'All' ? 'All Cities' : city}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {isAuthenticated ? (
              <div className="dropdown">
                <button
                  className="btn btn-sm btn-im-ghost dropdown-toggle d-flex align-items-center gap-2"
                  type="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  <span
                    className="rounded-circle d-inline-flex align-items-center justify-content-center fw-bold text-white"
                    style={{
                      width: 24,
                      height: 24,
                      fontSize: '0.75rem',
                      background: 'linear-gradient(135deg, var(--im-accent), #8f1422)'
                    }}
                  >
                    {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                  </span>
                  <span className="text-truncate" style={{ maxWidth: 120 }}>
                    {user?.name?.split(' ')[0]}
                  </span>
                </button>
                <ul className="dropdown-menu dropdown-menu-end dropdown-menu-dark border-secondary-subtle shadow">
                  <li className="px-3 py-2 border-bottom border-secondary-subtle">
                    <div className="fw-semibold small text-white">{user?.name}</div>
                    <div className="text-secondary" style={{ fontSize: '0.76rem' }}>
                      {user?.email}
                    </div>
                  </li>
                  <li>
                    <Link className="dropdown-item" to="/bookings">
                      <i className="bi bi-ticket-perforated me-2" />
                      My Bookings
                    </Link>
                  </li>
                  <li>
                    <Link className="dropdown-item" to="/profile">
                      <i className="bi bi-person me-2" />
                      Profile
                    </Link>
                  </li>
                  {isAdmin && (
                    <li>
                      <Link className="dropdown-item" to="/admin">
                        <i className="bi bi-shield-check me-2" />
                        Admin Dashboard
                      </Link>
                    </li>
                  )}
                  <li>
                    <hr className="dropdown-divider" />
                  </li>
                  <li>
                    <button type="button" className="dropdown-item text-danger" onClick={handleLogout}>
                      <i className="bi bi-box-arrow-right me-2" />
                      Sign Out
                    </button>
                  </li>
                </ul>
              </div>
            ) : (
              <div className="d-flex gap-2">
                <Link className="btn btn-sm btn-im-ghost" to="/login">
                  Sign In
                </Link>
                <Link className="btn btn-sm btn-im-primary" to="/register">
                  Join Free
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
