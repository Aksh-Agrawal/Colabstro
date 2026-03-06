const express = require("express");
const router = express.Router();
const { body, validationResult } = require("express-validator");
const Story = require("../models/Story");
const Badge = require("../models/Badge");
const authMiddleware = require("../middleware/auth");

// @route   POST /api/branches/:storyId
// @desc    Create a branch from an existing story
// @access  Private
router.post(
  "/:storyId",
  authMiddleware,
  [
    body("title").trim().notEmpty().withMessage("Title is required"),
    body("content").trim().notEmpty().withMessage("Content is required"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const parentStory = await Story.findByIdSimple(req.params.storyId);

      if (!parentStory) {
        return res.status(404).json({ message: "Parent story not found" });
      }

      // Check if parent story allows branching (must be public)
      if (parentStory.mode !== "public") {
        return res.status(403).json({
          message: "Cannot branch from private or friends-only stories",
        });
      }

      const { title, content, mode, tags, coverImage } = req.body;

      // Create the branch story
      const branchStory = await Story.create({
        title,
        content,
        author: req.user.id,
        genre: parentStory.genre,
        mode: mode || "public",
        tags: tags || parentStory.tags,
        coverImage: coverImage || parentStory.coverImage,
        isOriginal: false,
        parentStory: req.params.storyId,
        status: "published",
      });

      // Add branch reference to parent story
      await Story.addBranch(req.params.storyId, branchStory.id);

      const populatedBranch = await Story.findById(branchStory.id);

      // Check and award badges after branch creation
      let newBadges = [];
      try {
        newBadges = await Badge.checkAndAward(req.user.id);
      } catch (badgeErr) {
        console.error("Badge check error on branch create:", badgeErr);
      }

      res.status(201).json({
        message: "Branch created successfully",
        story: populatedBranch,
        newBadges,
      });
    } catch (error) {
      console.error("Create branch error:", error);
      res.status(500).json({ message: "Server error" });
    }
  },
);

// @route   GET /api/branches/:storyId
// @desc    Get all branches of a story
// @access  Public
router.get("/:storyId", async (req, res) => {
  try {
    const story = await Story.findByIdSimple(req.params.storyId);

    if (!story) {
      return res.status(404).json({ message: "Story not found" });
    }

    // Get branches from the story's branches array
    const branches = [];
    if (story.branches && story.branches.length > 0) {
      for (const branchId of story.branches) {
        try {
          const branch = await Story.findByIdSimple(branchId);
          if (branch && branch.status === "published") {
            branches.push(branch);
          }
        } catch (branchErr) {
          console.warn(`Failed to load branch ${branchId}:`, branchErr.message);
        }
      }
    }

    res.json(branches);
  } catch (error) {
    console.error("Get branches error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   GET /api/branches/:storyId/tree
// @desc    Get full story tree (all descendants as flat array)
// @access  Public
router.get("/:storyId/tree", async (req, res) => {
  try {
    // Walk up to find the root story
    let rootId = req.params.storyId;
    const visited = new Set();
    while (true) {
      if (visited.has(rootId)) break;
      visited.add(rootId);
      const s = await Story.findByIdSimple(rootId);
      if (!s || !s.parentStory) break;
      rootId =
        typeof s.parentStory === "object" ? s.parentStory.id : s.parentStory;
    }

    // BFS from root to collect all nodes
    const nodes = [];
    const queue = [rootId];
    const seen = new Set();

    while (queue.length > 0) {
      const id = queue.shift();
      if (seen.has(id)) continue;
      seen.add(id);

      const story = await Story.findByIdSimple(id);
      if (!story || story.status !== "published") continue;

      // Strip HTML for preview
      const stripHtml = (html) => {
        if (!html) return "";
        return html.replace(/<[^>]*>/g, "");
      };

      nodes.push({
        id: story.id,
        title: story.title,
        authorId: story.author?.id || story.author,
        authorName: story.author?.username || "Unknown",
        authorAvatar: story.author?.avatar || null,
        likes: story.likes?.length || 0,
        views: story.views || 0,
        parentId: story.parentStory
          ? typeof story.parentStory === "object"
            ? story.parentStory.id
            : story.parentStory
          : null,
        contentPreview: stripHtml(story.content).substring(0, 200),
        createdAt: story.createdAt,
        isOriginal: story.isOriginal !== false,
        genre: story.genre,
      });

      // Enqueue child branches
      if (story.branches && story.branches.length > 0) {
        for (const branchId of story.branches) {
          const bid = typeof branchId === "object" ? branchId.id : branchId;
          if (!seen.has(bid)) queue.push(bid);
        }
      }
    }

    res.json(nodes);
  } catch (error) {
    console.error("Get story tree error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
