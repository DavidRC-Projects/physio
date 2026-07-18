const STORAGE_KEY = "cloudphysio_cart_session";

export function getCartSessionId() {
  let sessionId = localStorage.getItem(STORAGE_KEY);
  if (!sessionId) {
    sessionId = crypto.randomUUID();
    localStorage.setItem(STORAGE_KEY, sessionId);
  }
  return sessionId;
}

export function resetCartSessionId() {
  const sessionId = crypto.randomUUID();
  localStorage.setItem(STORAGE_KEY, sessionId);
  return sessionId;
}
