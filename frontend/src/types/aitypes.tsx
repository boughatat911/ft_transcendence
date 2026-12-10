
export type Message = {
    id: number;
    role: "user" | "assistant";
    content: string;
    image?: string | null;
};

export type PassedData = {
    role: "user" | "assistant";
    content: string;
};


export type AiMessage = {
    line: string[],
}


// Size limits for the AI assistant. Keep in sync with backend/src/ai/ai.constants.ts
export const AI_LIMITS = {
    MAX_MESSAGES: 30,
    MAX_MESSAGE_CHARS: 4000,
    MAX_TOTAL_CHARS: 24000,
    MAX_PROMPT_CHARS: 1000,
    MAX_IMAGE_BYTES: 5 * 1024 * 1024,
} as const;
