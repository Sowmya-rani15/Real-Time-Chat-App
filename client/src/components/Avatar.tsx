import { avatarColor, getInitials } from "../lib/format";

interface AvatarProps {
  name: string;
  size?: "sm" | "md";
  online?: boolean;
}

export function Avatar({ name, size = "md", online }: AvatarProps) {
  const sizeClass = size === "sm" ? "h-8 w-8 text-xs" : "h-10 w-10 text-sm";

  return (
    <div className="relative shrink-0">
      <div
        className={`${sizeClass} ${avatarColor(name)} flex items-center justify-center rounded-full font-semibold text-white`}
      >
        {getInitials(name)}
      </div>
      {online !== undefined && (
        <span
          className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-surface-800 ${
            online ? "bg-emerald-400" : "bg-slate-500"
          }`}
        />
      )}
    </div>
  );
}
