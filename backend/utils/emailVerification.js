const nodemailer = require("nodemailer");
const crypto = require("crypto");
const { getFirestore } = require("../config/firebase");

// ── Nodemailer transporter (Outlook / Hotmail) ──────────────────
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp-mail.outlook.com",
    port: parseInt(process.env.SMTP_PORT, 10) || 587,
    secure: false, // true for 465, false for 587 (STARTTLS)
    auth: {
      user: process.env.SMTP_USER, // e.g. yourapp@outlook.com
      pass: process.env.SMTP_PASS, // your email password
    },
    tls: {
      ciphers: "SSLv3",
      rejectUnauthorized: false,
    },
  });
};

// ── Generate a 6-digit OTP ──────────────────────────────────────
const generateOTP = () => {
  return crypto.randomInt(100000, 999999).toString();
};

// ── Store OTP in Firestore ──────────────────────────────────────
const storeOTP = async (email, otp) => {
  const db = getFirestore();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString(); // 10 min

  // Use email as document ID (replace dots/@ for safety)
  const docId = email.replace(/[.@]/g, "_");

  await db.collection("emailVerifications").doc(docId).set({
    email,
    otp,
    expiresAt,
    attempts: 0,
    createdAt: new Date().toISOString(),
  });

  return { expiresAt };
};

// ── Verify OTP from Firestore ───────────────────────────────────
const verifyOTP = async (email, otp) => {
  const db = getFirestore();
  const docId = email.replace(/[.@]/g, "_");
  const docRef = db.collection("emailVerifications").doc(docId);
  const doc = await docRef.get();

  if (!doc.exists) {
    return {
      valid: false,
      message: "No verification code found. Please request a new one.",
    };
  }

  const data = doc.data();

  // Check expiry
  if (new Date(data.expiresAt) < new Date()) {
    await docRef.delete();
    return {
      valid: false,
      message: "Verification code has expired. Please request a new one.",
    };
  }

  // Check max attempts (prevent brute force)
  if (data.attempts >= 5) {
    await docRef.delete();
    return {
      valid: false,
      message: "Too many failed attempts. Please request a new code.",
    };
  }

  // Check OTP
  if (data.otp !== otp) {
    await docRef.update({ attempts: data.attempts + 1 });
    return {
      valid: false,
      message: "Invalid verification code. Please try again.",
    };
  }

  // OTP is valid — clean up
  await docRef.delete();
  return { valid: true };
};

// ── Send OTP email ──────────────────────────────────────────────
const sendOTPEmail = async (email, otp) => {
  const transporter = createTransporter();
  const appName = "ColabStro";

  const mailOptions = {
    from: `"${appName}" <${process.env.SMTP_USER}>`,
    to: email,
    subject: `${otp} — Your ${appName} Verification Code`,
    html: `
      <div style="font-family: 'Georgia', serif; max-width: 520px; margin: 0 auto; padding: 40px 32px; background: #fdfcf9; border: 1px solid #e8e3d8;">
        <div style="text-align: center; margin-bottom: 32px;">
          <span style="font-size: 1.6rem; color: #c9a84c;">&#10038;</span>
          <h1 style="font-family: 'Georgia', serif; font-size: 1.6rem; font-weight: 400; color: #1a1a1a; margin: 12px 0 4px;">
            Verify Your Email
          </h1>
          <p style="color: #777; font-size: 0.92rem; margin: 0;">
            Enter this code to complete your registration
          </p>
        </div>

        <div style="text-align: center; margin: 32px 0;">
          <div style="display: inline-block; background: #fff; border: 2px solid #c9a84c; padding: 16px 40px; letter-spacing: 0.3em; font-size: 2rem; font-weight: 700; color: #1a1a1a; font-family: 'Courier New', monospace;">
            ${otp}
          </div>
        </div>

        <p style="text-align: center; color: #888; font-size: 0.85rem; margin: 24px 0 0;">
          This code expires in <strong>10 minutes</strong>.<br>
          If you didn't create an account on ${appName}, you can ignore this email.
        </p>

        <hr style="border: none; border-top: 1px solid #e8e3d8; margin: 32px 0 16px;" />
        <p style="text-align: center; color: #aaa; font-size: 0.75rem;">
          ${appName} — Collaborative Storytelling Platform
        </p>
      </div>
    `,
    text: `Your ${appName} verification code is: ${otp}\n\nThis code expires in 10 minutes.\nIf you didn't create an account, you can ignore this email.`,
  };

  await transporter.sendMail(mailOptions);
};

// ── Combined: generate, store, and send OTP ─────────────────────
const sendVerificationOTP = async (email) => {
  const otp = generateOTP();
  await storeOTP(email, otp);
  await sendOTPEmail(email, otp);
  return otp;
};

module.exports = {
  generateOTP,
  storeOTP,
  verifyOTP,
  sendOTPEmail,
  sendVerificationOTP,
};
