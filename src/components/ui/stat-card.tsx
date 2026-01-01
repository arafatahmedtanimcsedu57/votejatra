"use client"

import { cn } from "@/lib/utils"
import { useRef, forwardRef, type ReactElement, type RefObject } from "react"

interface AnimatedIconHandle {
  startAnimation: () => void
  stopAnimation: () => void
}

interface StatCardProps {
  title: string
  value: number | string
  subtitle: string
  icon: ReactElement
  iconRef?: RefObject<AnimatedIconHandle | null>
  trend?: {
    value: number
    isPositive: boolean
  }
  className?: string
}

export function StatCard({ title, value, subtitle, icon, iconRef, trend, className }: StatCardProps) {
  return (
    <div
      onMouseEnter={() => iconRef?.current?.startAnimation()}
      onMouseLeave={() => iconRef?.current?.stopAnimation()}
      className={cn(
        "bg-surface-default rounded-xl border border-border-default p-6",
        "shadow-sm hover:shadow-md",
        "transition-all duration-200",
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-sm font-medium text-text-secondary">{title}</p>
          <div className="flex items-baseline gap-2">
            <p className="text-3xl font-bold text-text-primary">{value}</p>
            {trend && (
              <span
                className={cn(
                  "text-sm font-medium",
                  trend.isPositive ? "text-success" : "text-error"
                )}
              >
                {trend.isPositive ? "+" : ""}{trend.value}%
              </span>
            )}
          </div>
          <p className="text-sm text-text-muted">{subtitle}</p>
        </div>
        <div className="p-3 bg-brand-primary-light rounded-xl text-brand-primary">
          {icon}
        </div>
      </div>
    </div>
  )
}
