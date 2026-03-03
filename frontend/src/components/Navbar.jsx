import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import {
  FaPen,
  FaUser,
  FaSignOutAlt,
  FaHome,
  FaTachometerAlt,
  FaCog,
  FaBars,
  FaTimes,
  FaBookOpen,
  FaChevronDown,
  FaComments,
  FaMoon,
  FaSun,
} from "react-icons/fa";
import { useState, useRef, useEffect } from "react";
import "./Navbar.css";

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const profileRef = useRef(null);

  const handleLogoutClick = () => {
    setProfileOpen(false);
    setShowLogoutConfirm(true);
  };

  const confirmLogout = () => {
    setShowLogoutConfirm(false);
    logout();
    navigate("/");
    setMobileMenuOpen(false);
  };

  const cancelLogout = () => {
    setShowLogoutConfirm(false);
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  // Close profile dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="container navbar-content">
        {/* Brand */}
        <Link to="/" className="navbar-brand">
          <img src="/logo-fi-1.png" alt="ColabStro" className="brand-logo" />
          <span className="brand-text">ColabStro</span>
        </Link>

        {/* Center Nav Links */}
        <div className={`navbar-center ${mobileMenuOpen ? "mobile-open" : ""}`}>
          <Link
            to="/stories"
            className={`nav-link ${isActive("/stories") ? "active" : ""}`}
            onClick={closeMobileMenu}
          >
            <FaBookOpen /> <span>Explore</span>
          </Link>

          <span className="nav-separator" />

          <Link
            to="/chat"
            className={`nav-link ${isActive("/chat") ? "active" : ""}`}
            onClick={closeMobileMenu}
          >
            <FaComments /> <span>Chat</span>
          </Link>

          {isAuthenticated && (
            <>
              <span className="nav-separator" />
              <Link
                to="/dashboard"
                className={`nav-link ${isActive("/dashboard") ? "active" : ""}`}
                onClick={closeMobileMenu}
              >
                <FaTachometerAlt /> <span>Dashboard</span>
              </Link>
            </>
          )}
        </div>

        {/* Right Actions */}
        <div className="navbar-right">
          {/* Theme Toggle */}
          <button
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            title={isDark ? "Light mode" : "Dark mode"}
          >
            {isDark ? <FaSun /> : <FaMoon />}
          </button>

          {isAuthenticated ? (
            <>
              <Link
                to="/create-story"
                className="btn-write"
                onClick={closeMobileMenu}
              >
                <FaPen /> <span>Write</span>
              </Link>

              <div className="profile-dropdown" ref={profileRef}>
                <button
                  className="profile-toggle"
                  onClick={() => setProfileOpen(!profileOpen)}
                >
                  <div className="nav-avatar">
                    {user?.avatar ? (
                      <img src={user.avatar} alt={user.username} />
                    ) : (
                      <span className="avatar-letter">
                        {user?.username?.charAt(0)?.toUpperCase() || "U"}
                      </span>
                    )}
                  </div>
                  <span className="profile-name">{user?.username}</span>
                  <FaChevronDown
                    className={`chevron ${profileOpen ? "open" : ""}`}
                  />
                </button>

                {profileOpen && (
                  <div className="dropdown-menu">
                    <div className="dropdown-header">
                      <div className="dropdown-avatar">
                        {user?.avatar ? (
                          <img src={user.avatar} alt={user.username} />
                        ) : (
                          <span className="avatar-letter">
                            {user?.username?.charAt(0)?.toUpperCase() || "U"}
                          </span>
                        )}
                      </div>
                      <div>
                        <div className="dropdown-name">{user?.username}</div>
                        <div className="dropdown-email">{user?.email}</div>
                      </div>
                    </div>
                    <div className="dropdown-divider" />
                    <Link to="/profile" className="dropdown-item">
                      <FaUser /> My Profile
                    </Link>
                    <Link to="/dashboard" className="dropdown-item">
                      <FaTachometerAlt /> Dashboard
                    </Link>
                    <Link to="/settings" className="dropdown-item">
                      <FaCog /> Settings
                    </Link>
                    <div className="dropdown-divider" />
                    <button
                      onClick={handleLogoutClick}
                      className="dropdown-item dropdown-logout"
                    >
                      <FaSignOutAlt /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="nav-link auth-link">
                Sign In
              </Link>
              <Link to="/register" className="btn-signup">
                Get Started
              </Link>
            </div>
          )}

          <button
            className="mobile-menu-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>
      </div>

      {/* Mobile overlay */}
      {mobileMenuOpen && (
        <div className="mobile-overlay" onClick={closeMobileMenu} />
      )}

      {/* Logout Confirmation Modal */}
      {showLogoutConfirm && (
        <div className="logout-overlay" onClick={cancelLogout}>
          <div className="logout-modal" onClick={(e) => e.stopPropagation()}>
            <div className="logout-modal-icon">
              <FaSignOutAlt />
            </div>
            <h3>Sign Out</h3>
            <p>Are you sure you want to sign out?</p>
            <div className="logout-modal-actions">
              <button className="btn-cancel" onClick={cancelLogout}>
                Cancel
              </button>
              <button className="btn-confirm-logout" onClick={confirmLogout}>
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
