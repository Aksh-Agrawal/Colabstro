const express = require("express");
const router = express.Router();
const { body, validationResult } = require("express-validator");
const sanitizeHtml = require("sanitize-html");
const Story = require("../models/Story");
const User = require("../models/User");
const Badge = require("../models/Badge");
const authMiddleware = require("../middleware/auth");

// Allowed HTML tags for TipTap editor content
const sanitizeOptions = {
  allowedTags: sanitizeHtml.defaults.allowedTags.concat([
    "img",
    "h1",
    "h2",
    "h3",
    "span",
    "mark",
    "s",
    "u",
    "sub",
    "sup",
  ]),
  allowedAttributes: {
    ...sanitizeHtml.defaults.allowedAttributes,
    img: ["src", "alt", "title", "width", "height"],
    span: ["style", "class"],
    mark: ["data-color", "style"],
    "*": ["class", "style"],
  },
  allowedSchemes: ["http", "https", "data"],
  allowedStyles: {
    "*": {
      color: [/.*/],
      "background-color": [/.*/],
      "text-align": [/.*/],
      "font-size": [/.*/],
    },
  },
};

// @route   GET /api/stories
// @desc    Get all public stories with pagination
// @access  Public
router.get("/", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;
    const { genre, search, author, contentType } = req.query;

    let filters = { status: "published", mode: "public" };

    if (genre && genre !== "All") {
      filters.genre = genre;
    }

    if (author) {
      filters.author = author;
    }

    if (contentType && contentType !== "all") {
      filters.contentType = contentType;
    }

    // Firestore doesn't support full-text search natively,
    // so we fetch a larger set and filter in-memory by title/description
    if (search) {
      const allStories = await Story.find(filters, {});
      const q = search.toLowerCase();
      const matched = allStories.filter((s) => {
        const title = (s.title || "").toLowerCase();
        const desc = (s.description || "").toLowerCase();
        const genre = (s.genre || "").toLowerCase();
        const author = (s.author?.username || "").toLowerCase();
        return (
          title.includes(q) ||
          desc.includes(q) ||
          genre.includes(q) ||
          author.includes(q)
        );
      });
      const total = matched.length;
      const paginated = matched.slice(offset, offset + limit);

      return res.json({
        stories: paginated,
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        total,
      });
    }

    const stories = await Story.find(filters, { limit, offset });
    const total = await Story.count(filters);

    res.json({
      stories,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      total,
    });
  } catch (error) {
    console.error("Get stories error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   GET /api/stories/:id
// @desc    Get story by ID
// @access  Public
router.get("/:id", async (req, res) => {
  try {
    const story = await Story.findById(req.params.id);

    if (!story) {
      return res.status(404).json({ message: "Story not found" });
    }

    // Increment view count
    await Story.incrementViews(req.params.id);

    res.json(story);
  } catch (error) {
    console.error("Get story error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   POST /api/stories
// @desc    Create a new story
// @access  Private
router.post(
  "/",
  authMiddleware,
  [
    body("title")
      .trim()
      .notEmpty()
      .withMessage("Title is required")
      .isLength({ max: 200 })
      .withMessage("Title must be under 200 characters"),
    body("content")
      .trim()
      .notEmpty()
      .withMessage("Content is required")
      .isLength({ max: 100000 })
      .withMessage("Content is too long"),
    body("description")
      .optional()
      .isLength({ max: 500 })
      .withMessage("Description must be under 500 characters"),
    body("mode")
      .isIn(["public", "private", "friends-only"])
      .withMessage("Invalid mode"),
    body("genre")
      .optional()
      .isLength({ max: 50 })
      .withMessage("Genre must be under 50 characters"),
    body("contentType")
      .optional()
      .isIn(["story", "poem", "novel"])
      .withMessage("Content type must be story, poem, or novel"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const {
        title,
        content,
        description,
        genre,
        mode,
        tags,
        coverImage,
        status,
        contentType,
      } = req.body;

      const story = await Story.create({
        title: title.substring(0, 200),
        content: sanitizeHtml(content, sanitizeOptions),
        description: (description || "").substring(0, 500),
        author: req.user.id,
        genre: (genre || "Other").substring(0, 50),
        mode: mode || "public",
        tags: tags || [],
        coverImage: coverImage || "",
        status: status || "draft",
        contentType: contentType || "story",
      });

      const populatedStory = await Story.findById(story.id);

      // Check and award badges after story creation
      let newBadges = [];
      try {
        newBadges = await Badge.checkAndAward(req.user.id);
      } catch (badgeErr) {
        console.error("Badge check error on story create:", badgeErr);
      }

      res.status(201).json({
        message: "Story created successfully",
        story: populatedStory,
        newBadges,
      });
    } catch (error) {
      console.error("Create story error:", error);
      res.status(500).json({ message: "Server error" });
    }
  },
);

// @route   PUT /api/stories/:id
// @desc    Update a story
// @access  Private
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const story = await Story.findByIdSimple(req.params.id);

    if (!story) {
      return res.status(404).json({ message: "Story not found" });
    }

    // Check if user is the author
    const authorId =
      typeof story.author === "string" ? story.author : story.author?.id;
    if (authorId !== req.user.id) {
      return res
        .status(403)
        .json({ message: "Not authorized to update this story" });
    }

    const {
      title,
      content,
      description,
      genre,
      mode,
      tags,
      coverImage,
      status,
      contentType,
    } = req.body;

    const updateData = {};
    if (title) updateData.title = title.substring(0, 200);
    if (content) updateData.content = sanitizeHtml(content, sanitizeOptions);
    if (description !== undefined)
      updateData.description = description.substring(0, 500);
    if (genre) updateData.genre = genre.substring(0, 50);
    if (mode) updateData.mode = mode;
    if (tags) updateData.tags = tags;
    if (coverImage !== undefined) updateData.coverImage = coverImage;
    if (status) updateData.status = status;
    if (contentType) updateData.contentType = contentType;

    const updatedStory = await Story.updateById(req.params.id, updateData);

    res.json({
      message: "Story updated successfully",
      story: updatedStory,
    });
  } catch (error) {
    console.error("Update story error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   DELETE /api/stories/:id
// @desc    Delete a story
// @access  Private
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const story = await Story.findByIdSimple(req.params.id);

    if (!story) {
      return res.status(404).json({ message: "Story not found" });
    }

    // Check if user is the author
    const authorId =
      typeof story.author === "string" ? story.author : story.author?.id;
    if (authorId !== req.user.id) {
      return res
        .status(403)
        .json({ message: "Not authorized to delete this story" });
    }

    await Story.deleteById(req.params.id);

    res.json({ message: "Story deleted successfully" });
  } catch (error) {
    console.error("Delete story error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   POST /api/stories/:id/like
// @desc    Like/unlike a story
// @access  Private
router.post("/:id/like", authMiddleware, async (req, res) => {
  try {
    const likesCount = await Story.toggleLike(req.params.id, req.user.id);

    res.json({
      message: "Story like toggled",
      likes: likesCount,
    });
  } catch (error) {
    console.error("Like story error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   GET /api/stories/user/:userId
// @desc    Get user's stories
// @access  Public
router.get("/user/:userId", async (req, res) => {
  try {
    const stories = await Story.find({
      author: req.params.userId,
      status: "published",
      mode: "public",
    });

    res.json(stories);
  } catch (error) {
    console.error("Get user stories error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
