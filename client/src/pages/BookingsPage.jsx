import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import TicketModal from '../components/TicketModal';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatCurrency, formatShowDate, formatTime12h } from '../utils/format';

export default function BookingsPage() {
  const { showToast } = useToast();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  const loadBookings = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/bookings/my');
      setBookings(data.bookings || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleCancel = async (booking) => {
    if (!window.confirm(`Cancel booking ${booking.bookingCode} and release your seats?`)) return;
    setCancellingId(booking._id);
    try {
      const { data } = await api.patch(`/bookings/${booking._id}/cancel`);
      setBookings((prev) => prev.map((b) => (b._id === booking._id ? data.booking : b)));
      showToast(data.message || 'Booking cancelled.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setCancellingId(null);
    }
  };

  const filtered = bookings.filter((b) => filter === 'all' || b.status === filter);

  return (
    <div className="container py-4">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-4">
        <div>
          <h1 className="fw-bold text-white mb-1">My Bookings</h1>
          <p className="text-secondary mb-0">View digital tickets, check seat details, or cancel upcoming reservations</p>
        </div>
        <div className="d-flex gap-2">
          {[
            { id: 'all', label: 'All' },
            { id: 'confirmed', label: 'Confirmed' },
            { id: 'cancelled', label: 'Cancelled' }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`im-chip ${filter === tab.id ? 'active' : ''}`}
              onClick={() => setFilter(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <LoadingSpinner text="Loading your bookings..." />
      ) : filtered.length === 0 ? (
        <div className="im-panel p-5 text-center">
          <i className="bi bi-ticket-perforated fs-1 text-secondary d-block mb-2" />
          <h5 className="text-white">No bookings found</h5>
          <p className="text-secondary small mb-3">
            {filter === 'all'
              ? 'You haven’t reserved any movie tickets yet. Explore what’s playing now!'
              : `No ${filter} bookings in your history.`}
          </p>
          <Link to="/movies" className="btn btn-im-primary btn-sm">
            Browse Movies
          </Link>
        </div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {filtered.map((booking) => {
            const isCancelled = booking.status === 'cancelled';
            return (
              <div className="im-panel p-3 p-md-4" key={booking._id}>
                <div className="row align-items-center g-3">
                  <div className="col-auto">
                    <img
                      src={booking.movie?.posterUrl}
                      alt={booking.movie?.title}
                      className="rounded-3"
                      style={{ width: 76, height: 112, objectFit: 'cover' }}
                    />
                  </div>

                  <div className="col">
                    <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                      <span
                        className={`badge ${
                          isCancelled ? 'bg-danger-subtle text-danger' : 'bg-success-subtle text-success'
                        }`}
                      >
                        {isCancelled ? 'CANCELLED' : 'CONFIRMED'}
                      </span>
                      <span className="badge border border-secondary-subtle text-secondary tabular-nums">
                        {booking.bookingCode}
                      </span>
                    </div>

                    <h5 className="text-white fw-bold mb-1">{booking.movie?.title}</h5>
                    <div className="small text-secondary mb-2">
                      <i className="bi bi-building me-1" />
                      {booking.theater?.name}, {booking.theater?.city} • {booking.screenName} ({booking.format})
                    </div>
                    <div className="d-flex flex-wrap gap-3 small text-light tabular-nums">
                      <span>
                        <i className="bi bi-calendar3 me-1 text-secondary" />
                        {formatShowDate(booking.showDate)}
                      </span>
                      <span>
                        <i className="bi bi-clock me-1 text-secondary" />
                        {formatTime12h(booking.showTime)}
                      </span>
                      <span>
                        <i className="bi bi-grid-3x3-gap me-1 text-secondary" />
                        Seats: <strong>{(booking.seats || []).map((s) => s.seatId).join(', ')}</strong>
                      </span>
                    </div>
                  </div>

                  <div className="col-md-auto text-md-end d-flex flex-row flex-md-column align-items-center align-items-md-end justify-content-between gap-2">
                    <div>
                      <div className="small text-secondary">
                        {isCancelled ? 'Refunded' : 'Amount Paid'}
                      </div>
                      <div className="fs-5 fw-bold text-white tabular-nums">
                        {formatCurrency(booking.totalAmount)}
                      </div>
                    </div>
                    <div className="d-flex gap-2">
                      <button
                        type="button"
                        className="btn btn-sm btn-im-ghost"
                        onClick={() => setSelectedTicket(booking)}
                      >
                        <i className="bi bi-qr-code me-1" />
                        Ticket
                      </button>
                      {!isCancelled && (
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          disabled={cancellingId === booking._id}
                          onClick={() => handleCancel(booking)}
                        >
                          {cancellingId === booking._id ? 'Cancelling...' : 'Cancel'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selectedTicket && (
        <TicketModal booking={selectedTicket} onClose={() => setSelectedTicket(null)} />
      )}
    </div>
  );
}
