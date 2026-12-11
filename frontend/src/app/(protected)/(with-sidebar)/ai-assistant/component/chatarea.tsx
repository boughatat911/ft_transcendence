"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PulsatingDots } from "@/components/ui/pulsating-dots";
import { MessageSquarePlus, PanelLeft, Paperclip, Trash2, X } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { ShineBorder } from "@/components/ui/shine-border";
import { AI_LIMITS } from "@/types/aitypes";
import { useApiCall } from "@/lib/APICall";
import { useTranslation } from "@/i18n/TranslationContext";

type Message = {
    id: number;
    role: "user" | "assistant";
    content: string;
    image_url?: string | null;
};

type ConversationSummary = {
    id: number;
    title: string;
    updated_at: string;
};

function makeWelcome(t: (k: string) => string): Message {
    return { id: 0, role: "assistant", content: t("ai.welcome") };
}

async function getErrorMessage(res: Response, t: (k: string) => string): Promise<string> {
    if (res.status === 401) return t("ai.sessionExpired");
    if (res.status === 429) return t("ai.tooManyRequests");

    try {
        const body = await res.json();
        const message = Array.isArray(body?.message) ? body.message.join(" ") : body?.message;
        if (typeof message === "string" && message.trim()) return message;
    } catch {
        // ignore non-JSON bodies
    }

    if (res.status === 413) return t("ai.messageTooLarge");
    return t("ai.somethingWentWrong");
}

class ChatError extends Error { }

export default function ChatArea() {
    const apiCall = useApiCall();
    const { t } = useTranslation();
    const backAiurl = "/api/ai";

    const [conversations, setConversations] = useState<ConversationSummary[]>([]);
    const [activeConversationId, setActiveConversationId] = useState<number | null>(null);
    const welcomeMessage = makeWelcome(t);
    const [messages, setMessages] = useState<Message[]>([welcomeMessage]);

    const scrollRef = useRef<HTMLDivElement>(null);
    const streamBufferRef = useRef("");
    const revealPosRef = useRef(0);
    const rafRef = useRef<number>(0);
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [isTyping, setIsTyping] = useState(false);
    const [input, setInput] = useState("");

    // ── Load conversation list ─────────────────────────────────────────
    const loadConversations = useCallback(async () => {
        try {
            const res = await apiCall(`${backAiurl}/conversations`, {
                method: "GET",
                credentials: "include",
            });
            if (res.ok) {
                const data = await res.json();
                setConversations(data);
            }
        } catch {
            // silent
        }
    }, []);

    useEffect(() => {
        loadConversations();
    }, [loadConversations]);

    // ── Load a conversation's messages ─────────────────────────────────
    async function loadConversation(id: number) {
        try {
            const res = await apiCall(`${backAiurl}/conversations/${id}`, {
                method: "GET",
                credentials: "include",
            });
            if (!res.ok) return;

            const data = await res.json();
            const loaded: Message[] = data.messages.map((m: any) => ({
                id: m.id,
                role: m.role,
                content: m.content,
                image_url: m.image_url,
            }));

            setActiveConversationId(id);
            setMessages(loaded.length > 0 ? loaded : [makeWelcome(t)]);
        } catch {
            // silent
        }
    }

    // ── New conversation ───────────────────────────────────────────────
    function startNewConversation() {
        setActiveConversationId(null);
        setMessages([makeWelcome(t)]);
        setInput("");
        setSelectedImage(null);
        setImagePreview(null);
    }

    // ── Delete conversation ────────────────────────────────────────────
    async function deleteConversation(id: number) {
        try {
            await apiCall(`${backAiurl}/conversations/${id}`, {
                method: "DELETE",
                credentials: "include",
            });
            setConversations((prev) => prev.filter((c) => c.id !== id));
            if (activeConversationId === id) {
                startNewConversation();
            }
        } catch {
            // silent
        }
    }

    // ── Auto-scroll ────────────────────────────────────────────────────
    useEffect(() => {
        const el = scrollRef.current;
        if (el) {
            el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
        }
    }, [messages, isTyping]);

    // ── Send message ───────────────────────────────────────────────────
    async function handleSendMessage(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if ((!input.trim() && !selectedImage) || isTyping) return;

        const maxChars = selectedImage
            ? AI_LIMITS.MAX_PROMPT_CHARS
            : AI_LIMITS.MAX_MESSAGE_CHARS;
        if (input.trim().length > maxChars) return;

        const imageToSend = selectedImage;
        const localPreview = imagePreview;
        const assistantId = Date.now() + 1;

        const newMessage: Message = {
            id: Date.now(),
            role: "user",
            content: input.trim(),
            image_url: localPreview,
        };

        setImagePreview(null);
        setMessages((prev) => [...prev, newMessage]);
        setIsTyping(true);
        setInput("");

        if (!imageToSend) {
            streamBufferRef.current = "";
            revealPosRef.current = 0;
            setMessages((prev) => [
                ...prev,
                { id: assistantId, role: "assistant", content: "" },
            ]);

            const reveal = () => {
                const full = streamBufferRef.current;
                const pos = revealPosRef.current;
                if (pos < full.length) {
                    const step = Math.max(2, Math.ceil((full.length - pos) / 50));
                    const next = Math.min(pos + step, full.length);
                    revealPosRef.current = next;
                    setMessages((prev) =>
                        prev.map((m) =>
                            m.id === assistantId
                                ? { ...m, content: full.slice(0, next) }
                                : m
                        )
                    );
                }
                rafRef.current = requestAnimationFrame(reveal);
            };
            rafRef.current = requestAnimationFrame(reveal);
        }

        try {
            if (imageToSend) {
                const formData = new FormData();
                formData.append("image", imageToSend);
                formData.append("prompt", input.trim() || t("ai.analyzeImage"));
                if (activeConversationId) {
                    formData.append("conversationId", String(activeConversationId));
                }

                const res = await apiCall(`${backAiurl}/analyze-image`, {
                    method: "POST",
                    credentials: "include",
                    body: formData,
                });

                if (!res.ok) throw new ChatError(await getErrorMessage(res, t));

                const data = await res.json();

                if (data.imageUrl) {
                    setMessages((prev) =>
                        prev.map((m) =>
                            m.id === newMessage.id
                                ? { ...m, image_url: data.imageUrl }
                                : m
                        )
                    );
                }

                if (!activeConversationId && data.conversationId) {
                    setActiveConversationId(data.conversationId);
                }

                setMessages((prev) => [
                    ...prev,
                    { id: assistantId, role: "assistant", content: data.res },
                ]);

                loadConversations();
            } else {
                const res = await apiCall(`${backAiurl}/stream`, {
                    method: "POST",
                    credentials: "include",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        arrays: [{ role: "user", content: input.trim() }],
                        conversationId: activeConversationId ?? undefined,
                    }),
                });

                if (!res.ok) throw new ChatError(await getErrorMessage(res, t));

                if (!res.body) throw new Error("Streaming response is not supported.");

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

                        if (parsed.error) throw new Error(parsed.error);

                        if (parsed.conversationId && !activeConversationId) {
                            setActiveConversationId(parsed.conversationId);
                        }

                        if (typeof parsed.content === "string") {
                            accumulatedContent += parsed.content;
                            streamBufferRef.current = accumulatedContent;
                        }
                    }

                    if (streamFinished) break;
                }

                if (!streamFinished) {
                    throw new Error("The AI stream ended unexpectedly.");
                }

                reader.releaseLock();
                cancelAnimationFrame(rafRef.current);
                rafRef.current = 0;
                setMessages((prev) =>
                    prev.map((m) =>
                        m.id === assistantId
                            ? { ...m, content: accumulatedContent }
                            : m
                    )
                );
                loadConversations();
            }
        } catch (error) {
            const errorMessage =
                error instanceof ChatError
                    ? error.message
                    : t("ai.somethingWentWrong");

            setMessages((prev) => {
                if (imageToSend) {
                    return [
                        ...prev,
                        { id: assistantId, role: "assistant" as const, content: errorMessage },
                    ];
                }
                return prev.map((m) =>
                    m.id === assistantId ? { ...m, content: errorMessage } : m
                );
            });
        } finally {
            if (rafRef.current) {
                cancelAnimationFrame(rafRef.current);
                rafRef.current = 0;
            }
            setSelectedImage(null);
            setIsTyping(false);
        }
    }

    // ── Render ──────────────────────────────────────────────────────────
    return (
        <div className="flex h-full max-h-[calc(100vh-140px)] overflow-hidden rounded-xl border border-slate-200 bg-white">
            {/* Sidebar */}
            <aside className={`w-64 shrink-0 flex-col border-r border-slate-200 bg-slate-50 ${sidebarOpen ? "hidden md:flex" : "hidden"}`}>
                <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
                    <h2 className="text-sm font-semibold text-slate-700">{t("ai.conversations")}</h2>
                    <button
                        type="button"
                        onClick={startNewConversation}
                        className="rounded-md p-1.5 text-slate-500 transition hover:bg-slate-200 hover:text-indigo-600"
                        title={t("ai.newConversation")}
                    >
                        <MessageSquarePlus size={18} />
                    </button>
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto">
                    {conversations.length === 0 ? (
                        <p className="px-4 py-6 text-center text-xs text-slate-400">
                            {t("ai.noConversationsYet")}
                        </p>
                    ) : (
                        <ul className="divide-y divide-slate-100">
                            {conversations.map((conv) => (
                                <li
                                    key={conv.id}
                                    className={`group flex items-center gap-2 px-4 py-3 text-sm cursor-pointer transition ${activeConversationId === conv.id
                                            ? "bg-indigo-50 text-indigo-700"
                                            : "text-slate-600 hover:bg-slate-100"
                                        }`}
                                    onClick={() => loadConversation(conv.id)}
                                >
                                    <span className="min-w-0 flex-1 truncate">{conv.title}</span>
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            deleteConversation(conv.id);
                                        }}
                                        className="shrink-0 rounded p-1 text-slate-400 opacity-0 transition hover:bg-red-50 hover:text-red-500 group-hover:opacity-100"
                                        title={t("ai.deleteConversation")}
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </aside>

            {/* Chat area */}
            <div className="flex min-w-0 flex-1 flex-col">
                <div className="hidden md:flex items-center border-b border-slate-200 px-3 py-2">
                    <button
                        type="button"
                        onClick={() => setSidebarOpen((prev) => !prev)}
                        className="rounded-md p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-indigo-600"
                    >
                        <PanelLeft size={18} />
                    </button>
                </div>
                <div
                    ref={scrollRef}
                    className="min-h-0 flex-1 space-y-2 overflow-y-auto p-5"
                >
                    {messages.map((message) => {
                        const isUser = message.role === "user";
                        return (
                            <div
                                key={message.id}
                                className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                            >
                                <div
                                    className={`max-w-[75%] rounded-2xl px-3 py-2 text-sm leading-6 ${isUser
                                            ? "rounded-br-sm bg-indigo-600 text-white break-all"
                                            : "rounded-bl-sm bg-slate-100 text-slate-700 break-keep"
                                        }`}
                                >
                                    {message.image_url && (
                                        <img
                                            src={message.image_url}
                                            alt={t("ai.uploadedImage")}
                                            className="mb-2 max-h-48 rounded-lg object-contain"
                                        />
                                    )}
                                    <ReactMarkdown
                                        components={{
                                            h1: ({ children }) => (
                                                <h1 className="text-xl font-bold">{children}</h1>
                                            ),
                                            h2: ({ children }) => (
                                                <h2 className="text-lg font-bold">{children}</h2>
                                            ),
                                            h3: ({ children }) => (
                                                <h3 className="text-base font-semibold">{children}</h3>
                                            ),
                                            p: ({ children }) => (
                                                <p className="leading-7">{children}</p>
                                            ),
                                            strong: ({ children }) => (
                                                <strong className="font-semibold">{children}</strong>
                                            ),
                                            ul: ({ children }) => (
                                                <ul className="list-disc pl-5 space-y-1">{children}</ul>
                                            ),
                                            ol: ({ children }) => (
                                                <ol className="list-decimal pl-5 space-y-1">{children}</ol>
                                            ),
                                            li: ({ children }) => <li>{children}</li>,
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
                        <div className="w-fit rounded-2xl rounded-bl-sm bg-slate-100 px-3 py-2 text-sm">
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
                        <ShineBorder shineColor="#5744eb" borderWidth={1} />

                        {imagePreview && (
                            <div className="relative w-fit p-3">
                                <img
                                    src={imagePreview}
                                    alt={t("misc.selectedImage")}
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

                        <p className="px-3 pt-2 text-center text-[11px] text-slate-400">
                            {t("ai.disclaimer")}
                        </p>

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
                                accept="image/jpeg,image/png,image/webp"
                                className="hidden"
                                onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    e.target.value = "";
                                    if (file && file.size > AI_LIMITS.MAX_IMAGE_BYTES) {
                                        alert(
                                            `Image is too large (max ${AI_LIMITS.MAX_IMAGE_BYTES / (1024 * 1024)} MB).`
                                        );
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
                                maxLength={
                                    selectedImage
                                        ? AI_LIMITS.MAX_PROMPT_CHARS
                                        : AI_LIMITS.MAX_MESSAGE_CHARS
                                }
                                placeholder={t("ai.askAssistant")}
                                className="h-11 min-w-0 flex-1 border-0 bg-transparent px-2 text-sm outline-none focus:ring-0"
                            />

                            <button
                                type="submit"
                                disabled={(!input.trim() && selectedImage === null) || isTyping}
                                className="flex h-10 shrink-0 items-center justify-center rounded-full bg-indigo-600 px-5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {t("ai.send")}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
