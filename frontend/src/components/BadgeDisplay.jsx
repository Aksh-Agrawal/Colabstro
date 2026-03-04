import "./Badge.css";

const BadgeDisplay = ({ badges = [], showAll = false }) => {
  if (!badges || badges.length === 0) {
    return (
      <div className="badges-section card">
        <h3>🏅 Badges</h3>
        <div className="badges-empty">
          <div className="badges-empty-icon">🏅</div>
          <p>No badges earned yet. Keep writing!</p>
        </div>
      </div>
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
    <div className="badges-section card">
      <h3>🏅 Badges ({badges.length})</h3>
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
  );
};

export default BadgeDisplay;
