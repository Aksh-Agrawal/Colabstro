import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import DOMPurify from "dompurify";
import { useAuth } from "../context/AuthContext";
import api from "../utils/api";
import { toast } from "react-toastify";
import {
  FaHeart,
  FaEye,
  FaCodeBranch,
  FaEdit,
  FaTrash,
  FaArrowLeft,
  FaUser,
  FaComment,
  FaRegHeart,
} from "react-icons/fa";
import ConfirmModal from "../components/ConfirmModal";
import StoryBranchTree from "../components/StoryBranchTree";
import InteractiveReader from "../components/InteractiveReader";
import "./StoryDetail.css";

const StoryDetail = () => {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [story, setStory] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [suggestionForm, setSuggestionForm] = useState({
    content: "",
    type: "general",
  });
  const [showSuggestionForm, setShowSuggestionForm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showBranchTree, setShowBranchTree] = useState(false);
  const [showReader, setShowReader] = useState(false);

  useEffect(() => {
    fetchStoryData();
  }, [id]);

  const fetchStoryData = async () => {
    try {
      setLoading(true);
      const [storyRes, suggestionsRes, branchesRes] = await Promise.all([
        api.get(`/stories/${id}`),
        api.get(`/suggestions/${id}`),
        api.get(`/branches/${id}`),
      ]);

      setStory(storyRes.data);
      setSuggestions(suggestionsRes.data);
      setBranches(branchesRes.data);
    } catch (error) {
      toast.error("Error loading story");
      navigate("/");
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async () => {
    if (!isAuthenticated) {
      toast.info("Please login to like stories");
      return;
    }

    try {
      await api.post(`/stories/${id}/like`);
      fetchStoryData();
    } catch (error) {
      toast.error("Error liking story");
    }
  };

  const handleDelete = () => {
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    setShowDeleteConfirm(false);
    try {
      await api.delete(`/stories/${id}`);
      toast.success(`${typeLabel} deleted successfully`);
      navigate("/dashboard");
    } catch (error) {
      toast.error("Error deleting story");
    }
  };

  const handleSuggestionSubmit = async (e) => {
    e.preventDefault();
    if (!suggestionForm.content.trim()) return;

    try {
      await api.post(`/suggestions/${id}`, suggestionForm);
      toast.success("Suggestion added!");
      setSuggestionForm({ content: "", type: "general" });
      setShowSuggestionForm(false);
      fetchStoryData();
    } catch (error) {
      toast.error("Error adding suggestion");
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatDateTime = (date) => {
    const d = new Date(date);
    return (
      d.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      }) +
      " at " +
      d.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      })
    );
  };

  const wasUpdated = (story) => {
    if (!story.updatedAt || !story.createdAt) return false;
    const created = new Date(story.createdAt).getTime();
    const updated = new Date(story.updatedAt).getTime();
    return Math.abs(updated - created) > 60000; // more than 1 min apart
  };

  const stripHtml = (html) => {
    const tmp = document.createElement("div");
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || "";
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  if (!story) {
    return <div className="container">Content not found</div>;
  }

  const isAuthor = user?.id === story.author?.id;
  const isLiked = story.likes?.includes(user?.id);
  const typeLabels = { story: "Story", poem: "Poem", novel: "Novel" };
  const typeLabel = typeLabels[story.contentType] || "Story";
  const isNonStory = story.contentType && story.contentType !== "story";

  return (
    <>
      <div className="story-detail-page">
        <div className="story-hero">
          <div className="container">
            <button
              onClick={() => navigate(-1)}
              className="btn btn-secondary btn-sm back-btn"
            >
              <FaArrowLeft /> Back
            </button>

            {story.coverImage && (
              <div className="story-cover">
                <img
                  src={story.coverImage}
                  alt={story.title}
                  className="story-cover-image"
                />
              </div>
            )}

            <h1 className="story-title">{story.title}</h1>

            <div className="story-meta-bar">
              <div className="author-info">
                <FaUser />
                <Link to={`/profile/${story.author.id}`}>
                  {story.author.username}
                </Link>
              </div>
              <div className="story-dates">
                <span className="story-date">
                  Published {formatDateTime(story.createdAt)}
                </span>
                {wasUpdated(story) && (
                  <span className="story-date story-updated">
                    Updated {formatDateTime(story.updatedAt)}
                  </span>
                )}
              </div>
              <span className="badge">{story.genre}</span>
              {isNonStory && (
                <span className="badge badge-primary">{typeLabel}</span>
              )}
              {!story.isOriginal && (
                <span className="badge badge-primary">Branch</span>
              )}
            </div>

            {story.description && (
              <p className="story-description">{story.description}</p>
            )}

            <div className="story-actions">
              <button
                onClick={handleLike}
                className={`btn btn-secondary ${isLiked ? "liked" : ""}`}
              >
                {isLiked ? <FaHeart /> : <FaRegHeart />}{" "}
                {story.likes?.length || 0}
              </button>
              <span className="stat">
                <FaEye /> {story.views}
              </span>
              <Link to={`/branch/${id}`} className="btn btn-primary">
                <FaCodeBranch /> Create Branch
              </Link>
              <button
                onClick={() => setShowBranchTree(true)}
                className="btn btn-secondary"
                title="View interactive story branch tree"
              >
                <FaCodeBranch /> Story Map
              </button>
              <button
                onClick={() => setShowReader(true)}
                className="btn btn-secondary"
                title="Read as choose-your-own-adventure"
              >
                📖 Read Interactively
              </button>
              {isAuthor && (
                <>
                  <Link to={`/story/${id}/edit`} className="btn btn-secondary">
                    <FaEdit /> Edit
                  </Link>
                  <button
                    onClick={handleDelete}
                    className="btn btn-secondary delete-btn"
                  >
                    <FaTrash /> Delete
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="container story-content-container">
          <div className="story-main">
            <div className="story-content card">
              <div
                className="story-text"
                dangerouslySetInnerHTML={{
                  __html: DOMPurify.sanitize(story.content),
                }}
              />
            </div>

            {/* Branches Section */}
            {branches.length > 0 && (
              <div className="branches-section">
                <h2>
                  <FaCodeBranch /> {typeLabel} Branches ({branches.length})
                </h2>
                <div className="branches-grid">
                  {branches.map((branch) => (
                    <Link
                      key={branch.id}
                      to={`/story/${branch.id}`}
                      className="branch-card card"
                    >
                      <h4>{branch.title}</h4>
                      <p>{stripHtml(branch.content).substring(0, 100)}...</p>
                      <div className="branch-meta">
                        <span>
                          <FaUser /> {branch.author.username}
                        </span>
                        <span>
                          <FaHeart /> {branch.likes?.length || 0}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Suggestions Section */}
            <div className="suggestions-section">
              <div className="suggestions-header">
                <h2>
                  <FaComment /> Suggestions ({suggestions.length})
                </h2>
                {isAuthenticated && (
                  <button
                    onClick={() => setShowSuggestionForm(!showSuggestionForm)}
                    className="btn btn-primary btn-sm"
                  >
                    Add Suggestion
                  </button>
                )}
              </div>

              {showSuggestionForm && (
                <form
                  onSubmit={handleSuggestionSubmit}
                  className="suggestion-form card"
                >
                  <div className="form-group">
                    <select
                      value={suggestionForm.type}
                      onChange={(e) =>
                        setSuggestionForm({
                          ...suggestionForm,
                          type: e.target.value,
                        })
                      }
                    >
                      <option value="general">General</option>
                      <option value="improvement">Improvement</option>
                      <option value="plot">Plot</option>
                      <option value="character">Character</option>
                      <option value="grammar">Grammar</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <textarea
                      value={suggestionForm.content}
                      onChange={(e) =>
                        setSuggestionForm({
                          ...suggestionForm,
                          content: e.target.value,
                        })
                      }
                      placeholder="Share your suggestion..."
                      rows={4}
                      required
                    />
                  </div>
                  <button type="submit" className="btn btn-primary btn-sm">
                    Submit
                  </button>
                </form>
              )}

              <div className="suggestions-list">
                {suggestions.length > 0 ? (
                  suggestions.map((suggestion) => (
                    <div key={suggestion.id} className="suggestion-card card">
                      <div className="suggestion-header">
                        <div className="suggestion-author">
                          <FaUser />
                          <Link to={`/profile/${suggestion.author.id}`}>
                            <strong>{suggestion.author.username}</strong>
                          </Link>
                          <span className="badge badge-sm">
                            {suggestion.type}
                          </span>
                        </div>
                        <small className="text-muted">
                          {formatDate(suggestion.createdAt)}
                        </small>
                      </div>
                      <p className="suggestion-content">{suggestion.content}</p>
                      <div className="suggestion-footer">
                        <span>
                          <FaHeart /> {suggestion.likes?.length || 0}
                        </span>
                        {suggestion.isResolved && (
                          <span className="badge badge-success">Resolved</span>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="no-suggestions">
                    No suggestions yet. Be the first to help improve this{" "}
                    {typeLabel.toLowerCase()}!
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="story-sidebar">
            {story.parentStory && (
              <div className="parent-story-card card">
                <h3>Parent {typeLabel}</h3>
                <Link
                  to={`/story/${story.parentStory.id}`}
                  className="parent-link"
                >
                  <FaCodeBranch /> {story.parentStory.title}
                </Link>
              </div>
            )}

            {story.tags && story.tags.length > 0 && (
              <div className="tags-card card">
                <h3>Tags</h3>
                <div className="tags-list">
                  {story.tags.map((tag, index) => (
                    <span key={index} className="badge">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmModal
        show={showDeleteConfirm}
        title="Delete Story"
        message="Are you sure you want to delete this story? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
        icon={<FaTrash />}
        onConfirm={confirmDelete}
        onCancel={() => setShowDeleteConfirm(false)}
      />

      {showBranchTree && (
        <StoryBranchTree
          storyId={id}
          storyTitle={story?.title || "Story"}
          onClose={() => setShowBranchTree(false)}
        />
      )}

      {showReader && (
        <InteractiveReader
          storyId={id}
          storyTitle={story?.title || "Story"}
          onClose={() => setShowReader(false)}
        />
      )}
    </>
  );
};

export default StoryDetail;
