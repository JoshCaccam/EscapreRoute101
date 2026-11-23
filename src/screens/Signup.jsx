// src/screens/Signup.jsx
import { useState } from "react";
import { signUp } from "../engine/auth";

// Edit this list to match your real teams/groups.
const TEAMS = ["Team Alpha", "Team Bravo", "Team Charlie", "Team Delta"];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Signup({ onSignedUp, onBackToLogin, onRules }) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [team, setTeam] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e) {
    e.preventDefault();

    if (!fullName.trim()) return setError("Please enter your full name.");
    if (!EMAIL_RE.test(email.trim())) return setError("Please enter a valid school email.");
    if (password.length < 6) return setError("Password must be at least 6 characters.");
    if (password !== confirm) return setError("Passwords do not match.");

    const res = signUp({
      fullName: fullName.trim(),
      email: email.trim(),
      password,
      team,
    });
    if (!res.ok) return setError(res.error);

    setError("");
    onSignedUp?.(res.user);
  }

  return (
    <div className="lg-screen su-screen">
      <form className="lg-card" onSubmit={handleSubmit} noValidate>
        <h1 className="lg-logo" aria-label="Escape Route 101">
          <span className="lg-logo-top">ESCAPE</span>
          <span className="lg-logo-bottom">ROUTE 101</span>
        </h1>

        <h2 className="lg-title su-title">CREATE ACCOUNT</h2>

        <label className="lg-field su-field">
          <span className="lg-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
              <circle cx="12" cy="8" r="4.5" />
              <path d="M3.5 21c0-4.7 3.8-7.5 8.5-7.5s8.5 2.8 8.5 7.5z" />
            </svg>
          </span>
          <input
            type="text"
            placeholder="Full Name"
            autoComplete="name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
        </label>

        <label className="lg-field su-field">
          <span className="lg-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
              <path d="M3 5h18a1 1 0 0 1 1 1v.4l-10 6.6L2 6.4V6a1 1 0 0 1 1-1zm19 3.8V18a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V8.8l10 6.6z" />
            </svg>
          </span>
          <input
            type="email"
            placeholder="School Email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>

        <label className="lg-field su-field">
          <span className="lg-icon" aria-hidden="true">
            <LockIcon />
          </span>
          <input
            type="password"
            placeholder="Create Password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>

        <label className="lg-field su-field">
          <span className="lg-icon" aria-hidden="true">
            <LockIcon />
          </span>
          <input
            type="password"
            placeholder="Confirm Password"
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
        </label>

        <label className="lg-field su-field su-select">
          <span className="lg-icon lg-icon-key" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
              <path d="M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z" />
            </svg>
          </span>
          <select value={team} onChange={(e) => setTeam(e.target.value)}>
            <option value="">Assign Team/Group (Optional)</option>
            {TEAMS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>

        {error && (
          <p className="lg-error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="lg-submit su-submit">
          <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
            <circle cx="12" cy="12" r="10" fill="#e0a21b" stroke="#fff1c2" strokeWidth="1.5" />
            <path d="m12 6 1.8 3.7 4 .6-2.9 2.8.7 4L12 15.2 8.4 17l.7-4L6.2 10.3l4-.6z" fill="#fff6d8" />
          </svg>
          <span>SIGN UP &amp; START</span>
        </button>

        <p className="su-terms">
          By signing up, you agree to the{" "}
          <button type="button" className="su-link" onClick={() => onRules?.()}>
            Game Rules
          </button>
        </p>

        <button type="button" className="su-back" onClick={() => onBackToLogin?.()}>
          Back to Login
        </button>
      </form>
    </div>
  );
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
      <path d="M7 10V8a5 5 0 0 1 10 0v2h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1zm2 0h6V8a3 3 0 0 0-6 0z" />
    </svg>
  );
}
