import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { getSocket } from '../services/socket';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import SeatMap from '../components/SeatMap';
import TicketModal from '../components/TicketModal';
import LoadingSpinner from '../components/LoadingSpinner';
import {
  formatCurrency,
  formatShowDate,
  formatTime12h,
  getSeatTier,
  ROW_LETTERS
} from '../utils/format';

const CONVENIENCE_RATE = 0.08;

export default function SeatBookingPage() {
  const { showtimeId } = useParams();
  const navigate = useNavigate();
  const { user, token, isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [showtime, setShowtime] = useState(null);
  const [bookedSeats, setBookedSeats] = useState([]);
  const [lockedSeats, setLockedSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [holdExpiresAt, setHoldExpiresAt] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [socketConnected, setSocketConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [error, setError] = useState('');

  const socketRef = useRef(null);

  // Load initial showtime data
  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get(`/showtimes/${showtimeId}`);
        if (active) {
          setShowtime(data.showtime);
          setBookedSeats(data.showtime.bookedSeats || []);
          setLockedSeats(data.showtime.lockedSeats || []);
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [showtimeId]);

  // Connect Socket.IO for live seat availability tracking
  useEffect(() => {
    if (!showtimeId) return undefined;

    const socket = getSocket(token);
    socketRef.current = socket;

    const onConnect = () => {
      setSocketConnected(true);
      socket.emit('join:showtime', { showtimeId });
    };
    const onDisconnect = () => setSocketConnected(false);

    const applyState = (payload) => {
      if (payload.showtimeId !== String(showtimeId)) return;
      const latestBooked = payload.bookedSeats || [];
      const latestLocked = payload.lockedSeats || [];
      setBookedSeats(latestBooked);
      setLockedSeats(latestLocked);

      // Remove any locally selected seats that became booked by someone else
      setSelectedSeats((prev) => {
        const bookedSet = new Set(latestBooked);
        const filtered = prev.filter((seatId) => !bookedSet.has(seatId));
        if (filtered.length === 0) setHoldExpiresAt(null);
        return filtered;
      });
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('seats:state', applyState);
    socket.on('seats:updated', applyState);

    if (socket.connected) {
      onConnect();
    }

    return () => {
      socket.emit('leave:showtime', { showtimeId });
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('seats:state', applyState);
      socket.off('seats:updated', applyState);
    };
  }, [showtimeId, token]);

  // Countdown timer for active seat hold
  useEffect(() => {
    if (!holdExpiresAt || selectedSeats.length === 0) {
      setSecondsLeft(0);
      return undefined;
    }

    const tick = () => {
      const rem = Math.max(0, Math.floor((holdExpiresAt - Date.now()) / 1000));
      setSecondsLeft(rem);
      if (rem === 0) {
        setSelectedSeats([]);
        setHoldExpiresAt(null);
        showToast('Seat hold expired. Please re-select your seats.', 'warning');
      }
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [holdExpiresAt, selectedSeats.length, showToast]);

  const handleToggleSeat = useCallback(
    (seatId) => {
      if (!isAuthenticated) {
        showToast('Please sign in to lock and book seats.', 'info');
        navigate('/login', { state: { from: `/book/${showtimeId}` } });
        return;
      }

      const isAlreadySelected = selectedSeats.includes(seatId);
      const socket = socketRef.current;

      if (isAlreadySelected) {
        setSelectedSeats((prev) => {
          const next = prev.filter((s) => s !== seatId);
          if (next.length === 0) setHoldExpiresAt(null);
          return next;
        });
        if (socket && socket.connected) {
          socket.emit('seat:unlock', { showtimeId, seatId });
        }
        return;
      }

      if (selectedSeats.length >= 10) {
        showToast('You can reserve up to 10 seats per booking.', 'warning');
        return;
      }

      if (socket && socket.connected) {
        socket.emit('seat:lock', { showtimeId, seatId }, (res) => {
          if (res?.ok) {
            setSelectedSeats((prev) => (prev.includes(seatId) ? prev : [...prev, seatId].sort()));
            setHoldExpiresAt(res.expiresAt);
          } else if (res?.code === 'AUTH_REQUIRED') {
            showToast('Please sign in again to select seats.', 'warning');
            navigate('/login', { state: { from: `/book/${showtimeId}` } });
          } else {
            showToast(res?.message || 'Seat could not be locked.', 'error');
          }
        });
      } else {
        setSelectedSeats((prev) => [...prev, seatId].sort());
        setHoldExpiresAt(Date.now() + 5 * 60 * 1000);
      }
    },
    [isAuthenticated, selectedSeats, showtimeId, navigate, showToast]
  );

  // Price computation
  const pricedSelection = selectedSeats.map((seatId) => {
    const rowLetter = seatId[0];
    const rowIndex = ROW_LETTERS.indexOf(rowLetter);
    const tier = getSeatTier(rowIndex, showtime?.rows || 8);
    const price = showtime?.tierPricing?.[tier] || 0;
    return { seatId, tier, price };
  });

  const subtotal = pricedSelection.reduce((sum, s) => sum + s.price, 0);
  const convenienceFee = Math.round(subtotal * CONVENIENCE_RATE);
  const grandTotal = subtotal + convenienceFee;

  const handleConfirmBooking = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/book/${showtimeId}` } });
      return;
    }
    if (selectedSeats.length === 0) return;

    setSubmitting(true);
    try {
      const { data } = await api.post('/bookings', {
        showtimeId,
        seats: selectedSeats,
        paymentMethod
      });
      setConfirmedBooking(data.booking);
      setSelectedSeats([]);
      setHoldExpiresAt(null);
      showToast(`Confirmed! Booking ID ${data.booking.bookingCode}`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
      // Refresh showtime state on conflict
      try {
        const { data } = await api.get(`/showtimes/${showtimeId}`);
        setBookedSeats(data.showtime.bookedSeats || []);
        setLockedSeats(data.showtime.lockedSeats || []);
      } catch {
        // ignore refresh error
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading live auditorium seat map..." />;
  if (error || !showtime) {
    return (
      <div className="container py-5 text-center">
        <h3 className="text-white mb-2">Showtime unavailable</h3>
        <p className="text-secondary mb-3">{error}</p>
        <Link to="/movies" className="btn btn-im-primary">
          Browse Movies
        </Link>
      </div>
    );
  }

  const totalSeats = showtime.rows * showtime.cols;
  const liveAvailable = Math.max(0, totalSeats - bookedSeats.length - lockedSeats.length);
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="container py-4">
      {/* Header strip */}
      <div className="im-panel p-3 p-md-4 mb-4">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
          <div className="d-flex align-items-center gap-3">
            <img
              src={showtime.movie?.posterUrl}
              alt={showtime.movie?.title}
              className="rounded d-none d-sm-block"
              style={{ width: 52, height: 76, objectFit: 'cover' }}
            />
            <div>
              <Link
                to={`/movies/${showtime.movie?.slug || showtime.movie?._id}`}
                className="small text-secondary text-decoration-none"
              >
                <i className="bi bi-arrow-left me-1" /> Back to movie
              </Link>
              <h4 className="text-white fw-bold mb-0">{showtime.movie?.title}</h4>
              <div className="small text-secondary">
                {showtime.theater?.name}, {showtime.theater?.city} • {showtime.screenName} • {showtime.format}
              </div>
            </div>
          </div>

          <div className="d-flex flex-wrap align-items-center gap-3">
            <div className="text-md-end">
              <div className="text-white fw-semibold tabular-nums">
                {formatShowDate(showtime.date)} • {formatTime12h(showtime.time)}
              </div>
              <div className="small text-secondary d-flex align-items-center justify-content-md-end gap-2 tabular-nums">
                <span
                  className="im-live-dot"
                  style={{ background: socketConnected ? 'var(--im-emerald)' : 'var(--im-amber)' }}
                />
                <span>
                  {socketConnected ? 'Live' : 'Syncing'} • {liveAvailable}/{totalSeats} seats open
                </span>
              </div>
            </div>
            {secondsLeft > 0 && (
              <div
                className="px-3 py-2 rounded-3 text-center tabular-nums"
                style={{ background: 'rgba(245, 158, 11, 0.14)', border: '1px solid rgba(245,158,11,0.45)' }}
              >
                <div className="text-warning" style={{ fontSize: '0.68rem', letterSpacing: '0.06em' }}>
                  HOLD EXPIRES
                </div>
                <div className="fw-bold text-warning">
                  {mm}:{ss}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="row g-4">
        {/* Seat Map */}
        <div className="col-lg-8">
          <SeatMap
            rows={showtime.rows}
            cols={showtime.cols}
            tierPricing={showtime.tierPricing}
            bookedSeats={bookedSeats}
            lockedSeats={lockedSeats}
            selectedSeats={selectedSeats}
            currentUserId={user?.id}
            onToggleSeat={handleToggleSeat}
          />
          {!isAuthenticated && (
            <div className="alert alert-dark border-secondary-subtle mt-3 small d-flex align-items-center justify-content-between gap-2">
              <span>
                <i className="bi bi-info-circle me-2 text-warning" />
                Sign in to lock seats in real time and complete your reservation.
              </span>
              <Link
                to="/login"
                state={{ from: `/book/${showtimeId}` }}
                className="btn btn-sm btn-im-primary flex-shrink-0"
              >
                Sign In
              </Link>
            </div>
          )}
        </div>

        {/* Summary Panel */}
        <div className="col-lg-4">
          <div className="im-panel p-4 position-sticky" style={{ top: 88 }}>
            <h5 className="text-white fw-bold mb-3">Booking Summary</h5>

            {selectedSeats.length === 0 ? (
              <div className="text-center py-4 text-secondary">
                <i className="bi bi-grid-3x3-gap fs-1 d-block mb-2 opacity-50" />
                <div className="small">Select available seats from the map to begin your booking.</div>
              </div>
            ) : (
              <>
                <div className="mb-3">
                  <div className="small text-secondary mb-2">
                    Selected Seats ({selectedSeats.length})
                  </div>
                  <div className="d-flex flex-wrap gap-2">
                    {pricedSelection.map((s) => (
                      <span
                        key={s.seatId}
                        className="badge rounded-pill px-3 py-2 fw-semibold tabular-nums"
                        style={{ background: 'rgba(230,43,61,0.18)', border: '1px solid rgba(230,43,61,0.5)', color: '#ffb3ba' }}
                      >
                        {s.seatId} • {formatCurrency(s.price)}
                      </span>
                    ))}
                  </div>
                </div>

                <hr className="border-secondary-subtle" />

                <div className="d-flex flex-column gap-2 small mb-3 tabular-nums">
                  <div className="d-flex justify-content-between text-secondary">
                    <span>Tickets ({selectedSeats.length})</span>
                    <span className="text-white">{formatCurrency(subtotal)}</span>
                  </div>
                  <div className="d-flex justify-content-between text-secondary">
                    <span>Convenience Fee (8%)</span>
                    <span className="text-white">{formatCurrency(convenienceFee)}</span>
                  </div>
                  <hr className="border-secondary-subtle my-1" />
                  <div className="d-flex justify-content-between fs-5 fw-bold text-white">
                    <span>Total Payable</span>
                    <span>{formatCurrency(grandTotal)}</span>
                  </div>
                </div>

                <div className="mb-4">
                  <div className="small text-secondary mb-2">Payment Method (Simulated)</div>
                  <div className="row g-2">
                    {[
                      { id: 'upi', label: 'UPI', icon: 'bi-phone' },
                      { id: 'card', label: 'Card', icon: 'bi-credit-card' },
                      { id: 'wallet', label: 'Wallet', icon: 'bi-wallet2' }
                    ].map((pm) => (
                      <div className="col-4" key={pm.id}>
                        <button
                          type="button"
                          className={`btn btn-sm w-100 ${
                            paymentMethod === pm.id ? 'btn-im-primary' : 'btn-im-ghost'
                          }`}
                          onClick={() => setPaymentMethod(pm.id)}
                        >
                          <i className={`bi ${pm.icon} d-block fs-6`} />
                          <span style={{ fontSize: '0.72rem' }}>{pm.label}</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  className="btn btn-im-primary w-100 py-2"
                  disabled={submitting}
                  onClick={handleConfirmBooking}
                >
                  {submitting ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" />
                      Confirming...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-lock-fill me-2" />
                      Pay {formatCurrency(grandTotal)} &amp; Confirm
                    </>
                  )}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {confirmedBooking && (
        <TicketModal
          booking={confirmedBooking}
          onClose={() => {
            setConfirmedBooking(null);
            navigate('/bookings');
          }}
        />
      )}
    </div>
  );
}
