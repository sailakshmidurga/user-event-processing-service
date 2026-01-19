import { validate as uuidValidate } from "uuid";

export function validateEvent(body) {
  const { eventId, eventType, timestamp, payload } = body;

  if (!eventId || !uuidValidate(eventId)) {
    return "eventId must be a valid UUID";
  }

  if (!eventType || typeof eventType !== "string") {
    return "eventType must be a non-empty string";
  }

  if (!timestamp || isNaN(Date.parse(timestamp))) {
    return "timestamp must be a valid ISO-8601 string";
  }

  if (
    !payload ||
    typeof payload !== "object" ||
    Array.isArray(payload) ||
    Object.keys(payload).length === 0
  ) {
    return "payload must be a non-empty JSON object";
  }

  return null;
}
