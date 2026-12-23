import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { formatDuration, formatVotes } from '../utils/format';

export default function HeroCarousel({ movies }) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!movies || movies.length <= 1) return undefined;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % movies.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [movies]);

  if (!movies || movies.length === 0) return null;

  const movie = movies[activeIndex] || movies[0];

  return (
    <section className="im-hero mb-5">
      <div
        className="im-hero-bg"
        style={{ backgroundImage: `url(${movie.backdropUrl || movie.posterUrl})` }}
      />
      <div className="im-hero-overlay" />

      <div className="position-relative p-4 p-md-5 h-100 d-flex align-items-center" style={{ minHeight: 520 }}>
        <div className="row align-items-center w-100 g-4">
          <div className="col-lg-8">
            <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
              <span
                className="badge rounded-pill px-3 py-2 text-uppercase fw-semibold"
                style={{ background: 'var(--im-accent)', letterSpacing: '0.06em', fontSize: '0.72rem' }}
              >
                <i className="bi bi-fire me-1" />
                Featured Now Showing
              </span>
              {(movie.formats || []).map((fmt) => (
                <span
                  key={fmt}
                  className="badge rounded-pill px-2 py-2 border border-light border-opacity-25 text-white fw-medium"
                  style={{ background: 'rgba(255,255,255,0.08)', fontSize: '0.72rem' }}
                >
                  {fmt}
                </span>
              ))}
            </div>

            <h1 className="display-4 fw-bold text-white mb-2">{movie.title}</h1>
            {movie.tagline && (
              <p className="fs-5 text-light text-opacity-75 fst-italic mb-3">{movie.tagline}</p>
            )}

            <div className="d-flex flex-wrap align-items-center gap-3 mb-4 small text-light text-opacity-85 tabular-nums">
              <span className="d-inline-flex align-items-center gap-1 fw-semibold">
                <i className="bi bi-star-fill" style={{ color: 'var(--im-gold)' }} />
                {Number(movie.rating).toFixed(1)}/10
                <span className="text-secondary fw-normal">({formatVotes(movie.votesCount)} votes)</span>
              </span>
              <span className="text-secondary">•</span>
              <span>{formatDuration(movie.durationMins)}</span>
              <span className="text-secondary">•</span>
              <span>{movie.language}</span>
              <span className="text-secondary">•</span>
              <span className="badge border border-secondary-subtle text-light">{movie.ageRating}</span>
              <span className="text-secondary">•</span>
              <span>{(movie.genres || []).join(', ')}</span>
            </div>

            <p className="text-light text-opacity-75 mb-4" style={{ maxWidth: 620 }}>
              {movie.description}
            </p>

            <div className="d-flex flex-wrap gap-3 align-items-center">
              <Link to={`/movies/${movie.slug || movie._id}`} className="btn btn-im-primary px-4 py-2">
                <i className="bi bi-ticket-perforated-fill me-2" />
                Book Showtimes
              </Link>
              <Link to={`/movies/${movie.slug || movie._id}`} className="btn btn-im-ghost px-4 py-2">
                <i className="bi bi-info-circle me-2" />
                Explore Movie
              </Link>
            </div>
          </div>

          <div className="col-lg-4 d-none d-lg-flex justify-content-end">
            <Link to={`/movies/${movie.slug || movie._id}`} className="im-hero-poster-frame">
              <img src={movie.posterUrl} alt={movie.title} />
            </Link>
          </div>
        </div>

        {movies.length > 1 && (
          <div className="position-absolute bottom-0 start-0 end-0 d-flex justify-content-center gap-2 pb-3">
            {movies.map((m, idx) => (
              <button
                key={m._id}
                type="button"
                className={`im-hero-dot ${idx === activeIndex ? 'active' : ''}`}
                aria-label={`View featured movie ${m.title}`}
                onClick={() => setActiveIndex(idx)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
