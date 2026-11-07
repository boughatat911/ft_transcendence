export type AvatarColor = "g" | "green" | "s" | "sky" | "a" | "amber" | "i" | "indigo";

const avatarGradients: Record<string, string> = {
  g: "bg-gradient-to-br from-[#059669] to-[#0891B2]",
  green: "bg-gradient-to-br from-[#059669] to-[#0891B2]",
  s: "bg-gradient-to-br from-[#0284C7] to-[#4F46E5]",
  sky: "bg-gradient-to-br from-[#0284C7] to-[#4F46E5]",
  a: "bg-gradient-to-br from-[#D97706] to-[#DC2626]",
  amber: "bg-gradient-to-br from-[#D97706] to-[#DC2626]",
  i: "bg-gradient-to-br from-[#4F46E5] to-[#7C3AED]",
  indigo: "bg-gradient-to-br from-[#4F46E5] to-[#7C3AED]",
};

export type EmployeeAvatarProps = {
  name?: string;
  initials?: string;
  color?: AvatarColor;
  size?: "sm" | "md";
  className?: string;
};

export default function EmployeeAvatar({
  name,
  initials,
  color = "green",
  size = "sm",
  className = "",
}: EmployeeAvatarProps) {
  const displayInitials =
    initials ??
    (name
      ? name
          .split(" ")
          .filter(Boolean)
          .slice(0, 2)
          .map((n) => n[0].toUpperCase())
          .join("")
      : "??");

  const gradient = avatarGradients[color] || avatarGradients.green;
  const sizeClasses =
    size === "sm"
      ? "h-7 w-7 text-[10.5px]"
      : "h-[34px] w-[34px] text-xs";

  return (
    <div
      className={`flex items-center justify-center rounded-full font-semibold text-white shrink-0 ${gradient} ${sizeClasses} ${className}`}
    >
      {displayInitials}
    </div>
  );
}
