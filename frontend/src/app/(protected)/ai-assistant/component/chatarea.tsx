
"use client";

import { useEffect, useRef, useState } from "react";
import { PulsatingDots } from "@/components/ui/pulsating-dots";

type Message = {
    id: number;
    role: "user" | "assistant";
    content: string;
};

type PassedData = {
    role: "user" | "assistant";
    content: string;
};

export function PulsatingDotsDemo() {
    return <PulsatingDots className="w-18" />;
}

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

        if (!input.trim() || isTyping) return;

        const newMessage: Message = {
            id: Date.now(),
            role: "user",
            content: input.trim(),
        };

        // Update the UI
        setMessages((previousMessages) => [
            ...previousMessages,
            newMessage,
        ]);

        setIsTyping(true);
        setInput("");

        // Include the new message in the conversation history
        const passedD: PassedData[] = [...messages, newMessage].map(
            ({ role, content }) => ({
                role,
                content,
            })
        );

        try {
            const res = await fetch(backAiurl, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ arrays: passedD }),
            });

            if (!res.ok) {
                throw new Error(`Request failed: ${res.status}`);
            }

            const data = await res.json();

            const aiNewms: Message = {
                id: Date.now(),
                role: "assistant",
                content: data.res,
            };

            setMessages((oldMessages) => [
                ...oldMessages,
                aiNewms,
            ]);
        } catch (error) {
            console.error("AI request error:", error);

            setMessages((oldMessages) => [
                ...oldMessages,
                {
                    id: Date.now(),
                    role: "assistant",
                    content: "Sorry, something went wrong. Please try again.",
                },
            ]);
        } finally {
            setIsTyping(false);
        }
    }

    return (
        <div className="flex h-full min-h-[400px] max-h-[75 0px] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="shrink-0 border-b border-slate-200 p-5">
                <h2 className="text-lg font-semibold text-slate-800">
                    AI Assistant
                </h2>
                <p className="text-sm text-slate-500">
                    Ask anything about your business
                </p>
            </div>

            <div
                ref={scrollRef}
                className="min-h-0 flex-1 space-y-2 overflow-y-auto p-5 max-h-140"
            >
                {messages.map((message) => {
                    const isUser = message.role === "user";

                    return (
                        <div
                            key={message.id}
                            className={`flex ${isUser ? "justify-end" : "justify-start"
                                }`}
                        >
                            <div
                                className={`max-w-[75%] break-all max-w-100 rounded-2xl px-3 py-2 text-sm leading-6 ${isUser
                                    ? "rounded-br-sm bg-indigo-600 text-white"
                                    : "rounded-bl-sm bg-slate-100 text-slate-700"
                                    }`}
                            >
                                {message.content}
                            </div>
                        </div>
                    );
                })}

                {isTyping && (
                    <div className="w-fit max-w-[75%] rounded-2xl rounded-bl-sm bg-slate-100 px-3 py-2 text-sm leading-6 text-slate-700">
                        <PulsatingDots className="w-5 text-[#2563eb]" />
                    </div>
                )}
            </div>

            <form
                onSubmit={handleSendMessage}
                className="flex items-center gap-3 border-t border-slate-200 p-4"
            >
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask your business assistant..."
                    className="h-12 flex-1 rounded-lg border border-slate-200 px-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />

                <button
                    type="submit"
                    disabled={!input.trim() || isTyping}
                    className="h-12 rounded-lg bg-indigo-600 px-6 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    Send
                </button>
            </form>
        </div>
    );
}
