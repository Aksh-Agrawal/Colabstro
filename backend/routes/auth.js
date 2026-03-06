const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const { body, validationResult } = require("express-validator");
const User = require("../models/User");
const Badge = require("../models/Badge");
const authMiddleware = require("../middleware/auth");
const { getAuth } = require("../config/firebase");
const {
  sendVerificationOTP,
  verifyOTP,
} = require("../utils/emailVerification");

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post(
  "/register",
  [
    body("username")
      .trim()
      .isLength({ min: 3, max: 30 })
      .withMessage("Username must be 3-30 characters"),
    body("email")
      .isEmail()
      .normalizeEmail()
      .withMessage("Valid email required"),
    body("password")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { username, email, password } = req.body;

      // Create new user (includes existence check)
      try {
        const user = await User.create({
          username,
          email,
          password,
          emailVerified: false,
        });

        // Send verification OTP
        try {
          await sendVerificationOTP(email);
        } catch (emailErr) {
          console.error("Failed to send verification email:", emailErr);
          // Don't block registration — user can resend later
        }

        // Check and award badges for new user
        let newBadges = [];
        try {
          newBadges = await Badge.checkAndAward(user.id);
        } catch (badgeErr) {
          console.error("Badge check error on register:", badgeErr);
        }

        res.status(201).json({
          message:
            "Registration successful! Please check your email for the verification code.",
          user: {
            id: user.id,
            username: user.username,
            email: user.email,
            bio: user.bio || "",
            avatar: user.avatar || "",
            createdAt: user.createdAt,
            followers: user.followers || [],
            following: user.following || [],
          },
          newBadges,
        });
      } catch (createError) {
        if (createError.message.includes("already exists")) {
          return res.status(400).json({ message: createError.message });
        }
        throw createError;
      }
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ message: "Server error during registration" });
    }
  },
);

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post(
  "/login",
  [
    body("email")
      .isEmail()
      .normalizeEmail()
      .withMessage("Valid email required"),
    body("password").notEmpty().withMessage("Password is required"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { email, password } = req.body;

      // Find user
      const user = await User.findByEmail(email);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Check password
      const isMatch = await User.comparePassword(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Check email verification (skip for legacy users who don't have the field)
      if (user.emailVerified === false) {
        return res.status(403).json({
          message:
            "Please verify your email before logging in. Check your inbox for the verification code.",
          emailNotVerified: true,
          email: user.email,
        });
      }

      // Generate token
      const token = generateToken(user.id);

      // Check and award any new badges on login
      let newBadges = [];
      try {
        newBadges = await Badge.checkAndAward(user.id);
      } catch (badgeErr) {
        console.error("Badge check error on login:", badgeErr);
      }

      res.json({
        message: "Login successful",
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          bio: user.bio || "",
          avatar: user.avatar || "",
          createdAt: user.createdAt,
          followers: user.followers || [],
          following: user.following || [],
        },
        newBadges,
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Server error during login" });
    }
  },
);

// @route   POST /api/auth/google-login
// @desc    Login/Register with Google OAuth
// @access  Public
router.post("/google-login", async (req, res) => {
  try {
    const { idToken } = req.body;

    if (!idToken) {
      return res.status(400).json({ message: "ID token is required" });
    }

    // Verify the Firebase ID token
    const decodedToken = await getAuth().verifyIdToken(idToken);
    const { uid, email, name, picture } = decodedToken;

    if (!email) {
      return res.status(400).json({ message: "Email not provided by Google" });
    }

    // Check if user already exists
    let user = await User.findByEmail(email);
    let isNewUser = false;

    if (!user) {
      isNewUser = true;
      // Create new user with Google info
      let username = name || email.split("@")[0];

      // Ensure username is unique — append random digits if taken
      let existingUser = await User.findByUsername(username);
      if (existingUser) {
        let suffix = Math.floor(Math.random() * 9000) + 1000;
        while (await User.findByUsername(username + suffix)) {
          suffix = Math.floor(Math.random() * 9000) + 1000;
        }
        username = username + suffix;
      }

      user = await User.create({
        username,
        email,
        password: uid, // Use Firebase UID as password (won't be used for login)
        avatar: picture || "",
        bio: "Signed up with Google",
        firebaseUid: uid,
      });
    }

    // Generate our app's JWT token
    const token = generateToken(user.id);

    // Check and award badges
    let newBadges = [];
    try {
      newBadges = await Badge.checkAndAward(user.id);
    } catch (badgeErr) {
      console.error("Badge check error on Google login:", badgeErr);
    }

    res.json({
      message: "Google login successful",
      token,
      isNewUser,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        bio: user.bio || "",
        avatar: user.avatar || "",
        createdAt: user.createdAt,
        followers: user.followers || [],
        following: user.following || [],
      },
      newBadges,
    });
  } catch (error) {
    console.error("Google login error:", error);
    res.status(500).json({
      message: "Server error during Google login",
      error: error.message,
    });
  }
});

// @route   POST /api/auth/verify-otp
// @desc    Verify email with OTP code
// @access  Public
router.post(
  "/verify-otp",
  [
    body("email")
      .isEmail()
      .normalizeEmail()
      .withMessage("Valid email required"),
    body("otp")
      .trim()
      .isLength({ min: 6, max: 6 })
      .isNumeric()
      .withMessage("OTP must be a 6-digit code"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { email, otp } = req.body;

      // Verify the OTP
      const result = await verifyOTP(email, otp);
      if (!result.valid) {
        return res.status(400).json({ message: result.message });
      }

      // Mark user as email-verified in Firestore
      const user = await User.findByEmail(email);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      await User.updateById(user.id, { emailVerified: true });

      // Generate token so user is logged in after verification
      const token = generateToken(user.id);

      // Check and award badges
      let newBadges = [];
      try {
        newBadges = await Badge.checkAndAward(user.id);
      } catch (badgeErr) {
        console.error("Badge check error on verify:", badgeErr);
      }

      res.json({
        message: "Email verified successfully!",
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          bio: user.bio || "",
          avatar: user.avatar || "",
          createdAt: user.createdAt,
          followers: user.followers || [],
          following: user.following || [],
        },
        newBadges,
      });
    } catch (error) {
      console.error("OTP verification error:", error);
      res.status(500).json({ message: "Server error during verification" });
    }
  },
);

// @route   POST /api/auth/resend-otp
// @desc    Resend verification OTP
// @access  Public
router.post(
  "/resend-otp",
  [
    body("email")
      .isEmail()
      .normalizeEmail()
      .withMessage("Valid email required"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { email } = req.body;

      // Check user exists and isn't already verified
      const user = await User.findByEmail(email);
      if (!user) {
        return res
          .status(404)
          .json({ message: "No account found with this email" });
      }

      if (user.emailVerified === true) {
        return res
          .status(400)
          .json({ message: "Email is already verified. You can log in." });
      }

      // Send new OTP
      await sendVerificationOTP(email);

      res.json({ message: "Verification code sent! Check your email inbox." });
    } catch (error) {
      console.error("Resend OTP error:", error);
      res.status(500).json({
        message: "Failed to send verification code. Please try again later.",
      });
    }
  },
);

// @route   GET /api/auth/search-users?q=username
// @desc    Search users by username (prefix match)
// @access  Public
router.get("/search-users", async (req, res) => {
  try {
    const query = (req.query.q || "").trim().toLowerCase();
    if (!query || query.length < 2) {
      return res.json({ users: [] });
    }

    const db = require("../config/firebase").getFirestore();
    const snapshot = await db.collection("users").get();

    const matched = [];
    snapshot.forEach((doc) => {
      const data = doc.data();
      const uname = (data.username || "").toLowerCase();
      if (uname.includes(query)) {
        matched.push({
          id: doc.id,
          username: data.username,
          avatar: data.avatar || "",
          bio: data.bio || "",
        });
      }
    });

    // Sort: prefix matches first, then contains; limit to 10
    matched.sort((a, b) => {
      const aStarts = a.username.toLowerCase().startsWith(query) ? 0 : 1;
      const bStarts = b.username.toLowerCase().startsWith(query) ? 0 : 1;
      return aStarts - bStarts || a.username.localeCompare(b.username);
    });

    res.json({ users: matched.slice(0, 10) });
  } catch (error) {
    console.error("Search users error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   GET /api/auth/user/:id
// @desc    Get a user's public profile
// @access  Public
router.get("/user/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    // Return only public fields
    res.json({
      user: {
        id: user.id,
        username: user.username,
        bio: user.bio || "",
        avatar: user.avatar || "",
        followers: user.followers || [],
        following: user.following || [],
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error("Get user profile error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   POST /api/auth/follow/:id
// @desc    Follow or unfollow a user
// @access  Private
router.post("/follow/:id", authMiddleware, async (req, res) => {
  try {
    const targetUserId = req.params.id;
    const currentUserId = req.user.id;

    if (targetUserId === currentUserId) {
      return res.status(400).json({ message: "You cannot follow yourself" });
    }

    const targetUser = await User.findById(targetUserId);
    if (!targetUser) {
      return res.status(404).json({ message: "User not found" });
    }

    const currentUser = await User.findById(currentUserId);
    if (!currentUser) {
      return res.status(404).json({ message: "Current user not found" });
    }

    const targetFollowers = targetUser.followers || [];
    const currentFollowing = currentUser.following || [];
    const isFollowing = targetFollowers.includes(currentUserId);

    if (isFollowing) {
      // Unfollow
      await User.updateById(targetUserId, {
        followers: targetFollowers.filter((id) => id !== currentUserId),
      });
      await User.updateById(currentUserId, {
        following: currentFollowing.filter((id) => id !== targetUserId),
      });
      res.json({ message: "Unfollowed successfully", following: false });
    } else {
      // Follow
      await User.updateById(targetUserId, {
        followers: [...targetFollowers, currentUserId],
      });
      await User.updateById(currentUserId, {
        following: [...currentFollowing, targetUserId],
      });

      // Check badges for the user being followed (they may earn social badges)
      let targetNewBadges = [];
      try {
        targetNewBadges = await Badge.checkAndAward(targetUserId);
      } catch (badgeErr) {
        console.error("Badge check error on follow:", badgeErr);
      }

      res.json({
        message: "Followed successfully",
        following: true,
        targetNewBadges,
      });
    }
  } catch (error) {
    console.error("Follow/unfollow error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get("/me", authMiddleware, async (req, res) => {
  try {
    res.json({ user: req.user });
  } catch (error) {
    console.error("Get user error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   PUT /api/auth/update-profile
// @desc    Update user profile
// @access  Private
router.put("/update-profile", authMiddleware, async (req, res) => {
  try {
    const { username, bio, avatar } = req.body;

    const updateData = {};
    if (username !== undefined) {
      const trimmed = username.trim();
      if (trimmed.length < 3 || trimmed.length > 30) {
        return res
          .status(400)
          .json({ message: "Username must be 3-30 characters" });
      }
      // Check if username is already taken by another user
      const existingUser = await User.findByUsername(trimmed);
      if (existingUser && existingUser.id !== req.user.id) {
        return res.status(400).json({
          message: "Username is already taken. Please choose a different one.",
        });
      }
      updateData.username = trimmed;
    }
    if (bio !== undefined) {
      updateData.bio = bio.substring(0, 300);
    }
    if (avatar !== undefined) {
      // Only allow valid URLs
      if (avatar && !avatar.startsWith("http")) {
        return res.status(400).json({ message: "Invalid avatar URL" });
      }
      updateData.avatar = avatar;
    }

    const user = await User.updateById(req.user.id, updateData);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ message: "Profile updated successfully", user });
  } catch (error) {
    console.error("Profile update error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   PUT /api/auth/change-password
// @desc    Change user password
// @access  Private
router.put("/change-password", authMiddleware, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res
        .status(400)
        .json({ message: "Current and new password are required" });
    }

    if (newPassword.length < 6) {
      return res
        .status(400)
        .json({ message: "New password must be at least 6 characters" });
    }

    // Get full user data
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Verify current password
    const isMatch = await User.comparePassword(currentPassword, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Current password is incorrect" });
    }

    // Hash new password
    const bcrypt = require("bcryptjs");
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // Update password
    await User.updateById(req.user.id, { password: hashedPassword });

    res.json({ message: "Password changed successfully" });
  } catch (error) {
    console.error("Change password error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   DELETE /api/auth/delete-account
// @desc    Delete user account
// @access  Private
router.delete("/delete-account", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;

    // Delete user's stories first (cascade)
    const { getFirestore } = require("../config/firebase");
    const db = getFirestore();
    const storiesSnapshot = await db
      .collection("stories")
      .where("author", "==", userId)
      .get();

    for (const doc of storiesSnapshot.docs) {
      await db.collection("stories").doc(doc.id).delete();
    }

    // Delete user
    const deleted = await User.deleteById(userId);
    if (!deleted) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ message: "Account deleted successfully" });
  } catch (error) {
    console.error("Delete account error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
