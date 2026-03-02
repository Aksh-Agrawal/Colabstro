import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../utils/api";
import { FaUser, FaBook, FaHeart, FaEye, FaCodeBranch } from "react-icons/fa";
import "./Profile.css";
import "./UserProfile.css";

const UserProfile = () => {
  const { id } = useParams();
  const { user: currentUser } = useAuth();
  const [profileUser, setProfileUser] = useState(null);
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchUserProfile();
    fetchUserStories();
  }, [id]);

  const fetchUserProfile = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/auth/user/${id}`);
      setProfileUser(response.data.user);
    } catch (err) {
      console.error("Error fetching user profile:", err);
      setError("User not found");
    } finally {
      setLoading(false);
    }
  };

  const fetchUserStories = async () => {
    try {
      const response = await api.get(`/stories?author=${id}`);
      setStories(response.data.stories || []);
    } catch (err) {
      console.error("Error fetching user stories:", err);
    }
  };

  const formatDate = (date) => {
    if (!date) return "—";
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
    });
  };

  if (loading) {
    return (
      <div className="profile-page container">
        <p className="text-center" style={{ padding: "60px 0" }}>
          Loading profile...
        </p>
      </div>
    );
  }

  if (error || !profileUser) {
    return (
      <div className="profile-page container">
        <div className="text-center" style={{ padding: "60px 0" }}>
          <h2>User not found</h2>
          <p className="text-muted">
            This user doesn't exist or has been removed.
          </p>
          <Link
            to="/stories"
            className="btn btn-primary"
            style={{ marginTop: "16px" }}
          >
            Browse Stories
          </Link>
        </div>
      </div>
    );
  }

  const isOwnProfile = currentUser?.id === id;

  return (
    <div className="profile-page container">
      <div className="profile-header">
        <h1>
          <FaUser /> {profileUser.username}'s Profile
        </h1>
      </div>

      <div className="profile-content">
        <div className="profile-card card">
          <div className="profile-avatar">
            {profileUser.avatar ? (
              <img src={profileUser.avatar} alt={profileUser.username} />
            ) : (
              <div className="avatar-placeholder">
                <FaUser />
              </div>
            )}
          </div>

          <h2>{profileUser.username}</h2>

          <div className="profile-info">
            <div className="info-section">
              <label>Bio</label>
              <p>{profileUser.bio || "This user hasn't written a bio yet."}</p>
            </div>
            {isOwnProfile && (
              <Link to="/profile" className="btn btn-primary">
                Edit Profile
              </Link>
            )}
          </div>
        </div>

        <div className="profile-stats card">
          <h3>Statistics</h3>
          <div className="stat-item">
            <span className="stat-label">Member Since</span>
            <span className="stat-value">
              {formatDate(profileUser.createdAt)}
            </span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Stories</span>
            <span className="stat-value">{stories.length}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Followers</span>
            <span className="stat-value">
              {profileUser.followers?.length || 0}
            </span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Following</span>
            <span className="stat-value">
              {profileUser.following?.length || 0}
            </span>
          </div>
        </div>
      </div>

      {/* User's Stories */}
      <div className="user-stories-section">
        <h2 className="section-heading">
          <FaBook /> Stories by {profileUser.username}
        </h2>
        {stories.length > 0 ? (
          <div className="user-stories-grid">
            {stories.map((story) => (
              <Link
                key={story.id}
                to={`/story/${story.id}`}
                className="user-story-item card"
              >
                {story.coverImage && (
                  <div className="user-story-cover">
                    <img src={story.coverImage} alt={story.title} />
                  </div>
                )}
                <div className="user-story-info">
                  <h3>{story.title}</h3>
                  <span className="badge">{story.genre}</span>
                  {story.description && (
                    <p className="user-story-desc">
                      {story.description.substring(0, 100)}
                      {story.description.length > 100 ? "..." : ""}
                    </p>
                  )}
                  <div className="user-story-stats">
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
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-muted">No published stories yet.</p>
        )}
      </div>
    </div>
  );
};

export default UserProfile;
