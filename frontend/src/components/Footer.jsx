import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  FaBookOpen,
  FaComments,
  FaPen,
  FaHeart,
  FaGithub,
} from "react-icons/fa";
import "./Footer.css";

const Footer = () => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  const currentYear = new Date().getFullYear();

  return (
    <footer className="app-footer">
      {/* Decorative top border */}
      <div className="footer-border">
        <span className="footer-ornament">✦</span>
      </div>

      <div className="container footer-content">
        {/* Brand Column */}
        <div className="footer-col footer-brand-col">
          <Link to="/" className="footer-brand-link">
            <img
              src="/logo-fi-1.png"
              alt="ColabStro"
              className="footer-logo-img"
            />
            <span className="footer-brand-name">ColabStro</span>
          </Link>
          <p className="footer-tagline">
            Where stories, poems, and novels are written together. A
            collaborative platform for writers to create, share, and branch
            narratives, poetry, and novels.
          </p>
        </div>

        {/* Navigation Column */}
        <div className="footer-col">
          <h4 className="footer-col-title">Navigate</h4>
          <nav className="footer-nav">
            <Link to="/stories">
              <FaBookOpen /> Explore Works
            </Link>
            <Link to="/chat">
              <FaComments /> Community Chat
            </Link>
            {isAuthenticated ? (
              <>
                <Link to="/create-story">
                  <FaPen /> Write New Work
                </Link>
              </>
            ) : (
              <>
                <Link to="/login">Sign In</Link>
                <Link to="/register">Get Started</Link>
              </>
            )}
          </nav>
        </div>

        {/* About Column */}
        <div className="footer-col">
          <h4 className="footer-col-title">About</h4>
          <div className="footer-about-text">
            <p>
              ColabStro empowers storytellers, poets, and novelists to
              collaborate on branching narratives, poetry, and novels. Every
              work can spark new directions — fork, extend, and reimagine tales
              with a vibrant community of writers.
            </p>
          </div>
          <nav className="footer-nav footer-legal-nav">
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/terms">Terms of Service</Link>
          </nav>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <span className="footer-copyright">
            © {currentYear} ColabStro. Crafted with{" "}
            <FaHeart className="footer-heart" /> for storytellers, poets &
            novelists.
          </span>
          <div className="footer-bottom-links">
            <Link to="/stories">Stories</Link>
            <span className="footer-dot">·</span>
            <Link to="/chat">Community</Link>
            <span className="footer-dot">·</span>
            <Link to="/privacy">Privacy</Link>
            <span className="footer-dot">·</span>
            <Link to="/terms">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
