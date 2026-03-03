import { Link } from "react-router-dom";
import { FaHeart, FaEye, FaCodeBranch, FaUser } from "react-icons/fa";
import "./StoryCard.css";

const StoryCard = ({ story }) => {
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // Safety check - don't render if no story ID
  if (!story || !story.id) {
    console.error("Story missing ID:", story);
    return null;
  }

  return (
    <div className="story-card card">
      {story.coverImage && (
        <div className="story-cover">
          <img src={story.coverImage} alt={story.title} />
        </div>
      )}

      <div className="story-header">
        <h3 className="story-title">
          <Link to={`/story/${story.id}`}>{story.title}</Link>
        </h3>
        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
          {story.contentType && story.contentType !== "story" && (
            <span className="badge badge-primary">
              {story.contentType === "poem" ? "Poem" : "Novel"}
            </span>
          )}
          <span className="badge">{story.genre}</span>
        </div>
      </div>

      {story.description ? (
        <p className="story-excerpt">
          {story.description.substring(0, 150)}
          {story.description.length > 150 ? "..." : ""}
        </p>
      ) : (
        <p className="story-excerpt">
          {(() => {
            const tmp = document.createElement("div");
            tmp.innerHTML = story.content;
            const text = tmp.textContent || tmp.innerText || "";
            return text.substring(0, 150);
          })()}
          ...
        </p>
      )}

      <div className="story-meta">
        <div className="story-author">
          <FaUser />
          {story.author?.id ? (
            <Link
              to={`/profile/${story.author.id}`}
              onClick={(e) => e.stopPropagation()}
              className="author-link"
            >
              {story.author.username}
            </Link>
          ) : (
            <span>Anonymous</span>
          )}
        </div>
        <div className="story-stats">
          <span>
            <FaHeart /> {story.likes?.length || 0}
          </span>
          <span>
            <FaEye /> {story.views || 0}
          </span>
          {story.branches?.length > 0 && (
            <span>
              <FaCodeBranch /> {story.branches.length}
            </span>
          )}
        </div>
      </div>

      <div className="story-footer">
        <small className="text-muted">{formatDate(story.createdAt)}</small>
        {!story.isOriginal && (
          <span className="badge badge-primary">Branch</span>
        )}
      </div>
    </div>
  );
};

export default StoryCard;
