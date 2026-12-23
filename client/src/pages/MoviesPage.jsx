import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import MovieCard from '../components/MovieCard';
import LoadingSpinner from '../components/LoadingSpinner';

export default function MoviesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [movies, setMovies] = useState([]);
  const [facets, setFacets] = useState({ genres: [], languages: [] });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const status = searchParams.get('status') || 'all';
  const genre = searchParams.get('genre') || 'All';
  const language = searchParams.get('language') || 'All';
  const sort = searchParams.get('sort') || 'featured';

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'All' || value === 'all') next.delete(key);
    else next.set(key, value);
    setSearchParams(next);
  };

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = {};
        if (search.trim()) params.search = search.trim();
        if (status !== 'all') params.status = status;
        if (genre !== 'All') params.genre = genre;
        if (language !== 'All') params.language = language;
        if (sort) params.sort = sort;

        const { data } = await api.get('/movies', { params });
        if (active) {
          setMovies(data.movies || []);
          setFacets(data.facets || { genres: [], languages: [] });
        }
      } catch (err) {
        console.error(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }, 180);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, status, genre, language, sort]);

  return (
    <div className="container py-4">
      <div className="mb-4">
        <h1 className="fw-bold text-white mb-1">Discover Movies</h1>
        <p className="text-secondary mb-0">Filter by status, genre, language, or search by title and director</p>
      </div>

      {/* Filters bar */}
      <div className="im-panel p-3 p-md-4 mb-4">
        <div className="row g-3 align-items-end">
          <div className="col-md-4">
            <label className="form-label small text-secondary">Search</label>
            <div className="input-group">
              <span className="input-group-text bg-dark border-secondary-subtle text-secondary">
                <i className="bi bi-search" />
              </span>
              <input
                type="text"
                className="form-control im-input border-start-0"
                placeholder="Search title, genre, director..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="col-6 col-md-2">
            <label className="form-label small text-secondary">Status</label>
            <select
              className="form-select im-input"
              value={status}
              onChange={(e) => updateParam('status', e.target.value)}
            >
              <option value="all">All Movies</option>
              <option value="now_showing">Now Showing</option>
              <option value="coming_soon">Coming Soon</option>
            </select>
          </div>

          <div className="col-6 col-md-2">
            <label className="form-label small text-secondary">Genre</label>
            <select
              className="form-select im-input"
              value={genre}
              onChange={(e) => updateParam('genre', e.target.value)}
            >
              <option value="All">All Genres</option>
              {facets.genres.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div className="col-6 col-md-2">
            <label className="form-label small text-secondary">Language</label>
            <select
              className="form-select im-input"
              value={language}
              onChange={(e) => updateParam('language', e.target.value)}
            >
              <option value="All">All Languages</option>
              {facets.languages.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </div>

          <div className="col-6 col-md-2">
            <label className="form-label small text-secondary">Sort By</label>
            <select
              className="form-select im-input"
              value={sort}
              onChange={(e) => updateParam('sort', e.target.value)}
            >
              <option value="featured">Featured</option>
              <option value="rating">Top Rated</option>
              <option value="newest">Release Date</option>
              <option value="title">Title (A–Z)</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner text="Fetching catalog..." />
      ) : movies.length === 0 ? (
        <div className="im-panel p-5 text-center">
          <i className="bi bi-camera-reels fs-1 text-secondary d-block mb-2" />
          <h5 className="text-white">No movies found</h5>
          <p className="text-secondary small mb-3">Try clearing your filters or searching a different keyword.</p>
          <button
            type="button"
            className="btn btn-im-ghost btn-sm"
            onClick={() => {
              setSearch('');
              setSearchParams({});
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          <div className="small text-secondary mb-3">
            Showing <span className="text-white fw-semibold">{movies.length}</span> movie{movies.length !== 1 ? 's' : ''}
          </div>
          <div className="row row-cols-2 row-cols-md-3 row-cols-lg-4 g-3 g-md-4">
            {movies.map((movie) => (
              <div className="col" key={movie._id}>
                <MovieCard movie={movie} />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
