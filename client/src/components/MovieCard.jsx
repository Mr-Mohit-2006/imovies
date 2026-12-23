import React from 'react';
import { Link } from 'react-router-dom';
import { formatDuration } from '../utils/format';

export default function MovieCard({ movie }) {
  const isComingSoon = movie.status === 'coming_soon';

  return (
    <div className="im-movie-card">
      <Link to={`/movies/${movie.slug || movie._id}`} className="text-decoration-none">
        <div className="im-poster-wrap">
          <img src={movie.posterUrl} alt={movie.title} loading="lazy" />
          <span
            className={`im-status-pill ${
              isComingSoon ? 'bg-warning text-dark' : 'text-white'
            }`}
            style={!isComingSoon ? { background: 'var(--im-accent)' } : undefined}
          >
            {isComingSoon ? 'Coming Soon' : movie.ageRating}
          </span>
          <span className="im-rating-pill tabular-nums">
            <i className="bi bi-star-fill" style={{ color: 'var(--im-gold)' }} />
            {Number(movie.rating || 0).toFixed(1)}
          </span>
          <div className="im-poster-cta">
            <span className="btn btn-im-primary btn-sm w-100">
              {isComingSoon ? 'View Details' : 'Book Tickets'}
            </span>
          </div>
        </div>
      </Link>

      <div className="p-3 d-flex flex-column flex-grow-1">
        <Link
          to={`/movies/${movie.slug || movie._id}`}
          className="text-decoration-none text-white fw-semibold brand-font fs-6 mb-1 text-truncate"
          title={movie.title}
        >
          {movie.title}
        </Link>
        <div className="small text-secondary mb-2 text-truncate">
          {(movie.genres || []).slice(0, 2).join(' • ')}
        </div>
        <div className="mt-auto d-flex justify-content-between align-items-center small text-secondary pt-2 border-top border-secondary-subtle">
          <span>{movie.language}</span>
          <span className="tabular-nums">{formatDuration(movie.durationMins)}</span>
        </div>
      </div>
    </div>
  );
}
