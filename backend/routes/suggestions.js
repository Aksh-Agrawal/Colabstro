const express = require("express");
const router = express.Router();
const { body, validationResult } = require("express-validator");
const Suggestion = require("../models/Suggestion");
const Story = require("../models/Story");
const authMiddleware = require("../middleware/auth");

// @route   GET /api/suggestions/:storyId
// @desc    Get all suggestions for a story
// @access  Public
router.get("/:storyId", async (req, res) => {
  try {
    const suggestions = await Suggestion.findByStory(req.params.storyId);
    res.json(suggestions);
  } catch (error) {
    console.error("Get suggestions error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   POST /api/suggestions/:storyId
// @desc    Create a suggestion for a story
// @access  Private
router.post(
  "/:storyId",
  authMiddleware,
  [
    body("content")
      .trim()
      .notEmpty()
      .withMessage("Suggestion content is required"),
    body("type")
      .isIn(["improvement", "plot", "character", "grammar", "general"])
      .withMessage("Invalid suggestion type"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const story = await Story.findByIdSimple(req.params.storyId);

      if (!story) {
        return res.status(404).json({ message: "Story not found" });
      }

      const { content, type } = req.body;

      const suggestion = await Suggestion.create({
        story: req.params.storyId,
        author: req.user.id,
        content,
        type: type || "general",
      });

      const populatedSuggestion = await Suggestion.findById(suggestion.id);

      res.status(201).json({
        message: "Suggestion created successfully",
        suggestion: populatedSuggestion,
      });
    } catch (error) {
      console.error("Create suggestion error:", error);
      res.status(500).json({ message: "Server error" });
    }
  },
);

// @route   POST /api/suggestions/:suggestionId/reply
// @desc    Reply to a suggestion
// @access  Private
router.post(
  "/:suggestionId/reply",
  authMiddleware,
  [body("content").trim().notEmpty().withMessage("Reply content is required")],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { content } = req.body;

      await Suggestion.addReply(req.params.suggestionId, {
        author: req.user.id,
        content,
      });

      const updatedSuggestion = await Suggestion.findById(
        req.params.suggestionId,
      );

      res.json({
        message: "Reply added successfully",
        suggestion: updatedSuggestion,
      });
    } catch (error) {
      console.error("Reply to suggestion error:", error);
      res.status(500).json({ message: "Server error" });
    }
  },
);

// @route   POST /api/suggestions/:suggestionId/like
// @desc    Like/unlike a suggestion
// @access  Private
router.post("/:suggestionId/like", authMiddleware, async (req, res) => {
  try {
    const likesCount = await Suggestion.toggleLike(
      req.params.suggestionId,
      req.user.id,
    );

    res.json({
      message: "Suggestion like toggled",
      likes: likesCount,
    });
  } catch (error) {
    console.error("Like suggestion error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   PUT /api/suggestions/:suggestionId/resolve
// @desc    Mark suggestion as resolved
// @access  Private
router.put("/:suggestionId/resolve", authMiddleware, async (req, res) => {
  try {
    const suggestion = await Suggestion.findById(req.params.suggestionId);

    if (!suggestion) {
      return res.status(404).json({ message: "Suggestion not found" });
    }

    // Get the story to check authorization
    const story = await Story.findByIdSimple(suggestion.story);

    // Only the story author can mark suggestions as resolved
    if (story.author.id !== req.user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const isResolved = await Suggestion.toggleResolved(req.params.suggestionId);

    res.json({
      message: isResolved
        ? "Suggestion marked as resolved"
        : "Suggestion marked as unresolved",
      isResolved,
    });
  } catch (error) {
    console.error("Resolve suggestion error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   DELETE /api/suggestions/:suggestionId
// @desc    Delete a suggestion
// @access  Private
router.delete("/:suggestionId", authMiddleware, async (req, res) => {
  try {
    const suggestion = await Suggestion.findById(req.params.suggestionId);

    if (!suggestion) {
      return res.status(404).json({ message: "Suggestion not found" });
    }

    // Only the suggestion author can delete it
    if (suggestion.author.id !== req.user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    await Suggestion.deleteById(req.params.suggestionId);

    res.json({ message: "Suggestion deleted successfully" });
  } catch (error) {
    console.error("Delete suggestion error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
