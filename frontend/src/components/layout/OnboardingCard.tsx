import { cn } from "@/lib/cn";

/** Consistent container for registration / onboarding forms. */
export function OnboardingCard({
  eyebrow,
  title,
  description,
  children,
  className,
}: {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mx-auto w-full max-w-3xl", className)}>
      <div className="mb-8">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="type-h1 mt-3">{title}</h1>
        {description && <p className="type-lede mt-3 max-w-2xl">{description}</p>}
      </div>
      <div className="rounded-xl border border-line bg-white shadow-sm">{children}</div>
    </div>
  );
}
