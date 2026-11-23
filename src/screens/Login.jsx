// src/screens/Login.jsx
import { useState } from "react";
import { logIn } from "../engine/auth";

export default function Login({ onLogin, onSignup, onForgot }) {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      setError("Please enter your email/username and password.");
      return;
    }
    const res = logIn(identifier, password);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setError("");
    onLogin?.(res.user);
  }

  return (
    <div className="lg-screen">
      <form className="lg-card" onSubmit={handleSubmit} noValidate>
        <h1 className="lg-logo" aria-label="Escape Route 101">
          <span className="lg-logo-top">ESCAPE</span>
          <span className="lg-logo-bottom">ROUTE 101</span>
        </h1>

        <h2 className="lg-title">ACCOUNT LOGIN</h2>

        <label className="lg-field">
          <span className="lg-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
              <circle cx="12" cy="8" r="4.5" />
              <path d="M3.5 21c0-4.7 3.8-7.5 8.5-7.5s8.5 2.8 8.5 7.5z" />
            </svg>
          </span>
          <input
            type="text"
            placeholder="Email/Username"
            autoComplete="username"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
          />
        </label>

        <label className="lg-field">
          <span className="lg-icon lg-icon-key" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
              <path d="M14.5 3a6.5 6.5 0 0 0-6.2 8.4L2 17.7V22h4.3v-2.2H8.5v-2.2h2.2l2.1-2.1A6.5 6.5 0 1 0 14.5 3zm2 4.2a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6z" />
            </svg>
          </span>
          <input
            type={showPw ? "text" : "password"}
            placeholder="Password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button
            type="button"
            className="lg-eye"
            onClick={() => setShowPw((v) => !v)}
            aria-label={showPw ? "Hide password" : "Show password"}
          >
            {showPw ? "HIDE" : "SHOW"}
          </button>
        </label>

        <div className="lg-forgot-row">
          <button type="button" className="lg-forgot" onClick={() => onForgot?.()}>
            Forget Password?
          </button>
        </div>

        {error && (
          <p className="lg-error" role="alert">
            {error}
          </p>
        )}

        <div className="lg-signup-pill">
          No Account?{" "}
          <button type="button" className="lg-signup" onClick={() => onSignup?.()}>
            SIGN UP HERE
          </button>
        </div>

        <button type="submit" className="lg-submit">
          <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
            <path
              d="M12 2 4 5v6c0 5 3.4 9.3 8 11 4.6-1.7 8-6 8-11V5z"
              fill="#2f6fd6"
              stroke="#cfe2ff"
              strokeWidth="1.5"
            />
            <path d="M12 4.5 6 6.8V11c0 3.8 2.5 7 6 8.5z" fill="#4f8df0" />
          </svg>
          <span>LOG IN</span>
        </button>

        <p className="lg-footer">Escape Route 101 v1.0 | Laguna College</p>
      </form>
    </div>
  );
}
