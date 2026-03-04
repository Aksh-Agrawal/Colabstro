import { useState, useEffect, useCallback } from "react";
import "./Badge.css";

const BadgePopup = ({ badges = [], onComplete }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [closing, setClosing] = useState(false);

  const currentBadge = badges[currentIndex];
  const totalBadges = badges.length;

  const handleNext = useCallback(() => {
    if (currentIndex < totalBadges - 1) {
      setClosing(true);
      setTimeout(() => {
        setCurrentIndex((i) => i + 1);
        setClosing(false);
      }, 400);
    } else {
      // Last badge — close
      setClosing(true);
      setTimeout(() => {
        onComplete?.();
      }, 400);
    }
  }, [currentIndex, totalBadges, onComplete]);

  const handleDismissAll = useCallback(() => {
    setClosing(true);
    setTimeout(() => {
      onComplete?.();
    }, 400);
  }, [onComplete]);

  // Close on Escape key
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") handleDismissAll();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleDismissAll]);

  if (!currentBadge || totalBadges === 0) return null;

  return (
    <div
      className={`badge-popup-overlay ${closing ? "closing" : ""}`}
      onClick={handleDismissAll}
    >
      <div
        className="badge-popup-card"
        onClick={(e) => e.stopPropagation()}
        key={currentBadge.badgeId || currentBadge.id}
      >
        <p className="badge-popup-label">🎉 Badge Unlocked!</p>

        <div className="badge-popup-icon-wrapper">
          <div
            className="badge-popup-icon"
            style={{
              background: `${currentBadge.color}20`,
              color: currentBadge.color,
            }}
          >
            {currentBadge.icon}
          </div>
          <div className="badge-popup-particles">
            {[...Array(8)].map((_, i) => (
              <span key={i} className="badge-popup-particle" />
            ))}
          </div>
        </div>

        <h2 className="badge-popup-name">{currentBadge.name}</h2>
        <p className="badge-popup-description">{currentBadge.description}</p>
        <span
          className={`badge-popup-rarity badge-rarity-${currentBadge.rarity}`}
        >
          {currentBadge.rarity}
        </span>

        {totalBadges > 1 && (
          <p className="badge-popup-counter">
            {currentIndex + 1} of {totalBadges} badges
          </p>
        )}

        <div className="badge-popup-actions">
          {totalBadges > 1 && currentIndex < totalBadges - 1 ? (
            <>
              <button
                className="badge-popup-btn badge-popup-btn-secondary"
                onClick={handleDismissAll}
              >
                Skip All
              </button>
              <button
                className="badge-popup-btn badge-popup-btn-primary"
                onClick={handleNext}
              >
                Next Badge →
              </button>
            </>
          ) : (
            <button
              className="badge-popup-btn badge-popup-btn-primary"
              onClick={handleDismissAll}
            >
              Awesome!
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default BadgePopup;
