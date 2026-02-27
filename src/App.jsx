import { useEffect, useMemo, useState } from 'react'
import './App.css'

const API_KEY = '99b965e6'
const API_BASE = 'https://www.omdbapi.com/'

const ROWS = [
  {
    key: 'trending',
    title: 'Trending Now',
    query: 'new releases',
  },
  {
    key: 'top_rated',
    title: 'Top Rated',
    query: 'oscar winners',
  },
  {
    key: 'action',
    title: 'Action Movies',
    query: 'action',
  },
  {
    key: 'comedy',
    title: 'Comedy Movies',
    query: 'comedy',
  },
  {
    key: 'horror',
    title: 'Horror Movies',
    query: 'horror',
  },
  {
    key: 'romance',
    title: 'Romance Movies',
    query: 'romance',
  },
  {
    key: 'documentaries',
    title: 'Documentaries',
    query: 'documentary',
  },
]

function MovieRow({ title, movies }) {
  return (
    <section className="movie-row">
      <h2>{title}</h2>
      <div className="movie-row__rail">
        {movies.map((movie) => {
          const posterPath = movie.Poster
          if (!posterPath) return null
          if (posterPath === 'N/A') return null

          return (
            <article className="movie-card" key={movie.imdbID}>
              <img
                src={posterPath}
                alt={movie.Title || 'Movie poster'}
                loading="lazy"
              />
            </article>
          )
        })}
      </div>
    </section>
  )
}

function App() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function loadMovies() {
      setLoading(true)
      setError('')
      try {
        const data = await Promise.all(
          ROWS.map(async (row) => {
            const searchParams = new URLSearchParams({
              apikey: API_KEY,
              s: row.query,
              type: 'movie',
            })
            const response = await fetch(`${API_BASE}?${searchParams.toString()}`)
            if (!response.ok) {
              throw new Error(`OMDb request failed for ${row.key}: ${response.status}`)
            }
            const json = await response.json()
            if (json.Response === 'False') {
              throw new Error(json.Error || `OMDb search failed for ${row.key}`)
            }
            return { ...row, movies: json.Search || [] }
          }),
        )

        if (!cancelled) {
          setRows(data)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to fetch OMDb data.')
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadMovies()
    return () => {
      cancelled = true
    }
  }, [])

  const heroMovie = useMemo(() => {
    const trending = rows.find((row) => row.key === 'trending')
    return trending?.movies?.[0] || rows?.[0]?.movies?.[0] || null
  }, [rows])

  return (
    <div className="app">
      <header className="navbar">
        <div className="navbar__brand">NETFLIX</div>
        <nav className="navbar__links">
          <a href="#0">Home</a>
          <a href="#0">TV Shows</a>
          <a href="#0">Movies</a>
          <a href="#0">My List</a>
        </nav>
      </header>

      <section
        className="hero"
        style={{
          backgroundImage: heroMovie?.Poster && heroMovie.Poster !== 'N/A'
            ? `linear-gradient(180deg, rgba(0,0,0,0.2) 20%, #141414 90%), url(${heroMovie.Poster})`
            : 'linear-gradient(180deg, rgba(0,0,0,0.25) 20%, #141414 90%)',
        }}
      >
        <div className="hero__content">
          <h1>{heroMovie?.Title || 'Popular on Netflix'}</h1>
          <p>
            {heroMovie?.Year
              ? `Released in ${heroMovie.Year}. Browse movies powered by the OMDb API in a Netflix-like experience.`
              : 'Browse movies powered by the OMDb API in a Netflix-like experience.'}
          </p>
          <div className="hero__actions">
            <button className="btn btn--light" type="button">
              Play
            </button>
            <button className="btn btn--dark" type="button">
              More Info
            </button>
          </div>
        </div>
      </section>

      <main className="rows">
        {loading && <p className="state-text">Loading movies from OMDb...</p>}
        {error && <p className="state-text state-text--error">{error}</p>}
        {!loading &&
          !error &&
          rows.map((row) => <MovieRow key={row.key} title={row.title} movies={row.movies} />)}
      </main>
    </div>
  )
}

export default App
