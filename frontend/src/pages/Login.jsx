import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useBadges } from "../context/BadgeContext";
import { toast } from "react-toastify";
import { FaEnvelope, FaLock, FaGoogle, FaUser } from "react-icons/fa";
import { signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "../config/firebase";
import api from "../utils/api";
import "./Auth.css";

const Login = () => {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [showUsernameModal, setShowUsernameModal] = useState(false);
  const [newUsername, setNewUsername] = useState("");
  const [pendingGoogleData, setPendingGoogleData] = useState(null);
  const { login, updateUser } = useAuth();
  const { showNewBadges } = useBadges();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = await login(formData.email, formData.password);
      toast.success("Login successful!");
      navigate("/dashboard");
      if (data.newBadges && data.newBadges.length > 0) {
        setTimeout(() => showNewBadges(data.newBadges), 500);
      }
    } catch (error) {
      if (error.response?.data?.emailNotVerified) {
        toast.error(error.response.data.message);
        navigate("/verify-email", {
          state: { email: error.response.data.email || formData.email },
        });
      } else {
        toast.error(error.response?.data?.message || "Login failed");
      }
    } finally {
      setLoading(false);
    }
  };
  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    try {
      // Sign in with Google popup
      const result = await signInWithPopup(auth, googleProvider);

      // Get Firebase ID token
      const idToken = await result.user.getIdToken();

      // Send to backend
      const response = await api.post("/auth/google-login", { idToken });

      // Store token and user
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));
      updateUser(response.data.user);

      // If new user, prompt for username
      if (response.data.isNewUser) {
        setNewUsername(response.data.user.username || "");
        setPendingGoogleData(response.data);
        setShowUsernameModal(true);
      } else {
        toast.success("Google login successful!");
        navigate("/dashboard");
        // Show badge popup if new badges
        if (response.data.newBadges && response.data.newBadges.length > 0) {
          setTimeout(() => showNewBadges(response.data.newBadges), 500);
        }
      }
    } catch (error) {
      console.error("Google login error:", error);
      toast.error(error.response?.data?.message || "Google login failed");
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleUsernameSubmit = async () => {
    const trimmed = newUsername.trim();
    if (trimmed.length < 3 || trimmed.length > 30) {
      toast.error("Username must be 3-30 characters");
      return;
    }
    try {
      const res = await api.put("/auth/update-profile", { username: trimmed });
      const updatedUser = {
        ...pendingGoogleData.user,
        username: res.data.user.username,
      };
      localStorage.setItem("user", JSON.stringify(updatedUser));
      updateUser(updatedUser);
      setShowUsernameModal(false);
      toast.success("Welcome to ColabStro!");
      navigate("/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to set username");
    }
  };

  const skipUsernameModal = () => {
    setShowUsernameModal(false);
    toast.success("Google login successful!");
    navigate("/dashboard");
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card card">
          <h1>Welcome Back</h1>
          <p className="auth-subtitle">
            Sign in to continue your story journey
          </p>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label htmlFor="email">
                <FaEnvelope /> Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="your@email.com"
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">
                <FaLock /> Password
              </label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                placeholder="Enter your password"
                minLength={6}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-block"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

          <div className="auth-divider">
            <span>OR</span>
          </div>

          <button
            type="button"
            onClick={handleGoogleLogin}
            className="btn btn-google btn-block"
            disabled={googleLoading}
          >
            <FaGoogle />{" "}
            {googleLoading ? "Signing in..." : "Sign in with Google"}
          </button>

          <p className="auth-footer">
            Don't have an account? <Link to="/register">Sign up here</Link>
          </p>
        </div>
      </div>

      {/* Username prompt modal for new Google users */}
      {showUsernameModal && (
        <div className="username-modal-overlay" onClick={skipUsernameModal}>
          <div className="username-modal" onClick={(e) => e.stopPropagation()}>
            <div className="username-modal-icon">
              <FaUser />
            </div>
            <h3>Choose Your Username</h3>
            <p>Welcome! Pick a username for your profile.</p>
            <div className="form-group">
              <input
                type="text"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                placeholder="Enter username"
                minLength={3}
                maxLength={30}
                autoFocus
                onKeyDown={(e) => e.key === "Enter" && handleUsernameSubmit()}
              />
            </div>
            <div className="username-modal-actions">
              <button className="btn btn-secondary" onClick={skipUsernameModal}>
                Skip
              </button>
              <button
                className="btn btn-primary"
                onClick={handleUsernameSubmit}
              >
                Save Username
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;
