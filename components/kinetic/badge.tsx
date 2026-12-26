"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "success" | "warning" | "danger" | "info"
}

const Badge = React.forwardRef<HTMLDivElement, BadgeProps>(
  ({ className, variant = "default", ...props }, ref) => {
    const variants = {
      default: "bg-[var(--kinetic-surface)] text-[var(--kinetic-text)] border-[var(--kinetic-border)]",
      success: "bg-green-500/10 text-green-400 border-green-500/20 dark:bg-green-500/10 dark:text-green-400 dark:border-green-500/20",
      warning: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20 dark:bg-yellow-500/10 dark:text-yellow-400 dark:border-yellow-500/20",
      danger: "bg-red-500/10 text-red-400 border-red-500/20 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20",
      info: "bg-blue-500/10 text-blue-400 border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20",
    }

    return (
      <div
        ref={ref}
        className={cn(
          "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors",
          variants[variant],
          className
        )}
        {...props}
      />
    )
  }
)

Badge.displayName = "Badge"

export { Badge }
