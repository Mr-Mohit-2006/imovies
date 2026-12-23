import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import HeroCarousel from '../components/HeroCarousel';
import MovieCard from '../components/MovieCard';
import LoadingSpinner from '../components/LoadingSpinner';

export default function HomePage() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [genres, setGenres] = useState(['All']);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const { data } = await api.get('/movies');
        if (active) {
          setMovies(data.movies || []);
          setGenres(['All', ...(data.facets?.genres || [])]);
        }
      } catch (err) {
        console.error('Failed to load movies:', err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <LoadingSpinner text="Loading cinema lineup..." />;

  const featured = movies.filter((m) => m.featured && m.status === 'now_showing');
  const heroMovies = featured.length > 0 ? featured : movies.slice(0, 3);

  const nowShowing = movies
    .filter((m) => m.status === 'now_showing')
    .filter((m) => selectedGenre === 'All' || (m.genres || []).includes(selectedGenre));

  const comingSoon = movies.filter((m) => m.status === 'coming_soon');

  return (
    <div className="container py-4">
      <HeroCarousel movies={heroMovies} />

      {/* Experience highlights */}
      <section className="row g-3 mb-5">
        {[
          {
            icon: 'bi-broadcast-pin',
            color: 'var(--im-emerald)',
            title: 'Real-Time Seat Tracking',
            desc: 'Live Socket.IO updates lock seats instantly across all viewers to prevent double-booking.'
          },
          {
            icon: 'bi-shield-lock-fill',
            color: 'var(--im-cyan)',
            title: 'Secure JWT Accounts',
            desc: 'Encrypted authentication protects your bookings, profile, and cancellation history.'
          },
          {
            icon: 'bi-ticket-perforated-fill',
            color: 'var(--im-gold)',
            title: 'Instant Digital Tickets',
            desc: 'Get printable M-tickets with scannable reference codes right after checkout.'
          }
        ].map((feat) => (
          <div className="col-md-4" key={feat.title}>
            <div className="im-panel p-3 h-100 d-flex align-items-start gap-3">
              <div
                className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
                style={{ width: 44, height: 44, background: 'rgba(255,255,255,0.05)', color: feat.color }}
              >
                <i className={`bi ${feat.icon} fs-5`} />
              </div>
              <div>
                <h6 className="text-white fw-semibold mb-1">{feat.title}</h6>
                <p className="text-secondary small mb-0">{feat.desc}</p>
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* Now Showing */}
      <section className="mb-5">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-3">
          <div>
            <h2 className="fw-bold text-white mb-1">Now Showing</h2>
            <p className="text-secondary small mb-0">Reserve your favorite seats across Mumbai, Bengaluru &amp; New Delhi</p>
          </div>
          <Link to="/movies?status=now_showing" className="btn btn-sm btn-im-ghost">
            Browse All Movies <i className="bi bi-arrow-right ms-1" />
          </Link>
        </div>

        <div className="d-flex flex-wrap gap-2 mb-4">
          {genres.slice(0, 9).map((genre) => (
            <button
              key={genre}
              type="button"
              className={`im-chip ${selectedGenre === genre ? 'active' : ''}`}
              onClick={() => setSelectedGenre(genre)}
            >
              {genre}
            </button>
          ))}
        </div>

        {nowShowing.length === 0 ? (
          <div className="im-panel p-5 text-center text-secondary">
            No movies match the <strong>{selectedGenre}</strong> filter right now.
          </div>
        ) : (
          <div className="row row-cols-2 row-cols-md-3 row-cols-lg-4 row-cols-xl-6 g-3 g-md-4">
            {nowShowing.map((movie) => (
              <div className="col" key={movie._id}>
                <MovieCard movie={movie} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Coming Soon */}
      {comingSoon.length > 0 && (
        <section className="mb-4">
          <div className="d-flex justify-content-between align-items-end mb-3">
            <div>
              <h2 className="fw-bold text-white mb-1">Coming Soon</h2>
              <p className="text-secondary small mb-0">Upcoming theatrical premieres arriving on IMovies</p>
            </div>
            <Link to="/movies?status=coming_soon" className="btn btn-sm btn-im-ghost">
              See Upcoming <i className="bi bi-arrow-right ms-1" />
            </Link>
          </div>
          <div className="row row-cols-2 row-cols-md-3 row-cols-lg-4 g-3 g-md-4">
            {comingSoon.map((movie) => (
              <div className="col" key={movie._id}>
                <MovieCard movie={movie} />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
