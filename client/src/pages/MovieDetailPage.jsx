import React, { useEffect, useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import {
  formatDuration,
  formatVotes,
  getDatePillParts,
  formatTime12h,
  formatCurrency
} from '../utils/format';

export default function MovieDetailPage() {
  const { idOrSlug } = useParams();
  const { selectedCity } = useAuth();

  const [movie, setMovie] = useState(null);
  const [availableDates, setAvailableDates] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [showtimes, setShowtimes] = useState([]);
  const [loadingMovie, setLoadingMovie] = useState(true);
  const [loadingShows, setLoadingShows] = useState(false);
  const [showTrailer, setShowTrailer] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadMovie() {
      setLoadingMovie(true);
      setError('');
      try {
        const { data } = await api.get(`/movies/${idOrSlug}`);
        if (active) {
          setMovie(data.movie);
          const dates = data.availableDates || [];
          setAvailableDates(dates);
          setSelectedDate(dates[0] || '');
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoadingMovie(false);
      }
    }
    loadMovie();
    return () => {
      active = false;
    };
  }, [idOrSlug]);

  useEffect(() => {
    if (!movie || !selectedDate) {
      setShowtimes([]);
      return;
    }
    let active = true;
    async function loadShows() {
      setLoadingShows(true);
      try {
        const params = { movieId: movie._id, date: selectedDate };
        if (selectedCity && selectedCity !== 'All') params.city = selectedCity;
        const { data } = await api.get('/showtimes', { params });
        if (active) setShowtimes(data.showtimes || []);
      } catch (err) {
        console.error(err.message);
      } finally {
        if (active) setLoadingShows(false);
      }
    }
    loadShows();
    return () => {
      active = false;
    };
  }, [movie, selectedDate, selectedCity]);

  const theaterGroups = useMemo(() => {
    const map = new Map();
    for (const st of showtimes) {
      const thId = st.theater?._id || 'unknown';
      if (!map.has(thId)) {
        map.set(thId, { theater: st.theater, shows: [] });
      }
      map.get(thId).shows.push(st);
    }
    return Array.from(map.values());
  }, [showtimes]);

  if (loadingMovie) return <LoadingSpinner text="Loading movie details..." />;
  if (error || !movie) {
    return (
      <div className="container py-5 text-center">
        <h3 className="text-white mb-2">Movie not found</h3>
        <p className="text-secondary mb-3">{error || 'The requested title is unavailable.'}</p>
        <Link to="/movies" className="btn btn-im-primary">
          Back to Movies
        </Link>
      </div>
    );
  }

  return (
    <div>
      {/* Banner */}
      <div
        className="position-relative border-bottom border-secondary-subtle"
        style={{ background: '#0b0e16', overflow: 'hidden' }}
      >
        <div
          className="position-absolute top-0 start-0 w-100 h-100"
          style={{
            backgroundImage: `url(${movie.backdropUrl || movie.posterUrl})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center 25%',
            filter: 'blur(26px) brightness(0.28)',
            transform: 'scale(1.1)'
          }}
        />
        <div className="container position-relative py-5">
          <div className="row g-4 align-items-center">
            <div className="col-sm-4 col-md-3">
              <div className="rounded-4 overflow-hidden shadow-lg border border-light border-opacity-10">
                <img
                  src={movie.posterUrl}
                  alt={movie.title}
                  className="w-100"
                  style={{ aspectRatio: '2/3', objectFit: 'cover' }}
                />
              </div>
            </div>

            <div className="col-sm-8 col-md-9">
              <div className="d-flex flex-wrap gap-2 mb-3">
                <span
                  className={`badge rounded-pill px-3 py-2 ${
                    movie.status === 'coming_soon' ? 'bg-warning text-dark' : 'text-white'
                  }`}
                  style={movie.status !== 'coming_soon' ? { background: 'var(--im-accent)' } : undefined}
                >
                  {movie.status === 'coming_soon' ? 'COMING SOON' : 'NOW SHOWING'}
                </span>
                {(movie.formats || []).map((fmt) => (
                  <span key={fmt} className="badge rounded-pill border border-light border-opacity-25 text-white px-2 py-2">
                    {fmt}
                  </span>
                ))}
              </div>

              <h1 className="display-5 fw-bold text-white mb-1">{movie.title}</h1>
              {movie.tagline && <p className="text-light text-opacity-75 fst-italic mb-3">{movie.tagline}</p>}

              <div className="d-flex flex-wrap align-items-center gap-3 mb-4 small text-light">
                <span className="d-inline-flex align-items-center gap-1 bg-dark bg-opacity-75 border border-secondary-subtle rounded-pill px-3 py-1 tabular-nums">
                  <i className="bi bi-star-fill" style={{ color: 'var(--im-gold)' }} />
                  <strong>{Number(movie.rating).toFixed(1)}</strong>/10
                  <span className="text-secondary">({formatVotes(movie.votesCount)} votes)</span>
                </span>
                <span>{formatDuration(movie.durationMins)}</span>
                <span>•</span>
                <span>{movie.language}</span>
                <span>•</span>
                <span className="badge border border-secondary-subtle text-light">{movie.ageRating}</span>
                <span>•</span>
                <span>{(movie.genres || []).join(', ')}</span>
              </div>

              <p className="text-light text-opacity-85 mb-4" style={{ maxWidth: 720 }}>
                {movie.description}
              </p>

              <div className="d-flex flex-wrap gap-3 align-items-center">
                {movie.trailerUrl && (
                  <button type="button" className="btn btn-im-ghost" onClick={() => setShowTrailer(true)}>
                    <i className="bi bi-play-circle-fill me-2" style={{ color: 'var(--im-accent)' }} />
                    Watch Trailer
                  </button>
                )}
                {availableDates.length > 0 && (
                  <a href="#showtimes" className="btn btn-im-primary">
                    <i className="bi bi-ticket-perforated-fill me-2" />
                    Select Showtime
                  </a>
                )}
              </div>

              {movie.director && (
                <div className="small text-secondary mt-4">
                  Director: <span className="text-white">{movie.director}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-5">
        {/* Showtimes Section */}
        <section id="showtimes" className="mb-5">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-2 mb-3">
            <div>
              <h2 className="fw-bold text-white mb-1">Showtimes &amp; Cinemas</h2>
              <p className="text-secondary small mb-0">
                Showing theaters in <span className="text-white">{selectedCity === 'All' ? 'All Cities' : selectedCity}</span>
              </p>
            </div>
            <div className="small text-secondary d-flex align-items-center gap-2">
              <span className="im-live-dot" /> Real-time seat counts
            </div>
          </div>

          {availableDates.length === 0 ? (
            <div className="im-panel p-5 text-center">
              <i className="bi bi-calendar-event fs-1 text-warning d-block mb-2" />
              <h5 className="text-white">Bookings open soon</h5>
              <p className="text-secondary small mb-0">
                This movie releases on{' '}
                {new Date(movie.releaseDate).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric'
                })}
                . Check back soon for showtimes!
              </p>
            </div>
          ) : (
            <>
              <div className="d-flex flex-wrap gap-2 mb-4">
                {availableDates.map((d) => {
                  const parts = getDatePillParts(d);
                  return (
                    <button
                      key={d}
                      type="button"
                      className={`im-date-pill ${selectedDate === d ? 'active' : ''}`}
                      onClick={() => setSelectedDate(d)}
                    >
                      <div className="text-uppercase" style={{ fontSize: '0.68rem', opacity: 0.85 }}>
                        {parts.day}
                      </div>
                      <div className="fw-bold fs-5 lh-sm tabular-nums">{parts.date}</div>
                      <div style={{ fontSize: '0.7rem', opacity: 0.85 }}>{parts.month}</div>
                    </button>
                  );
                })}
              </div>

              {loadingShows ? (
                <LoadingSpinner text="Loading live showtimes..." />
              ) : theaterGroups.length === 0 ? (
                <div className="im-panel p-4 text-center text-secondary">
                  No showtimes scheduled in <strong>{selectedCity}</strong> for this date. Switch city in the top bar to see more cinemas.
                </div>
              ) : (
                <div className="d-flex flex-column gap-3">
                  {theaterGroups.map(({ theater, shows }) => (
                    <div className="im-panel p-4" key={theater?._id}>
                      <div className="row align-items-center g-3">
                        <div className="col-lg-4">
                          <h5 className="text-white fw-semibold mb-1">{theater?.name}</h5>
                          <div className="small text-secondary mb-2">
                            <i className="bi bi-geo-alt me-1" />
                            {theater?.city} — {theater?.address}
                          </div>
                          <div className="d-flex flex-wrap gap-1">
                            {(theater?.amenities || []).slice(0, 4).map((am) => (
                              <span
                                key={am}
                                className="badge rounded-pill fw-normal text-secondary border border-secondary-subtle"
                                style={{ fontSize: '0.7rem' }}
                              >
                                {am}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="col-lg-8">
                          <div className="d-flex flex-wrap gap-2">
                            {shows.map((st) => {
                              const pctLeft = st.totalSeats ? st.availableSeatsCount / st.totalSeats : 1;
                              const isSoldOut = st.availableSeatsCount <= 0;
                              const isFilling = !isSoldOut && pctLeft < 0.25;
                              return (
                                <Link
                                  key={st._id}
                                  to={`/book/${st._id}`}
                                  className={`im-slot-btn ${isSoldOut ? 'sold-out' : isFilling ? 'filling' : ''}`}
                                >
                                  <span className="fw-bold tabular-nums">{formatTime12h(st.time)}</span>
                                  <span style={{ fontSize: '0.68rem', opacity: 0.8 }}>
                                    {st.format} • {formatCurrency(st.tierPricing?.silver)}
                                  </span>
                                  <span style={{ fontSize: '0.66rem', opacity: 0.72 }} className="tabular-nums">
                                    {isSoldOut ? 'Sold Out' : `${st.availableSeatsCount} seats`}
                                  </span>
                                </Link>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </section>

        {/* Cast */}
        {movie.cast && movie.cast.length > 0 && (
          <section>
            <h3 className="fw-bold text-white mb-3">Cast &amp; Crew</h3>
            <div className="row g-3">
              {movie.cast.map((member) => (
                <div className="col-6 col-md-4 col-lg-3" key={`${member.name}-${member.role}`}>
                  <div className="im-panel p-3 d-flex align-items-center gap-3 h-100">
                    <div
                      className="rounded-circle d-flex align-items-center justify-content-center fw-bold text-white flex-shrink-0"
                      style={{
                        width: 46,
                        height: 46,
                        background: 'linear-gradient(135deg, #252f45, #181e2c)',
                        border: '1px solid var(--im-border-strong)'
                      }}
                    >
                      {member.name
                        .split(' ')
                        .map((n) => n[0])
                        .slice(0, 2)
                        .join('')}
                    </div>
                    <div className="min-w-0">
                      <div className="text-white fw-semibold small text-truncate">{member.name}</div>
                      <div className="text-secondary text-truncate" style={{ fontSize: '0.78rem' }}>
                        {member.role}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Trailer Modal */}
      {showTrailer && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{ background: 'rgba(0,0,0,0.85)', zIndex: 1085 }}
          onClick={() => setShowTrailer(false)}
        >
          <div className="w-100" style={{ maxWidth: 860 }} onClick={(e) => e.stopPropagation()}>
            <div className="d-flex justify-content-between align-items-center mb-2">
              <h6 className="text-white mb-0">{movie.title} — Official Trailer</h6>
              <button
                type="button"
                className="btn-close btn-close-white"
                onClick={() => setShowTrailer(false)}
              />
            </div>
            <div className="ratio ratio-16x9 rounded-4 overflow-hidden border border-secondary-subtle shadow-lg">
              <iframe
                src={`${movie.trailerUrl}?autoplay=1`}
                title={`${movie.title} Trailer`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
