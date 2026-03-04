const express = require("express");
const router = express.Router();
const Badge = require("../models/Badge");
const authMiddleware = require("../middleware/auth");

// @route   GET /api/badges/definitions
// @desc    Get all badge definitions
// @access  Public
router.get("/definitions", (req, res) => {
  try {
    const definitions = Badge.getDefinitions();
    res.json({ badges: Object.values(definitions) });
  } catch (error) {
    console.error("Get badge definitions error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   GET /api/badges/my
// @desc    Get current user's badges
// @access  Private
router.get("/my", authMiddleware, async (req, res) => {
  try {
    const badges = await Badge.getUserBadges(req.user.id);
    res.json({ badges });
  } catch (error) {
    console.error("Get my badges error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   GET /api/badges/user/:userId
// @desc    Get a user's badges (public)
// @access  Public
router.get("/user/:userId", async (req, res) => {
  try {
    const badges = await Badge.getUserBadges(req.params.userId);
    res.json({ badges });
  } catch (error) {
    console.error("Get user badges error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   GET /api/badges/unseen
// @desc    Get current user's unseen badges (for popup)
// @access  Private
router.get("/unseen", authMiddleware, async (req, res) => {
  try {
    const badges = await Badge.getUnseenBadges(req.user.id);
    res.json({ badges });
  } catch (error) {
    console.error("Get unseen badges error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   POST /api/badges/seen
// @desc    Mark badges as seen
// @access  Private
router.post("/seen", authMiddleware, async (req, res) => {
  try {
    const { badgeIds } = req.body;
    if (!badgeIds || !Array.isArray(badgeIds) || badgeIds.length === 0) {
      return res.status(400).json({ message: "badgeIds array is required" });
    }
    await Badge.markSeen(req.user.id, badgeIds);
    res.json({ message: "Badges marked as seen" });
  } catch (error) {
    console.error("Mark badges seen error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   POST /api/badges/check
// @desc    Check and award badges for current user
// @access  Private
router.post("/check", authMiddleware, async (req, res) => {
  try {
    const newBadges = await Badge.checkAndAward(req.user.id);
    res.json({ newBadges });
  } catch (error) {
    console.error("Check badges error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   POST /api/badges/migrate-early-adopters
// @desc    One-time migration: award Early Adopter badge to all qualifying existing users
// @access  Private — requires ADMIN_SECRET in request body for protection
router.post("/migrate-early-adopters", authMiddleware, async (req, res) => {
  try {
    // Require a secret to prevent unauthorized use
    const { adminSecret } = req.body;
    if (!adminSecret || adminSecret !== process.env.ADMIN_SECRET) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    const { getFirestore } = require("../config/firebase");
    const db = getFirestore();

    // Get all users ordered by createdAt, limit to first 100
    const snapshot = await db
      .collection("users")
      .orderBy("createdAt", "asc")
      .limit(100)
      .get();

    if (snapshot.empty) {
      return res.json({ message: "No users found", awarded: 0 });
    }

    let awarded = 0;

    for (const doc of snapshot.docs) {
      const userId = doc.id;
      const badge = await Badge.award(userId, "early_adopter");
      if (badge) {
        awarded++;
      }
    }

    res.json({
      message: `Early Adopter badge migration complete`,
      totalChecked: snapshot.size,
      awarded,
    });
  } catch (error) {
    console.error("Early adopter migration error:", error);
    res.status(500).json({ message: "Server error during migration" });
  }
});

module.exports = router;
