import { useState } from "react";
import { FaQuestionCircle, FaTimes } from "react-icons/fa";
import "./Badge.css";

// Badge guide data — what actions unlock each badge
const BADGE_GUIDE = [
  {
    category: "Special",
    badges: [
      {
        icon: "🌟",
        name: "Early Adopter",
        howTo: "Be one of the first 100 users to join",
        rarity: "legendary",
      },
    ],
  },
  {
    category: "Writing",
    badges: [
      {
        icon: "📖",
        name: "First Chapter",
        howTo: "Publish your first story",
        rarity: "common",
      },
      {
        icon: "📚",
        name: "Storyteller",
        howTo: "Publish 5 stories",
        rarity: "uncommon",
      },
      {
        icon: "✍️",
        name: "Prolific Writer",
        howTo: "Publish 10 stories",
        rarity: "rare",
      },
      {
        icon: "🏆",
        name: "Master Author",
        howTo: "Publish 25 stories",
        rarity: "epic",
      },
      {
        icon: "👑",
        name: "Literary Legend",
        howTo: "Publish 50 stories",
        rarity: "legendary",
      },
    ],
  },
  {
    category: "Genre",
    badges: [
      {
        icon: "🎭",
        name: "Poet",
        howTo: "Publish 3 poems",
        rarity: "uncommon",
      },
      {
        icon: "📕",
        name: "Novelist",
        howTo: "Publish 3 novels",
        rarity: "uncommon",
      },
    ],
  },
  {
    category: "Social",
    badges: [
      {
        icon: "⭐",
        name: "Popular",
        howTo: "Gain 10 followers",
        rarity: "uncommon",
      },
      {
        icon: "🔥",
        name: "Influencer",
        howTo: "Gain 50 followers",
        rarity: "rare",
      },
      {
        icon: "💫",
        name: "Celebrity",
        howTo: "Gain 100 followers",
        rarity: "epic",
      },
    ],
  },
  {
    category: "Engagement",
    badges: [
      {
        icon: "❤️",
        name: "Appreciated",
        howTo: "Receive 10 total likes on your stories",
        rarity: "common",
      },
      {
        icon: "💖",
        name: "Beloved Author",
        howTo: "Receive 50 total likes on your stories",
        rarity: "rare",
      },
    ],
  },
];

const BadgeGuideModal = ({ show, onClose }) => {
  if (!show) return null;

  return (
    <div className="badge-guide-overlay" onClick={onClose}>
      <div className="badge-guide-modal" onClick={(e) => e.stopPropagation()}>
        <div className="badge-guide-header">
          <h3>How to Earn Badges</h3>
          <button className="badge-guide-close" onClick={onClose}>
            <FaTimes />
          </button>
        </div>
        <div className="badge-guide-body">
          {BADGE_GUIDE.map((group) => (
            <div key={group.category} className="badge-guide-category">
              <h4>{group.category}</h4>
              <div className="badge-guide-list">
                {group.badges.map((badge) => (
                  <div key={badge.name} className="badge-guide-row">
                    <span className="badge-guide-icon">{badge.icon}</span>
                    <div className="badge-guide-info">
                      <span className="badge-guide-name">{badge.name}</span>
                      <span className="badge-guide-how">{badge.howTo}</span>
                    </div>
                    <span
                      className={`badge-guide-rarity badge-rarity-${badge.rarity}`}
                    >
                      {badge.rarity}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const BadgeDisplay = ({ badges = [], showAll = false }) => {
  const [showGuide, setShowGuide] = useState(false);
  if (!badges || badges.length === 0) {
    return (
      <>
        <div className="badges-section card">
          <div className="badges-section-header">
            <h3>🏅 Badges</h3>
            <button
              className="badge-help-btn"
              onClick={() => setShowGuide(true)}
              title="How to earn badges"
            >
              <FaQuestionCircle />
            </button>
          </div>
          <div className="badges-empty">
            <div className="badges-empty-icon">🏅</div>
            <p>No badges earned yet. Keep writing!</p>
          </div>
        </div>
        <BadgeGuideModal show={showGuide} onClose={() => setShowGuide(false)} />
      </>
    );
  }

  // Group by category for display
  const categories = {
    special: "Special",
    stories: "Writing",
    genre: "Genre",
    social: "Social",
    engagement: "Engagement",
    branching: "Branching",
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    });
  };

  return (
    <>
      <div className="badges-section card">
        <div className="badges-section-header">
          <h3>🏅 Badges ({badges.length})</h3>
          <button
            className="badge-help-btn"
            onClick={() => setShowGuide(true)}
            title="How to earn badges"
          >
            <FaQuestionCircle />
          </button>
        </div>
        <div className="badges-grid">
          {badges.map((badge) => (
            <div
              key={badge.badgeId || badge.id}
              className={`badge-item badge-item-${badge.rarity}`}
            >
              <div className="badge-tooltip">
                <div className="badge-tooltip-name">{badge.name}</div>
                <div className="badge-tooltip-desc">{badge.description}</div>
                <span
                  className={`badge-tooltip-rarity badge-rarity-${badge.rarity}`}
                >
                  {badge.rarity}
                </span>
              </div>

              <div
                className="badge-item-icon"
                style={{
                  background: `${badge.color}20`,
                  color: badge.color,
                }}
              >
                {badge.icon}
              </div>
              <span className="badge-item-name">{badge.name}</span>
              {badge.awardedAt && (
                <span className="badge-item-date">
                  {formatDate(badge.awardedAt)}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
      <BadgeGuideModal show={showGuide} onClose={() => setShowGuide(false)} />
    </>
  );
};

export default BadgeDisplay;
