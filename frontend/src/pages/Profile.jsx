import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useBadges } from "../context/BadgeContext";
import api from "../utils/api";
import { toast } from "react-toastify";
import { FaUser, FaSave, FaCamera, FaSpinner } from "react-icons/fa";
import BadgeDisplay from "../components/BadgeDisplay";
import "./Profile.css";

const Profile = () => {
  const { user, updateUser } = useAuth();
  const { myBadges, loaded: badgesLoaded } = useBadges();
  const [editing, setEditing] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [formData, setFormData] = useState({
    username: user?.username || "",
    bio: user?.bio || "",
    avatar: user?.avatar || "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size should be less than 5MB");
      return;
    }

    try {
      setAvatarUploading(true);
      const uploadData = new FormData();
      uploadData.append("image", file);

      const uploadRes = await api.post("/upload/image", uploadData);

      const newAvatar = uploadRes.data.url;
      setFormData((prev) => ({ ...prev, avatar: newAvatar }));

      // Save immediately if not in edit mode
      if (!editing) {
        const response = await api.put("/auth/update-profile", {
          bio: user?.bio || "",
          avatar: newAvatar,
        });
        updateUser(response.data.user);
        toast.success("Profile photo updated!");
      }
    } catch (error) {
      console.error("Avatar upload error:", error);
      toast.error(error.response?.data?.message || "Failed to upload photo");
    } finally {
      setAvatarUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await api.put("/auth/update-profile", formData);
      updateUser(response.data.user);
      setEditing(false);
      toast.success("Profile updated successfully!");
    } catch (error) {
      toast.error(error.response?.data?.message || "Error updating profile");
    }
  };

  return (
    <div className="profile-page container">
      <div className="profile-header">
        <h1>
          <FaUser /> My Profile
        </h1>
      </div>

      <div className="profile-content">
        <div className="profile-card card">
          <div className="profile-avatar">
            {avatarUploading ? (
              <div className="avatar-placeholder">
                <FaSpinner className="spin" />
              </div>
            ) : formData.avatar || user?.avatar ? (
              <img src={formData.avatar || user.avatar} alt={user.username} />
            ) : (
              <div className="avatar-placeholder">
                <FaUser />
              </div>
            )}
            <label className="avatar-upload-overlay" title="Change photo">
              <FaCamera />
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                style={{ display: "none" }}
                disabled={avatarUploading}
              />
            </label>
          </div>

          <h2>{user?.username}</h2>
          <p className="profile-email">{user?.email}</p>

          {!editing ? (
            <div className="profile-info">
              <div className="info-section">
                <label>Username</label>
                <p>{user?.username}</p>
              </div>
              <div className="info-section">
                <label>Bio</label>
                <p>{user?.bio || "No bio yet. Tell us about yourself!"}</p>
              </div>
              <button
                onClick={() => setEditing(true)}
                className="btn btn-primary"
              >
                Edit Profile
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="profile-form">
              <div className="form-group">
                <label htmlFor="username">Username</label>
                <input
                  type="text"
                  id="username"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  required
                  minLength={3}
                  maxLength={30}
                  placeholder="Enter username"
                />
              </div>

              <div className="form-group">
                <label htmlFor="bio">Bio</label>
                <textarea
                  id="bio"
                  name="bio"
                  value={formData.bio}
                  onChange={handleChange}
                  placeholder="Tell us about yourself..."
                  rows={4}
                  maxLength={500}
                />
                <small>{formData.bio.length}/500</small>
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  <FaSave /> Save Changes
                </button>
              </div>
            </form>
          )}
        </div>

        <div className="profile-stats card">
          <h3>Statistics</h3>
          <div className="stat-item">
            <span className="stat-label">Member Since</span>
            <span className="stat-value">
              {user?.createdAt
                ? new Date(user.createdAt).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                  })
                : "—"}
            </span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Followers</span>
            <span className="stat-value">{user?.followers?.length || 0}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Following</span>
            <span className="stat-value">{user?.following?.length || 0}</span>
          </div>
        </div>

        {badgesLoaded && <BadgeDisplay badges={myBadges} />}
      </div>
    </div>
  );
};

export default Profile;
