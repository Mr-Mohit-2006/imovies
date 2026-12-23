import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    preferredCity: 'Mumbai',
    password: '',
    confirmPassword: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name: form.name,
        email: form.email,
        phone: form.phone,
        preferredCity: form.preferredCity,
        password: form.password
      });
      showToast('Account created! Welcome to IMovies.', 'success');
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-8 col-lg-5">
          <div className="im-panel p-4 p-md-5 shadow-lg">
            <div className="text-center mb-4">
              <span className="im-brand-badge mb-3">
                <i className="bi bi-stars fs-5" />
              </span>
              <h2 className="fw-bold text-white mb-1">Create Account</h2>
              <p className="text-secondary small mb-0">Join IMovies for instant real-time ticket reservations</p>
            </div>

            {error && (
              <div className="alert alert-danger py-2 small" role="alert">
                <i className="bi bi-exclamation-circle me-2" />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
              <div>
                <label className="form-label small text-secondary">Full Name</label>
                <input
                  type="text"
                  name="name"
                  className="form-control im-input"
                  placeholder="Enter your full name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label className="form-label small text-secondary">Email Address</label>
                <input
                  type="email"
                  name="email"
                  className="form-control im-input"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="row g-2">
                <div className="col-sm-6">
                  <label className="form-label small text-secondary">Phone (optional)</label>
                  <input
                    type="tel"
                    name="phone"
                    className="form-control im-input"
                    placeholder="+91 98765 43210"
                    value={form.phone}
                    onChange={handleChange}
                  />
                </div>
                <div className="col-sm-6">
                  <label className="form-label small text-secondary">Preferred City</label>
                  <select
                    name="preferredCity"
                    className="form-select im-input"
                    value={form.preferredCity}
                    onChange={handleChange}
                  >
                    <option value="Mumbai">Mumbai</option>
                    <option value="Bengaluru">Bengaluru</option>
                    <option value="New Delhi">New Delhi</option>
                  </select>
                </div>
              </div>

              <div className="row g-2">
                <div className="col-sm-6">
                  <label className="form-label small text-secondary">Password</label>
                  <input
                    type="password"
                    name="password"
                    className="form-control im-input"
                    placeholder="Min. 6 characters"
                    minLength={6}
                    value={form.password}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="col-sm-6">
                  <label className="form-label small text-secondary">Confirm Password</label>
                  <input
                    type="password"
                    name="confirmPassword"
                    className="form-control im-input"
                    placeholder="Re-enter password"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-im-primary w-100 py-2 mt-2" disabled={submitting}>
                {submitting ? 'Creating account...' : 'Create Free Account'}
              </button>
            </form>

            <div className="text-center small text-secondary mt-4">
              Already have an account?{' '}
              <Link to="/login" className="text-white fw-semibold text-decoration-none">
                Sign in
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
