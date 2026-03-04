import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useBadges } from "../context/BadgeContext";
import { toast } from "react-toastify";
import { FaUser, FaEnvelope, FaLock, FaGoogle } from "react-icons/fa";
import { signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "../config/firebase";
import api from "../utils/api";
import "./Auth.css";

const Register = () => {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  });
  const [honeypot, setHoneypot] = useState(""); // Anti-bot honeypot
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [showUsernameModal, setShowUsernameModal] = useState(false);
  const [newUsername, setNewUsername] = useState("");
  const [pendingGoogleData, setPendingGoogleData] = useState(null);
  const { register, updateUser } = useAuth();
  const { showNewBadges } = useBadges();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Honeypot check — bots fill hidden fields
    if (honeypot) return;

    setLoading(true);

    try {
      const data = await register(
        formData.username,
        formData.email,
        formData.password,
      );
      toast.success("Registration successful!");
      navigate("/dashboard");
      // Show badge popup if new badges (e.g., Early Adopter)
      if (data.newBadges && data.newBadges.length > 0) {
        setTimeout(() => showNewBadges(data.newBadges), 500);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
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
        toast.success("Account created successfully!");
        navigate("/dashboard");
        // Show badge popup if new badges
        if (response.data.newBadges && response.data.newBadges.length > 0) {
          setTimeout(() => showNewBadges(response.data.newBadges), 500);
        }
      }
    } catch (error) {
      console.error("Google sign-up error:", error);
      toast.error(error.response?.data?.message || "Google sign-up failed");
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
    toast.success("Account created successfully!");
    navigate("/dashboard");
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card card">
          <h1>Create Account</h1>
          <p className="auth-subtitle">
            Join our community of storytellers, poets & novelists
          </p>

          <form onSubmit={handleSubmit} className="auth-form">
            {/* Honeypot field — hidden from real users, bots fill it */}
            <input
              type="text"
              name="website"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              style={{
                position: "absolute",
                left: "-9999px",
                opacity: 0,
                height: 0,
              }}
              tabIndex={-1}
              autoComplete="off"
            />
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
                placeholder="Choose a username"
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
                placeholder="Create a strong password"
                minLength={6}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-block"
              disabled={loading}
            >
              {loading ? "Creating account..." : "Sign Up"}
            </button>
          </form>

          <div className="auth-divider">
            <span>OR</span>
          </div>

          <button
            type="button"
            onClick={handleGoogleSignUp}
            className="btn btn-google btn-block"
            disabled={googleLoading}
          >
            <FaGoogle />{" "}
            {googleLoading ? "Signing up..." : "Sign up with Google"}
          </button>

          <p className="auth-footer">
            Already have an account? <Link to="/login">Login here</Link>
          </p>
          <p
            className="auth-legal"
            style={{
              fontSize: "0.75rem",
              color: "var(--text-muted)",
              marginTop: "0.75rem",
              textAlign: "center",
            }}
          >
            By signing up, you agree to our{" "}
            <Link to="/terms" style={{ color: "var(--color-accent)" }}>
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link to="/privacy" style={{ color: "var(--color-accent)" }}>
              Privacy Policy
            </Link>
            .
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

export default Register;
