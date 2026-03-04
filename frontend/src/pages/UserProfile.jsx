import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../utils/api";
import {
  FaUser,
  FaBook,
  FaHeart,
  FaEye,
  FaCodeBranch,
  FaUserPlus,
  FaUserMinus,
} from "react-icons/fa";
import { toast } from "react-toastify";
import BadgeDisplay from "../components/BadgeDisplay";
import "./Profile.css";
import "./UserProfile.css";

const UserProfile = () => {
  const { id } = useParams();
  const { user: currentUser } = useAuth();
  const [profileUser, setProfileUser] = useState(null);
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);
  const [userBadges, setUserBadges] = useState([]);

  useEffect(() => {
    fetchUserProfile();
    fetchUserStories();
    fetchUserBadges();
  }, [id, currentUser]);

  const fetchUserProfile = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/auth/user/${id}`);
      setProfileUser(response.data.user);
      // Check if current user follows this profile
      if (currentUser && response.data.user.followers) {
        setIsFollowing(response.data.user.followers.includes(currentUser.id));
      }
    } catch (err) {
      console.error("Error fetching user profile:", err);
      setError("User not found");
    } finally {
      setLoading(false);
    }
  };

  const handleFollowToggle = async () => {
    if (!currentUser) {
      toast.info("Please log in to follow users");
      return;
    }
    try {
      setFollowLoading(true);
      const response = await api.post(`/auth/follow/${id}`);
      setIsFollowing(response.data.following);
      // Update follower count locally
      setProfileUser((prev) => ({
        ...prev,
        followers: response.data.following
          ? [...(prev.followers || []), currentUser.id]
          : (prev.followers || []).filter((fid) => fid !== currentUser.id),
      }));
      toast.success(response.data.message);
    } catch (err) {
      console.error("Follow error:", err);
      toast.error(err.response?.data?.message || "Failed to follow/unfollow");
    } finally {
      setFollowLoading(false);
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

  const fetchUserBadges = async () => {
    try {
      const response = await api.get(`/badges/user/${id}`);
      setUserBadges(response.data.badges || []);
    } catch (err) {
      console.error("Error fetching user badges:", err);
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
            Browse Works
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
            {isOwnProfile ? (
              <Link to="/profile" className="btn btn-primary">
                Edit Profile
              </Link>
            ) : currentUser ? (
              <button
                className={`btn follow-btn ${isFollowing ? "follow-btn--following" : "follow-btn--default"}`}
                onClick={handleFollowToggle}
                disabled={followLoading}
              >
                {followLoading ? (
                  "..."
                ) : isFollowing ? (
                  <>
                    <FaUserMinus /> Unfollow
                  </>
                ) : (
                  <>
                    <FaUserPlus /> Follow
                  </>
                )}
              </button>
            ) : null}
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
            <span className="stat-label">Works</span>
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

        <BadgeDisplay badges={userBadges} />
      </div>

      {/* User's Stories */}
      <div className="user-stories-section">
        <h2 className="section-heading">
          <FaBook /> Works by {profileUser.username}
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
          <p className="text-muted">No published works yet.</p>
        )}
      </div>
    </div>
  );
};

export default UserProfile;
