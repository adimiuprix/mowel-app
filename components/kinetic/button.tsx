"use client"

import * as React from "react"
import { motion, type HTMLMotionProps } from "motion/react"
import { cn } from "@/lib/utils"

const spring = {
  type: "spring" as const,
  stiffness: 400,
  damping: 30,
}

export interface ButtonProps extends Omit<HTMLMotionProps<"button">, "children"> {
  variant?: "default" | "outline" | "ghost" | "danger"
  size?: "sm" | "md" | "lg"
  children: React.ReactNode
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "md", children, ...props }, ref) => {
    const baseStyles = "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kinetic-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--kinetic-bg)] disabled:pointer-events-none disabled:opacity-50"
    
    const variants = {
      default: "bg-[var(--kinetic-accent)] text-[var(--kinetic-accent-fg)] hover:bg-[var(--kinetic-accent)]/90",
      outline: "border-2 border-[var(--kinetic-border)] bg-transparent hover:bg-[var(--kinetic-surface)] hover:text-[var(--kinetic-text)]",
      ghost: "hover:bg-[var(--kinetic-surface)] hover:text-[var(--kinetic-text)]",
      danger: "bg-red-600 text-white hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-600",
    }
    
    const sizes = {
      sm: "h-9 px-3 text-sm",
      md: "h-10 px-4 py-2",
      lg: "h-11 px-8 text-base",
    }

    return (
      <motion.button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        transition={spring}
        {...props}
      >
        {children}
      </motion.button>
    )
  }
)

Button.displayName = "Button"

export { Button }
