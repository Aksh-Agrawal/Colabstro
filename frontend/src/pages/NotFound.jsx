import { Link } from "react-router-dom";
import { FaHome, FaBookOpen } from "react-icons/fa";

const NotFound = () => {
  return (
    <div
      className="not-found-page"
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "60vh",
        padding: "2rem",
        textAlign: "center",
      }}
    >
      <h1
        style={{
          fontFamily: "var(--font-display, 'Playfair Display', serif)",
          fontSize: "5rem",
          color: "var(--color-accent, #c9a84c)",
          marginBottom: "0.5rem",
          lineHeight: 1,
        }}
      >
        404
      </h1>
      <h2
        style={{
          fontFamily: "var(--font-display, 'Playfair Display', serif)",
          fontSize: "1.5rem",
          marginBottom: "1rem",
          color: "var(--text-primary)",
        }}
      >
        Page Not Found
      </h2>
      <p
        style={{
          marginBottom: "2rem",
          maxWidth: "420px",
          color: "var(--text-secondary)",
        }}
      >
        The page you're looking for doesn't exist or has been moved. Perhaps the
        story continues elsewhere...
      </p>
      <div style={{ display: "flex", gap: "12px" }}>
        <Link
          to="/"
          className="btn btn-primary"
          style={{ display: "flex", alignItems: "center", gap: "6px" }}
        >
          <FaHome /> Home
        </Link>
        <Link
          to="/stories"
          className="btn btn-secondary"
          style={{ display: "flex", alignItems: "center", gap: "6px" }}
        >
          <FaBookOpen /> Explore Stories
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
