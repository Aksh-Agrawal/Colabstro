const bcrypt = require("bcryptjs");
const { getFirestore } = require("../config/firebase");

class User {
  constructor(data) {
    this.username = data.username;
    this.email = data.email;
    this.password = data.password;
    this.bio = data.bio || "";
    this.avatar = data.avatar || "";
    this.followers = data.followers || [];
    this.following = data.following || [];
    this.emailVerified =
      data.emailVerified !== undefined ? data.emailVerified : true;
    this.createdAt = data.createdAt || new Date().toISOString();
  }

  // Hash password before saving
  async hashPassword() {
    if (this.password) {
      const salt = await bcrypt.genSalt(10);
      this.password = await bcrypt.hash(this.password, salt);
    }
  }

  // Compare password
  static async comparePassword(candidatePassword, hashedPassword) {
    return await bcrypt.compare(candidatePassword, hashedPassword);
  }

  // Save user to Firestore
  static async create(userData) {
    const db = getFirestore();
    const user = new User(userData);

    // Hash password
    await user.hashPassword();

    // Check if user exists
    const emailQuery = await db
      .collection("users")
      .where("email", "==", user.email)
      .limit(1)
      .get();

    if (!emailQuery.empty) {
      const existingDoc = emailQuery.docs[0];
      const existingData = existingDoc.data();

      // If the existing account was never verified, delete it and allow re-registration
      if (existingData.emailVerified === false) {
        await db.collection("users").doc(existingDoc.id).delete();
      } else {
        throw new Error("User already exists with this email");
      }
    }

    const usernameQuery = await db
      .collection("users")
      .where("username", "==", user.username)
      .limit(1)
      .get();

    if (!usernameQuery.empty) {
      const existingDoc = usernameQuery.docs[0];
      const existingData = existingDoc.data();

      // If the existing account was never verified, delete it and allow re-registration
      if (existingData.emailVerified === false) {
        await db.collection("users").doc(existingDoc.id).delete();
      } else {
        throw new Error("User already exists with this username");
      }
    }

    // Create user document
    const userRef = await db.collection("users").add({
      username: user.username,
      email: user.email,
      password: user.password,
      bio: user.bio,
      avatar: user.avatar,
      followers: user.followers,
      following: user.following,
      emailVerified: user.emailVerified,
      createdAt: user.createdAt,
    });

    return { id: userRef.id, ...user };
  }

  // Find user by username
  static async findByUsername(username) {
    const db = getFirestore();
    const snapshot = await db
      .collection("users")
      .where("username", "==", username)
      .limit(1)
      .get();

    if (snapshot.empty) {
      return null;
    }

    const doc = snapshot.docs[0];
    return { id: doc.id, ...doc.data() };
  }

  // Find user by email
  static async findByEmail(email) {
    const db = getFirestore();
    const snapshot = await db
      .collection("users")
      .where("email", "==", email)
      .limit(1)
      .get();

    if (snapshot.empty) {
      return null;
    }

    const doc = snapshot.docs[0];
    return { id: doc.id, ...doc.data() };
  }

  // Find user by ID
  static async findById(id) {
    const db = getFirestore();
    const doc = await db.collection("users").doc(id).get();

    if (!doc.exists) {
      return null;
    }

    const data = doc.data();
    // Remove password from response
    delete data.password;
    return { id: doc.id, ...data };
  }

  // Update user
  static async updateById(id, updateData) {
    const db = getFirestore();
    await db.collection("users").doc(id).update(updateData);
    return await User.findById(id);
  }

  // Delete user by ID
  static async deleteById(id) {
    const db = getFirestore();
    const doc = await db.collection("users").doc(id).get();
    if (!doc.exists) {
      return false;
    }
    await db.collection("users").doc(id).delete();
    return true;
  }

  // Validation
  static validate(userData) {
    const errors = [];

    if (
      !userData.username ||
      userData.username.length < 3 ||
      userData.username.length > 30
    ) {
      errors.push("Username must be between 3 and 30 characters");
    }

    if (!userData.email || !/^\S+@\S+\.\S+$/.test(userData.email)) {
      errors.push("Please provide a valid email");
    }

    if (!userData.password || userData.password.length < 6) {
      errors.push("Password must be at least 6 characters long");
    }

    return errors;
  }
}

module.exports = User;
