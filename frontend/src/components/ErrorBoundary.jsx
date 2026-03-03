import { Component } from "react";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    // In production, you could send this to a logging service
    if (process.env.NODE_ENV === "development") {
      console.error("ErrorBoundary caught:", error, errorInfo);
    }
  }

  handleReload = () => {
    this.setState({ hasError: false });
    window.location.href = "/";
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "100vh",
            padding: "2rem",
            textAlign: "center",
            background: "var(--bg-color, #f5efe0)",
            color: "var(--text-primary, #1a1a2e)",
            fontFamily: "var(--font-body, 'Lora', serif)",
          }}
        >
          <h1
            style={{
              fontFamily: "var(--font-display, 'Playfair Display', serif)",
              fontSize: "2rem",
              marginBottom: "1rem",
              color: "var(--color-accent, #c9a84c)",
            }}
          >
            Something went wrong
          </h1>
          <p style={{ marginBottom: "1.5rem", maxWidth: "400px" }}>
            We're sorry — an unexpected error occurred. Please try refreshing
            the page or return to the homepage.
          </p>
          <button
            onClick={this.handleReload}
            style={{
              padding: "10px 28px",
              background: "var(--color-accent, #c9a84c)",
              color: "#0f1b2d",
              border: "none",
              borderRadius: "20px",
              fontWeight: 700,
              fontSize: "0.9rem",
              cursor: "pointer",
            }}
          >
            Go to Homepage
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
