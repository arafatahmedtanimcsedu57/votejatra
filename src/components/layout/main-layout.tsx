"use client"

import { ReactNode, useState } from "react"
import { Sidebar } from "./sidebar"

interface MainLayoutProps {
  children: ReactNode
}

export function MainLayout({ children }: MainLayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  // In a real app, this would come from session/auth
  const user = {
    name: "Shamim",
    email: "shamim@votejatra.com",
  }

  return (
    <div className="min-h-screen bg-bg-secondary">
      <Sidebar
        user={user}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />
      <main
        className={`transition-all duration-300 ease-in-out p-8 ${
          sidebarCollapsed ? "ml-18" : "ml-64"
        }`}
      >
        {children}
      </main>
    </div>
  )
}
