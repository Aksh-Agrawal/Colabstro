import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../utils/api";
import { toast } from "react-toastify";
import { FaUser, FaSave } from "react-icons/fa";
import "./Profile.css";

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    bio: user?.bio || "",
    avatar: user?.avatar || "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await api.put("/auth/profile", formData);
      updateUser(response.data.user);
      setEditing(false);
      toast.success("Profile updated successfully!");
    } catch (error) {
      toast.error("Error updating profile");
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
            {user?.avatar ? (
              <img src={user.avatar} alt={user.username} />
            ) : (
              <div className="avatar-placeholder">
                <FaUser />
              </div>
            )}
          </div>

          <h2>{user?.username}</h2>
          <p className="profile-email">{user?.email}</p>

          {!editing ? (
            <div className="profile-info">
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

              <div className="form-group">
                <label htmlFor="avatar">Avatar URL</label>
                <input
                  type="url"
                  id="avatar"
                  name="avatar"
                  value={formData.avatar}
                  onChange={handleChange}
                  placeholder="https://example.com/avatar.jpg"
                />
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
              {new Date(user?.createdAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
              })}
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
      </div>
    </div>
  );
};

export default Profile;
