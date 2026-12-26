import { cn } from "@/lib/cn";
import type { ReactNode } from "react";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
  strong?: boolean;
}

export function GlassCard({
  children,
  className,
  interactive = false,
  strong = false,
}: GlassCardProps) {
  return (
    <div
      className={cn(
        strong ? "glass-card-strong" : "glass-card",
        interactive &&
          "transition-colors duration-200 hover:border-[rgba(249,115,22,0.34)] hover:bg-[rgba(255,255,255,0.06)]",
        className,
      )}
    >
      {children}
    </div>
  );
}
