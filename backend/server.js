const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const { initializeFirebase } = require("./config/firebase");

// Load environment variables
dotenv.config();

const app = express();

// ── Security: Remove X-Powered-By header ────────────────────────
app.disable("x-powered-by");

// ── Security Headers (applied to ALL responses) ─────────────────
app.use((req, res, next) => {
  // Prevent click-jacking
  res.setHeader("X-Frame-Options", "DENY");
  // Prevent MIME-type sniffing
  res.setHeader("X-Content-Type-Options", "nosniff");
  // Referrer policy
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  // Permissions policy — disable unused browser features
  res.setHeader(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), payment=()",
  );
  // Content Security Policy (permissive enough for the app, strict enough for safety)
  res.setHeader(
    "Content-Security-Policy",
    [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://apis.google.com https://www.gstatic.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' data: blob: https://i.ibb.co https://*.googleusercontent.com https://lh3.googleusercontent.com",
      "connect-src 'self' https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://www.googleapis.com https://api.imgbb.com",
      "frame-src 'self' https://accounts.google.com https://*.firebaseapp.com",
      "object-src 'none'",
      "base-uri 'self'",
    ].join("; "),
  );
  // Google OAuth popup support
  res.setHeader("Cross-Origin-Opener-Policy", "same-origin-allow-popups");
  res.setHeader("Cross-Origin-Embedder-Policy", "unsafe-none");
  next();
});

// ── CORS ────────────────────────────────────────────────────────
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(",")
  : ["http://localhost:3000", "http://localhost:3001"];

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  }),
);

// ── Body parsing with size limits ───────────────────────────────
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

// ── Simple rate limiter (in-memory, per-IP) ─────────────────────
const rateLimitMap = new Map();
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const RATE_LIMIT_MAX = 100; // max requests per window

app.use((req, res, next) => {
  const ip = req.ip || req.connection.remoteAddress;
  const now = Date.now();
  const entry = rateLimitMap.get(ip);

  if (!entry || now - entry.start > RATE_LIMIT_WINDOW_MS) {
    rateLimitMap.set(ip, { start: now, count: 1 });
    return next();
  }

  entry.count++;
  if (entry.count > RATE_LIMIT_MAX) {
    return res
      .status(429)
      .json({ message: "Too many requests. Please slow down." });
  }
  next();
});

// Clean up stale rate-limit entries every 5 minutes
setInterval(
  () => {
    const now = Date.now();
    for (const [ip, entry] of rateLimitMap) {
      if (now - entry.start > RATE_LIMIT_WINDOW_MS * 2) {
        rateLimitMap.delete(ip);
      }
    }
  },
  5 * 60 * 1000,
);

// Initialize Firebase
initializeFirebase();

// Routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/stories", require("./routes/stories"));
app.use("/api/branches", require("./routes/branches"));
app.use("/api/suggestions", require("./routes/suggestions"));
app.use("/api/upload", require("./routes/upload"));
app.use("/api/chat", require("./routes/chat"));
app.use("/api/badges", require("./routes/badges"));

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "OK", message: "Story Platform API is running" });
});

// Error handling middleware
app.use((err, req, res, next) => {
  // Log to server only, never expose stack to client
  if (process.env.NODE_ENV === "development") {
    console.error(err.stack);
  }
  res.status(500).json({
    message: "Something went wrong!",
  });
});

// Serve frontend in production
if (process.env.NODE_ENV === "production") {
  const frontendPath = path.join(__dirname, "..", "frontend", "dist");

  app.use(express.static(frontendPath));
  app.get("*", (req, res) => {
    res.sendFile(path.join(frontendPath, "index.html"));
  });
}

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  if (process.env.NODE_ENV !== "production") {
    console.log(`✓ Server running on port ${PORT}`);
  }
});
