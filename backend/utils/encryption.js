const crypto = require("crypto");

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 16;
const AUTH_TAG_LENGTH = 16;
const SALT_LENGTH = 32;

// Derive a 256-bit key from the secret
function getEncryptionKey() {
  const secret = process.env.ENCRYPTION_SECRET || process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("ENCRYPTION_SECRET or JWT_SECRET must be set");
  }
  return secret;
}

function deriveKey(secret, salt) {
  return crypto.pbkdf2Sync(secret, salt, 100000, 32, "sha256");
}

/**
 * Encrypt a plaintext string.
 * Returns a hex string: salt + iv + authTag + ciphertext
 */
function encrypt(text) {
  if (!text) return text;

  const secret = getEncryptionKey();
  const salt = crypto.randomBytes(SALT_LENGTH);
  const key = deriveKey(secret, salt);
  const iv = crypto.randomBytes(IV_LENGTH);

  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");
  const authTag = cipher.getAuthTag();

  // Concatenate: salt (32) + iv (16) + authTag (16) + ciphertext
  return (
    salt.toString("hex") +
    iv.toString("hex") +
    authTag.toString("hex") +
    encrypted
  );
}

/**
 * Decrypt a hex string produced by encrypt().
 * Returns the original plaintext.
 */
function decrypt(encryptedHex) {
  if (!encryptedHex) return encryptedHex;

  try {
    const secret = getEncryptionKey();

    // Extract parts
    const saltHex = encryptedHex.slice(0, SALT_LENGTH * 2);
    const ivHex = encryptedHex.slice(
      SALT_LENGTH * 2,
      SALT_LENGTH * 2 + IV_LENGTH * 2,
    );
    const authTagHex = encryptedHex.slice(
      SALT_LENGTH * 2 + IV_LENGTH * 2,
      SALT_LENGTH * 2 + IV_LENGTH * 2 + AUTH_TAG_LENGTH * 2,
    );
    const ciphertext = encryptedHex.slice(
      SALT_LENGTH * 2 + IV_LENGTH * 2 + AUTH_TAG_LENGTH * 2,
    );

    const salt = Buffer.from(saltHex, "hex");
    const iv = Buffer.from(ivHex, "hex");
    const authTag = Buffer.from(authTagHex, "hex");
    const key = deriveKey(secret, salt);

    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(authTag);
    let decrypted = decipher.update(ciphertext, "hex", "utf8");
    decrypted += decipher.final("utf8");

    return decrypted;
  } catch (error) {
    // If decryption fails, the content may not be encrypted — return as-is
    console.error("Decryption failed, returning raw content:", error.message);
    return encryptedHex;
  }
}

/**
 * Check if a string looks like it was encrypted by us.
 * Encrypted strings are pure hex and at least (salt+iv+authTag) long.
 */
function isEncrypted(text) {
  if (!text || typeof text !== "string") return false;
  const minLength = (SALT_LENGTH + IV_LENGTH + AUTH_TAG_LENGTH) * 2;
  if (text.length < minLength) return false;
  return /^[0-9a-f]+$/i.test(text);
}

module.exports = { encrypt, decrypt, isEncrypted };
