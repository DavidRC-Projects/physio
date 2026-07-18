const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const HTML_OR_SCRIPT =
  /<\s*\/?\s*(script|iframe|object|embed|link|meta|svg|img|form)\b|javascript\s*:|on\w+\s*=/i;
const PROMPT_INJECTION_HINTS =
  /(ignore\s+(all\s+)?(previous|prior|above)\s+instructions|system\s+prompt|you\s+are\s+now\s+|act\s+as\s+dan\b|jailbreak)/i;

export const BOOKING_TOPICS = new Set([
  "Desk ergonomics",
  "Work stress and tension",
  "Movement habits",
  "Mixed / not sure",
]);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):(00|30)$/;
const PRODUCT_ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/i;

export function cleanText(value, { max = 500, field = "field" } = {}) {
  if (typeof value !== "string") {
    return { error: `${field} must be a string` };
  }

  const cleaned = value.replace(CONTROL_CHARS, "").trim();

  if (!cleaned) {
    return { error: `${field} is required` };
  }

  if (cleaned.length > max) {
    return { error: `${field} is too long (max ${max} characters)` };
  }

  if (HTML_OR_SCRIPT.test(cleaned) || PROMPT_INJECTION_HINTS.test(cleaned)) {
    return { error: `${field} contains disallowed content` };
  }

  return { value: cleaned };
}

export function optionalText(value, options) {
  if (value == null || value === "") {
    return { value: null };
  }
  return cleanText(value, options);
}

export function cleanEmail(value) {
  const result = cleanText(value, { max: 254, field: "email" });
  if (result.error) return result;

  const email = result.value.toLowerCase();
  if (!EMAIL_RE.test(email)) {
    return { error: "email is invalid" };
  }
  return { value: email };
}

export function cleanUuid(value, field = "sessionId") {
  if (typeof value !== "string" || !UUID_RE.test(value)) {
    return { error: `${field} must be a valid UUID` };
  }
  return { value: value.toLowerCase() };
}

export function cleanDate(value) {
  if (typeof value !== "string" || !DATE_RE.test(value)) {
    return { error: "preferredDate must be YYYY-MM-DD" };
  }

  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    return { error: "preferredDate is not a real date" };
  }

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  if (date < today) {
    return { error: "preferredDate cannot be in the past" };
  }

  return { value };
}

export function cleanTime(value) {
  if (typeof value !== "string" || !TIME_RE.test(value)) {
    return { error: "preferredTime must be a 30-minute slot (HH:MM)" };
  }
  return { value };
}

export function cleanTopic(value) {
  const result = cleanText(value, { max: 80, field: "topic" });
  if (result.error) return result;
  if (!BOOKING_TOPICS.has(result.value)) {
    return { error: "topic is not allowed" };
  }
  return { value: result.value };
}

export function cleanProductId(value) {
  if (typeof value !== "string" || !PRODUCT_ID_RE.test(value) || value.length > 80) {
    return { error: "productId is invalid" };
  }
  return { value };
}

export function cleanQuantity(value, { max = 20 } = {}) {
  const qty = Number(value);
  if (!Number.isInteger(qty) || qty < 1 || qty > max) {
    return { error: `quantity must be an integer between 1 and ${max}` };
  }
  return { value: qty };
}

export function firstError(...results) {
  for (const result of results) {
    if (result.error) return result.error;
  }
  return null;
}
