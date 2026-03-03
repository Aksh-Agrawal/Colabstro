const express = require("express");
const router = express.Router();
const sanitizeHtml = require("sanitize-html");
const { isProfane } = require("../utils/profanityFilter");
const authMiddleware = require("../middleware/auth");
const { getFirestore } = require("../config/firebase");

const CHAT_COLLECTION = "community_chat";
const MESSAGE_LIMIT = 50;

// @route   GET /api/chat/messages
// @desc    Get recent chat messages
// @access  Public
router.get("/messages", async (req, res) => {
  try {
    const db = getFirestore();
    const lastTimestamp = req.query.before || null;

    let query = db
      .collection(CHAT_COLLECTION)
      .orderBy("createdAt", "desc")
      .limit(MESSAGE_LIMIT);

    if (lastTimestamp) {
      query = query.where("createdAt", "<", lastTimestamp);
    }

    const snapshot = await query.get();
    const messages = [];

    snapshot.forEach((doc) => {
      messages.push({ id: doc.id, ...doc.data() });
    });

    // Return in chronological order
    messages.reverse();

    res.json({ messages });
  } catch (error) {
    console.error("Get messages error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   POST /api/chat/messages
// @desc    Send a chat message
// @access  Private
router.post("/messages", authMiddleware, async (req, res) => {
  try {
    const { text, sharedStory, sharedProfile } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ message: "Message text is required" });
    }

    if (text.trim().length > 500) {
      return res
        .status(400)
        .json({ message: "Message must be under 500 characters" });
    }

    // Block abusive / vulgar / 18+ language
    if (isProfane(text)) {
      return res
        .status(400)
        .json({
          message:
            "Your message contains inappropriate language. Please keep the chat respectful.",
        });
    }

    const db = getFirestore();
    const message = {
      text: sanitizeHtml(text.trim(), {
        allowedTags: [],
        allowedAttributes: {},
      }),
      author: {
        id: req.user.id,
        username: req.user.username,
        avatar: req.user.avatar || "",
      },
      createdAt: new Date().toISOString(),
    };

    // Attach shared story if provided
    if (sharedStory) {
      message.sharedStory = {
        id: sharedStory.id,
        title: sharedStory.title,
        coverImage: sharedStory.coverImage || "",
        genre: sharedStory.genre || "",
      };
    }

    // Attach shared profile if provided
    if (sharedProfile) {
      message.sharedProfile = {
        id: sharedProfile.id,
        username: sharedProfile.username,
        avatar: sharedProfile.avatar || "",
      };
    }

    const docRef = await db.collection(CHAT_COLLECTION).add(message);

    res.status(201).json({
      message: { id: docRef.id, ...message },
    });
  } catch (error) {
    console.error("Send message error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   DELETE /api/chat/messages/:id
// @desc    Delete own message
// @access  Private
router.delete("/messages/:id", authMiddleware, async (req, res) => {
  try {
    const db = getFirestore();
    const doc = await db.collection(CHAT_COLLECTION).doc(req.params.id).get();

    if (!doc.exists) {
      return res.status(404).json({ message: "Message not found" });
    }

    const messageData = doc.data();
    if (messageData.author.id !== req.user.id) {
      return res
        .status(403)
        .json({ message: "You can only delete your own messages" });
    }

    await db.collection(CHAT_COLLECTION).doc(req.params.id).delete();
    res.json({ message: "Message deleted" });
  } catch (error) {
    console.error("Delete message error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
