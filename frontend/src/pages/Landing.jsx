import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { FaArrowRight } from "react-icons/fa";
import "./Landing.css";

const Landing = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="landing-page">
      {/* Hero */}
      <section className="hero-section">
        <div className="container hero-content">
          <p className="hero-eyebrow">Collaborative storytelling platform</p>
          <h1 className="hero-title">
            Where stories
            <br />
            branch into worlds.
          </h1>
          <p className="hero-subtitle">
            Write, branch, and explore interactive narratives with a community
            of storytellers.
          </p>
          <div className="hero-buttons">
            {isAuthenticated ? (
              <>
                <Link to="/create-story" className="btn btn-primary btn-lg">
                  Start Writing <FaArrowRight />
                </Link>
                <Link to="/stories" className="btn btn-secondary btn-lg">
                  Explore Stories
                </Link>
              </>
            ) : (
              <>
                <Link to="/register" className="btn btn-primary btn-lg">
                  Start Writing <FaArrowRight />
                </Link>
                <Link to="/login" className="btn btn-secondary btn-lg">
                  Sign In
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      <hr className="section-rule" />

      {/* How It Works */}
      <section className="how-section">
        <div className="container">
          <div className="how-grid">
            <div className="how-item">
              <span className="how-number">01</span>
              <h3>Write</h3>
              <p>
                Craft your story with a clean, focused editor. Rich text,
                images, and real-time autosave.
              </p>
            </div>
            <div className="how-item">
              <span className="how-number">02</span>
              <h3>Branch</h3>
              <p>
                Create alternate timelines and endings. Let readers choose their
                own path through your narrative.
              </p>
            </div>
            <div className="how-item">
              <span className="how-number">03</span>
              <h3>Collaborate</h3>
              <p>
                Build on others' stories. Let the community expand your universe
                into something unexpected.
              </p>
            </div>
          </div>
        </div>
      </section>

      <hr className="section-rule" />

      {/* CTA */}
      <section className="cta-section">
        <div className="container cta-content">
          <h2 className="cta-title">Ready to write?</h2>
          <p className="cta-subtitle">
            Join the community. It's free, forever.
          </p>
          <div className="cta-buttons">
            {isAuthenticated ? (
              <Link to="/create-story" className="btn btn-primary btn-lg">
                Create Your Story <FaArrowRight />
              </Link>
            ) : (
              <Link to="/register" className="btn btn-primary btn-lg">
                Get Started <FaArrowRight />
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Landing;
