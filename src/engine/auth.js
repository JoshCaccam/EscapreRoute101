// src/engine/auth.js
// Simple LOCAL accounts stored in the browser (demo / school project only).
// Passwords are stored as plain text here, so swap this for Firebase/Supabase
// before using it with real users.

const USERS_KEY = "er101_users";
const SESSION_KEY = "er101_session";

function readUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
  } catch {
    return [];
  }
}

export function signUp({ fullName, email, password, team = "" }) {
  const users = readUsers();
  const exists = users.some((u) => u.email.toLowerCase() === email.toLowerCase());
  if (exists) return { ok: false, error: "An account with that email already exists." };

  const user = { fullName, email, password, team };
  users.push(user);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));

  const session = { fullName, email, team };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return { ok: true, user: session };
}

// Log in with email (or full name as the "username").
export function logIn(identifier, password) {
  const id = identifier.trim().toLowerCase();
  const user = readUsers().find(
    (u) =>
      u.email.toLowerCase() === id ||
      (u.fullName || "").toLowerCase() === id ||
      (u.username || "").toLowerCase() === id
  );
  if (!user || user.password !== password) {
    return { ok: false, error: "Wrong email/username or password." };
  }
  const session = { fullName: user.fullName, email: user.email, team: user.team || "" };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return { ok: true, user: session };
}

export function getSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY));
  } catch {
    return null;
  }
}

export function logOut() {
  localStorage.removeItem(SESSION_KEY);
}
