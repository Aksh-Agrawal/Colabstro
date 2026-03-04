const { getFirestore } = require("../config/firebase");
const { encrypt, decrypt, isEncrypted } = require("../utils/encryption");

class Story {
  constructor(data) {
    this.title = data.title;
    this.content = data.content;
    this.description = data.description || "";
    this.author = data.author;
    this.genre = data.genre || "Other";
    this.mode = data.mode || "public";
    this.tags = data.tags || [];
    this.likes = data.likes || [];
    this.views = data.views || 0;
    this.isOriginal = data.isOriginal !== undefined ? data.isOriginal : true;
    this.parentStory = data.parentStory || null;
    this.branches = data.branches || [];
    this.status = data.status || "draft";
    this.contentType = data.contentType || "story";
    this.coverImage = data.coverImage || "";
    this.createdAt = data.createdAt || new Date().toISOString();
    this.updatedAt = data.updatedAt || new Date().toISOString();
  }

  // Create story
  static async create(storyData) {
    const db = getFirestore();
    const story = new Story(storyData);

    // Encrypt content and description if private
    let contentToStore = story.content;
    let descriptionToStore = story.description;
    let isContentEncrypted = false;

    if (story.mode === "private") {
      contentToStore = encrypt(story.content);
      if (story.description) {
        descriptionToStore = encrypt(story.description);
      }
      isContentEncrypted = true;
    }

    const storyRef = await db.collection("stories").add({
      title: story.title,
      content: contentToStore,
      description: descriptionToStore,
      author: story.author,
      genre: story.genre,
      mode: story.mode,
      tags: story.tags,
      likes: story.likes,
      views: story.views,
      isOriginal: story.isOriginal,
      parentStory: story.parentStory,
      branches: story.branches,
      status: story.status,
      contentType: story.contentType,
      coverImage: story.coverImage,
      createdAt: story.createdAt,
      updatedAt: story.updatedAt,
      isEncrypted: isContentEncrypted,
    });

    return { id: storyRef.id, ...story };
  }

  // Find story by ID with populated author
  static async findById(id) {
    const db = getFirestore();

    try {
      const doc = await db.collection("stories").doc(id).get();

      if (!doc.exists) {
        return null;
      }

      const story = { id: doc.id, ...doc.data() };

      // Decrypt content if encrypted
      if (story.isEncrypted) {
        try {
          story.content = decrypt(story.content);
          if (story.description) {
            story.description = decrypt(story.description);
          }
        } catch (err) {
          console.error(`Decryption error for story ${id}:`, err.message);
        }
      }

      // Populate author
      if (story.author && typeof story.author === "string") {
        const User = require("./User");
        const authorData = await User.findById(story.author);
        story.author = authorData || {
          id: story.author,
          username: "Unknown User",
        };
      }

      // Populate branches
      if (story.branches && story.branches.length > 0) {
        const branchPromises = story.branches.map((branchId) =>
          Story.findByIdSimple(branchId).catch(() => null),
        );
        story.branches = (await Promise.all(branchPromises)).filter(
          (b) => b !== null,
        );
      }

      return story;
    } catch (error) {
      console.error(`Error finding story ${id}:`, error.message);
      return null;
    }
  }

  // Find story by ID without populating (to avoid circular references)
  static async findByIdSimple(id) {
    const db = getFirestore();

    try {
      const doc = await db.collection("stories").doc(id).get();

      if (!doc.exists) {
        return null;
      }

      const story = { id: doc.id, ...doc.data() };

      // Decrypt content if encrypted
      if (story.isEncrypted) {
        try {
          story.content = decrypt(story.content);
          if (story.description) {
            story.description = decrypt(story.description);
          }
        } catch (err) {
          console.error(
            `Decryption error for story simple ${id}:`,
            err.message,
          );
        }
      }

      // Populate author only
      if (story.author && typeof story.author === "string") {
        const User = require("./User");
        const authorData = await User.findById(story.author);
        story.author = authorData || {
          id: story.author,
          username: "Unknown User",
        };
      }

      return story;
    } catch (error) {
      console.error(`Error finding story simple ${id}:`, error.message);
      return null;
    }
  }

  // Find all stories with filters
  static async find(filters = {}, options = {}) {
    const db = getFirestore();
    let query = db.collection("stories");

    // Apply base filters (these have composite indexes)
    if (filters.status) {
      query = query.where("status", "==", filters.status);
    }
    if (filters.mode) {
      query = query.where("mode", "==", filters.mode);
    }
    if (filters.author) {
      query = query.where("author", "==", filters.author);
    }
    if (filters.parentStory !== undefined) {
      query = query.where("parentStory", "==", filters.parentStory);
    }
    if (filters.contentType) {
      query = query.where("contentType", "==", filters.contentType);
    }

    // Apply sorting
    query = query.orderBy("createdAt", "desc");

    const snapshot = await query.get();
    let stories = [];

    for (const doc of snapshot.docs) {
      const story = { id: doc.id, ...doc.data() };

      // Decrypt content if encrypted
      if (story.isEncrypted) {
        try {
          story.content = decrypt(story.content);
          if (story.description) {
            story.description = decrypt(story.description);
          }
        } catch (err) {
          console.error(`Decryption error for story ${story.id}:`, err.message);
        }
      }

      // Populate author
      if (story.author && typeof story.author === "string") {
        const User = require("./User");
        const authorData = await User.findById(story.author);
        story.author = authorData || {
          id: story.author,
          username: "Unknown User",
        };
      }

      stories.push(story);
    }

    // Apply genre filter in-memory (avoids composite index issues)
    if (filters.genre) {
      stories = stories.filter(
        (s) => s.genre && s.genre.toLowerCase() === filters.genre.toLowerCase(),
      );
    }

    // Apply pagination in-memory
    const total = stories.length;
    if (options.offset) {
      stories = stories.slice(options.offset);
    }
    if (options.limit) {
      stories = stories.slice(0, options.limit);
    }

    return stories;
  }

  // Count stories with filters
  static async count(filters = {}) {
    const db = getFirestore();
    let query = db.collection("stories");

    if (filters.status) {
      query = query.where("status", "==", filters.status);
    }
    if (filters.mode) {
      query = query.where("mode", "==", filters.mode);
    }
    if (filters.author) {
      query = query.where("author", "==", filters.author);
    }
    if (filters.contentType) {
      query = query.where("contentType", "==", filters.contentType);
    }

    const snapshot = await query.get();

    // Apply genre filter in-memory (avoids composite index issues)
    if (filters.genre) {
      const genreLower = filters.genre.toLowerCase();
      return snapshot.docs.filter(
        (doc) => (doc.data().genre || "").toLowerCase() === genreLower,
      ).length;
    }

    return snapshot.size;
  }

  // Update story
  static async updateById(id, updateData) {
    const db = getFirestore();
    updateData.updatedAt = new Date().toISOString();

    // Handle encryption when mode changes
    if (updateData.mode) {
      const doc = await db.collection("stories").doc(id).get();
      if (doc.exists) {
        const currentData = doc.data();

        // Changing TO private → encrypt content
        if (updateData.mode === "private" && currentData.mode !== "private") {
          const contentToEncrypt = updateData.content || currentData.content;
          const descToEncrypt =
            updateData.description !== undefined
              ? updateData.description
              : currentData.description;

          // Only encrypt if not already encrypted
          if (!currentData.isEncrypted) {
            updateData.content = encrypt(contentToEncrypt);
            if (descToEncrypt) {
              updateData.description = encrypt(descToEncrypt);
            }
            updateData.isEncrypted = true;
          }
        }

        // Changing FROM private → decrypt and store plain
        if (
          updateData.mode !== "private" &&
          currentData.mode === "private" &&
          currentData.isEncrypted
        ) {
          const contentToDecrypt = currentData.content;
          const descToDecrypt = currentData.description;

          // Decrypt existing content if not being replaced
          if (!updateData.content) {
            updateData.content = decrypt(contentToDecrypt);
          }
          if (updateData.description === undefined && descToDecrypt) {
            updateData.description = decrypt(descToDecrypt);
          }
          updateData.isEncrypted = false;
        }
      }
    }

    // If updating content while in private mode, encrypt the new content
    if (updateData.content && !updateData.mode) {
      const doc = await db.collection("stories").doc(id).get();
      if (doc.exists && doc.data().mode === "private") {
        updateData.content = encrypt(updateData.content);
        updateData.isEncrypted = true;
      }
    }
    if (updateData.description !== undefined && !updateData.mode) {
      const doc = await db.collection("stories").doc(id).get();
      if (doc.exists && doc.data().mode === "private") {
        updateData.description = encrypt(updateData.description);
      }
    }

    await db.collection("stories").doc(id).update(updateData);
    return await Story.findById(id);
  }

  // Delete story
  static async deleteById(id) {
    const db = getFirestore();
    await db.collection("stories").doc(id).delete();
  }

  // Increment views
  static async incrementViews(id) {
    const db = getFirestore();
    const storyRef = db.collection("stories").doc(id);
    const doc = await storyRef.get();

    if (doc.exists) {
      const currentViews = doc.data().views || 0;
      await storyRef.update({ views: currentViews + 1 });
    }
  }

  // Toggle like
  static async toggleLike(id, userId) {
    const db = getFirestore();
    const storyRef = db.collection("stories").doc(id);
    const doc = await storyRef.get();

    if (doc.exists) {
      const likes = doc.data().likes || [];
      const userIndex = likes.indexOf(userId);

      if (userIndex === -1) {
        likes.push(userId);
      } else {
        likes.splice(userIndex, 1);
      }

      await storyRef.update({ likes });
      return likes.length;
    }

    return 0;
  }

  // Add branch reference
  static async addBranch(parentId, branchId) {
    const db = getFirestore();
    const storyRef = db.collection("stories").doc(parentId);
    const doc = await storyRef.get();

    if (doc.exists) {
      const branches = doc.data().branches || [];
      branches.push(branchId);
      await storyRef.update({ branches });
    }
  }
}

module.exports = Story;
