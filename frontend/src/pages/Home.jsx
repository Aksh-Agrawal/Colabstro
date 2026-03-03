import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../utils/api";
import StoryCard from "../components/StoryCard";
import { FaSearch, FaPen } from "react-icons/fa";
import "./Home.css";

const Home = () => {
  const { isAuthenticated } = useAuth();
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [genre, setGenre] = useState("All");
  const [contentType, setContentType] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const storyGenres = [
    "All",
    "Fantasy",
    "Sci-Fi",
    "Mystery",
    "Romance",
    "Horror",
    "Adventure",
    "Drama",
    "Comedy",
    "Thriller",
    "Other",
  ];

  const poemGenres = [
    "All",
    "Free Verse",
    "Haiku",
    "Sonnet",
    "Ballad",
    "Limerick",
    "Ode",
    "Elegy",
    "Epic",
    "Lyric",
    "Narrative",
    "Acrostic",
    "Ghazal",
    "Other",
  ];

  const genres = contentType === "poem" ? poemGenres : storyGenres;

  useEffect(() => {
    fetchStories();
  }, [page, genre, sortBy, appliedSearch, contentType]);

  const fetchStories = async () => {
    try {
      setLoading(true);
      const params = { page, limit: 12 };
      if (genre !== "All") params.genre = genre;
      if (appliedSearch) params.search = appliedSearch;
      if (contentType !== "all") params.contentType = contentType;

      const response = await api.get("/stories", { params });
      setStories(response.data.stories);
      setTotalPages(response.data.totalPages);
      setTotal(response.data.total || response.data.stories.length);
    } catch (error) {
      console.error("Error fetching stories:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setAppliedSearch(search.trim());
  };

  const clearSearch = () => {
    setSearch("");
    setAppliedSearch("");
    setGenre("All");
    setContentType("all");
    setPage(1);
  };

  return (
    <div className="explore-page">
      {/* Header */}
      <section className="explore-header">
        <div className="container explore-header-content">
          <div className="explore-header-text">
            <h1 className="explore-title">Explore</h1>
            <p className="explore-subtitle">
              Browse community stories, poems, and novels across every genre.
            </p>
          </div>

          {/* Search */}
          <form onSubmit={handleSearch} className="explore-search">
            <div className="search-wrapper">
              <FaSearch className="search-icon" />
              <input
                type="text"
                placeholder="Search stories, poems & novels..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="search-input"
              />
              {search && (
                <button
                  type="button"
                  className="search-clear"
                  onClick={clearSearch}
                >
                  &times;
                </button>
              )}
              <button type="submit" className="search-btn">
                Search
              </button>
            </div>
          </form>
        </div>
      </section>

      <hr className="section-rule" />

      {/* Content Type Filter */}
      <section className="genre-section container">
        <div className="genre-pills" style={{ marginBottom: "12px" }}>
          {[
            { value: "all", label: "All Types" },
            { value: "story", label: "Stories" },
            { value: "poem", label: "Poems" },
            { value: "novel", label: "Novels" },
          ].map((t) => (
            <button
              key={t.value}
              className={`genre-pill ${contentType === t.value ? "active" : ""}`}
              onClick={() => {
                setContentType(t.value);
                setGenre("All");
                setPage(1);
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </section>

      {/* Genre Filters */}
      <section className="genre-section container">
        <div className="genre-pills">
          {genres.map((g) => (
            <button
              key={g}
              className={`genre-pill ${genre === g ? "active" : ""}`}
              onClick={() => {
                setGenre(g);
                setPage(1);
              }}
            >
              {g}
            </button>
          ))}
        </div>
      </section>

      {/* Results Bar */}
      <section className="results-bar container">
        <div className="results-info">
          <h2 className="results-title">
            {genre !== "All"
              ? `${genre}`
              : appliedSearch
                ? `Results for "${appliedSearch}"`
                : contentType === "poem"
                  ? "All Poems"
                  : contentType === "novel"
                    ? "All Novels"
                    : contentType === "story"
                      ? "All Stories"
                      : "All Works"}
          </h2>
          <span className="results-count">
            {total} {total === 1 ? "result" : "results"}
          </span>
        </div>

        <div className="results-actions">
          {(genre !== "All" || appliedSearch || contentType !== "all") && (
            <button className="clear-filters-btn" onClick={clearSearch}>
              Clear Filters
            </button>
          )}

          {isAuthenticated && (
            <Link to="/create-story" className="btn btn-primary btn-sm">
              <FaPen /> Write
            </Link>
          )}
        </div>
      </section>

      {/* Stories Grid */}
      <section className="stories-grid-section container">
        {loading ? (
          <div className="explore-loading">
            <div className="loading-grid">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="skeleton-card">
                  <div className="skeleton-cover" />
                  <div className="skeleton-body">
                    <div className="skeleton-line wide" />
                    <div className="skeleton-line" />
                    <div className="skeleton-line short" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : stories.length > 0 ? (
          <>
            <div className="stories-grid">
              {stories.map((story) => (
                <StoryCard key={story.id} story={story} />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="explore-pagination">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="page-btn"
                >
                  Previous
                </button>

                <div className="page-numbers">
                  {[...Array(totalPages)].map((_, i) => (
                    <button
                      key={i + 1}
                      onClick={() => setPage(i + 1)}
                      className={`page-num ${page === i + 1 ? "active" : ""}`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="page-btn"
                >
                  Next
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="explore-empty">
            <h3>No stories found</h3>
            <p>
              {search || genre !== "All" || contentType !== "all"
                ? "Try adjusting your filters or search terms."
                : "Be the first to share your story, poem, or novel."}
            </p>
            <div className="empty-actions">
              {(search || genre !== "All" || contentType !== "all") && (
                <button className="btn btn-secondary" onClick={clearSearch}>
                  Clear Filters
                </button>
              )}
              {isAuthenticated && (
                <Link to="/create-story" className="btn btn-primary">
                  Create New Work
                </Link>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;
