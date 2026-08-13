import { useState, useEffect } from "react";
import type { FormEvent } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";
import { motion } from "framer-motion";
import { Loader2, ArrowRight, Eye, EyeOff, AlertCircle } from "lucide-react";
import { validatePassword, getAuthErrorMessage } from "../utils/authUtils";
import { useDebounce } from "../hooks/useDebounce";
import "../styles/auth.css";
import bgImage from "../assets/river-cruise-hero-section.jpg";
import logo from "../assets/logo.png";

export default function ResetPassword() {
  const navigate = useNavigate();
  // We use authLoading to wait until Supabase potentially establishes the session from the URL
  const { session, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [passwordValidation, setPasswordValidation] = useState<ReturnType<
    typeof validatePassword
  > | null>(null);

  // Debounce password input to avoid excessive validation
  const debouncedPassword = useDebounce(password, 300);

  // Clean the hash from the URL once processing is complete to keep it neat
  useEffect(() => {
    if (!authLoading && window.location.hash.includes("type=recovery")) {
      window.history.replaceState(
        {},
        document.title,
        window.location.pathname,
      );
    }
  }, [authLoading]);

  // Validate password on debounced change
  useEffect(() => {
    if (debouncedPassword) {
      setPasswordValidation(validatePassword(debouncedPassword));
    } else {
      setPasswordValidation(null);
    }
  }, [debouncedPassword]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    // Client-side validation
    if (!password || !confirmPassword) {
      setError("Please fill in all fields");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (passwordValidation && !passwordValidation.isValid) {
      setError("Please fix password validation errors");
      return;
    }

    // Rely on useAuth session
    if (!session) {
      setError("Session expired. Please request a new password reset email.");
      return;
    }

    setLoading(true);

    try {
      // Update the password - this requires a valid recovery session
      const { error: updateError } = await supabase.auth.updateUser({
        password: password,
      });

      if (updateError) {
        throw updateError;
      }

      // Sign out the recovery session to force re-login with new password
      await supabase.auth.signOut();

      // Success - redirect to login with success message
      navigate("/login", {
        replace: true,
        state: {
          message:
            "Password changed successfully. Please sign in with your new password.",
        },
      });
    } catch (err: unknown) {
      console.error("ResetPassword: Error updating password:", err);
      const errorMessage = getAuthErrorMessage(err);

      // Provide more specific error messages
      if (
        errorMessage.includes("expired") ||
        errorMessage.includes("invalid")
      ) {
        setError(
          "This reset link has expired or is invalid. Please request a new password reset email.",
        );
      } else if (errorMessage.includes("same")) {
        setError("New password must be different from your current password.");
      } else {
        setError(
          errorMessage || "Failed to update password. Please try again.",
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // Show loading state while AuthContext handles session check (including URL parsing)
  if (authLoading) {
    return (
      <div className="auth-page-container">
        <div className="auth-bg-container">
          <img src={bgImage} alt="Background" className="auth-bg-image" />
          <div className="auth-bg-overlay" />
        </div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="auth-card-container"
        >
          <div className="auth-card">
            <div className="auth-header">
              <motion.img
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                src={logo}
                alt="Logo"
                className="auth-logo"
              />
              <Loader2
                className="spinner"
                style={{ margin: "2rem auto", display: "block" }}
              />
              <p className="auth-subtitle" style={{ marginTop: "1rem" }}>
                Verifying reset link...
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  // Show error state if no valid session is found after loading
  if (!session) {
    return (
      <div className="auth-page-container">
        <div className="auth-bg-container">
          <img src={bgImage} alt="Background" className="auth-bg-image" />
          <div className="auth-bg-overlay" />
        </div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="auth-card-container"
        >
          <div className="auth-card">
            <div className="auth-header">
              <motion.img
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                src={logo}
                alt="Logo"
                className="auth-logo"
              />
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring" }}
                style={{
                  width: "64px",
                  height: "64px",
                  borderRadius: "50%",
                  backgroundColor: "#fee2e2",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 1rem",
                }}
              >
                <AlertCircle size={32} color="#dc2626" />
              </motion.div>
              <h2 className="auth-title">Invalid Reset Link</h2>
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="auth-error"
                style={{ marginTop: "1rem" }}
              >
                Invalid or expired reset link. Please request a new password reset email.
              </motion.div>
            </div>
            <div className="auth-footer" style={{ marginTop: "2rem" }}>
              <p className="auth-footer-text">
                <Link to="/forgot-password" className="auth-link">
                  Request New Reset Link
                </Link>
              </p>
              <p className="auth-footer-text" style={{ marginTop: "0.5rem" }}>
                <Link to="/login" className="auth-link">
                  <ArrowRight
                    size={14}
                    style={{
                      display: "inline",
                      verticalAlign: "middle",
                      marginRight: "0.25rem",
                    }}
                  />
                  Back to Sign In
                </Link>
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="auth-page-container">
      {/* Background Image with Overlay */}
      <div className="auth-bg-container">
        <img src={bgImage} alt="Background" className="auth-bg-image" />
        <div className="auth-bg-overlay" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="auth-card-container"
      >
        <div className="auth-card">
          <div className="auth-header">
            <motion.img
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              src={logo}
              alt="Logo"
              className="auth-logo"
            />
            <h2 className="auth-title">Set New Password</h2>
            <p className="auth-subtitle">Enter your new password below</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <div className="input-wrapper">
                <label className="input-label">New Password</label>
                <div className="input-container">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="new-password"
                    className="form-input"
                    placeholder="Enter new password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError(null);
                    }}
                    disabled={loading}
                    style={{ paddingRight: "2.5rem" }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: "absolute",
                      right: "0.75rem",
                      top: "50%",
                      transform: "translateY(-50%)",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      color: "#9ca3af",
                      display: "flex",
                      alignItems: "center",
                      padding: "0.25rem",
                    }}
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {passwordValidation && debouncedPassword && (
                  <div style={{ marginTop: "0.5rem", fontSize: "0.75rem" }}>
                    <div
                      style={{
                        color: passwordValidation.isValid
                          ? "#16a34a"
                          : "#dc2626",
                        marginBottom: "0.25rem",
                      }}
                    >
                      Password strength:{" "}
                      <strong>{passwordValidation.strength}</strong>
                    </div>
                    {!passwordValidation.isValid &&
                      passwordValidation.errors.length > 0 && (
                        <ul
                          style={{
                            margin: 0,
                            paddingLeft: "1.25rem",
                            color: "#dc2626",
                            fontSize: "0.75rem",
                          }}
                        >
                          {passwordValidation.errors.map((err, idx) => (
                            <li key={idx}>{err}</li>
                          ))}
                        </ul>
                      )}
                  </div>
                )}
              </div>

              <div className="input-wrapper">
                <label className="input-label">Confirm Password</label>
                <div className="input-container">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    autoComplete="new-password"
                    className="form-input"
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      setError(null);
                    }}
                    disabled={loading}
                    style={{ paddingRight: "2.5rem" }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    style={{
                      position: "absolute",
                      right: "0.75rem",
                      top: "50%",
                      transform: "translateY(-50%)",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      color: "#9ca3af",
                      display: "flex",
                      alignItems: "center",
                      padding: "0.25rem",
                    }}
                    tabIndex={-1}
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
                {confirmPassword && password !== confirmPassword && (
                  <div
                    style={{
                      marginTop: "0.5rem",
                      fontSize: "0.75rem",
                      color: "#dc2626",
                    }}
                  >
                    Passwords do not match
                  </div>
                )}
              </div>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="auth-error"
              >
                {error}
              </motion.div>
            )}

            <button
              type="submit"
              disabled={
                loading ||
                !password ||
                !confirmPassword ||
                password !== confirmPassword ||
                !!(passwordValidation && !passwordValidation.isValid)
              }
              className="auth-button"
            >
              {loading ? (
                <Loader2 className="spinner" />
              ) : (
                <>
                  Reset Password
                  <ArrowRight className="button-icon" />
                </>
              )}
            </button>

            <div className="auth-footer">
              <p className="auth-footer-text">
                <Link to="/forgot-password" className="auth-link">
                  Need a new reset link?
                </Link>
              </p>
              <p className="auth-footer-text" style={{ marginTop: "0.5rem" }}>
                <Link to="/login" className="auth-link">
                  <ArrowRight
                    size={14}
                    style={{
                      display: "inline",
                      verticalAlign: "middle",
                      marginRight: "0.25rem",
                    }}
                  />
                  Back to Sign In
                </Link>
              </p>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
