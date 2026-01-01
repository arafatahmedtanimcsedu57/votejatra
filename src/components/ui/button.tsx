"use client"

import { cn } from "@/lib/utils"
import { ButtonHTMLAttributes, forwardRef } from "react"
import { Loader2 } from "lucide-react"

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger"
  size?: "sm" | "md" | "lg"
  loading?: boolean
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", loading, children, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          "inline-flex items-center justify-center rounded-lg font-medium transition-all duration-200",
          "focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
          "disabled:opacity-50 disabled:pointer-events-none",
          "active:scale-[0.98]",
          {
            // Primary - Brand blue
            "bg-brand-primary text-white hover:bg-brand-primary-hover focus-visible:ring-brand-primary shadow-sm hover:shadow":
              variant === "primary",
            // Secondary - Subtle background
            "bg-bg-tertiary text-text-primary hover:bg-border-default focus-visible:ring-border-strong":
              variant === "secondary",
            // Outline - Border with transparent bg
            "border border-border-default bg-transparent text-text-primary hover:bg-bg-tertiary focus-visible:ring-border-strong":
              variant === "outline",
            // Ghost - Minimal styling
            "text-text-secondary hover:text-text-primary hover:bg-bg-tertiary focus-visible:ring-border-default":
              variant === "ghost",
            // Danger - Red for destructive actions
            "bg-error text-white hover:opacity-90 focus-visible:ring-error shadow-sm":
              variant === "danger",
          },
          {
            "px-3 py-1.5 text-sm gap-1.5": size === "sm",
            "px-4 py-2 text-sm gap-2": size === "md",
            "px-6 py-2.5 text-base gap-2": size === "lg",
          },
          className
        )}
        {...props}
      >
        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
        {children}
      </button>
    )
  }
)

Button.displayName = "Button"

export { Button }
