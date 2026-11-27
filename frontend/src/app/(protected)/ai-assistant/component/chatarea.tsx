
"use client";

import { useEffect, useRef, useState } from "react";
import { PulsatingDots } from "@/components/ui/pulsating-dots";
import { Paperclip, X } from "lucide-react";
import ReactMarkdown from "react-markdown";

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


function handleAiMessage(passedVal: string[]) {
    const h = passedVal[0] === "###" ? "h1" :
        "p";

    const content = passedVal
        .slice(h === "h1" ? 1 : 0)
        .join(" ");

    const Element = h;

    return <Element className={h === 'h1' ? "font-bold" : ""} >{content}</Element>;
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

        const newMessage: Message = {
            id: Date.now(),
            role: "user",
            content: input.trim(),
            image: selectedImage ? imagePreview : null,
        };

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

        const imageToSend = selectedImage;

        try {
            let res: Response;

            if (imageToSend) {
                const formData = new FormData();

                formData.append("image", imageToSend);
                formData.append(
                    "prompt",
                    input.trim() || "Analyze this image."
                );

                res = await fetch(`${backAiurl}/analyze-image`, {
                    method: "POST",
                    body: formData,
                });
            } else {
                res = await fetch(backAiurl, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ arrays: passedD }),
                });
            }

            if (!res.ok) {
                throw new Error(`Request failed: ${res.status}`);
            }

            const data = await res.json();

            const aiNewms: Message = {
                id: Date.now() + 1,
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
                    id: Date.now() + 1,
                    role: "assistant",
                    content: "Sorry, something went wrong. Please try again.",
                },
            ]);
        } finally {
            setSelectedImage(null);
            setImagePreview(null);
            setIsTyping(false);
        }
    }
    let headerr;

    return (
        <div className="flex h-full min-h-[400px] max-h-[75 0px] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div
                ref={scrollRef}
                className="min-h-0 flex-[1] space-y-2 max-h-160 overflow-y-auto p-5 "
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
                                className={`max-w-[75%] flex items-center break-all  rounded-2xl px-3 py-2 text-sm leading-6 ${isUser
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
                    <div className="w-fit max-w-[75%] rounded-2xl rounded-bl-sm bg-slate-100 px-3 py-2 text-sm leading-6 text-slate-700">
                        <PulsatingDots className="w-5 text-[#2563eb]" />
                    </div>
                )}

            </div>

            <form
                onSubmit={handleSendMessage}
                className="h-fit  border-slate-200  border-t pt-3 "
            >
                {imagePreview && (
                    <div className="relative w-fit">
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
                <div className="flex items-center gap-3  p-4 ">

                    <label htmlFor="FileAttachement">
                        <Paperclip size={20} />
                    </label>

                    <input
                        type="file"
                        id="FileAttachement"
                        accept="image/*,.pdf"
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
                        className="h-12 flex-1 rounded-lg border border-slate-200 px-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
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
    );
}
