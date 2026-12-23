import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data = await login(email, password);
      showToast(data.message || 'Signed in!', 'success');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-7 col-lg-5">
          <div className="im-panel p-4 p-md-5 shadow-lg">
            <div className="text-center mb-4">
              <span className="im-brand-badge mb-3">
                <i className="bi bi-film fs-5" />
              </span>
              <h2 className="fw-bold text-white mb-1">Welcome Back</h2>
              <p className="text-secondary small mb-0">Sign in to manage bookings and reserve seats live</p>
            </div>

            {error && (
              <div className="alert alert-danger py-2 small" role="alert">
                <i className="bi bi-exclamation-circle me-2" />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
              <div>
                <label className="form-label small text-secondary">Email Address</label>
                <input
                  type="email"
                  className="form-control im-input"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="form-label small text-secondary">Password</label>
                <input
                  type="password"
                  className="form-control im-input"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="btn btn-im-primary w-100 py-2 mt-2" disabled={submitting}>
                {submitting ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            {/* Quick demo helpers */}
            <div className="mt-4 pt-3 border-top border-secondary-subtle">
              <div className="small text-secondary text-center mb-2">Quick Demo Credentials</div>
              <div className="d-flex gap-2">
                <button
                  type="button"
                  className="btn btn-sm btn-im-ghost flex-grow-1"
                  onClick={() => fillDemo('demo@imovies.com', 'Demo@123')}
                >
                  <i className="bi bi-person me-1" /> Demo User
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-im-ghost flex-grow-1"
                  onClick={() => fillDemo('admin@imovies.com', 'Admin@123')}
                >
                  <i className="bi bi-shield-lock me-1" /> Admin
                </button>
              </div>
            </div>

            <div className="text-center small text-secondary mt-4">
              New to IMovies?{' '}
              <Link to="/register" className="text-white fw-semibold text-decoration-none">
                Create an account
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
