import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatCurrency } from '../utils/format';

export default function ProfilePage() {
  const { user, refreshProfile } = useAuth();
  const { showToast } = useToast();
  const [stats, setStats] = useState(null);
  const [form, setForm] = useState({ name: '', phone: '', preferredCity: 'Mumbai' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const data = await refreshProfile();
        if (active && data) {
          setStats(data.stats);
          setForm({
            name: data.user.name || '',
            phone: data.user.phone || '',
            preferredCity: data.user.preferredCity || 'Mumbai'
          });
        }
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [refreshProfile, showToast]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/auth/me', form);
      await refreshProfile();
      showToast('Profile updated!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading profile..." />;

  return (
    <div className="container py-4">
      <div className="row g-4">
        <div className="col-lg-4">
          <div className="im-panel p-4 text-center">
            <div
              className="rounded-circle mx-auto d-flex align-items-center justify-content-center fw-bold text-white fs-2 mb-3"
              style={{
                width: 80,
                height: 80,
                background: 'linear-gradient(135deg, var(--im-accent), #881220)'
              }}
            >
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <h4 className="text-white fw-bold mb-1">{user?.name}</h4>
            <div className="small text-secondary mb-2">{user?.email}</div>
            <span className="badge rounded-pill border border-secondary-subtle text-uppercase px-3 py-1">
              {user?.role}
            </span>

            <hr className="border-secondary-subtle my-4" />

            <div className="row g-3 text-center tabular-nums">
              <div className="col-6">
                <div className="fs-4 fw-bold text-white">{stats?.confirmedBookings || 0}</div>
                <div className="small text-secondary">Active Tickets</div>
              </div>
              <div className="col-6">
                <div className="fs-4 fw-bold text-white">{stats?.totalSeats || 0}</div>
                <div className="small text-secondary">Seats Booked</div>
              </div>
              <div className="col-12">
                <div className="fs-5 fw-bold" style={{ color: 'var(--im-gold)' }}>
                  {formatCurrency(stats?.totalSpent || 0)}
                </div>
                <div className="small text-secondary">Total Spent</div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-8">
          <div className="im-panel p-4">
            <h4 className="text-white fw-bold mb-1">Account Settings</h4>
            <p className="text-secondary small mb-4">Keep your contact info and preferred cinema city up to date.</p>

            <form onSubmit={handleSave} className="d-flex flex-column gap-3">
              <div>
                <label className="form-label small text-secondary">Full Name</label>
                <input
                  type="text"
                  className="form-control im-input"
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  required
                />
              </div>
              <div>
                <label className="form-label small text-secondary">Email Address (read-only)</label>
                <input type="email" className="form-control im-input opacity-75" value={user?.email || ''} disabled />
              </div>
              <div className="row g-3">
                <div className="col-sm-6">
                  <label className="form-label small text-secondary">Phone Number</label>
                  <input
                    type="tel"
                    className="form-control im-input"
                    value={form.phone}
                    onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                  />
                </div>
                <div className="col-sm-6">
                  <label className="form-label small text-secondary">Preferred City</label>
                  <select
                    className="form-select im-input"
                    value={form.preferredCity}
                    onChange={(e) => setForm((p) => ({ ...p, preferredCity: e.target.value }))}
                  >
                    <option value="Mumbai">Mumbai</option>
                    <option value="Bengaluru">Bengaluru</option>
                    <option value="New Delhi">New Delhi</option>
                  </select>
                </div>
              </div>
              <div className="pt-2">
                <button type="submit" className="btn btn-im-primary px-4" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
