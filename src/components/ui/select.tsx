"use client"

import { cn } from "@/lib/utils"
import { SelectHTMLAttributes, forwardRef } from "react"
import { ChevronDown } from "lucide-react"

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
  options: { value: string; label: string }[]
  placeholder?: string
}

const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, error, options, placeholder, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-medium text-text-primary mb-1.5">
            {label}
            {props.required && <span className="text-error ml-1">*</span>}
          </label>
        )}
        <div className="relative">
          <select
            ref={ref}
            className={cn(
              "w-full px-3.5 py-2.5 pr-10 rounded-lg text-sm appearance-none",
              "bg-surface-default text-text-primary",
              "border border-border-default",
              "transition-all duration-200",
              "focus:outline-none focus:ring-2 focus:ring-brand-primary focus:border-transparent",
              "hover:border-border-strong",
              error && "border-error focus:ring-error",
              props.disabled && "opacity-50 cursor-not-allowed bg-bg-tertiary",
              className
            )}
            {...props}
          >
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
        </div>
        {error && <p className="mt-1.5 text-sm text-error">{error}</p>}
      </div>
    )
  }
)

Select.displayName = "Select"

export { Select }
