// Size limits for the AI assistant endpoints.
// Keep in sync with frontend/src/types/aitypes.tsx (AI_LIMITS).

/** Max raw size of the JSON body sent to /ai and /ai/stream. */
export const AI_MAX_BODY_BYTES = 64 * 1024; // 64 KB

/** Max number of messages (conversation history) per request. */
export const AI_MAX_MESSAGES = 30;

/** Max characters in a single message. */
export const AI_MAX_MESSAGE_CHARS = 4000;

/** Max characters across all messages of one request. */
export const AI_MAX_TOTAL_CHARS = 24000;

/** Max characters for the prompt sent with an image. */
export const AI_MAX_PROMPT_CHARS = 1000;

/** Max size of an uploaded image. */
export const AI_MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
