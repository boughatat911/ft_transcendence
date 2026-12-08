
"use client";

import { Inter } from "next/font/google";
import { useState } from "react";
import Link from "next/link";
import {
    Mail,
    Phone,
    // MapPin,
    Clock,
    ArrowRight,
    Send,
    MessageSquare,
    CheckCircle2,
} from "lucide-react";
import Logo from "@/components/logo/logo";
import NavBar from "../landingPage/src/navBar";
import { useApiCall } from "@/lib/APICall";
const itr = Inter({ subsets: ["latin"] });

const title =
    "font-bold leading-[1.08] tracking-tight " +
    "text-[clamp(2.5rem,5vw,5rem)]";

const description =
    "text-[#bec8d5] text-center " +
    "text-[clamp(0.95rem,1.15vw,1.2rem)] leading-relaxed " +
    "max-w-2xl";

const contactCards = [
    {
        icon: Mail,
        title: "Email us",
        description: "For general questions and support.",
        value: "support@sellerflow.com",
        href: "mailto:support@sellerflow.com",
    },
    {
        icon: Phone,
        title: "Call us",
        description: "Talk directly with our team.",
        value: "+212 600 000 000",
        href: "tel:+212600000000",
    },
    {
        icon: Clock,
        title: "Working hours",
        description: "We're available to help.",
        value: "Monday – Friday, 9 AM – 6 PM",
    },
];

export default function ContactPage() {
    const [form, setForm] = useState({
        name: "",
        email: "",
        subject: "",
        message: "",
    });

    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState("");
    const apiCall = useApiCall();
    function handleChange(
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    }

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        setError("");
        setSubmitted(false);
        setLoading(true);

        try {
            const response = await apiCall("/api/contact", {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(form),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    Array.isArray(result.message)
                        ? result.message.join(", ")
                        : result.message || "Failed to send your message."
                );
            }

            setSubmitted(true);

            setForm({
                name: "",
                email: "",
                subject: "",
                message: "",
            });
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <main
            className={`${itr.className} min-h-screen overflow-hidden bg-[#141827] text-[#f1f5f9]`}
        >
            {/* Background effects */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute -top-60 left-1/2 size-[600px] -translate-x-1/2 rounded-full bg-[#5048e4]/15 blur-[150px]" />
                <div className="absolute top-[45%] -right-60 size-[500px] rounded-full bg-[#763eeb]/10 blur-[150px]" />
            </div>

            {/* Header */}
            <NavBar />

            {/* Hero */}
            <section className="relative z-10 px-5 pb-14 pt-20 sm:px-8 sm:pt-28">
                <div className="mx-auto flex max-w-4xl flex-col items-center text-center">

                    <div className="mb-6 flex items-center gap-2 rounded-full border border-[#5048e4]/30 bg-[#5048e4]/10 px-4 py-2 text-xs font-semibold text-[#a99fff]">
                        <MessageSquare size={14} />
                        WE'RE HERE TO HELP
                    </div>

                    <h1 className={title}>
                        Let's start a
                        <span className="block bg-gradient-to-r from-[#5546e5] to-[#9b72f5] bg-clip-text text-transparent">
                            conversation.
                        </span>
                    </h1>

                    <p className={`${description} mt-6`}>
                        Have a question about SellerFlow, need help with your
                        account, or want to explore how we can help your
                        business? We'd love to hear from you.
                    </p>
                </div>
            </section>

            {/* Contact content */}
            <section className="relative z-10 mx-auto grid max-w-[1200px] gap-8 px-5 pb-24 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:px-12">

                {/* Left side */}
                <div className="flex flex-col gap-6">

                    <div>
                        <h2 className="text-2xl font-bold">
                            Get in touch
                        </h2>
                        <p className="mt-3 text-sm leading-7 text-[#bec8d5]">
                            Whether you're a small shop owner, an online
                            seller, or just curious about our platform, our
                            team is ready to help.
                        </p>
                    </div>

                    {/* Contact cards */}
                    <div className="space-y-4">
                        {contactCards.map((item) => {
                            const Icon = item.icon;

                            return (
                                <div
                                    key={item.title}
                                    className="group rounded-2xl border border-[#2a3150] bg-[#1a2038]/70 p-5 transition duration-300 hover:-translate-y-1 hover:border-[#5048e4]/50 hover:bg-[#1d2440]"
                                >
                                    <div className="flex items-start gap-4">
                                        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#5048e4]/15 text-[#8879ff]">
                                            <Icon size={20} />
                                        </div>

                                        <div>
                                            <h3 className="font-semibold text-white">
                                                {item.title}
                                            </h3>

                                            <p className="mt-1 text-xs text-[#bec8d5]">
                                                {item.description}
                                            </p>

                                            {item.href ? (
                                                <a
                                                    href={item.href}
                                                    className="mt-3 inline-block text-sm font-semibold text-[#9c8fff] transition hover:text-white"
                                                >
                                                    {item.value}
                                                </a>
                                            ) : (
                                                <p className="mt-3 text-sm font-semibold text-[#9c8fff]">
                                                    {item.value}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Additional message */}
                    <div className="relative overflow-hidden rounded-2xl border border-[#5048e4]/25 bg-gradient-to-br from-[#5048e4]/20 to-[#763eeb]/5 p-6">
                        <div className="absolute -right-10 -top-10 size-32 rounded-full bg-[#5048e4]/20 blur-3xl" />

                        <div className="relative">
                            <div className="mb-4 flex size-10 items-center justify-center rounded-xl bg-[#5048e4]/30 text-[#a99fff]">
                                <MessageSquare size={19} />
                            </div>

                            <h3 className="font-semibold">
                                Not sure where to start?
                            </h3>

                            <p className="mt-2 text-sm leading-6 text-[#bec8d5]">
                                Tell us a little about your business and
                                we'll help you find the right solution.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Contact form */}
                <div className="rounded-2xl border border-[#2a3150] bg-[#1a2038]/80 p-6 shadow-2xl shadow-black/10 backdrop-blur-sm sm:p-8">

                    <div className="mb-7">
                        <h2 className="text-xl font-bold">
                            Send us a message
                        </h2>
                        <p className="mt-2 text-sm text-[#bec8d5]">
                            Fill out the form below and we'll get back to you.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">

                        <div className="grid gap-5 sm:grid-cols-2">
                            <div>
                                <label className="mb-2 block text-xs font-semibold text-[#bec8d5]">
                                    Full name
                                </label>
                                <input
                                    required
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    placeholder="Your name"
                                    className="w-full rounded-xl border border-[#343c5d] bg-[#141827] px-4 py-3 text-sm text-white outline-none transition placeholder:text-[#68728c] focus:border-[#5048e4] focus:ring-2 focus:ring-[#5048e4]/20"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-xs font-semibold text-[#bec8d5]">
                                    Email address
                                </label>
                                <input
                                    required
                                    type="email"
                                    name="email"
                                    value={form.email}
                                    onChange={handleChange}
                                    placeholder="you@example.com"
                                    className="w-full rounded-xl border border-[#343c5d] bg-[#141827] px-4 py-3 text-sm text-white outline-none transition placeholder:text-[#68728c] focus:border-[#5048e4] focus:ring-2 focus:ring-[#5048e4]/20"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="mb-2 block text-xs font-semibold text-[#bec8d5]">
                                Subject
                            </label>
                            <input
                                required
                                name="subject"
                                value={form.subject}
                                onChange={handleChange}
                                placeholder="How can we help you?"
                                className="w-full rounded-xl border border-[#343c5d] bg-[#141827] px-4 py-3 text-sm text-white outline-none transition placeholder:text-[#68728c] focus:border-[#5048e4] focus:ring-2 focus:ring-[#5048e4]/20"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-xs font-semibold text-[#bec8d5]">
                                Your message
                            </label>
                            <textarea
                                required
                                name="message"
                                value={form.message}
                                onChange={handleChange}
                                rows={6}
                                placeholder="Tell us more about your question..."
                                className="w-full resize-none rounded-xl border border-[#343c5d] bg-[#141827] px-4 py-3 text-sm text-white outline-none transition placeholder:text-[#68728c] focus:border-[#5048e4] focus:ring-2 focus:ring-[#5048e4]/20"
                            />
                        </div>

                        {error && (
                            <p className="text-sm text-red-400">
                                {error}
                            </p>
                        )}

                        {submitted && (
                            <p className="flex items-center gap-2 text-sm text-emerald-400">
                                <CheckCircle2 size={16} />
                                Your message has been sent!
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#5048e4] to-[#763eeb] text-sm font-semibold text-white shadow-lg shadow-[#5048e4]/20 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-[#5048e4]/30 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loading ? "Sending..." : "Send Message"}
                            <Send size={16} />
                        </button>

                        <p className="text-center text-xs text-[#8490a8]">
                            We'll do our best to respond as soon as possible.
                        </p>
                    </form>
                </div>
            </section>

            <footer className="relative z-10 border-t border-[#2a3150] bg-[#111523]">
                <div className="mx-auto flex max-w-[1400px] flex-col items-center justify-between gap-4 px-5 py-8 text-center sm:px-8 md:flex-row md:text-left lg:px-12">

                    <div className="text-lg font-bold ">
                        <Logo collapsed={false} theme="dark"></Logo>
                    </div>

                    <p className="text-xs text-[#8490a8]">
                        © {new Date().getFullYear()} SellerFlow. All rights reserved.
                    </p>

                    <Link
                        href="/"
                        className="flex items-center gap-2 text-xs font-semibold text-[#bec8d5] transition hover:text-white"
                    >
                        Back to home
                        <ArrowRight size={14} />
                    </Link>
                </div>
            </footer>
        </main>
    );
}
