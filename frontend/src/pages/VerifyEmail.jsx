import { useState, useRef, useEffect } from "react";
import { useLocation, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useBadges } from "../context/BadgeContext";
import { toast } from "react-toastify";
import { FaEnvelope, FaPaperPlane, FaCheckCircle } from "react-icons/fa";
import api from "../utils/api";
import "./Auth.css";
import "./VerifyEmail.css";

const VerifyEmail = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const emailFromState = location.state?.email || "";
  const { updateUser } = useAuth();
  const { showNewBadges } = useBadges();

  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const inputRefs = useRef([]);

  // Resend cooldown timer
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  // Focus first input on mount
  useEffect(() => {
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, []);

  const handleOtpChange = (index, value) => {
    // Only allow digits
    if (value && !/^\d$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-submit when all 6 digits are entered
    if (value && index === 5 && newOtp.every((d) => d !== "")) {
      handleVerify(newOtp.join(""));
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);
    if (pasted.length === 0) return;

    const newOtp = [...otp];
    for (let i = 0; i < 6; i++) {
      newOtp[i] = pasted[i] || "";
    }
    setOtp(newOtp);

    // Focus the next empty input or the last one
    const nextEmpty = newOtp.findIndex((d) => d === "");
    inputRefs.current[nextEmpty >= 0 ? nextEmpty : 5]?.focus();

    // Auto-submit if all 6 digits pasted
    if (pasted.length === 6) {
      handleVerify(pasted);
    }
  };

  const handleVerify = async (otpCode) => {
    const code = otpCode || otp.join("");
    if (code.length !== 6) {
      toast.error("Please enter the complete 6-digit code.");
      return;
    }

    if (!emailFromState) {
      toast.error("Email not found. Please register again.");
      navigate("/register");
      return;
    }

    setVerifying(true);
    try {
      const response = await api.post("/auth/verify-otp", {
        email: emailFromState,
        otp: code,
      });

      // Auto-login after verification
      const { token, user, newBadges } = response.data;
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
      updateUser(user);

      toast.success("Email verified successfully! Welcome!");
      navigate("/dashboard");

      if (newBadges && newBadges.length > 0) {
        setTimeout(() => showNewBadges(newBadges), 500);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Verification failed.");
      // Clear OTP inputs on error
      setOtp(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0 || !emailFromState) return;

    setResending(true);
    try {
      await api.post("/auth/resend-otp", { email: emailFromState });
      toast.success("New verification code sent! Check your inbox.");
      setResendCooldown(60); // 60 second cooldown
      setOtp(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to resend code. Try again.",
      );
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card card verify-email-card">
          <div className="verify-icon">
            <FaEnvelope />
          </div>
          <h1>Verify Your Email</h1>
          <p className="auth-subtitle">
            We've sent a 6-digit verification code to{" "}
            {emailFromState ? (
              <strong>{emailFromState}</strong>
            ) : (
              "your email address"
            )}
            .
          </p>

          <div className="otp-input-group">
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={(el) => (inputRefs.current[index] = el)}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleOtpChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={index === 0 ? handlePaste : undefined}
                className="otp-input"
                disabled={verifying}
                autoComplete="one-time-code"
              />
            ))}
          </div>

          <button
            type="button"
            className="btn btn-primary btn-block"
            onClick={() => handleVerify()}
            disabled={verifying || otp.some((d) => d === "")}
          >
            <FaCheckCircle style={{ marginRight: 6 }} />
            {verifying ? "Verifying..." : "Verify Email"}
          </button>

          <p className="verify-resend-text">
            Didn't receive the code?{" "}
            <button
              type="button"
              className="link-button"
              onClick={handleResend}
              disabled={resending || resendCooldown > 0}
            >
              <FaPaperPlane style={{ marginRight: 4, fontSize: "0.75rem" }} />
              {resending
                ? "Sending..."
                : resendCooldown > 0
                  ? `Resend in ${resendCooldown}s`
                  : "Resend Code"}
            </button>
          </p>

          <div className="verify-tips">
            <p>
              Check your <strong>spam/junk</strong> folder if you don't see the
              email.
            </p>
          </div>

          <p className="auth-footer">
            <Link to="/register">Back to Register</Link>
            {" | "}
            <Link to="/login">Go to Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default VerifyEmail;
