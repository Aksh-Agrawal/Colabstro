import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useEffect, useRef, useState } from "react";
import "./Landing.css";

const Landing = () => {
  const { isAuthenticated } = useAuth();
  const [typedText, setTypedText] = useState("");
  const observerRef = useRef(null);

  // Typewriter effect
  const fullText = "Where Stories, Poems & Novels Are Written Together.";
  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      setTypedText(fullText.slice(0, i + 1));
      i++;
      if (i >= fullText.length) clearInterval(interval);
    }, 55);
    return () => clearInterval(interval);
  }, []);

  // Scroll fade-in observer
  useEffect(() => {
    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
          }
        });
      },
      { threshold: 0.15 },
    );

    document.querySelectorAll(".reveal-on-scroll").forEach((el) => {
      observerRef.current.observe(el);
    });

    return () => observerRef.current?.disconnect();
  }, []);

  return (
    <div className="landing-page">
      {/* ═══ HERO ═══ */}
      <section className="lp-hero">
        {/* Decorative ink SVG blobs */}
        <div className="hero-ink hero-ink--left" aria-hidden="true">
          <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
            <path
              fill="currentColor"
              d="M45.5,-58.3C56.9,-48.5,62.4,-31.8,66.3,-14.4C70.2,3,72.4,21.1,64.6,33.5C56.8,45.9,39,52.6,21.6,58.1C4.2,63.6,-12.8,67.9,-28.9,63.5C-45,59.1,-60.2,46,-67.2,29.4C-74.2,12.8,-73,-7.3,-65.3,-23.1C-57.6,-38.9,-43.4,-50.4,-28.8,-59.1C-14.2,-67.8,0.8,-73.7,15.5,-71.5C30.2,-69.3,34.1,-68.1,45.5,-58.3Z"
              transform="translate(100 100)"
            />
          </svg>
        </div>
        <div className="hero-ink hero-ink--right" aria-hidden="true">
          <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
            <path
              fill="currentColor"
              d="M39.5,-51.2C50.9,-42.7,59.5,-30.6,63.7,-16.6C67.9,-2.6,67.7,13.3,61.1,26.1C54.5,38.9,41.5,48.6,27.1,55.3C12.7,62,-3.1,65.7,-18.3,62.3C-33.5,58.9,-48.1,48.4,-57.7,34.1C-67.3,19.8,-71.9,1.7,-68.2,-14.6C-64.5,-30.9,-52.5,-45.4,-38.7,-53.3C-24.9,-61.2,-9.3,-62.5,3.4,-66.8C16.1,-71.1,28.1,-59.7,39.5,-51.2Z"
              transform="translate(100 100)"
            />
          </svg>
        </div>

        <div className="lp-container hero-inner">
          <span className="hero-ornament">❦</span>
          <p className="hero-eyebrow">
            A Collaborative Story, Poetry & Novel Platform
          </p>
          <h1 className="hero-headline">
            {typedText}
            <span className="typewriter-cursor">|</span>
          </h1>
          <p className="hero-tagline">
            Craft branching narratives and poetry, co-author with a global
            community, and let every reader choose their own path through your
            world.
          </p>
          <div className="hero-cta-group">
            {isAuthenticated ? (
              <>
                <Link to="/create-story" className="lp-btn lp-btn--primary">
                  Begin Your Story, Poem or Novel
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </Link>
                <Link to="/stories" className="lp-btn lp-btn--ghost">
                  Explore the Library
                </Link>
              </>
            ) : (
              <>
                <Link to="/register" className="lp-btn lp-btn--primary">
                  Start Writing — It's Free
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </Link>
                <Link to="/login" className="lp-btn lp-btn--ghost">
                  Sign In
                </Link>
              </>
            )}
          </div>
          <span className="hero-ornament hero-ornament--bottom">✦</span>
        </div>
      </section>

      {/* ═══ FEATURES ═══ */}
      <section className="lp-features">
        <div className="lp-container">
          <div className="section-label reveal-on-scroll">
            <span className="label-line" />
            <span className="label-text">Why ColabStro</span>
            <span className="label-line" />
          </div>
          <h2 className="section-title reveal-on-scroll">
            Everything a storyteller needs.
          </h2>

          <div className="features-grid">
            <div className="feature-card reveal-on-scroll">
              <div className="feature-icon">
                {/* Quill icon */}
                <svg
                  width="36"
                  height="36"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z" />
                  <line x1="16" y1="8" x2="2" y2="22" />
                  <line x1="17.5" y1="15" x2="9" y2="15" />
                </svg>
              </div>
              <h3>Real-Time Co-Writing</h3>
              <p>
                Invite co-authors to build stories, poems, and novels together.
                Branch narratives, merge ideas, and watch your world grow in
                real time.
              </p>
            </div>

            <div className="feature-card reveal-on-scroll">
              <div className="feature-icon">
                {/* Git branch icon */}
                <svg
                  width="36"
                  height="36"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="6" y1="3" x2="6" y2="15" />
                  <circle cx="18" cy="6" r="3" />
                  <circle cx="6" cy="18" r="3" />
                  <path d="M18 9a9 9 0 0 1-9 9" />
                </svg>
              </div>
              <h3>Story Versioning</h3>
              <p>
                Every branch is a new universe. Create alternate endings,
                parallel timelines, or let the community vote on which path to
                follow.
              </p>
            </div>

            <div className="feature-card reveal-on-scroll">
              <div className="feature-icon">
                {/* Tag icon */}
                <svg
                  width="36"
                  height="36"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
                  <line x1="7" y1="7" x2="7.01" y2="7" />
                </svg>
              </div>
              <h3>Genre & Tags</h3>
              <p>
                Organize and discover stories, poems, and novels across genres —
                from fantasy epics to noir mysteries to lyrical verse. Find your
                niche or explore something new.
              </p>
            </div>

            <div className="feature-card reveal-on-scroll">
              <div className="feature-icon">
                {/* Community icon */}
                <svg
                  width="36"
                  height="36"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              </div>
              <h3>Community Feedback</h3>
              <p>
                Readers leave suggestions, vote on story directions, and help
                shape narratives. Every voice adds a new colour to the tale.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ HOW IT WORKS ═══ */}
      <section className="lp-how">
        <div className="lp-container">
          <div className="section-label reveal-on-scroll">
            <span className="label-line" />
            <span className="label-text">How It Works</span>
            <span className="label-line" />
          </div>
          <h2 className="section-title reveal-on-scroll">
            Three steps to your next great story, poem, or novel.
          </h2>

          <div className="how-steps">
            <div className="how-step reveal-on-scroll">
              <div className="step-number-ring">
                <span>I</span>
              </div>
              <div className="step-connector" aria-hidden="true" />
              <h3>Create</h3>
              <p>
                Open a blank page and start writing with our distraction-free
                editor. Add rich text, images, and cover art.
              </p>
            </div>

            <div className="how-step reveal-on-scroll">
              <div className="step-number-ring">
                <span>II</span>
              </div>
              <div className="step-connector" aria-hidden="true" />
              <h3>Collaborate</h3>
              <p>
                Invite collaborators or let the community branch your story.
                Discuss, merge, and grow narratives together.
              </p>
            </div>

            <div className="how-step reveal-on-scroll">
              <div className="step-number-ring">
                <span>III</span>
              </div>
              <h3>Publish</h3>
              <p>
                Share your finished work with the world. Readers explore
                branches, vote on favourites, and discover your universe.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ FINAL CTA ═══ */}
      <section className="lp-final-cta">
        <div className="lp-container cta-inner reveal-on-scroll">
          <span className="cta-ornament">❧</span>
          <h2>
            Every great story begins
            <br />
            with a single page.
          </h2>
          <p>
            Join thousands of writers and readers shaping the future of
            collaborative fiction, poetry, and novels. No credit card required.
          </p>
          {isAuthenticated ? (
            <Link
              to="/create-story"
              className="lp-btn lp-btn--primary lp-btn--lg"
            >
              Start Your Story
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
          ) : (
            <Link to="/register" className="lp-btn lp-btn--primary lp-btn--lg">
              Join ColabStro — Free Forever
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
          )}
          <span className="cta-ornament">❧</span>
        </div>
      </section>
    </div>
  );
};

export default Landing;
