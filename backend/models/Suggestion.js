const { getFirestore } = require("../config/firebase");

class Suggestion {
  constructor(data) {
    this.story = data.story;
    this.author = data.author;
    this.content = data.content;
    this.type = data.type || "general";
    this.likes = data.likes || [];
    this.replies = data.replies || [];
    this.isResolved = data.isResolved || false;
    this.createdAt = data.createdAt || new Date().toISOString();
  }

  // Create suggestion
  static async create(suggestionData) {
    const db = getFirestore();
    const suggestion = new Suggestion(suggestionData);

    const suggestionRef = await db.collection("suggestions").add({
      story: suggestion.story,
      author: suggestion.author,
      content: suggestion.content,
      type: suggestion.type,
      likes: suggestion.likes,
      replies: suggestion.replies,
      isResolved: suggestion.isResolved,
      createdAt: suggestion.createdAt,
    });

    return { id: suggestionRef.id, ...suggestion };
  }

  // Find suggestion by ID
  static async findById(id) {
    const db = getFirestore();
    const doc = await db.collection("suggestions").doc(id).get();

    if (!doc.exists) {
      return null;
    }

    const suggestion = { id: doc.id, ...doc.data() };

    // Populate author
    if (suggestion.author) {
      const User = require("./User");
      suggestion.author = await User.findById(suggestion.author);
    }

    // Populate reply authors
    if (suggestion.replies && suggestion.replies.length > 0) {
      const User = require("./User");
      for (let reply of suggestion.replies) {
        if (reply.author) {
          reply.author = await User.findById(reply.author);
        }
      }
    }

    return suggestion;
  }

  // Find suggestions by story ID
  static async findByStory(storyId) {
    const db = getFirestore();
    const snapshot = await db
      .collection("suggestions")
      .where("story", "==", storyId)
      .orderBy("createdAt", "desc")
      .get();

    const suggestions = [];
    const User = require("./User");

    for (const doc of snapshot.docs) {
      const suggestion = { id: doc.id, ...doc.data() };

      // Populate author
      if (suggestion.author) {
        suggestion.author = await User.findById(suggestion.author);
      }

      // Populate reply authors
      if (suggestion.replies && suggestion.replies.length > 0) {
        for (let reply of suggestion.replies) {
          if (reply.author) {
            reply.author = await User.findById(reply.author);
          }
        }
      }

      suggestions.push(suggestion);
    }

    return suggestions;
  }

  // Update suggestion
  static async updateById(id, updateData) {
    const db = getFirestore();
    await db.collection("suggestions").doc(id).update(updateData);
    return await Suggestion.findById(id);
  }

  // Delete suggestion
  static async deleteById(id) {
    const db = getFirestore();
    await db.collection("suggestions").doc(id).delete();
  }

  // Add reply
  static async addReply(id, reply) {
    const db = getFirestore();
    const suggestionRef = db.collection("suggestions").doc(id);
    const doc = await suggestionRef.get();

    if (doc.exists) {
      const replies = doc.data().replies || [];
      replies.push({
        author: reply.author,
        content: reply.content,
        createdAt: new Date().toISOString(),
      });
      await suggestionRef.update({ replies });
    }
  }

  // Toggle like
  static async toggleLike(id, userId) {
    const db = getFirestore();
    const suggestionRef = db.collection("suggestions").doc(id);
    const doc = await suggestionRef.get();

    if (doc.exists) {
      const likes = doc.data().likes || [];
      const userIndex = likes.indexOf(userId);

      if (userIndex === -1) {
        likes.push(userId);
      } else {
        likes.splice(userIndex, 1);
      }

      await suggestionRef.update({ likes });
      return likes.length;
    }

    return 0;
  }

  // Toggle resolved status
  static async toggleResolved(id) {
    const db = getFirestore();
    const suggestionRef = db.collection("suggestions").doc(id);
    const doc = await suggestionRef.get();

    if (doc.exists) {
      const isResolved = !doc.data().isResolved;
      await suggestionRef.update({ isResolved });
      return isResolved;
    }

    return false;
  }
}

module.exports = Suggestion;
