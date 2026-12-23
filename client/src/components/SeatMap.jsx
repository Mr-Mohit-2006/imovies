import React from 'react';
import { ROW_LETTERS, getSeatTier, formatCurrency } from '../utils/format';

export default function SeatMap({
  rows,
  cols,
  tierPricing,
  bookedSeats,
  lockedSeats,
  selectedSeats,
  currentUserId,
  onToggleSeat
}) {
  const bookedSet = new Set(bookedSeats || []);
  const selectedSet = new Set(selectedSeats || []);
  const heldByOtherSet = new Set(
    (lockedSeats || [])
      .filter((lock) => !currentUserId || lock.userId !== String(currentUserId))
      .map((lock) => lock.seatId)
  );

  // Split seats with clean cinema side aisles
  const leftAisleAfter = cols >= 10 ? 2 : 1;
  const rightAisleAfter = cols - (cols >= 10 ? 3 : 2);

  // Group rows by tier in reverse or front-to-back order (screen at top)
  const rowIndices = Array.from({ length: rows }, (_, i) => i);

  const renderTierHeader = (tier) => {
    const labels = {
      silver: { title: 'Silver', icon: 'bi-circle', color: '#cbd5e1' },
      gold: { title: 'Gold Executive', icon: 'bi-award', color: '#86efac' },
      vip: { title: 'VIP Recliner', icon: 'bi-gem', color: '#fde047' }
    };
    const info = labels[tier];
    return (
      <div
        key={`header-${tier}`}
        className="d-flex justify-content-between align-items-center pt-3 pb-1 px-2 border-top border-secondary-subtle mt-2"
        style={{ fontSize: '0.76rem', color: info.color }}
      >
        <span className="fw-semibold text-uppercase" style={{ letterSpacing: '0.07em' }}>
          <i className={`bi ${info.icon} me-1`} />
          {info.title}
        </span>
        <span className="tabular-nums fw-semibold">{formatCurrency(tierPricing?.[tier] || 0)}</span>
      </div>
    );
  };

  let prevTier = null;

  return (
    <div className="im-panel p-3 p-md-4">
      {/* Screen indicator */}
      <div className="im-screen-wrap text-center">
        <div className="im-screen-arc" />
        <div
          className="text-uppercase text-secondary fw-semibold mt-2"
          style={{ fontSize: '0.72rem', letterSpacing: '0.28em' }}
        >
          All eyes this way — Screen
        </div>
      </div>

      {/* Seat grid */}
      <div className="im-seat-scroll d-flex justify-content-start justify-content-lg-center">
        <div className="im-seat-grid">
          {rowIndices.map((rIdx) => {
            const tier = getSeatTier(rIdx, rows);
            const showHeader = tier !== prevTier;
            prevTier = tier;
            const rowLetter = ROW_LETTERS[rIdx];

            return (
              <React.Fragment key={rowLetter}>
                {showHeader && renderTierHeader(tier)}
                <div className="im-seat-row">
                  <span className="im-row-label">{rowLetter}</span>
                  {Array.from({ length: cols }, (_, cIdx) => {
                    const seatNum = cIdx + 1;
                    const seatId = `${rowLetter}${seatNum}`;
                    const isBooked = bookedSet.has(seatId);
                    const isSelected = selectedSet.has(seatId);
                    const isHeld = !isBooked && !isSelected && heldByOtherSet.has(seatId);

                    let stateClass = `available ${tier}`;
                    if (isBooked) stateClass = 'booked';
                    else if (isSelected) stateClass = 'selected';
                    else if (isHeld) stateClass = 'held';

                    const titleText = isBooked
                      ? `${seatId} • Sold`
                      : isHeld
                      ? `${seatId} • Held by another viewer`
                      : `${seatId} • ${tier.toUpperCase()} (${formatCurrency(tierPricing?.[tier] || 0)})`;

                    return (
                      <React.Fragment key={seatId}>
                        <button
                          type="button"
                          className={`im-seat-btn tabular-nums ${stateClass}`}
                          disabled={isBooked || isHeld}
                          title={titleText}
                          aria-label={titleText}
                          onClick={() => onToggleSeat(seatId, tier, tierPricing?.[tier] || 0)}
                        >
                          {seatNum}
                        </button>
                        {(cIdx === leftAisleAfter || cIdx === rightAisleAfter) && (
                          <span className="im-aisle-gap" aria-hidden="true" />
                        )}
                      </React.Fragment>
                    );
                  })}
                  <span className="im-row-label">{rowLetter}</span>
                </div>
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="d-flex flex-wrap justify-content-center gap-3 gap-md-4 pt-4 mt-3 border-top border-secondary-subtle small text-secondary">
        <span className="d-inline-flex align-items-center gap-2">
          <span
            className="im-legend-swatch"
            style={{ background: 'rgba(148,163,184,0.08)', borderColor: 'rgba(148,163,184,0.55)' }}
          />
          Silver
        </span>
        <span className="d-inline-flex align-items-center gap-2">
          <span
            className="im-legend-swatch"
            style={{ background: 'rgba(34,197,94,0.1)', borderColor: 'rgba(34,197,94,0.65)' }}
          />
          Gold
        </span>
        <span className="d-inline-flex align-items-center gap-2">
          <span
            className="im-legend-swatch"
            style={{ background: 'rgba(245,197,24,0.1)', borderColor: 'rgba(245,197,24,0.75)' }}
          />
          VIP
        </span>
        <span className="d-inline-flex align-items-center gap-2">
          <span
            className="im-legend-swatch"
            style={{ background: 'var(--im-accent)', borderColor: '#ff6b78' }}
          />
          Selected
        </span>
        <span className="d-inline-flex align-items-center gap-2">
          <span
            className="im-legend-swatch"
            style={{ background: 'rgba(245,158,11,0.25)', borderColor: 'var(--im-amber)' }}
          />
          Held (Live)
        </span>
        <span className="d-inline-flex align-items-center gap-2">
          <span
            className="im-legend-swatch"
            style={{ background: 'rgba(255,255,255,0.07)', borderColor: 'rgba(255,255,255,0.12)' }}
          />
          Sold
        </span>
      </div>
    </div>
  );
}
