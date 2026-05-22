/* ============================================================
   auth.js
   ------------------------------------------------------------
   Fake authentication. There's no password check — we just
   store the email in localStorage and treat any value there
   as "logged in".

   In a real app this would be:
     login()    -> POST /api/login   -> set httpOnly cookie
     logout()   -> POST /api/logout
     getUser()  -> GET  /api/me

   Reads/Writes: localStorage.currentUser
   ============================================================ */

const USER_KEY = 'currentUser';

/** Returns the user object, or null if logged out. */
function getCurrentUser() {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/** Persist the (possibly partial) user object, merging with what's there. */
function setCurrentUser(patch) {
  const next = { ...(getCurrentUser() || {}), ...patch };
  localStorage.setItem(USER_KEY, JSON.stringify(next));
  return next;
}

/** Wipe the user. Used by the logout button. */
function logout() {
  localStorage.removeItem(USER_KEY);
}

/** True if anyone is "logged in". */
function isLoggedIn() {
  return getCurrentUser() !== null;
}

/**
 * Redirect to login.html if the user is not logged in.
 * Use at the top of any page that requires auth.
 *   if (!requireAuth()) return;
 */
function requireAuth() {
  if (!isLoggedIn()) {
    window.location.href = 'login.html';
    return false;
  }
  return true;
}
