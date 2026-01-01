"use client"

import { cn } from "@/lib/utils"
import { InputHTMLAttributes, forwardRef } from "react"
import { Check } from "lucide-react"

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: string
}

const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, ...props }, ref) => {
    return (
      <label className="relative flex items-start gap-3 cursor-pointer group">
        <div className="relative flex items-center justify-center">
          <input
            type="checkbox"
            ref={ref}
            className={cn(
              "peer w-5 h-5 rounded border-2 appearance-none cursor-pointer",
              "border-border-default bg-surface-default",
              "checked:bg-brand-primary checked:border-brand-primary",
              "focus:outline-none focus:ring-2 focus:ring-brand-primary focus:ring-offset-2",
              "transition-all duration-200",
              "hover:border-brand-primary",
              props.disabled && "opacity-50 cursor-not-allowed",
              className
            )}
            {...props}
          />
          <Check className="absolute w-3 h-3 text-white opacity-0 peer-checked:opacity-100 pointer-events-none transition-opacity" />
        </div>
        {label && (
          <span className="text-sm text-text-secondary group-hover:text-text-primary transition-colors select-none">
            {label}
          </span>
        )}
      </label>
    )
  }
)

Checkbox.displayName = "Checkbox"

export { Checkbox }
