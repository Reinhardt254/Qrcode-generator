import * as React from "react";
import { cn } from "@/lib/utils";

export function BrandLogo({ className, compact = false }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        aria-hidden="true"
        className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="size-4"
          stroke="currentColor"
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <path d="M14 14h3v3h-3z" fill="currentColor" stroke="none" />
          <path d="M19 14h2v2" />
          <path d="M14 19h2v2" />
          <path d="M19 19h2v2" />
        </svg>
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="text-sm font-semibold tracking-tight text-foreground">
            Daily<span className="text-primary">Kit</span>
          </span>
          <span className="text-[11px] font-medium text-muted-foreground">
            Everyday Tools
          </span>
        </span>
      )}
    </span>
  );
}
