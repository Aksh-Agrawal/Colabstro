import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../utils/api";
import StoryCard from "../components/StoryCard";
import { FaPen, FaBook, FaCodeBranch } from "react-icons/fa";
import "./Dashboard.css";

const Dashboard = () => {
  const { user } = useAuth();
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all"); // all, published, draft

  useEffect(() => {
    fetchMyStories();
  }, []);

  const fetchMyStories = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/stories/user/${user.id}`);
      setStories(response.data);
    } catch (error) {
      console.error("Error fetching stories:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredStories = stories.filter((story) => {
    if (filter === "all") return true;
    return story.status === filter;
  });

  return (
    <div className="dashboard-page container">
      <div className="dashboard-header">
        <div>
          <h1>Welcome back, {user?.username}!</h1>
          <p className="dashboard-subtitle">
            Continue your storytelling, poetry & novel writing journey
          </p>
        </div>
        <Link to="/create-story" className="btn btn-primary">
          <FaPen /> Write New
        </Link>
      </div>

      <div className="dashboard-stats">
        <div className="stat-card card">
          <FaBook className="stat-icon" />
          <div>
            <h3>{stories.length}</h3>
            <p>Total Works</p>
          </div>
        </div>
        <div className="stat-card card">
          <FaPen className="stat-icon" />
          <div>
            <h3>{stories.filter((s) => s.status === "published").length}</h3>
            <p>Published</p>
          </div>
        </div>
        <div className="stat-card card">
          <FaCodeBranch className="stat-icon" />
          <div>
            <h3>{stories.filter((s) => !s.isOriginal).length}</h3>
            <p>Branches Created</p>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="dashboard-filters">
          <h2>My Works</h2>
          <div className="filter-tabs">
            <button
              className={`filter-tab ${filter === "all" ? "active" : ""}`}
              onClick={() => setFilter("all")}
            >
              All
            </button>
            <button
              className={`filter-tab ${filter === "published" ? "active" : ""}`}
              onClick={() => setFilter("published")}
            >
              Published
            </button>
            <button
              className={`filter-tab ${filter === "draft" ? "active" : ""}`}
              onClick={() => setFilter("draft")}
            >
              Drafts
            </button>
          </div>
        </div>

        {loading ? (
          <div className="loading">
            <div className="spinner"></div>
            <p>Loading your works...</p>
          </div>
        ) : filteredStories.length > 0 ? (
          <div className="grid grid-3">
            {filteredStories.map((story) => (
              <StoryCard key={story.id} story={story} />
            ))}
          </div>
        ) : (
          <div className="no-stories">
            <p>No works found.</p>
            <Link to="/create-story" className="btn btn-primary">
              <FaPen /> Create Your First Story or Poem
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
