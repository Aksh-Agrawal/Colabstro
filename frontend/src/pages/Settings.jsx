import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FaUser,
  FaEnvelope,
  FaLock,
  FaSave,
  FaArrowLeft,
  FaCamera,
  FaTrash,
  FaPalette,
  FaSun,
  FaMoon,
} from "react-icons/fa";
import api from "../utils/api";
import ImageUpload from "../components/ImageUpload";
import ConfirmModal from "../components/ConfirmModal";
import { useTheme } from "../context/ThemeContext";
import "./Settings.css";

const Settings = () => {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();
  const { theme, setTheme, isDark } = useTheme();
  const [activeTab, setActiveTab] = useState("profile");
  const [loading, setLoading] = useState(false);
  const [deleteStep, setDeleteStep] = useState(0); // 0=hidden, 1=first confirm, 2=final confirm
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    bio: "",
    avatar: "",
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  useEffect(() => {
    if (user) {
      setFormData({
        username: user.username || "",
        email: user.email || "",
        bio: user.bio || "",
        avatar: user.avatar || "",
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePasswordChange = (e) => {
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
  };

  const handleAvatarUpload = (url) => {
    setFormData({ ...formData, avatar: url });
  };

  const handleAvatarRemove = () => {
    setFormData({ ...formData, avatar: "" });
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await api.put("/auth/update-profile", {
        username: formData.username,
        bio: formData.bio,
        avatar: formData.avatar,
      });

      updateUser(response.data.user);
      toast.success("Profile updated successfully!");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }

    if (passwordData.newPassword.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    setLoading(true);

    try {
      await api.put("/auth/change-password", {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });

      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      toast.success("Password updated successfully!");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update password");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = () => {
    setDeleteStep(1);
  };

  const confirmDeleteStep = async () => {
    if (deleteStep === 1) {
      setDeleteStep(2);
      return;
    }

    // Step 2 — actually delete
    setDeleteStep(0);
    try {
      await api.delete("/auth/delete-account");
      toast.success("Account deleted successfully");
      logout();
      navigate("/");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete account");
    }
  };

  return (
    <>
      <div className="settings-page">
        <div className="container">
          <div className="settings-header">
            <button onClick={() => navigate(-1)} className="btn btn-secondary">
              <FaArrowLeft /> Back
            </button>
            <h1>Settings</h1>
          </div>

          <div className="settings-container">
            {/* Sidebar */}
            <div className="settings-sidebar">
              <button
                className={`settings-tab ${activeTab === "profile" ? "active" : ""}`}
                onClick={() => setActiveTab("profile")}
              >
                <FaUser /> Profile
              </button>
              <button
                className={`settings-tab ${activeTab === "security" ? "active" : ""}`}
                onClick={() => setActiveTab("security")}
              >
                <FaLock /> Security
              </button>
              <button
                className={`settings-tab ${activeTab === "account" ? "active" : ""}`}
                onClick={() => setActiveTab("account")}
              >
                <FaTrash /> Account
              </button>
              <button
                className={`settings-tab ${activeTab === "appearance" ? "active" : ""}`}
                onClick={() => setActiveTab("appearance")}
              >
                <FaPalette /> Appearance
              </button>
            </div>

            {/* Content */}
            <div className="settings-content">
              {/* Profile Tab */}
              {activeTab === "profile" && (
                <div className="settings-section">
                  <h2>Profile Settings</h2>
                  <p className="section-description">
                    Update your profile information and avatar
                  </p>

                  <form
                    onSubmit={handleProfileUpdate}
                    className="settings-form"
                  >
                    <div className="form-group">
                      <label>Profile Picture</label>
                      <div className="avatar-upload-section">
                        {formData.avatar ? (
                          <div className="avatar-preview">
                            <img src={formData.avatar} alt="Avatar" />
                          </div>
                        ) : (
                          <div className="avatar-placeholder">
                            <FaCamera />
                          </div>
                        )}
                        <div className="avatar-upload-controls">
                          <ImageUpload
                            currentImage={formData.avatar}
                            onImageUpload={handleAvatarUpload}
                            onImageRemove={handleAvatarRemove}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="form-group">
                      <label htmlFor="username">
                        <FaUser /> Username
                      </label>
                      <input
                        type="text"
                        id="username"
                        name="username"
                        value={formData.username}
                        onChange={handleChange}
                        required
                        minLength={3}
                        maxLength={30}
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="email">
                        <FaEnvelope /> Email
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        disabled
                        className="input-disabled"
                      />
                      <small className="help-text">
                        Email cannot be changed
                      </small>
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
                      <small className="char-count">
                        {formData.bio.length}/500
                      </small>
                    </div>

                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={loading}
                    >
                      <FaSave /> {loading ? "Saving..." : "Save Changes"}
                    </button>
                  </form>
                </div>
              )}

              {/* Security Tab */}
              {activeTab === "security" && (
                <div className="settings-section">
                  <h2>Security Settings</h2>
                  <p className="section-description">
                    Update your password to keep your account secure
                  </p>

                  <form
                    onSubmit={handlePasswordUpdate}
                    className="settings-form"
                  >
                    <div className="form-group">
                      <label htmlFor="currentPassword">
                        <FaLock /> Current Password
                      </label>
                      <input
                        type="password"
                        id="currentPassword"
                        name="currentPassword"
                        value={passwordData.currentPassword}
                        onChange={handlePasswordChange}
                        required
                        placeholder="Enter current password"
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="newPassword">
                        <FaLock /> New Password
                      </label>
                      <input
                        type="password"
                        id="newPassword"
                        name="newPassword"
                        value={passwordData.newPassword}
                        onChange={handlePasswordChange}
                        required
                        minLength={6}
                        placeholder="Enter new password"
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="confirmPassword">
                        <FaLock /> Confirm New Password
                      </label>
                      <input
                        type="password"
                        id="confirmPassword"
                        name="confirmPassword"
                        value={passwordData.confirmPassword}
                        onChange={handlePasswordChange}
                        required
                        minLength={6}
                        placeholder="Confirm new password"
                      />
                    </div>

                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={loading}
                    >
                      <FaSave /> {loading ? "Updating..." : "Update Password"}
                    </button>
                  </form>
                </div>
              )}

              {/* Account Tab */}
              {activeTab === "account" && (
                <div className="settings-section">
                  <h2>Account Management</h2>
                  <p className="section-description">
                    Manage your account settings
                  </p>

                  <div className="danger-zone">
                    <div className="danger-zone-header">
                      <h3>Danger Zone</h3>
                    </div>
                    <div className="danger-zone-content">
                      <div className="danger-item">
                        <div>
                          <h4>Delete Account</h4>
                          <p>
                            Permanently delete your account and all your data.
                            This action cannot be undone.
                          </p>
                        </div>
                        <button
                          onClick={handleDeleteAccount}
                          className="btn btn-danger"
                        >
                          <FaTrash /> Delete Account
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Appearance Tab */}
              {activeTab === "appearance" && (
                <div className="settings-section">
                  <h2>Appearance</h2>
                  <p className="section-description">
                    Customize how ColabStro looks for you
                  </p>

                  <div className="theme-section">
                    <h3 className="theme-section-title">Theme</h3>
                    <p className="theme-section-desc">
                      Choose between light and dark mode
                    </p>

                    <div className="theme-options">
                      <button
                        className={`theme-option ${theme === "light" ? "active" : ""}`}
                        onClick={() => setTheme("light")}
                      >
                        <div className="theme-option-preview theme-preview-light">
                          <FaSun />
                        </div>
                        <span className="theme-option-label">Light</span>
                      </button>

                      <button
                        className={`theme-option ${theme === "dark" ? "active" : ""}`}
                        onClick={() => setTheme("dark")}
                      >
                        <div className="theme-option-preview theme-preview-dark">
                          <FaMoon />
                        </div>
                        <span className="theme-option-label">Dark</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <ConfirmModal
        show={deleteStep > 0}
        title={deleteStep === 1 ? "Delete Account" : "Final Confirmation"}
        message={
          deleteStep === 1
            ? "Are you sure you want to delete your account? This action cannot be undone!"
            : "All your stories and data will be permanently deleted. Are you absolutely sure?"
        }
        confirmText={deleteStep === 1 ? "Continue" : "Delete Forever"}
        cancelText="Cancel"
        variant="danger"
        icon={<FaTrash />}
        onConfirm={confirmDeleteStep}
        onCancel={() => setDeleteStep(0)}
      />
    </>
  );
};

export default Settings;
