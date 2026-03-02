const express = require("express");
const router = express.Router();
const multer = require("multer");
const authMiddleware = require("../middleware/auth");
const path = require("path");
const axios = require("axios");

// Configure multer for memory storage
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(
      path.extname(file.originalname).toLowerCase(),
    );
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error("Only image files are allowed (jpeg, jpg, png, gif, webp)"));
    }
  },
});

// @route   POST /api/upload/image
// @desc    Upload an image to ImgBB
// @access  Private
router.post(
  "/image",
  authMiddleware,
  upload.single("image"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No image file provided" });
      }

      // Check if ImgBB API key is configured
      const apiKey = process.env.IMGBB_API_KEY;
      if (!apiKey) {
        console.error("ImgBB API key not configured");
        return res.status(500).json({
          message:
            "Image upload service not configured. Please add IMGBB_API_KEY to .env file.",
        });
      }

      // Convert buffer to base64
      const base64Image = req.file.buffer.toString("base64");

      // Create form data for ImgBB
      const formData = new URLSearchParams();
      formData.append("key", apiKey);
      formData.append("image", base64Image);
      formData.append("name", `story_${Date.now()}_${req.user.id}`);

      // Upload to ImgBB
      const response = await axios.post(
        "https://api.imgbb.com/1/upload",
        formData,
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          timeout: 15000, // 15 second timeout
        },
      );

      if (response.data && response.data.data && response.data.data.url) {
        const imageUrl = response.data.data.url;
        console.log("Image uploaded successfully to ImgBB:", imageUrl);

        res.json({
          message: "Image uploaded successfully",
          url: imageUrl,
          deleteUrl: response.data.data.delete_url, // In case user wants to delete later
          filename: req.file.originalname,
        });
      } else {
        throw new Error("Invalid response from ImgBB");
      }
    } catch (error) {
      console.error("Image upload error:", error.message);

      if (error.response) {
        // ImgBB API error
        const status = error.response.status;
        const message = error.response.data?.error?.message || "Upload failed";

        if (status === 400 && message.includes("invalid API key")) {
          return res.status(500).json({
            message:
              "Invalid ImgBB API key. Please check your .env configuration.",
          });
        }

        return res.status(500).json({
          message: `Image upload failed: ${message}`,
        });
      }

      if (error.code === "ECONNABORTED") {
        return res.status(500).json({
          message: "Upload timeout. Please try again with a smaller image.",
        });
      }

      res.status(500).json({ message: "Server error during image upload" });
    }
  },
);

// @route   DELETE /api/upload/image
// @desc    Delete an image (ImgBB images are permanent, just remove reference)
// @access  Private
router.delete("/image", authMiddleware, async (req, res) => {
  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({ message: "Image URL is required" });
    }

    // ImgBB doesn't support deletion via API without delete hash
    // Just acknowledge the removal from the story
    res.json({ message: "Image reference removed successfully" });
  } catch (error) {
    console.error("Image deletion error:", error);
    res.status(500).json({ message: "Failed to delete image" });
  }
});

module.exports = router;
