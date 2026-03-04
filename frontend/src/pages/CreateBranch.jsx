import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useBadges } from "../context/BadgeContext";
import api from "../utils/api";
import { toast } from "react-toastify";
import { FaCodeBranch, FaArrowLeft } from "react-icons/fa";
import ImageUpload from "../components/ImageUpload";
import "./CreateStory.css";

const CreateBranch = () => {
  const { parentId } = useParams();
  const navigate = useNavigate();
  const { showNewBadges } = useBadges();
  const [parentStory, setParentStory] = useState(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    mode: "public",
    tags: "",
    coverImage: "",
  });

  useEffect(() => {
    fetchParentStory();
  }, [parentId]);

  const fetchParentStory = async () => {
    try {
      const response = await api.get(`/stories/${parentId}`);
      setParentStory(response.data);

      // Pre-fill fields from parent including the original story content
      setFormData((prev) => ({
        ...prev,
        content:
          response.data.content +
          "\n\n--- Continue your branch from here ---\n\n",
        tags: response.data.tags.join(", "),
        coverImage: response.data.coverImage || "",
      }));
    } catch (error) {
      toast.error("Error loading parent story");
      navigate("/");
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageUpload = (url) => {
    setFormData({ ...formData, coverImage: url });
  };

  const handleImageRemove = () => {
    setFormData({ ...formData, coverImage: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const dataToSend = {
        ...formData,
        tags: formData.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter((tag) => tag),
      };

      const response = await api.post(`/branches/${parentId}`, dataToSend);
      toast.success("Branch created successfully!");

      // Show badge popup if new badges were awarded
      if (response.data.newBadges && response.data.newBadges.length > 0) {
        setTimeout(() => showNewBadges(response.data.newBadges), 500);
      }

      navigate(`/story/${response.data.story.id}`);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to create branch");
    } finally {
      setLoading(false);
    }
  };

  if (!parentStory) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  const branchTypeLabels = { story: "Story", poem: "Poem", novel: "Novel" };
  const typeLabel = branchTypeLabels[parentStory?.contentType] || "Story";

  return (
    <div className="create-story-page container">
      <div className="page-header">
        <button onClick={() => navigate(-1)} className="btn btn-secondary">
          <FaArrowLeft /> Back
        </button>
        <h1>
          <FaCodeBranch /> Create {typeLabel} Branch
        </h1>
      </div>

      <div
        className="branch-info card"
        style={{ marginBottom: "24px", padding: "20px" }}
      >
        <h3>Branching from: {parentStory.title}</h3>
        <p style={{ color: "var(--text-secondary)", marginTop: "8px" }}>
          The original {typeLabel.toLowerCase()} content is pre-loaded below.
          Continue writing your own version after the separator. Your branch
          won't affect the original
          {typeLabel.toLowerCase()}.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="story-form">
        <div className="form-group">
          <label htmlFor="title">Branch Title *</label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
            placeholder="Give your branch a unique title"
            maxLength={200}
          />
        </div>

        <div className="form-group">
          <label htmlFor="content">Your {typeLabel} Continuation *</label>
          <p
            style={{
              fontSize: "14px",
              color: "var(--text-secondary)",
              marginBottom: "8px",
            }}
          >
            The original {typeLabel.toLowerCase()} is shown below. Continue
            writing after the separator line.
          </p>
          <textarea
            id="content"
            name="content"
            value={formData.content}
            onChange={handleChange}
            required
            placeholder="The original story will appear here..."
            rows={20}
          />
          <small className="char-count">
            {formData.content.length} characters
          </small>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="mode">Visibility</label>
            <select
              id="mode"
              name="mode"
              value={formData.mode}
              onChange={handleChange}
            >
              <option value="public">Public - Anyone can see and branch</option>
              <option value="private">Private - Only you can see</option>
              <option value="friends-only">Friends Only</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="tags">Tags (comma-separated)</label>
            <input
              type="text"
              id="tags"
              name="tags"
              value={formData.tags}
              onChange={handleChange}
              placeholder="fantasy, adventure, magic"
            />
          </div>
        </div>

        <ImageUpload
          currentImage={formData.coverImage}
          onImageUpload={handleImageUpload}
          onImageRemove={handleImageRemove}
        />

        <div className="form-actions">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="btn btn-secondary"
          >
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            <FaCodeBranch /> {loading ? "Creating Branch..." : "Create Branch"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateBranch;
