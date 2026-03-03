import { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../utils/api";
import {
  FaComments,
  FaPaperPlane,
  FaUser,
  FaBookOpen,
  FaShareAlt,
  FaTrash,
  FaTimes,
  FaSearch,
} from "react-icons/fa";
import { toast } from "react-toastify";
import "./CommunityChat.css";

const CommunityChat = () => {
  const { user, isAuthenticated } = useAuth();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);
  const chatContainerRef = useRef(null);
  const pollIntervalRef = useRef(null);

  // Share panel state
  const [shareOpen, setShareOpen] = useState(false);
  const [shareTab, setShareTab] = useState("story"); // "story" | "profile"
  const [shareSearch, setShareSearch] = useState("");
  const [shareResults, setShareResults] = useState([]);
  const [shareLoading, setShareLoading] = useState(false);
  const [pendingShare, setPendingShare] = useState(null);

  const fetchMessages = useCallback(async () => {
    try {
      const response = await api.get("/chat/messages");
      const incoming = response.data.messages || [];
      setMessages((prev) => {
        // Only update state if messages actually changed (avoids unnecessary re-renders & scroll)
        if (prev.length !== incoming.length) return incoming;
        const lastPrev = prev[prev.length - 1];
        const lastNew = incoming[incoming.length - 1];
        if (lastPrev?.id !== lastNew?.id || lastPrev?.text !== lastNew?.text)
          return incoming;
        return prev;
      });
    } catch (err) {
      console.error("Error fetching messages:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMessages();
    // Poll for new messages every 4 seconds
    pollIntervalRef.current = setInterval(fetchMessages, 4000);
    return () => clearInterval(pollIntervalRef.current);
  }, [fetchMessages]);

  const userScrolledUpRef = useRef(false);

  // Track whether the user has scrolled up away from the bottom
  useEffect(() => {
    const container = chatContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      const distanceFromBottom = scrollHeight - scrollTop - clientHeight;
      userScrolledUpRef.current = distanceFromBottom > 150;
    };

    container.addEventListener("scroll", handleScroll, { passive: true });
    return () => container.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    // Only auto-scroll to bottom if user has NOT scrolled up
    if (messagesEndRef.current && !userScrolledUpRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() && !pendingShare) return;
    if (!isAuthenticated) {
      toast.info("Please log in to chat");
      return;
    }

    try {
      setSending(true);
      const payload = { text: newMessage.trim() || "Shared:" };

      if (pendingShare) {
        if (pendingShare.type === "story") {
          payload.sharedStory = {
            id: pendingShare.id,
            title: pendingShare.title,
            coverImage: pendingShare.coverImage || "",
            genre: pendingShare.genre || "",
          };
        } else {
          payload.sharedProfile = {
            id: pendingShare.id,
            username: pendingShare.username,
            avatar: pendingShare.avatar || "",
          };
        }
      }

      const response = await api.post("/chat/messages", payload);
      setMessages((prev) => [...prev, response.data.message]);
      setNewMessage("");
      setPendingShare(null);
      setShareOpen(false);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to send message");
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async (msgId) => {
    try {
      await api.delete(`/chat/messages/${msgId}`);
      setMessages((prev) => prev.filter((m) => m.id !== msgId));
    } catch (err) {
      toast.error("Failed to delete message");
    }
  };

  // Share search
  const handleShareSearch = async (query) => {
    setShareSearch(query);
    if (!query.trim()) {
      setShareResults([]);
      return;
    }

    try {
      setShareLoading(true);
      if (shareTab === "story") {
        const res = await api.get(
          `/stories?search=${encodeURIComponent(query)}`,
        );
        setShareResults(
          (res.data.stories || []).slice(0, 8).map((s) => ({
            type: "story",
            id: s.id,
            title: s.title,
            coverImage: s.coverImage,
            genre: s.genre,
          })),
        );
      } else {
        // Search users via stories' authors (since no user search endpoint)
        const res = await api.get(
          `/stories?search=${encodeURIComponent(query)}`,
        );
        const uniqueAuthors = {};
        (res.data.stories || []).forEach((s) => {
          if (s.author && !uniqueAuthors[s.author.id]) {
            uniqueAuthors[s.author.id] = {
              type: "profile",
              id: s.author.id,
              username: s.author.username,
              avatar: s.author.avatar || "",
            };
          }
        });
        setShareResults(Object.values(uniqueAuthors).slice(0, 8));
      }
    } catch (err) {
      console.error("Share search error:", err);
    } finally {
      setShareLoading(false);
    }
  };

  const selectShare = (item) => {
    setPendingShare(item);
    setShareOpen(false);
    setShareSearch("");
    setShareResults([]);
  };

  const formatTime = (dateStr) => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    const now = new Date();
    const diffMs = now - d;
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return "just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHrs = Math.floor(diffMins / 60);
    if (diffHrs < 24) return `${diffHrs}h ago`;
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  return (
    <div className="chat-page container">
      <div className="chat-header">
        <h1>
          <FaComments /> Community Chat
        </h1>
        <p className="chat-subtitle">
          Chat with fellow writers, share stories and profiles
        </p>
      </div>

      <div className="chat-container card">
        {/* Messages */}
        <div className="chat-messages" ref={chatContainerRef}>
          {loading ? (
            <div className="chat-loading">Loading messages...</div>
          ) : messages.length === 0 ? (
            <div className="chat-empty">
              <FaComments />
              <p>No messages yet. Start the conversation!</p>
            </div>
          ) : (
            messages.map((msg) => {
              const isOwn = user?.id === msg.author?.id;
              return (
                <div
                  key={msg.id}
                  className={`chat-message ${isOwn ? "chat-message--own" : ""}`}
                >
                  <Link
                    to={`/profile/${msg.author?.id}`}
                    className="chat-avatar"
                  >
                    {msg.author?.avatar ? (
                      <img src={msg.author.avatar} alt={msg.author.username} />
                    ) : (
                      <span className="chat-avatar-letter">
                        {msg.author?.username?.charAt(0)?.toUpperCase() || "?"}
                      </span>
                    )}
                  </Link>

                  <div className="chat-bubble">
                    <div className="chat-meta">
                      <Link
                        to={`/profile/${msg.author?.id}`}
                        className="chat-author"
                      >
                        {msg.author?.username || "Unknown"}
                      </Link>
                      <span className="chat-time">
                        {formatTime(msg.createdAt)}
                      </span>
                      {isOwn && (
                        <button
                          className="chat-delete"
                          onClick={() => handleDelete(msg.id)}
                          title="Delete"
                        >
                          <FaTrash />
                        </button>
                      )}
                    </div>

                    <p className="chat-text">{msg.text}</p>

                    {/* Shared Story Card */}
                    {msg.sharedStory && (
                      <Link
                        to={`/story/${msg.sharedStory.id}`}
                        className="chat-shared-card chat-shared-story"
                      >
                        {msg.sharedStory.coverImage && (
                          <img
                            src={msg.sharedStory.coverImage}
                            alt={msg.sharedStory.title}
                            className="shared-cover"
                          />
                        )}
                        <div className="shared-info">
                          <span className="shared-label">
                            <FaBookOpen /> Story
                          </span>
                          <span className="shared-title">
                            {msg.sharedStory.title}
                          </span>
                          {msg.sharedStory.genre && (
                            <span className="badge shared-genre">
                              {msg.sharedStory.genre}
                            </span>
                          )}
                        </div>
                      </Link>
                    )}

                    {/* Shared Profile Card */}
                    {msg.sharedProfile && (
                      <Link
                        to={`/profile/${msg.sharedProfile.id}`}
                        className="chat-shared-card chat-shared-profile"
                      >
                        <div className="shared-profile-avatar">
                          {msg.sharedProfile.avatar ? (
                            <img
                              src={msg.sharedProfile.avatar}
                              alt={msg.sharedProfile.username}
                            />
                          ) : (
                            <FaUser />
                          )}
                        </div>
                        <div className="shared-info">
                          <span className="shared-label">
                            <FaUser /> Profile
                          </span>
                          <span className="shared-title">
                            {msg.sharedProfile.username}
                          </span>
                        </div>
                      </Link>
                    )}
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Share Panel */}
        {shareOpen && (
          <div className="share-panel">
            <div className="share-panel-header">
              <div className="share-tabs">
                <button
                  className={`share-tab ${shareTab === "story" ? "active" : ""}`}
                  onClick={() => {
                    setShareTab("story");
                    setShareSearch("");
                    setShareResults([]);
                  }}
                >
                  <FaBookOpen /> Story
                </button>
                <button
                  className={`share-tab ${shareTab === "profile" ? "active" : ""}`}
                  onClick={() => {
                    setShareTab("profile");
                    setShareSearch("");
                    setShareResults([]);
                  }}
                >
                  <FaUser /> Profile
                </button>
              </div>
              <button
                className="share-close"
                onClick={() => setShareOpen(false)}
              >
                <FaTimes />
              </button>
            </div>
            <div className="share-search">
              <FaSearch />
              <input
                type="text"
                placeholder={`Search ${shareTab === "story" ? "stories" : "users"}...`}
                value={shareSearch}
                onChange={(e) => handleShareSearch(e.target.value)}
                autoFocus
              />
            </div>
            <div className="share-results">
              {shareLoading ? (
                <p className="share-status">Searching...</p>
              ) : shareResults.length === 0 && shareSearch.trim() ? (
                <p className="share-status">No results found</p>
              ) : (
                shareResults.map((item) => (
                  <button
                    key={item.id}
                    className="share-result-item"
                    onClick={() => selectShare(item)}
                  >
                    {item.type === "story" ? (
                      <>
                        {item.coverImage ? (
                          <img
                            src={item.coverImage}
                            alt=""
                            className="share-result-img"
                          />
                        ) : (
                          <div className="share-result-icon">
                            <FaBookOpen />
                          </div>
                        )}
                        <div>
                          <div className="share-result-title">{item.title}</div>
                          {item.genre && (
                            <div className="share-result-sub">{item.genre}</div>
                          )}
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="share-result-avatar">
                          {item.avatar ? (
                            <img src={item.avatar} alt="" />
                          ) : (
                            <FaUser />
                          )}
                        </div>
                        <div className="share-result-title">
                          {item.username}
                        </div>
                      </>
                    )}
                  </button>
                ))
              )}
            </div>
          </div>
        )}

        {/* Pending Share Preview */}
        {pendingShare && (
          <div className="pending-share">
            <span>
              Sharing:{" "}
              <strong>
                {pendingShare.type === "story"
                  ? pendingShare.title
                  : pendingShare.username}
              </strong>
            </span>
            <button onClick={() => setPendingShare(null)}>
              <FaTimes />
            </button>
          </div>
        )}

        {/* Input Bar */}
        <form className="chat-input-bar" onSubmit={handleSend}>
          {isAuthenticated ? (
            <>
              <button
                type="button"
                className="chat-share-btn"
                onClick={() => setShareOpen(!shareOpen)}
                title="Share a story or profile"
              >
                <FaShareAlt />
              </button>
              <input
                type="text"
                className="chat-input"
                placeholder="Type a message..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                maxLength={500}
                disabled={sending}
              />
              <button
                type="submit"
                className="chat-send-btn"
                disabled={sending || (!newMessage.trim() && !pendingShare)}
              >
                <FaPaperPlane />
              </button>
            </>
          ) : (
            <div className="chat-login-prompt">
              <Link to="/login">Sign in</Link> to join the conversation
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default CommunityChat;
