/**
 * Makes the routing decision before a provider sees a packet. This module never
 * reads credentials and deliberately sends uncertainty to the private path.
 */
const SENSITIVE_FIELD = /(?:address|birth|contact|diagnos|email|finance|health|identity|journal|location|medicat|money|name|password|phone|relationship|secret|ssn|token)/i;
const SENSITIVE_CONTENT = [
  /\b(?:anxiety|diagnosis|medication|therapy|therapist)\b/i,
  /\b(?:bank account|credit card|debt|income|social security)\b/i,
  /\b(?:divorce|partner|relationship|journal)\b/i,
  /\b(?:api[_ -]?key|password|secret|token)\b/i,
  /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i,
  /\b(?:\+?\d[\d .()-]{7,}\d)\b/,
  /\bsk-(?:proj-|svcacct-)?[A-Za-z0-9_-]{16,}\b/,
];

export const PRIVATE = "private";
export const SHARED = "shared";

/**
 * A shared packet is intentionally narrow. `sharedInput` must be a string that
 * has already been sanitized locally; arbitrary objects are not accepted.
 */
export function routePacket(packet) {
  if (!isPlainObject(packet)) return privateDecision("packet is not a plain object");

  if (packet.classification !== "sanitized_technical_development") {
    return privateDecision("packet is not explicitly classified as sanitized technical development");
  }

  if (packet.sanitized !== true) return privateDecision("local sanitization is not confirmed");
  if (typeof packet.sharedInput !== "string" || packet.sharedInput.trim() === "") {
    return privateDecision("shared input is missing");
  }
  if (Object.keys(packet).some((key) => !["classification", "sanitized", "sharedInput"].includes(key))) {
    return privateDecision("packet contains an unapproved field");
  }
  if (containsSensitiveContent(packet.sharedInput)) {
    return privateDecision("shared input contains a sensitive-data indicator");
  }

  return Object.freeze({ destination: SHARED, reasons: Object.freeze([]) });
}

export function assertSharedDecision(decision) {
  if (!decision || decision.destination !== SHARED) {
    throw new PrivacyBoundaryError("A non-shared decision cannot use the shared OpenAI adapter.");
  }
}

export class PrivacyBoundaryError extends Error {
  constructor(message) {
    super(message);
    this.name = "PrivacyBoundaryError";
  }
}

function privateDecision(reason) {
  return Object.freeze({ destination: PRIVATE, reasons: Object.freeze([reason]) });
}

function containsSensitiveContent(value) {
  return SENSITIVE_CONTENT.some((pattern) => pattern.test(value));
}

function isPlainObject(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  if (Object.keys(value).some((key) => SENSITIVE_FIELD.test(key))) return false;
  return Object.getPrototypeOf(value) === Object.prototype;
}
