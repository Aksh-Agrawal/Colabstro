import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

const CookieConsent = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem("cookie_consent");
    if (!consent) {
      setVisible(true);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem("cookie_consent", "accepted");
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        background: "rgba(15, 27, 45, 0.97)",
        backdropFilter: "blur(12px)",
        borderTop: "1px solid rgba(201, 168, 76, 0.2)",
        padding: "16px 24px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "16px",
        zIndex: 9999,
        flexWrap: "wrap",
      }}
    >
      <p
        style={{
          color: "rgba(245, 239, 224, 0.85)",
          fontSize: "0.85rem",
          margin: 0,
          maxWidth: "600px",
        }}
      >
        We use essential cookies to keep you logged in and remember your
        preferences. See our{" "}
        <Link
          to="/privacy"
          style={{ color: "#c9a84c", textDecoration: "underline" }}
        >
          Privacy Policy
        </Link>{" "}
        for details.
      </p>
      <button
        onClick={handleAccept}
        style={{
          padding: "8px 24px",
          background: "linear-gradient(135deg, #c9a84c, #d4b85a)",
          color: "#0f1b2d",
          border: "none",
          borderRadius: "20px",
          fontWeight: 700,
          fontSize: "0.8rem",
          cursor: "pointer",
          whiteSpace: "nowrap",
        }}
      >
        Got it
      </button>
    </div>
  );
};

export default CookieConsent;
