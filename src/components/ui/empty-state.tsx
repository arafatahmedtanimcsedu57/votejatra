"use client"

import { FileX2 } from "lucide-react"

interface EmptyStateProps {
  message: string
  description?: string
}

export function EmptyState({ message, description }: EmptyStateProps) {
  return (
    <div className="bg-surface-default rounded-xl border border-border-default p-12">
      <div className="flex flex-col items-center justify-center text-center">
        <div className="w-16 h-16 rounded-full bg-bg-tertiary flex items-center justify-center mb-4">
          <FileX2 className="w-8 h-8 text-text-muted" />
        </div>
        <p className="text-text-secondary font-medium">{message}</p>
        {description && (
          <p className="text-sm text-text-muted mt-1 max-w-sm">{description}</p>
        )}
      </div>
    </div>
  )
}
