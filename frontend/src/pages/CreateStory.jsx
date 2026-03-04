import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useBadges } from "../context/BadgeContext";
import api from "../utils/api";
import { toast } from "react-toastify";
import { FaSave, FaArrowLeft, FaEye } from "react-icons/fa";
import ImageUpload from "../components/ImageUpload";
import StoryEditor from "../components/StoryEditor";
import "./CreateStory.css";

const CreateStory = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { showNewBadges } = useBadges();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    description: "",
    genre: "Other",
    customGenre: "",
    mode: "public",
    tags: "",
    coverImage: "",
    status: "draft",
    contentType: "story",
  });

  // Keep a ref that always has the latest formData (avoids stale closures)
  const formDataRef = useRef(formData);
  useEffect(() => {
    formDataRef.current = formData;
  }, [formData]);

  const storyGenres = [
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
    "Custom",
  ];

  const poemGenres = [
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
    "Custom",
  ];

  const genres = formData.contentType === "poem" ? poemGenres : storyGenres;

  useEffect(() => {
    if (id) {
      fetchStory();
    }
  }, [id]);

  const fetchStory = async () => {
    try {
      const response = await api.get(`/stories/${id}`);
      const story = response.data;

      if (story.author.id !== user.id) {
        toast.error("You can only edit your own stories");
        navigate("/dashboard");
        return;
      }

      const predefinedStoryGenres = [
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
      const predefinedPoemGenres = [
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
      const contentType = story.contentType || "story";
      const predefinedGenres =
        contentType === "poem" ? predefinedPoemGenres : predefinedStoryGenres;
      const isCustomGenre = !predefinedGenres.includes(story.genre);

      setFormData({
        title: story.title,
        content: story.content,
        description: story.description || "",
        genre: isCustomGenre ? "Custom" : story.genre,
        customGenre: isCustomGenre ? story.genre : "",
        mode: story.mode,
        tags: story.tags.join(", "),
        coverImage: story.coverImage || "",
        status: story.status,
        contentType: story.contentType || "story",
      });
    } catch (error) {
      toast.error(
        `Error loading ${formData.contentType === "poem" ? "poem" : formData.contentType === "novel" ? "novel" : "story"}`,
      );
      navigate("/dashboard");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "contentType") {
      // Reset genre when switching content type since genres differ
      setFormData((prev) => ({
        ...prev,
        contentType: value,
        genre: "Other",
        customGenre: "",
      }));
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = (url) => {
    console.log("Image uploaded, URL:", url);
    setFormData((prev) => ({ ...prev, coverImage: url }));
  };

  const handleImageRemove = () => {
    setFormData((prev) => ({ ...prev, coverImage: "" }));
  };

  const handleSubmit = async (e, status) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Use ref to get the absolute latest formData (avoids stale closure)
      const currentData = formDataRef.current;
      console.log("Submitting story with coverImage:", currentData.coverImage);

      const dataToSend = {
        ...currentData,
        genre:
          currentData.genre === "Custom"
            ? currentData.customGenre.trim() || "Other"
            : currentData.genre,
        tags: currentData.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter((tag) => tag),
        status: status || currentData.status,
      };
      delete dataToSend.customGenre;

      let response;
      if (id) {
        response = await api.put(`/stories/${id}`, dataToSend);
      } else {
        response = await api.post("/stories", dataToSend);
      }

      toast.success(
        id
          ? `${typeLabel} updated successfully!`
          : `${typeLabel} created successfully!`,
      );

      // Show badge popup if new badges were awarded
      if (response.data.newBadges && response.data.newBadges.length > 0) {
        setTimeout(() => showNewBadges(response.data.newBadges), 500);
      }

      navigate(`/story/${response.data.story.id}`);
    } catch (error) {
      toast.error(
        error.response?.data?.message || `Failed to save ${typeLabelLower}`,
      );
    } finally {
      setLoading(false);
    }
  };

  const typeLabels = { story: "Story", poem: "Poem", novel: "Novel" };
  const typeLabel = typeLabels[formData.contentType] || "Story";
  const typeLabelLower = typeLabel.toLowerCase();

  return (
    <div className="create-story-page container">
      <div className="page-header">
        <button onClick={() => navigate(-1)} className="btn btn-secondary">
          <FaArrowLeft /> Back
        </button>
        <h1>{id ? `Edit ${typeLabel}` : `Create New ${typeLabel}`}</h1>
      </div>

      <form
        onSubmit={(e) => handleSubmit(e, "published")}
        className="story-form"
      >
        <div className="form-section">
          <h2 className="section-title">Basic Information</h2>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="contentType">Content Type</label>
              <select
                id="contentType"
                name="contentType"
                value={formData.contentType}
                onChange={handleChange}
              >
                <option value="story">Story</option>
                <option value="poem">Poem</option>
                <option value="novel">Novel</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="title">{typeLabel} Title *</label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                placeholder="Enter a captivating title"
                maxLength={200}
              />
            </div>

            <div className="form-group">
              <label htmlFor="genre">
                {formData.contentType === "poem" ? "Poem Style" : "Genre"}
              </label>
              <select
                id="genre"
                name="genre"
                value={formData.genre}
                onChange={handleChange}
              >
                {genres.map((genre) => (
                  <option key={genre} value={genre}>
                    {genre}
                  </option>
                ))}
              </select>
              {formData.genre === "Custom" && (
                <input
                  type="text"
                  name="customGenre"
                  value={formData.customGenre}
                  onChange={handleChange}
                  placeholder="Enter your custom genre"
                  className="custom-genre-input"
                  maxLength={50}
                  style={{ marginTop: "0.5rem" }}
                />
              )}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder={`Write a short summary of your ${typeLabelLower} to attract readers...`}
              maxLength={500}
              rows={3}
              className="description-textarea"
            />
            <small className="char-count">
              {formData.description.length}/500
            </small>
          </div>
        </div>

        <div className="form-section">
          <h2 className="section-title">Your {typeLabel}</h2>
          <div className="form-group">
            <label>{typeLabel} Content *</label>
            <StoryEditor
              content={formData.content}
              onChange={(html) =>
                setFormData((prev) => ({ ...prev, content: html }))
              }
              placeholder={`Start writing your ${typeLabelLower}... Let your imagination flow!`}
            />
          </div>
        </div>

        <div className="form-section">
          <h2 className="section-title">Settings</h2>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="mode">Visibility</label>
              <select
                id="mode"
                name="mode"
                value={formData.mode}
                onChange={handleChange}
              >
                <option value="public">
                  Public - Anyone can see and branch
                </option>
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
                placeholder="e.g. magic, adventure, dragons"
              />
            </div>
          </div>
        </div>

        <div className="form-section">
          <h2 className="section-title">Cover Image</h2>
          <ImageUpload
            currentImage={formData.coverImage}
            onImageUpload={handleImageUpload}
            onImageRemove={handleImageRemove}
          />
        </div>

        <div className="form-actions">
          <button
            type="button"
            onClick={(e) => handleSubmit(e, "draft")}
            className="btn btn-secondary"
            disabled={loading}
          >
            <FaSave /> Save as Draft
          </button>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            <FaSave /> {id ? `Update ${typeLabel}` : `Publish ${typeLabel}`}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateStory;
