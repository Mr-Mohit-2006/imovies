import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatCurrency, formatShowDate, formatTime12h } from '../utils/format';

export default function AdminPage() {
  const { showToast } = useToast();
  const [stats, setStats] = useState(null);
  const [recentBookings, setRecentBookings] = useState([]);
  const [movies, setMovies] = useState([]);
  const [theaters, setTheaters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  const [newMovie, setNewMovie] = useState({
    title: '',
    tagline: '',
    description: '',
    genres: 'Drama, Thriller',
    language: 'English',
    durationMins: 120,
    rating: 8.0,
    ageRating: 'UA',
    releaseDate: new Date().toISOString().slice(0, 10),
    posterUrl: '/images/stellar-drift.jpg',
    director: '',
    formats: '2D, IMAX',
    status: 'now_showing'
  });

  const [newShow, setNewShow] = useState({
    movieId: '',
    theaterId: '',
    date: new Date().toISOString().slice(0, 10),
    time: '19:30',
    screenName: 'Audi 1 - IMAX',
    format: 'IMAX'
  });

  const loadAll = async () => {
    setLoading(true);
    try {
      const [dashRes, movRes, thRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/movies'),
        api.get('/theaters')
      ]);
      setStats(dashRes.data.stats);
      setRecentBookings(dashRes.data.recentBookings || []);
      const movs = movRes.data.movies || [];
      const ths = thRes.data.theaters || [];
      setMovies(movs);
      setTheaters(ths);
      setNewShow((prev) => ({
        ...prev,
        movieId: prev.movieId || movs[0]?._id || '',
        theaterId: prev.theaterId || ths[0]?._id || ''
      }));
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleCreateMovie = async (e) => {
    e.preventDefault();
    try {
      await api.post('/movies', {
        ...newMovie,
        durationMins: Number(newMovie.durationMins),
        rating: Number(newMovie.rating),
        backdropUrl: newMovie.posterUrl
      });
      showToast('Movie added successfully!', 'success');
      setNewMovie((p) => ({ ...p, title: '', tagline: '', description: '', director: '' }));
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteMovie = async (id, title) => {
    if (!window.confirm(`Remove "${title}" and all its showtimes?`)) return;
    try {
      await api.delete(`/movies/${id}`);
      showToast(`Removed "${title}"`, 'success');
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCreateShowtime = async (e) => {
    e.preventDefault();
    try {
      await api.post('/showtimes', newShow);
      showToast('Showtime scheduled!', 'success');
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) return <LoadingSpinner text="Loading admin dashboard..." />;

  const kpis = [
    { label: 'Gross Revenue', value: formatCurrency(stats?.revenue || 0), icon: 'bi-currency-rupee', color: 'var(--im-emerald)' },
    { label: 'Tickets Sold', value: stats?.ticketsSold || 0, icon: 'bi-ticket-perforated', color: 'var(--im-gold)' },
    { label: 'Movies Listed', value: stats?.totalMovies || 0, icon: 'bi-film', color: 'var(--im-cyan)' },
    { label: 'Active Showtimes', value: stats?.totalShowtimes || 0, icon: 'bi-calendar-check', color: 'var(--im-accent)' }
  ];

  return (
    <div className="container py-4">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-4">
        <div>
          <h1 className="fw-bold text-white mb-1">Admin Control Panel</h1>
          <p className="text-secondary mb-0">Monitor bookings, manage catalog movies, and schedule showtimes</p>
        </div>
        <div className="d-flex flex-wrap gap-2">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'movies', label: 'Manage Movies' },
            { id: 'showtimes', label: 'Add Showtime' }
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              className={`im-chip ${activeTab === t.id ? 'active' : ''}`}
              onClick={() => setActiveTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI cards */}
      <div className="row g-3 mb-4">
        {kpis.map((k) => (
          <div className="col-6 col-lg-3" key={k.label}>
            <div className="im-panel p-3 h-100">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="small text-secondary">{k.label}</span>
                <i className={`bi ${k.icon} fs-5`} style={{ color: k.color }} />
              </div>
              <div className="fs-3 fw-bold text-white tabular-nums">{k.value}</div>
            </div>
          </div>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="im-panel p-4">
          <h5 className="text-white fw-bold mb-3">Recent Bookings</h5>
          <div className="table-responsive">
            <table className="table table-dark table-hover align-middle mb-0 small">
              <thead>
                <tr className="text-secondary">
                  <th>Code</th>
                  <th>Customer</th>
                  <th>Movie</th>
                  <th>Theater</th>
                  <th>Showtime</th>
                  <th>Seats</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentBookings.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center text-secondary py-4">
                      No bookings recorded yet.
                    </td>
                  </tr>
                ) : (
                  recentBookings.map((b) => (
                    <tr key={b._id}>
                      <td className="fw-semibold tabular-nums">{b.bookingCode}</td>
                      <td>
                        <div>{b.user?.name || 'User'}</div>
                        <div className="text-secondary" style={{ fontSize: '0.72rem' }}>
                          {b.user?.email}
                        </div>
                      </td>
                      <td>{b.movie?.title}</td>
                      <td>
                        {b.theater?.name}
                        <div className="text-secondary" style={{ fontSize: '0.72rem' }}>
                          {b.theater?.city}
                        </div>
                      </td>
                      <td className="tabular-nums">
                        {formatShowDate(b.showDate)} • {formatTime12h(b.showTime)}
                      </td>
                      <td>{(b.seats || []).map((s) => s.seatId).join(', ')}</td>
                      <td className="fw-semibold tabular-nums">{formatCurrency(b.totalAmount)}</td>
                      <td>
                        <span
                          className={`badge ${
                            b.status === 'cancelled'
                              ? 'bg-danger-subtle text-danger'
                              : 'bg-success-subtle text-success'
                          }`}
                        >
                          {b.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'movies' && (
        <div className="row g-4">
          <div className="col-lg-5">
            <div className="im-panel p-4">
              <h5 className="text-white fw-bold mb-3">Add New Movie</h5>
              <form onSubmit={handleCreateMovie} className="d-flex flex-column gap-3">
                <input
                  className="form-control im-input"
                  placeholder="Movie Title"
                  value={newMovie.title}
                  onChange={(e) => setNewMovie((p) => ({ ...p, title: e.target.value }))}
                  required
                />
                <input
                  className="form-control im-input"
                  placeholder="Tagline"
                  value={newMovie.tagline}
                  onChange={(e) => setNewMovie((p) => ({ ...p, tagline: e.target.value }))}
                />
                <textarea
                  className="form-control im-input"
                  rows={3}
                  placeholder="Synopsis"
                  value={newMovie.description}
                  onChange={(e) => setNewMovie((p) => ({ ...p, description: e.target.value }))}
                  required
                />
                <div className="row g-2">
                  <div className="col-6">
                    <input
                      className="form-control im-input"
                      placeholder="Genres (comma-separated)"
                      value={newMovie.genres}
                      onChange={(e) => setNewMovie((p) => ({ ...p, genres: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="col-6">
                    <input
                      className="form-control im-input"
                      placeholder="Language"
                      value={newMovie.language}
                      onChange={(e) => setNewMovie((p) => ({ ...p, language: e.target.value }))}
                      required
                    />
                  </div>
                </div>
                <div className="row g-2">
                  <div className="col-4">
                    <input
                      type="number"
                      className="form-control im-input"
                      placeholder="Mins"
                      value={newMovie.durationMins}
                      onChange={(e) => setNewMovie((p) => ({ ...p, durationMins: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="col-4">
                    <input
                      type="number"
                      step="0.1"
                      max="10"
                      className="form-control im-input"
                      placeholder="Rating"
                      value={newMovie.rating}
                      onChange={(e) => setNewMovie((p) => ({ ...p, rating: e.target.value }))}
                    />
                  </div>
                  <div className="col-4">
                    <select
                      className="form-select im-input"
                      value={newMovie.status}
                      onChange={(e) => setNewMovie((p) => ({ ...p, status: e.target.value }))}
                    >
                      <option value="now_showing">Now Showing</option>
                      <option value="coming_soon">Coming Soon</option>
                    </select>
                  </div>
                </div>
                <input
                  className="form-control im-input"
                  placeholder="Director"
                  value={newMovie.director}
                  onChange={(e) => setNewMovie((p) => ({ ...p, director: e.target.value }))}
                />
                <input
                  className="form-control im-input"
                  placeholder="Poster URL"
                  value={newMovie.posterUrl}
                  onChange={(e) => setNewMovie((p) => ({ ...p, posterUrl: e.target.value }))}
                  required
                />
                <button type="submit" className="btn btn-im-primary">
                  <i className="bi bi-plus-circle me-2" /> Add Movie
                </button>
              </form>
            </div>
          </div>

          <div className="col-lg-7">
            <div className="im-panel p-4">
              <h5 className="text-white fw-bold mb-3">Catalog ({movies.length})</h5>
              <div className="d-flex flex-column gap-2">
                {movies.map((m) => (
                  <div
                    key={m._id}
                    className="d-flex align-items-center justify-content-between gap-3 p-2 rounded-3"
                    style={{ background: 'rgba(255,255,255,0.03)' }}
                  >
                    <div className="d-flex align-items-center gap-3 min-w-0">
                      <img
                        src={m.posterUrl}
                        alt={m.title}
                        className="rounded"
                        style={{ width: 42, height: 60, objectFit: 'cover' }}
                      />
                      <div className="min-w-0">
                        <div className="text-white fw-semibold text-truncate">{m.title}</div>
                        <div className="small text-secondary">
                          {m.language} • {m.status === 'now_showing' ? 'Now Showing' : 'Coming Soon'} • ★ {m.rating}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger flex-shrink-0"
                      onClick={() => handleDeleteMovie(m._id, m.title)}
                    >
                      <i className="bi bi-trash" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'showtimes' && (
        <div className="im-panel p-4" style={{ maxWidth: 640 }}>
          <h5 className="text-white fw-bold mb-3">Schedule New Showtime</h5>
          <form onSubmit={handleCreateShowtime} className="d-flex flex-column gap-3">
            <div>
              <label className="form-label small text-secondary">Movie</label>
              <select
                className="form-select im-input"
                value={newShow.movieId}
                onChange={(e) => setNewShow((p) => ({ ...p, movieId: e.target.value }))}
                required
              >
                {movies.map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.title} ({m.language})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label small text-secondary">Theater</label>
              <select
                className="form-select im-input"
                value={newShow.theaterId}
                onChange={(e) => setNewShow((p) => ({ ...p, theaterId: e.target.value }))}
                required
              >
                {theaters.map((th) => (
                  <option key={th._id} value={th._id}>
                    {th.name} — {th.city}
                  </option>
                ))}
              </select>
            </div>
            <div className="row g-2">
              <div className="col-sm-6">
                <label className="form-label small text-secondary">Date</label>
                <input
                  type="date"
                  className="form-control im-input"
                  value={newShow.date}
                  onChange={(e) => setNewShow((p) => ({ ...p, date: e.target.value }))}
                  required
                />
              </div>
              <div className="col-sm-6">
                <label className="form-label small text-secondary">Time (24h)</label>
                <input
                  type="time"
                  className="form-control im-input"
                  value={newShow.time}
                  onChange={(e) => setNewShow((p) => ({ ...p, time: e.target.value }))}
                  required
                />
              </div>
            </div>
            <div className="row g-2">
              <div className="col-sm-6">
                <label className="form-label small text-secondary">Screen Name</label>
                <input
                  className="form-control im-input"
                  value={newShow.screenName}
                  onChange={(e) => setNewShow((p) => ({ ...p, screenName: e.target.value }))}
                />
              </div>
              <div className="col-sm-6">
                <label className="form-label small text-secondary">Format</label>
                <select
                  className="form-select im-input"
                  value={newShow.format}
                  onChange={(e) => setNewShow((p) => ({ ...p, format: e.target.value }))}
                >
                  <option value="2D">2D</option>
                  <option value="3D">3D</option>
                  <option value="IMAX">IMAX</option>
                  <option value="4DX">4DX</option>
                </select>
              </div>
            </div>
            <button type="submit" className="btn btn-im-primary mt-2">
              <i className="bi bi-calendar-plus me-2" /> Create Showtime
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
