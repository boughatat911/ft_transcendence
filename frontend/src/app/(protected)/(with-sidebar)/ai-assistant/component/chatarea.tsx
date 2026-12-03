
"use client";

import { useEffect, useRef, useState } from "react";
import { PulsatingDots } from "@/components/ui/pulsating-dots";
import { Paperclip, X } from "lucide-react";
import ReactMarkdown from "react-markdown";
<<<<<<< HEAD
import { AiMessage, Message, PassedData } from "@/types/aitypes";
=======
import { ShineBorder } from "@/components/ui/shine-border"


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
>>>>>>> 7de1a60 (fix the layout of ai assistance and add modify the ui)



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

        const passedD: PassedData[] = [...messages, newMessage].map(
            ({ role, content }) => ({
                role,
                content,
            })
        );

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
                    body: formData,
                });

                if (!res.ok) {
                    throw new Error(`Request failed: ${res.status}`);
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
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ arrays: passedD }),
                });

                if (!res.ok) {
                    throw new Error(`Request failed: ${res.status}`);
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
            console.error("AI request error:", error);

            const errorMessage =
                "Sorry, something went wrong. Please try again.";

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

    let headerr;

    return (
        <div className="flex h-full min-h-[400px] max-h-[calc(100vh-140px)] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div
                ref={scrollRef}
                className="min-h-0 h-full space-y-2 overflow-y-auto p-5 "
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
                                className={`max-w-[75%]  items-center break-keep  rounded-2xl px-3 py-2 text-sm leading-6 ${isUser
                                    ? "rounded-br-sm bg-indigo-600 text-white"
                                    : "rounded-bl-sm bg-slate-100 text-slate-700"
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

<<<<<<< HEAD
            <form
                onSubmit={handleSendMessage}
                className="h-fit bottom-0 border-slate-200  border-t pt-3 "
            >
                {imagePreview && (
                    <div className="relative w-fit">
                        <img
                            src={imagePreview}
                            alt="Selected image"
                            className="w-24 h-24 object-cover rounded-lg"
=======
            <div className="w-full  flex justify-center mb-10 bg-transparent">
                <form
                    onSubmit={handleSendMessage}
                    className={"relative border-slate-200 w-3/4 p-2 bg-[#5844ea]/2 border-t pt-3 border rounded-[100]" + (imagePreview ? " pb-2" : "")}
                >
                    <ShineBorder 
                    shineColor="#4B0082"
                    borderWidth={1}
                    />
                    {imagePreview && (
                        <div className="relative w-fit left-15">
                            <img
                                src={imagePreview}
                                alt="Selected image"
                                className="w-24 h-24 object-cover rounded-lg"
                            />

                            <button
                                type="button"
                                onClick={() => {
                                    URL.revokeObjectURL(imagePreview);
                                    setImagePreview(null);
                                    setSelectedImage(null);
                                }}
                                className="absolute top-2 right-2 rounded-full text-white bg-red-500 p-1"
                            >
                                <X size={14} />
                            </button>
                        </div>
                    )}
                    <div className="flex items-center gap-3 p-5">

                        <label htmlFor="FileAttachement">
                            <Paperclip size={20} />
                        </label>

                        <input
                            type="file"
                            id="FileAttachement"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                                const file = e.target.files?.[0];

                                if (file) {
                                    setSelectedImage(file);
                                    setImagePreview(URL.createObjectURL(file));
                                }
                            }}
                        />
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask your business assistant..."
                            className="h-12 flex-1 rounded-lg border border-slate-400 px-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
>>>>>>> 7de1a60 (fix the layout of ai assistance and add modify the ui)
                        />

                        <button
                            type="submit"
                            disabled={(!input.trim() && selectedImage === null) || isTyping}
                            className="h-12 rounded-lg bg-indigo-600 px-6 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Send
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
