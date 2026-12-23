import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="im-footer py-5 mt-5">
      <div className="container">
        <div className="row g-4">
          <div className="col-lg-4">
            <div className="d-flex align-items-center gap-2 mb-3">
              <span className="im-brand-badge">
                <i className="bi bi-film fs-5" />
              </span>
              <span className="brand-font fw-bold fs-4 text-white">
                I<span style={{ color: 'var(--im-accent)' }}>Movies</span>
              </span>
            </div>
            <p className="text-secondary small mb-3" style={{ maxWidth: 320 }}>
              A seamless online cinema platform for browsing films, picking showtimes, and reserving seats with
              real-time availability tracking.
            </p>
            <div className="d-flex align-items-center gap-2 small text-secondary">
              <span className="im-live-dot" />
              <span>Real-time WebSocket seat tracking enabled</span>
            </div>
          </div>

          <div className="col-6 col-lg-2 offset-lg-1">
            <h6 className="text-white fw-semibold mb-3">Explore</h6>
            <ul className="list-unstyled small d-flex flex-column gap-2">
              <li>
                <Link className="text-secondary text-decoration-none" to="/">
                  Home
                </Link>
              </li>
              <li>
                <Link className="text-secondary text-decoration-none" to="/movies?status=now_showing">
                  Now Showing
                </Link>
              </li>
              <li>
                <Link className="text-secondary text-decoration-none" to="/movies?status=coming_soon">
                  Coming Soon
                </Link>
              </li>
            </ul>
          </div>

          <div className="col-6 col-lg-2">
            <h6 className="text-white fw-semibold mb-3">Account</h6>
            <ul className="list-unstyled small d-flex flex-column gap-2">
              <li>
                <Link className="text-secondary text-decoration-none" to="/bookings">
                  My Bookings
                </Link>
              </li>
              <li>
                <Link className="text-secondary text-decoration-none" to="/profile">
                  Profile
                </Link>
              </li>
              <li>
                <Link className="text-secondary text-decoration-none" to="/login">
                  Sign In
                </Link>
              </li>
            </ul>
          </div>

          <div className="col-lg-3">
            <h6 className="text-white fw-semibold mb-3">Tech Stack</h6>
            <div className="d-flex flex-wrap gap-2">
              {['React.js', 'Bootstrap 5', 'Node.js', 'Express.js', 'MongoDB', 'JWT', 'Socket.IO'].map((tech) => (
                <span
                  key={tech}
                  className="badge rounded-pill fw-normal text-secondary border border-secondary-subtle px-2 py-1"
                  style={{ background: 'rgba(255,255,255,0.03)' }}
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>

        <hr className="border-secondary-subtle my-4" />
        <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center small text-secondary gap-2">
          <span>© {new Date().getFullYear()} IMovies Cinema Booking Platform.</span>
          <span>Built with the MERN stack &amp; real-time Socket.IO.</span>
        </div>
      </div>
    </footer>
  );
}
