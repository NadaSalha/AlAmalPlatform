import { cn } from "@/lib/cn";

/** Initials avatar — no external images, no personal photos. */
export function Avatar({
  name,
  size = "md",
  tone = "teal",
  className,
}: {
  name?: string | null;
  size?: "sm" | "md" | "lg";
  tone?: "teal" | "navy";
  className?: string;
}) {
  const initials =
    (name || "")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p.charAt(0))
      .join("")
      .toUpperCase() || "•";
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-bold",
        size === "sm" ? "size-8 text-xs" : size === "md" ? "size-9 text-sm" : "size-12 text-base",
        tone === "teal" ? "bg-teal-50 text-teal-800 ring-1 ring-teal-700/15" : "bg-navy-900 text-white",
        className
      )}
    >
      {initials}
    </span>
  );
}
