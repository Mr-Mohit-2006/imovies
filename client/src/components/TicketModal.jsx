import React from 'react';
import { formatCurrency, formatShowDate, formatTime12h } from '../utils/format';

/**
 * Deterministic SVG visual ticket pattern seeded from the booking code.
 */
function TicketMatrixCode({ code = 'IMV-000000' }) {
  const size = 9;
  const cells = [];
  let hash = 2166136261;
  for (let i = 0; i < code.length; i += 1) {
    hash ^= code.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      const isCorner = (r < 2 && c < 2) || (r < 2 && c >= size - 2) || (r >= size - 2 && c < 2);
      const bit = ((hash >>> ((r * size + c) % 31)) ^ (r * 7 + c * 13)) & 1;
      if (isCorner || bit === 1) {
        cells.push(<rect key={`${r}-${c}`} x={c * 10 + 5} y={r * 10 + 5} width={8} height={8} rx={1.5} fill="#111520" />);
      }
    }
  }

  return (
    <svg viewBox="0 0 100 100" width={92} height={92} className="bg-white rounded p-1">
      {cells}
    </svg>
  );
}

export default function TicketModal({ booking, onClose }) {
  if (!booking) return null;

  const isCancelled = booking.status === 'cancelled';

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
      style={{ background: 'rgba(0,0,0,0.78)', backdropFilter: 'blur(6px)', zIndex: 1080 }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-100 im-printable-ticket"
        style={{ maxWidth: 460 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="im-ticket shadow-lg">
          {/* Header */}
          <div className="p-4 pb-3 d-flex justify-content-between align-items-start gap-3">
            <div className="d-flex gap-3">
              <img
                src={booking.movie?.posterUrl}
                alt={booking.movie?.title}
                className="rounded"
                style={{ width: 72, height: 108, objectFit: 'cover' }}
              />
              <div>
                <span
                  className={`badge mb-2 ${
                    isCancelled ? 'bg-danger-subtle text-danger' : 'bg-success-subtle text-success'
                  }`}
                >
                  {isCancelled ? 'CANCELLED' : 'CONFIRMED M-TICKET'}
                </span>
                <h5 className="text-white fw-bold mb-1">{booking.movie?.title}</h5>
                <div className="small text-secondary">
                  {booking.language} • {booking.format} • {booking.movie?.ageRating || 'UA'}
                </div>
                <div className="small text-light mt-2">
                  <i className="bi bi-building me-1 text-danger" />
                  {booking.theater?.name}
                </div>
                <div className="small text-secondary">{booking.theater?.city}</div>
              </div>
            </div>
            <button
              type="button"
              className="btn-close btn-close-white"
              aria-label="Close"
              onClick={onClose}
            />
          </div>

          <div className="im-ticket-divider mx-4 my-2" />

          {/* Details */}
          <div className="p-4 pt-3">
            <div className="row g-3 small mb-3">
              <div className="col-6">
                <div className="text-secondary">Date</div>
                <div className="text-white fw-semibold">{formatShowDate(booking.showDate)}</div>
              </div>
              <div className="col-6">
                <div className="text-secondary">Showtime</div>
                <div className="text-white fw-semibold tabular-nums">{formatTime12h(booking.showTime)}</div>
              </div>
              <div className="col-6">
                <div className="text-secondary">Screen</div>
                <div className="text-white fw-semibold">{booking.screenName}</div>
              </div>
              <div className="col-6">
                <div className="text-secondary">Seats ({booking.seats?.length})</div>
                <div className="text-white fw-semibold">
                  {(booking.seats || []).map((s) => s.seatId).join(', ')}
                </div>
              </div>
            </div>

            <div className="p-3 rounded-3 d-flex justify-content-between align-items-center mb-3" style={{ background: 'rgba(255,255,255,0.04)' }}>
              <div>
                <div className="small text-secondary">Booking ID</div>
                <div className="fs-5 fw-bold text-white brand-font tracking-wide">{booking.bookingCode}</div>
                <div className="small text-secondary mt-1 tabular-nums">
                  Total Paid: <span className="text-white fw-semibold">{formatCurrency(booking.totalAmount)}</span>
                  <span className="text-uppercase ms-2">({booking.paymentMethod})</span>
                </div>
              </div>
              <TicketMatrixCode code={booking.bookingCode} />
            </div>

            <div className="d-flex gap-2">
              <button type="button" className="btn btn-im-ghost flex-grow-1" onClick={() => window.print()}>
                <i className="bi bi-printer me-2" />
                Print Ticket
              </button>
              <button type="button" className="btn btn-im-primary flex-grow-1" onClick={onClose}>
                Done
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
