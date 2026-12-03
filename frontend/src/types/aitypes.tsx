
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
