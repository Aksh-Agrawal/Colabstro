import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import DOMPurify from "dompurify";
import api from "../utils/api";
import {
  FaTimes,
  FaHeart,
  FaUser,
  FaCodeBranch,
  FaArrowLeft,
  FaArrowRight,
  FaFont,
  FaMoon,
  FaSun,
  FaShareAlt,
  FaBookOpen,
  FaRedo,
} from "react-icons/fa";
import "./InteractiveReader.css";

/* ── localStorage helpers ──────────────────────── */
const STORAGE_KEY = "colabstro_reading_history";

const loadHistory = (rootId) => {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return data[rootId] || null;
  } catch {
    return null;
  }
};

const saveHistory = (rootId, path) => {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    data[rootId] = { path, updatedAt: Date.now() };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    /* silent */
  }
};

const clearHistory = (rootId) => {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    delete data[rootId];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    /* silent */
  }
};

/* ── Strip HTML helper ─────────────────────────── */
const stripHtml = (html) => {
  if (!html) return "";
  const tmp = document.createElement("div");
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || "";
};

/* ── Font size presets ─────────────────────────── */
const FONT_SIZES = [
  { label: "S", value: "0.95rem", lineHeight: "1.7" },
  { label: "M", value: "1.1rem", lineHeight: "1.8" },
  { label: "L", value: "1.3rem", lineHeight: "1.9" },
];

/* ── Main component ────────────────────────────── */
const InteractiveReader = ({ storyId, storyTitle, onClose }) => {
  const navigate = useNavigate();

  // Reading state
  const [chapters, setChapters] = useState([]); // Array of loaded chapter objects
  const [path, setPath] = useState([]); // Array of chapter IDs (breadcrumb)
  const [currentChapter, setCurrentChapter] = useState(null);
  const [childBranches, setChildBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingBranches, setLoadingBranches] = useState(false);
  const [transitioning, setTransitioning] = useState(false);
  const [showResume, setShowResume] = useState(false);
  const [savedPath, setSavedPath] = useState(null);

  // UI state
  const [fontSizeIdx, setFontSizeIdx] = useState(1); // Medium default
  const [readerTheme, setReaderTheme] = useState("dark"); // dark | light
  const contentRef = useRef(null);
  const choicesRef = useRef(null);

  /* ── Load a chapter by ID ──────────────────────── */
  const loadChapter = useCallback(async (chapterId) => {
    const res = await api.get(`/stories/${chapterId}`);
    return res.data;
  }, []);

  /* ── Fetch branches for a chapter ──────────────── */
  const fetchBranches = useCallback(async (chapterId) => {
    try {
      setLoadingBranches(true);
      const res = await api.get(`/branches/${chapterId}`);
      setChildBranches(res.data || []);
    } catch {
      setChildBranches([]);
    } finally {
      setLoadingBranches(false);
    }
  }, []);

  /* ── Initial load ──────────────────────────────── */
  useEffect(() => {
    const init = async () => {
      try {
        setLoading(true);
        const chapter = await loadChapter(storyId);
        const saved = loadHistory(storyId);

        if (saved && saved.path && saved.path.length > 1) {
          setSavedPath(saved.path);
          setShowResume(true);
          // Still load the root so we have it ready
          setChapters([chapter]);
          setCurrentChapter(chapter);
          setPath([storyId]);
          await fetchBranches(storyId);
        } else {
          setChapters([chapter]);
          setCurrentChapter(chapter);
          setPath([storyId]);
          await fetchBranches(storyId);
        }
      } catch (err) {
        console.error("Failed to load story:", err);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [storyId, loadChapter, fetchBranches]);

  /* ── Resume saved journey ──────────────────────── */
  const resumeJourney = async () => {
    if (!savedPath || savedPath.length === 0) return;
    setShowResume(false);
    setLoading(true);

    try {
      const loadedChapters = [];
      for (const cid of savedPath) {
        const ch = await loadChapter(cid);
        loadedChapters.push(ch);
      }
      setChapters(loadedChapters);
      setPath(savedPath);
      const lastChapter = loadedChapters[loadedChapters.length - 1];
      setCurrentChapter(lastChapter);
      await fetchBranches(lastChapter.id);
    } catch {
      /* fall back to root */
    } finally {
      setLoading(false);
    }
  };

  /* ── Start fresh (dismiss resume) ──────────────── */
  const startFresh = () => {
    setShowResume(false);
    clearHistory(storyId);
  };

  /* ── Choose a branch ───────────────────────────── */
  const chooseBranch = async (branchId) => {
    setTransitioning(true);

    // Wait for exit animation
    await new Promise((r) => setTimeout(r, 320));

    try {
      const chapter = await loadChapter(branchId);
      const newPath = [...path, branchId];
      const newChapters = [...chapters, chapter];

      setChapters(newChapters);
      setPath(newPath);
      setCurrentChapter(chapter);
      saveHistory(storyId, newPath);

      await fetchBranches(branchId);

      // Scroll to top of reader
      if (contentRef.current) {
        contentRef.current.scrollTo({ top: 0, behavior: "instant" });
      }
    } catch (err) {
      console.error("Failed to load branch:", err);
    } finally {
      setTransitioning(false);
    }
  };

  /* ── Go back in breadcrumb ─────────────────────── */
  const goToDepth = async (depthIndex) => {
    if (depthIndex >= path.length - 1) return; // Already there
    setTransitioning(true);
    await new Promise((r) => setTimeout(r, 320));

    const newPath = path.slice(0, depthIndex + 1);
    const newChapters = chapters.slice(0, depthIndex + 1);
    const target = newChapters[newChapters.length - 1];

    setPath(newPath);
    setChapters(newChapters);
    setCurrentChapter(target);
    saveHistory(storyId, newPath);
    await fetchBranches(target.id);

    if (contentRef.current) {
      contentRef.current.scrollTo({ top: 0, behavior: "instant" });
    }
    setTransitioning(false);
  };

  /* ── Go back one step ──────────────────────────── */
  const goBack = () => {
    if (path.length > 1) {
      goToDepth(path.length - 2);
    }
  };

  /* ── Share current path ────────────────────────── */
  const sharePath = () => {
    const lastId = path[path.length - 1];
    const url = `${window.location.origin}/story/${lastId}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url);
    }
    // Simple visual feedback
    const btn = document.querySelector(".ir-share-btn");
    if (btn) {
      btn.classList.add("copied");
      setTimeout(() => btn.classList.remove("copied"), 1500);
    }
  };

  /* ── Cycle font size ───────────────────────────── */
  const cycleFontSize = () => {
    setFontSizeIdx((prev) => (prev + 1) % FONT_SIZES.length);
  };

  /* ── Toggle reader theme ───────────────────────── */
  const toggleTheme = () => {
    setReaderTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  /* ── Close on ESC ──────────────────────────────── */
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  /* ── Depth progress ────────────────────────────── */
  const depth = path.length - 1;
  const maxDepth = Math.max(depth, 5); // visual scale
  const progressPct = Math.min((depth / maxDepth) * 100, 100);

  /* ── Current font config ───────────────────────── */
  const fontSize = FONT_SIZES[fontSizeIdx];

  /* ── Get chapter display name ──────────────────── */
  const getChapterLabel = (ch, index) => {
    if (index === 0) return ch?.title || "Origin";
    return ch?.title?.length > 20
      ? ch.title.slice(0, 20) + "…"
      : ch?.title || `Ch. ${index + 1}`;
  };

  return (
    <div className={`ir-overlay ir-theme-${readerTheme}`} onClick={onClose}>
      <div className="ir-container" onClick={(e) => e.stopPropagation()}>
        {/* ── Top bar ──────────────────────────────── */}
        <div className="ir-topbar">
          <div className="ir-topbar-left">
            {path.length > 1 && (
              <button className="ir-icon-btn" onClick={goBack} title="Go back">
                <FaArrowLeft />
              </button>
            )}
            <FaBookOpen className="ir-book-icon" />
            <span className="ir-title-text">
              {storyTitle?.length > 30
                ? storyTitle.slice(0, 30) + "…"
                : storyTitle}
            </span>
          </div>

          <div className="ir-topbar-center">
            {/* Breadcrumb */}
            <div className="ir-breadcrumb">
              {chapters.map((ch, i) => (
                <span key={path[i]} className="ir-crumb">
                  {i > 0 && <span className="ir-crumb-sep">›</span>}
                  <button
                    className={`ir-crumb-btn ${i === path.length - 1 ? "active" : ""}`}
                    onClick={() => goToDepth(i)}
                    disabled={i === path.length - 1}
                  >
                    {getChapterLabel(ch, i)}
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="ir-topbar-right">
            <span className="ir-depth-badge">Depth: {depth}</span>
            <button
              className="ir-icon-btn"
              onClick={cycleFontSize}
              title={`Font size: ${fontSize.label}`}
            >
              <FaFont />
              <span className="ir-font-label">{fontSize.label}</span>
            </button>
            <button
              className="ir-icon-btn"
              onClick={toggleTheme}
              title="Toggle reading theme"
            >
              {readerTheme === "dark" ? <FaSun /> : <FaMoon />}
            </button>
            <button
              className="ir-icon-btn ir-share-btn"
              onClick={sharePath}
              title="Copy link to this chapter"
            >
              <FaShareAlt />
            </button>
            <button
              className="ir-close-btn"
              onClick={onClose}
              title="Exit (ESC)"
            >
              <FaTimes />
            </button>
          </div>
        </div>

        {/* ── Progress bar ─────────────────────────── */}
        <div className="ir-progress-track">
          <div
            className="ir-progress-fill"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* ── Resume prompt ────────────────────────── */}
        {showResume && (
          <div className="ir-resume-banner">
            <FaRedo />
            <span>
              You have a saved journey ({savedPath?.length - 1} branches deep).
            </span>
            <button className="ir-resume-btn" onClick={resumeJourney}>
              Resume
            </button>
            <button
              className="ir-resume-btn ir-resume-dismiss"
              onClick={startFresh}
            >
              Start Fresh
            </button>
          </div>
        )}

        {/* ── Reading area ─────────────────────────── */}
        <div className="ir-reading-area" ref={contentRef}>
          {loading ? (
            <div className="ir-loading">
              <div className="ir-loading-pulse" />
              <p>Loading story…</p>
            </div>
          ) : currentChapter ? (
            <div
              className={`ir-chapter ${transitioning ? "ir-exit" : "ir-enter"}`}
            >
              {/* Chapter heading */}
              <div className="ir-chapter-header">
                <h1 className="ir-chapter-title">{currentChapter.title}</h1>
                <div className="ir-chapter-meta">
                  <span className="ir-chapter-author">
                    <FaUser />
                    {currentChapter.author?.username || "Unknown"}
                  </span>
                  {currentChapter.genre && (
                    <span className="ir-chapter-genre">
                      {currentChapter.genre}
                    </span>
                  )}
                  <span className="ir-chapter-stats">
                    <FaHeart /> {currentChapter.likes?.length || 0}
                  </span>
                </div>
              </div>

              {/* Chapter content */}
              <div
                className="ir-chapter-content"
                style={{
                  fontSize: fontSize.value,
                  lineHeight: fontSize.lineHeight,
                }}
                dangerouslySetInnerHTML={{
                  __html: DOMPurify.sanitize(currentChapter.content),
                }}
              />

              {/* ── Choices section ────────────────── */}
              <div className="ir-choices-section" ref={choicesRef}>
                <div className="ir-divider">
                  <span className="ir-divider-line" />
                  <span className="ir-divider-text">
                    {loadingBranches
                      ? "Loading paths…"
                      : childBranches.length > 0
                        ? "What happens next?"
                        : "The End"}
                  </span>
                  <span className="ir-divider-line" />
                </div>

                {loadingBranches && (
                  <div className="ir-loading-choices">
                    <div className="ir-choice-skeleton ir-pulse" />
                    <div className="ir-choice-skeleton ir-pulse" />
                  </div>
                )}

                {!loadingBranches && childBranches.length > 0 && (
                  <div className="ir-choices-list">
                    {childBranches.map((branch, idx) => (
                      <button
                        key={branch.id}
                        className="ir-choice-card"
                        onClick={() => chooseBranch(branch.id)}
                        style={{ animationDelay: `${idx * 100}ms` }}
                      >
                        <div className="ir-choice-header">
                          <span className="ir-choice-icon">
                            <FaCodeBranch />
                          </span>
                          <span className="ir-choice-title">
                            {branch.title}
                          </span>
                          <span className="ir-choice-likes">
                            <FaHeart /> {branch.likes?.length || 0}
                          </span>
                        </div>
                        <p className="ir-choice-teaser">
                          {stripHtml(branch.content).substring(0, 140)}
                          {stripHtml(branch.content).length > 140 ? "…" : ""}
                        </p>
                        <div className="ir-choice-footer">
                          <span className="ir-choice-author">
                            <FaUser /> {branch.author?.username || "Unknown"}
                          </span>
                          <span className="ir-choice-cta">
                            Choose this path <FaArrowRight />
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {!loadingBranches && childBranches.length === 0 && (
                  <div className="ir-the-end">
                    <p className="ir-end-text">
                      This is where the story ends — for now.
                    </p>
                    <button
                      className="ir-end-branch-btn"
                      onClick={() => {
                        onClose();
                        navigate(`/branch/${currentChapter.id}`);
                      }}
                    >
                      <FaCodeBranch /> Write your own continuation
                    </button>
                    {path.length > 1 && (
                      <button className="ir-end-back-btn" onClick={goBack}>
                        <FaArrowLeft /> Go back and try another path
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default InteractiveReader;
