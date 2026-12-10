"use client";

import { useEffect, useRef, useState } from "react";
import { PulsatingDots } from "@/components/ui/pulsating-dots";
import { Paperclip, X } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { ShineBorder } from "@/components/ui/shine-border"
import { AI_LIMITS } from "@/types/aitypes";


type Message = {
    id: number;
    role: "user" | "assistant";
    content: string;
    image?: string | null;
};

type PassedData = {
    role: "user" | "assistant";
    content: string;
};


type AiMessage = {
    line: string[],
}

// Keep only the most recent messages that fit within the backend limits.
function buildHistory(all: { role: "user" | "assistant"; content: string }[]): PassedData[] {
    const history: PassedData[] = [];
    let total = 0;

    for (let i = all.length - 1; i >= 0; i--) {
        if (history.length >= AI_LIMITS.MAX_MESSAGES) break;

        const content = all[i].content.slice(0, AI_LIMITS.MAX_MESSAGE_CHARS);
        if (total + content.length > AI_LIMITS.MAX_TOTAL_CHARS) break;

        total += content.length;
        history.unshift({ role: all[i].role, content });
    }

    return history;
}

async function getErrorMessage(res: Response): Promise<string> {
    if (res.status === 401) return "Your session has expired. Please log in again.";
    if (res.status === 429) return "Too many requests. Please wait a moment and try again.";

    try {
        const body = await res.json();
        const message = Array.isArray(body?.message) ? body.message.join(" ") : body?.message;
        if (typeof message === "string" && message.trim()) return message;
    } catch {
        // ignore non-JSON bodies
    }

    if (res.status === 413) return "Your message is too large.";
    return "Sorry, something went wrong. Please try again.";
}

class ChatError extends Error { }

export default function ChatArea() {
    const [messages, setMessages] = useState<Message[]>([
        {
            id: 1,
            role: "assistant",
            content:
                "Hello! I'm your SellerFlow AI assistant. How can I help you today?",
        },
    ]);


    const backAiurl = "http://localhost:5000/ai";
    const scrollRef = useRef<HTMLDivElement>(null);
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);

    const [isTyping, setIsTyping] = useState(false);
    const [input, setInput] = useState("");

    useEffect(() => {
        const el = scrollRef.current;
        if (el) {
            el.scrollTo({
                top: el.scrollHeight,
                behavior: "smooth",
            });
        }
    }, [messages, isTyping]);



    async function handleSendMessage(
        e: React.FormEvent<HTMLFormElement>
    ) {
        e.preventDefault();

        if ((!input.trim() && !selectedImage) || isTyping) return;

        const maxChars = selectedImage
            ? AI_LIMITS.MAX_PROMPT_CHARS
            : AI_LIMITS.MAX_MESSAGE_CHARS;
        if (input.trim().length > maxChars) return;

        const imageToSend = selectedImage;
        const assistantId = Date.now() + 1;

        const newMessage: Message = {
            id: Date.now(),
            role: "user",
            content: input.trim(),
            image: imageToSend ? imagePreview : null,
        };
        setImagePreview(null);

        setMessages((previousMessages) => [
            ...previousMessages,
            newMessage,
        ]);

        setIsTyping(true);
        setInput("");

        const passedD: PassedData[] = buildHistory([...messages, newMessage]);

        // Create an empty assistant message for text streaming.
        if (!imageToSend) {
            setMessages((previousMessages) => [
                ...previousMessages,
                {
                    id: assistantId,
                    role: "assistant",
                    content: "",
                },
            ]);
        }

        try {
            // IMAGE ANALYSIS: keep your existing implementation.
            if (imageToSend) {
                const formData = new FormData();

                formData.append("image", imageToSend);
                formData.append(
                    "prompt",
                    input.trim() || "Analyze this image."
                );

                const res = await fetch(`${backAiurl}/analyze-image`, {
                    method: "POST",
                    credentials: "include",
                    body: formData,
                });

                if (!res.ok) {
                    throw new ChatError(await getErrorMessage(res));
                }

                const data = await res.json();

                setMessages((oldMessages) => [
                    ...oldMessages,
                    {
                        id: assistantId,
                        role: "assistant",
                        content: data.res,
                    },
                ]);
            }
            else {
                const res = await fetch(`${backAiurl}/stream`, {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ arrays: passedD }),
                });

                if (!res.ok) {
                    throw new ChatError(await getErrorMessage(res));
                }

                if (!res.body) {
                    throw new Error("Streaming response is not supported.");
                }

                const reader = res.body.getReader();
                const decoder = new TextDecoder();

                let buffer = "";
                let accumulatedContent = "";
                let streamFinished = false;

                while (true) {
                    const { value, done } = await reader.read();

                    if (done) break;

                    buffer += decoder.decode(value, { stream: true });

                    let boundary: number;

                    while ((boundary = buffer.indexOf("\n\n")) !== -1) {
                        const event = buffer.slice(0, boundary);

                        buffer = buffer.slice(boundary + 2);

                        const data = event
                            .split("\n")
                            .filter((line) => line.startsWith("data:"))
                            .map((line) => line.slice(5).trimStart())
                            .join("\n");

                        if (!data) continue;

                        if (data === "[DONE]") {
                            streamFinished = true;
                            break;
                        }

                        const parsed = JSON.parse(data);

                        if (parsed.error) {
                            throw new Error(parsed.error);
                        }

                        if (typeof parsed.content === "string") {
                            accumulatedContent += parsed.content;

                            setMessages((oldMessages) =>
                                oldMessages.map((message) =>
                                    message.id === assistantId
                                        ? {
                                            ...message,
                                            content: accumulatedContent,
                                        }
                                        : message
                                )
                            );
                        }
                    }

                    if (streamFinished) break;
                }

                if (!streamFinished) {
                    throw new Error("The AI stream ended unexpectedly.");
                }

                reader.releaseLock();
            }
        } catch (error) {
            const errorMessage =
                error instanceof ChatError
                    ? error.message
                    : "Sorry, something went wrong. Please try again.";

            setMessages((oldMessages) => {
                if (imageToSend) {
                    return [
                        ...oldMessages,
                        {
                            id: assistantId,
                            role: "assistant",
                            content: errorMessage,
                        },
                    ];
                }

                return oldMessages.map((message) =>
                    message.id === assistantId
                        ? { ...message, content: errorMessage }
                        : message
                );
            });
        } finally {
            setSelectedImage(null);
            setIsTyping(false);
        }
    }


    return (
        <div className="flex h-full  max-h-[calc(100vh-140px)] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div
                ref={scrollRef}
                className="min-h-0 h-full  space-y-2 overflow-y-auto p-5 "
            >
                {messages.map((message) => {
                    const isUser = message.role === "user";
                    const array: AiMessage[] = !isUser
                        ? message.content.split('\n').map((e): AiMessage => ({
                            line: e.split(' '),
                        }))
                        : [];
                    return (
                        <div
                            key={message.id}
                            className={`flex ${isUser ? "justify-end" : "justify-start"
                                }`}
                        >
                            <div
                                className={`max-w-[75%]  items-center  rounded-2xl px-3 py-2 text-sm leading-6 ${isUser
                                    ? "rounded-br-sm bg-indigo-600 text-white break-all"
                                    : "rounded-bl-sm bg-slate-100 text-slate-700 break-keep"
                                    }`}
                            >
                                {/* {isUser ? message.content :
                                    array.map((e) => {
                                        return (handleAiMessage(e.line));
                                    })
                                } */}
                                <ReactMarkdown
                                    components={{
                                        h1: ({ children }) => (
                                            <h1 className="text-xl font-bold ">{children}</h1>
                                        ),
                                        h2: ({ children }) => (
                                            <h2 className="text-lg font-bold ">{children}</h2>
                                        ),
                                        h3: ({ children }) => (
                                            <h3 className="text-base font-semibold ">{children}</h3>
                                        ),
                                        p: ({ children }) => (
                                            <p className=" leading-7">{children}</p>
                                        ),
                                        strong: ({ children }) => (
                                            <strong className="font-semibold">{children}</strong>
                                        ),
                                        ul: ({ children }) => (
                                            <ul className="list-disc pl-5  space-y-1">{children}</ul>
                                        ),
                                        ol: ({ children }) => (
                                            <ol className="list-decimal pl-5  space-y-1">{children}</ol>
                                        ),
                                        li: ({ children }) => (
                                            <li>{children}</li>
                                        ),
                                        code: ({ children }) => (
                                            <code className="font-semibold px-1.5 py-0.5 rounded text-sm">
                                                {children}
                                            </code>
                                        ),
                                    }}
                                >
                                    {message.content}
                                </ReactMarkdown>
                            </div>
                        </div>
                    );
                })}
                {isTyping && (
                    <div className="w-fit rounded-2xl rounded-bl-sm bg-slate-100 px-3 py-2 text-sm ">
                        <PulsatingDots className="w-5 text-[#2563eb]" />
                    </div>
                )}

            </div>

            <div className="w-full flex justify-center px-4 pb-2">
                <form
                    onSubmit={handleSendMessage}
                    className={
                        "relative w-full max-w-3xl rounded-4xl border border-slate-300 bg-white shadow-sm " +
                        (imagePreview ? "pb-2" : "")
                    }
                >
                    <ShineBorder
                        shineColor="#5744eb"
                        borderWidth={1}
                    />

                    {imagePreview && (
                        <div className="relative w-fit p-3">
                            <img
                                src={imagePreview}
                                alt="Selected image"
                                className="h-20 w-20 rounded-xl object-cover"
                            />

                            <button
                                type="button"
                                onClick={() => {
                                    URL.revokeObjectURL(imagePreview);
                                    setImagePreview(null);
                                    setSelectedImage(null);
                                }}
                                className="absolute right-1 top-1 rounded-full bg-red-500 p-1 text-white"
                            >
                                <X size={14} />
                            </button>
                        </div>
                    )}

                    <div className="flex items-center gap-3 px-3 py-2">

                        <label
                            htmlFor="FileAttachement"
                            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-indigo-600"
                        >
                            <Paperclip size={20} />
                        </label>

                        <input
                            type="file"
                            id="FileAttachement"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                                const file = e.target.files?.[0];

                                e.target.value = "";
                                if (file && file.size > AI_LIMITS.MAX_IMAGE_BYTES) {
                                    alert(`Image is too large (max ${AI_LIMITS.MAX_IMAGE_BYTES / (1024 * 1024)} MB).`);
                                    return;
                                }
                                if (file) {
                                    if (imagePreview) URL.revokeObjectURL(imagePreview);
                                    setSelectedImage(file);
                                    setImagePreview(URL.createObjectURL(file));
                                }
                            }}
                        />

                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            maxLength={selectedImage ? AI_LIMITS.MAX_PROMPT_CHARS : AI_LIMITS.MAX_MESSAGE_CHARS}
                            placeholder="Ask your business assistant..."
                            className="h-11 min-w-0 flex-1 border-0 bg-transparent px-2 text-sm outline-none focus:ring-0"
                        />

                        <button
                            type="submit"
                            disabled={(!input.trim() && selectedImage === null) || isTyping}
                            className="flex h-10 shrink-0 items-center justify-center rounded-full bg-indigo-600 px-5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Send
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
