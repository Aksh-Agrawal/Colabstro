const { getFirestore } = require("../config/firebase");

// Badge definitions - all possible badges in the system
const BADGE_DEFINITIONS = {
  // ── Early Adopter ──
  early_adopter: {
    id: "early_adopter",
    name: "Early Adopter",
    description: "One of the first 100 users to join the platform",
    icon: "🌟",
    color: "#FFD700",
    category: "special",
    rarity: "legendary",
  },

  // ── Story Creation Badges ──
  first_story: {
    id: "first_story",
    name: "First Chapter",
    description: "Published your first story",
    icon: "📖",
    color: "#4CAF50",
    category: "stories",
    rarity: "common",
  },
  storyteller: {
    id: "storyteller",
    name: "Storyteller",
    description: "Published 5 stories",
    icon: "📚",
    color: "#2196F3",
    category: "stories",
    rarity: "uncommon",
  },
  prolific_writer: {
    id: "prolific_writer",
    name: "Prolific Writer",
    description: "Published 10 stories",
    icon: "✍️",
    color: "#9C27B0",
    category: "stories",
    rarity: "rare",
  },
  master_author: {
    id: "master_author",
    name: "Master Author",
    description: "Published 25 stories",
    icon: "🏆",
    color: "#FF9800",
    category: "stories",
    rarity: "epic",
  },
  legend_writer: {
    id: "legend_writer",
    name: "Literary Legend",
    description: "Published 50 stories",
    icon: "👑",
    color: "#E91E63",
    category: "stories",
    rarity: "legendary",
  },

  // ── Genre Badges ──
  poet: {
    id: "poet",
    name: "Poet",
    description: "Published 3 poems",
    icon: "🎭",
    color: "#CE93D8",
    category: "genre",
    rarity: "uncommon",
  },
  novelist: {
    id: "novelist",
    name: "Novelist",
    description: "Published 3 novels",
    icon: "📕",
    color: "#8D6E63",
    category: "genre",
    rarity: "uncommon",
  },

  // ── Social Badges ──
  popular: {
    id: "popular",
    name: "Popular",
    description: "Gained 10 followers",
    icon: "⭐",
    color: "#FFC107",
    category: "social",
    rarity: "uncommon",
  },
  influencer: {
    id: "influencer",
    name: "Influencer",
    description: "Gained 50 followers",
    icon: "🔥",
    color: "#FF5722",
    category: "social",
    rarity: "rare",
  },
  celebrity: {
    id: "celebrity",
    name: "Celebrity",
    description: "Gained 100 followers",
    icon: "💫",
    color: "#E040FB",
    category: "social",
    rarity: "epic",
  },

  // ── Engagement Badges ──
  liked: {
    id: "liked",
    name: "Appreciated",
    description: "Received 10 total likes on your stories",
    icon: "❤️",
    color: "#F44336",
    category: "engagement",
    rarity: "common",
  },
  beloved: {
    id: "beloved",
    name: "Beloved Author",
    description: "Received 50 total likes on your stories",
    icon: "💖",
    color: "#E91E63",
    category: "engagement",
    rarity: "rare",
  },
  viral: {
    id: "viral",
    name: "Viral",
    description: "A story reached 100 views",
    icon: "🚀",
    color: "#00BCD4",
    category: "engagement",
    rarity: "rare",
  },

  // ── Branching Badges ──
  brancher: {
    id: "brancher",
    name: "Brancher",
    description: "Created your first story branch",
    icon: "🌿",
    color: "#66BB6A",
    category: "branching",
    rarity: "common",
  },
  tree_grower: {
    id: "tree_grower",
    name: "Tree Grower",
    description: "Created 5 story branches",
    icon: "🌳",
    color: "#388E3C",
    category: "branching",
    rarity: "uncommon",
  },
};

class Badge {
  // Get all badge definitions
  static getDefinitions() {
    return BADGE_DEFINITIONS;
  }

  // Get a single badge definition
  static getDefinition(badgeId) {
    return BADGE_DEFINITIONS[badgeId] || null;
  }

  // Get all badges for a user
  static async getUserBadges(userId) {
    const db = getFirestore();
    const snapshot = await db
      .collection("user_badges")
      .where("userId", "==", userId)
      .get();

    if (snapshot.empty) return [];

    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      // Attach full definition
      ...BADGE_DEFINITIONS[doc.data().badgeId],
    }));
  }

  // Award a badge to a user (returns the badge if newly awarded, null if already had it)
  static async award(userId, badgeId) {
    const db = getFirestore();
    const definition = BADGE_DEFINITIONS[badgeId];
    if (!definition) return null;

    // Check if user already has this badge
    const existing = await db
      .collection("user_badges")
      .where("userId", "==", userId)
      .where("badgeId", "==", badgeId)
      .limit(1)
      .get();

    if (!existing.empty) return null; // Already has badge

    const badgeData = {
      userId,
      badgeId,
      awardedAt: new Date().toISOString(),
      seen: false, // User hasn't seen the popup yet
    };

    const ref = await db.collection("user_badges").add(badgeData);

    return {
      id: ref.id,
      ...badgeData,
      ...definition,
    };
  }

  // Mark badges as seen (after popup animation)
  static async markSeen(userId, badgeIds) {
    const db = getFirestore();
    const batch = db.batch();

    const snapshot = await db
      .collection("user_badges")
      .where("userId", "==", userId)
      .where("badgeId", "in", badgeIds)
      .get();

    snapshot.docs.forEach((doc) => {
      batch.update(doc.ref, { seen: true });
    });

    await batch.commit();
    return true;
  }

  // Get unseen badges for a user (for popup on login)
  static async getUnseenBadges(userId) {
    const db = getFirestore();
    const snapshot = await db
      .collection("user_badges")
      .where("userId", "==", userId)
      .where("seen", "==", false)
      .get();

    if (snapshot.empty) return [];

    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      ...BADGE_DEFINITIONS[doc.data().badgeId],
    }));
  }

  // Check and award badges based on user stats
  static async checkAndAward(userId) {
    const db = getFirestore();
    const newBadges = [];

    // Get user data
    const userDoc = await db.collection("users").doc(userId).get();
    if (!userDoc.exists) return newBadges;
    const userData = { id: userDoc.id, ...userDoc.data() };

    // ── Check Early Adopter ──
    const usersCount = await db.collection("users").count().get();
    const totalUsers = usersCount.data().count;
    // Check if user was among first 100 by checking creation order
    const earlierUsers = await db
      .collection("users")
      .where("createdAt", "<=", userData.createdAt)
      .count()
      .get();
    if (earlierUsers.data().count <= 100) {
      const badge = await Badge.award(userId, "early_adopter");
      if (badge) newBadges.push(badge);
    }

    // ── Check Story Badges ──
    const storiesSnapshot = await db
      .collection("stories")
      .where("author", "==", userId)
      .where("status", "==", "published")
      .get();

    const publishedStories = storiesSnapshot.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    }));
    const storyCount = publishedStories.length;

    if (storyCount >= 1) {
      const badge = await Badge.award(userId, "first_story");
      if (badge) newBadges.push(badge);
    }
    if (storyCount >= 5) {
      const badge = await Badge.award(userId, "storyteller");
      if (badge) newBadges.push(badge);
    }
    if (storyCount >= 10) {
      const badge = await Badge.award(userId, "prolific_writer");
      if (badge) newBadges.push(badge);
    }
    if (storyCount >= 25) {
      const badge = await Badge.award(userId, "master_author");
      if (badge) newBadges.push(badge);
    }
    if (storyCount >= 50) {
      const badge = await Badge.award(userId, "legend_writer");
      if (badge) newBadges.push(badge);
    }

    // ── Check Genre Badges ──
    const poems = publishedStories.filter((s) => s.contentType === "poem");
    if (poems.length >= 3) {
      const badge = await Badge.award(userId, "poet");
      if (badge) newBadges.push(badge);
    }
    const novels = publishedStories.filter((s) => s.contentType === "novel");
    if (novels.length >= 3) {
      const badge = await Badge.award(userId, "novelist");
      if (badge) newBadges.push(badge);
    }

    // ── Check Social Badges ──
    const followers = userData.followers || [];
    if (followers.length >= 10) {
      const badge = await Badge.award(userId, "popular");
      if (badge) newBadges.push(badge);
    }
    if (followers.length >= 50) {
      const badge = await Badge.award(userId, "influencer");
      if (badge) newBadges.push(badge);
    }
    if (followers.length >= 100) {
      const badge = await Badge.award(userId, "celebrity");
      if (badge) newBadges.push(badge);
    }

    // ── Check Engagement Badges ──
    let totalLikes = 0;
    let maxViews = 0;
    publishedStories.forEach((s) => {
      totalLikes += (s.likes || []).length;
      if ((s.views || 0) > maxViews) maxViews = s.views || 0;
    });

    if (totalLikes >= 10) {
      const badge = await Badge.award(userId, "liked");
      if (badge) newBadges.push(badge);
    }
    if (totalLikes >= 50) {
      const badge = await Badge.award(userId, "beloved");
      if (badge) newBadges.push(badge);
    }
    if (maxViews >= 100) {
      const badge = await Badge.award(userId, "viral");
      if (badge) newBadges.push(badge);
    }

    // ── Check Branching Badges ──
    const branchSnapshot = await db
      .collection("stories")
      .where("author", "==", userId)
      .where("isOriginal", "==", false)
      .get();
    const branchCount = branchSnapshot.size;

    if (branchCount >= 1) {
      const badge = await Badge.award(userId, "brancher");
      if (badge) newBadges.push(badge);
    }
    if (branchCount >= 5) {
      const badge = await Badge.award(userId, "tree_grower");
      if (badge) newBadges.push(badge);
    }

    return newBadges;
  }
}

module.exports = Badge;
