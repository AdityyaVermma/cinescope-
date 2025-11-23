import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_KEY = import.meta.env.APIKEY; 
const BASE_URL = import.meta.env.APIURL;
const MovieSearchApp = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [movies, setMovies] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [favorites, setFavorites] = useState([]);

  // Load favorites from localStorage on component mount
  useEffect(() => {
    const savedFavorites = localStorage.getItem('movieFavorites');
    if (savedFavorites) {
      setFavorites(JSON.parse(savedFavorites));
    }
  }, []);

  // Save favorites to localStorage whenever favorites change
  useEffect(() => {
    localStorage.setItem('movieFavorites', JSON.stringify(favorites));
  }, [favorites]);

  const searchMovies = async (e) => {
    e.preventDefault();
    if (searchTerm.trim()) return;

    setLoading(true);
    setError('');
    setSelectedMovie(null);

    try {
      const response = await axios.get(BASE_URL, {
        params: {
          apikey: API_KEY,
          s: searchTerm,
          type: 'movie'
        }
      });

      if (response.data.Response === 'True') {
        setMovies(response.data.Search || []);
      } else {
        setMovies([]);
        setError(response.data.Error || 'No movies found');
      }
    } catch (err) {
      setError('Failed to fetch movies. Please try again.');
      console.error('Error fetching movies:', err);
    } finally {
      setLoading(false);
    }
  };

  const getMovieDetails = async (imdbID) => {
    setLoading(true);
    setError('');

    try {
      const response = await axios.get(BASE_URL, {
        params: {
          apikey: API_KEY,
          i: imdbID,
          plot: 'full'
        }
      });

      if (response.data.Response === 'True') {
        setSelectedMovie(response.data);
      } else {
        setError('Failed to fetch movie details');
      }
    } catch (err) {
      setError('Failed to fetch movie details');
      console.error('Error fetching movie details:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = (movie) => {
    const isFavorite = favorites.some(fav => fav.imdbID === movie.imdbID);
    
    if (isFavorite) {
      setFavorites(favorites.filter(fav => fav.imdbID !== movie.imdbID));
    } else {
      setFavorites([...favorites, movie]);
      console.log(favorites);
    }
  };

  const isFavorite = (imdbID) => {
    return favorites.some(fav => fav.imdbID === imdbID);
  };

  const clearSearch = () => {
    setSearchTerm('');
    setMovies([]);
    setSelectedMovie(null);
    setError('');
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>🎬 Movie Search</h1>
        <p>Discover your next favorite movie</p>
      </header>

      <main className="app-main">
        {/* Search Section */}
        <section className="search-section">
          <form onSubmit={searchMovies} className="search-form">
            <div className="search-input-group">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search for movies..."
                className="search-input"
              />
              <button type="submit" className="search-button" disabled={loading}>
                {loading ? 'Searching...' : 'Search'}
              </button>
              {searchTerm && (
                <button type="button" onClick={clearSearch} className="clear-button">
                  Clear
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Error Message */}
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {/* Loading Spinner */}
        {loading && (
          <div className="loading-spinner">
            <div className="spinner"></div>
            <p>Loading...</p>
          </div>
        )}

        {/* Movie Details */}
        {selectedMovie && (
          <section className="movie-details-section">
            <div className="movie-details">
              <button 
                onClick={() => setSelectedMovie(null)} 
                className="back-button"
              >
                ← Back to results
              </button>
              
              <div className="movie-details-content">
                <div className="movie-poster">
                  <img 
                    src={selectedMovie.Poster !== 'N/A' ? selectedMovie.Poster : '/placeholder-movie.png'} 
                    alt={selectedMovie.Title}
                  />
                  <button
                    onClick={() => toggleFavorite(selectedMovie)}
                    className={`favorite-button ${isFavorite(selectedMovie.imdbID) ? 'favorited' : ''}`}
                  >
                    {isFavorite(selectedMovie.imdbID) ? '❤️ Remove from Favorites' : '🤍 Add to Favorites'}
                  </button>
                </div>
                
                <div className="movie-info">
                  <h2>{selectedMovie.Title} ({selectedMovie.Year})</h2>
                  <div className="movie-meta">
                    <span className="rating">⭐ {selectedMovie.imdbRating}/10</span>
                    <span className="runtime">⏱️ {selectedMovie.Runtime}</span>
                    <span className="genre">🎭 {selectedMovie.Genre}</span>
                  </div>
                  <p className="plot">{selectedMovie.Plot}</p>
                  <div className="movie-details-grid">
                    <div className="detail-item">
                      <strong>Director:</strong> {selectedMovie.Director}
                    </div>
                    <div className="detail-item">
                      <strong>Actors:</strong> {selectedMovie.Actors}
                    </div>
                    <div className="detail-item">
                      <strong>Released:</strong> {selectedMovie.Released}
                    </div>
                    <div className="detail-item">
                      <strong>Box Office:</strong> {selectedMovie.BoxOffice || 'N/A'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Movies Grid */}
        {!selectedMovie && movies.length > 0 && (
          <section className="movies-section">
            <h2>Search Results ({movies.length} movies found)</h2>
            <div className="movies-grid">
              {movies.map((movie) => (
                <div key={movie.imdbID} className="movie-card">
                  <div className="movie-card-poster">
                    <img 
                      src={movie.Poster !== 'N/A' ? movie.Poster : '/placeholder-movie.png'} 
                      alt={movie.Title}
                      onClick={() => getMovieDetails(movie.imdbID)}
                    />
                    <button
                      onClick={() => toggleFavorite(movie)}
                      className={`favorite-icon ${isFavorite(movie.imdbID) ? 'favorited' : ''}`}
                    >
                      {isFavorite(movie.imdbID) ? '❤️' : '🤍'}
                    </button>
                  </div>
                  <div className="movie-card-info">
                    <h3 onClick={() => getMovieDetails(movie.imdbID)}>
                      {movie.Title}
                    </h3>
                    <p className="movie-year">{movie.Year}</p>
                    <button 
                      onClick={() => getMovieDetails(movie.imdbID)}
                      className="details-button"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Favorites Section */}
        {!selectedMovie && favorites.length > 0 && (
          <section className="favorites-section">
            <h2>⭐ Your Favorites ({favorites.length})</h2>
            <div className="movies-grid">
              {favorites.map((movie) => (
                <div key={movie.imdbID} className="movie-card">
                  <div className="movie-card-poster">
                    <img 
                      src={movie.Poster !== 'N/A' ? movie.Poster : '/placeholder-movie.png'} 
                      alt={movie.Title}
                      onClick={() => getMovieDetails(movie.imdbID)}
                    />
                    <button
                      onClick={() => toggleFavorite(movie)}
                      className="favorite-icon favorited"
                    >
                      ❤️
                    </button>
                  </div>
                  <div className="movie-card-info">
                    <h3 onClick={() => getMovieDetails(movie.imdbID)}>
                      {movie.Title}
                    </h3>
                    <p className="movie-year">{movie.Year}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

export default MovieSearchApp;