'use client';

const KEY = 'currentUser';

export function getCurrentUser() {
  if (typeof window === 'undefined') return null;
  try {
    return JSON.parse(localStorage.getItem(KEY) || 'null');
  } catch {
    return null;
  }
}

export function setCurrentUser(user) {
  localStorage.setItem(KEY, JSON.stringify(user));
  window.dispatchEvent(new Event('auth:changed'));
}

export function clearCurrentUser() {
  localStorage.removeItem(KEY);
  window.dispatchEvent(new Event('auth:changed'));
}
