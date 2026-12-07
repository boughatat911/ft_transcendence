
"use client";

import { AuthContext } from "@/contexts/AuthContext";
import { useContext, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useApiCall } from "@/lib/APICall";
import {
    Settings,
    UserRound,
    Building2,
    Mail,
    Phone,
    MapPin,
    ShieldCheck,
    Camera,
    X,
} from "lucide-react";

type Organization = {
    id: number;
    organization_name: string;
    phoneNumber: string | null;
    city: string | null;
    address: string | null;
};


function InfoItem({
    label,
    value,
    icon: Icon,
}: {
    label: string;
    value?: string | null;
    icon: React.ElementType;
}) {
    return (
        <div className="flex items-start gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
                <Icon size={17} />
            </div>

            <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500">
                    {label}
                </p>
                <p className="mt-1 break-words text-sm font-semibold text-slate-800">
                    {value || "Not provided"}
                </p>
            </div>
        </div>
    );
}

export default function Profile() {
    const context = useContext(AuthContext);
    const user = context?.authUser;

    const [organization, setOrganization] =
        useState<Organization | null>(null);
    const [loading, setLoading] = useState(false);
    const [orgError, setOrgError] = useState(false);
    const organizationId = user?.organization_id;
    const apiCall = useApiCall();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [isUploading, setIsUploading] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [avatarError, setAvatarError] = useState("");
    const [showPhoto, setShowPhoto] = useState(false);

    const apiUrl =
        process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

    useEffect(() => {
        if (!organizationId) return;

        const controller = new AbortController();

        async function fetchOrganization() {
            try {
                setLoading(true);
                setOrgError(false);

                const apiUrl =
                    process.env.NEXT_PUBLIC_API_URL ??
                    "http://localhost:5000";

                const response = await fetch(
                    `${apiUrl}/organization/${organizationId}`,
                    { signal: controller.signal }
                );

                if (!response.ok) {
                    throw new Error("Failed to fetch organization");
                }

                const data = await response.json();
                setOrganization(data);
            } catch (error) {
                if (
                    error instanceof Error &&
                    error.name !== "AbortError"
                ) {
                    console.error(error);
                    setOrgError(true);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        fetchOrganization();

        return () => controller.abort();
    }, [organizationId]);

    const handleAvatarChange = async (
        event: React.ChangeEvent<HTMLInputElement>
    ) => {
        const file = event.target.files?.[0];

        if (!file) return;

        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

        if (!allowedTypes.includes(file.type)) {
            setAvatarError("Only JPEG, PNG and WebP images are allowed.");
            event.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setAvatarError("Image must be smaller than 5MB.");
            event.target.value = "";
            return;
        }

        try {
            setIsUploading(true);
            setAvatarError("");

            const formData = new FormData();
            formData.append("image", file);

            const response = await apiCall(
                `${apiUrl}/users/profile-picture`,
                {
                    method: "PATCH",
                    credentials: "include",
                    body: formData,
                }
            );

            if (!response.ok) {
                const data = await response.json().catch(() => null);
                throw new Error(data?.message || "Failed to upload image.");
            }

            const data = await response.json();

            context?.setAuthUser((prev: any) => ({
                ...prev,
                profile_picture: data.profile_picture,
            }));
        } catch (error) {
            setAvatarError(
                error instanceof Error ? error.message : "Upload failed."
            );
        } finally {
            setIsUploading(false);
            event.target.value = "";
        }
    };

    const handleDeleteAvatar = async () => {
        try {
            setIsDeleting(true);
            setAvatarError("");

            const response = await apiCall(
                `${apiUrl}/users/profile-picture`,
                {
                    method: "DELETE",
                    credentials: "include",
                }
            );

            if (!response.ok) {
                const data = await response.json().catch(() => null);
                throw new Error(data?.message || "Failed to delete image.");
            }

            context?.setAuthUser((prev: any) => ({
                ...prev,
                profile_picture: null,
            }));
        } catch (error) {
            setAvatarError(
                error instanceof Error ? error.message : "Delete failed."
            );
        } finally {
            setIsDeleting(false);
        }
    };

    if (!user) {
        return (
            <div className="flex min-h-60 items-center justify-center text-sm text-slate-500">
                Loading profile...
            </div>
        );
    }

    const fullname = user.FullName ?? "User";
    const initials = fullname
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part: string) => part[0].toUpperCase())
        .join("");

    const personalInfo = [
        {
            label: "Full name",
            value: fullname,
            icon: UserRound,
        },
        {
            label: "Email address",
            value: user.email,
            icon: Mail,
        },
        {
            label: "Phone number",
            value: user.phoneNumber,
            icon: Phone,
        },
        {
            label: "Role",
            value: user.role,
            icon: ShieldCheck,
        },
    ];

    const organizationInfo = [
        {
            label: "Organization name",
            value: organization?.organization_name,
            icon: Building2,
        },
        {
            label: "Phone number",
            value: organization?.phoneNumber,
            icon: Phone,
        },
        {
            label: "City",
            value: organization?.city,
            icon: MapPin,
        },
        {
            label: "Address",
            value: organization?.address,
            icon: MapPin,
        },
    ];

    return (
        <div className="space-y-6 pb-8">

            <div className="flex items-center justify-between gap-4">
                <div>
                    <h1 className="text-xl font-bold text-slate-900">
                        My Profile
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        View your personal and organization information.
                    </p>
                </div>
            </div>

            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center">
                    <div className="relative size-20 shrink-0">
                        <div className="flex size-full items-center justify-center overflow-hidden rounded-full border-4 border-violet-100 bg-violet-600 text-2xl font-bold text-white">
                            {user.profile_picture ? (
                                <img
                                    src={user.profile_picture}
                                    alt="Profile picture"
                                    className="size-full object-cover"
                                />
                            ) : (
                                initials || "U"
                            )}
                        </div>

                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isUploading || isDeleting}
                            className="absolute bottom-0 right-0 flex size-7 items-center justify-center rounded-full border-2 border-white bg-violet-600 text-white shadow-md transition hover:bg-violet-700 disabled:opacity-50"
                            title="Change profile picture"
                        >
                            <Camera size={14} />
                        </button>

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            className="hidden"
                            onChange={handleAvatarChange}
                        />
                    </div>

                    <div className="text-center sm:text-left">
                        <h2 className="text-lg font-bold text-slate-900">
                            {fullname}
                        </h2>

                        <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
                            <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
                                {user.role || "Member"}
                            </span>

                            <span className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-600">
                                <span className="size-1.5 rounded-full bg-emerald-500" />
                                Active account
                            </span>
                        </div>

                        <div className="mt-2 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
                            {isUploading && (
                                <span className="text-xs text-violet-600">
                                    Uploading image...
                                </span>
                            )}

                            {isDeleting && (
                                <span className="text-xs text-slate-500">
                                    Removing image...
                                </span>
                            )}
                            {user.profile_picture && (
                                <button
                                    type="button"
                                    onClick={() => setShowPhoto(true)}
                                    className="text-xs font-medium text-violet-600 hover:text-violet-800"
                                >
                                    See photo
                                </button>
                            )}
                            {user.profile_picture && !isUploading && (
                                <button
                                    type="button"
                                    onClick={handleDeleteAvatar}
                                    disabled={isDeleting}
                                    className="text-xs font-medium text-red-500 hover:text-red-700 disabled:opacity-50"
                                >
                                    Remove photo
                                </button>
                            )}

                        </div>

                        {avatarError && (
                            <p className="mt-2 text-xs text-red-500">
                                {avatarError}
                            </p>
                        )}
                    </div>
                </div>
            </section>


            {/* Profile information */}
            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-100 px-5 py-4">
                    <h3 className="text-sm font-bold text-slate-900">
                        Profile information
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                        Your personal account and organization details
                    </p>
                </div>

                <div className="grid gap-x-8 gap-y-7 p-5 sm:grid-cols-2">
                    {personalInfo.map((item) => (
                        <InfoItem
                            key={item.label}
                            label={item.label}
                            value={item.value}
                            icon={item.icon}
                        />
                    ))}

                    {organizationInfo.map((item) => (
                        <InfoItem
                            key={item.label}
                            label={item.label}
                            value={item.value}
                            icon={item.icon}
                        />
                    ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-4">
                    <div>
                        <p className="text-sm font-semibold text-slate-800">
                            Need to update your information?
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                            Manage your account and organization details in Settings.
                        </p>
                    </div>

                    <Link
                        href="./settings"
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-600"
                    >
                        <Settings size={14} />
                        Update information
                    </Link>
                </div>
            </section>

            {showPhoto && user.profile_picture && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
                    onClick={() => setShowPhoto(false)}
                >
                    <div
                        className="relative max-h-[90vh] max-w-[90vw]"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            type="button"
                            onClick={() => setShowPhoto(false)}
                            className="absolute -right-3 -top-3 z-10 flex size-8 items-center justify-center rounded-full bg-white text-slate-700 shadow-lg hover:bg-slate-100"
                        >
                            <X size={18} />
                        </button>

                        <img
                            src={user.profile_picture}
                            alt="Profile picture"
                            className="max-h-[85vh] max-w-[90vw] rounded-xl object-contain shadow-2xl"
                        />
                    </div>
                </div>
            )}
        </div>
    );
}
