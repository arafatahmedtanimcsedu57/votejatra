"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { useTheme } from "@/contexts/theme-context"
import { Building2 } from "lucide-react"
import { useState, useRef } from "react"

// Animated icons from lucide-animated
import { HomeIcon, type HomeIconHandle } from "@/components/ui/home"
import { CalendarDaysIcon, type CalendarDaysIconHandle } from "@/components/ui/calendar-days"
import { BellIcon, type BellIconHandle } from "@/components/ui/bell"
import { MapPinIcon, type MapPinIconHandle } from "@/components/ui/map-pin"
import { BoxIcon, type BoxIconHandle } from "@/components/ui/box"
import { UsersIcon, type UsersIconHandle } from "@/components/ui/users"
import { ShieldCheckIcon, type ShieldCheckIconHandle } from "@/components/ui/shield-check"
import { IdCardIcon, type IdCardIconHandle } from "@/components/ui/id-card"
import { PanelLeftCloseIcon, type PanelLeftCloseIconHandle } from "@/components/ui/panel-left-close"
import { PanelLeftOpenIcon, type PanelLeftOpenIconHandle } from "@/components/ui/panel-left-open"
import { SunIcon, type SunIconHandle } from "@/components/ui/sun"
import { MoonIcon, type MoonIconHandle } from "@/components/ui/moon"
import { MonitorCheckIcon, type MonitorCheckIconHandle } from "@/components/ui/monitor-check"
import { ChevronDownIcon, type ChevronDownIconHandle } from "@/components/ui/chevron-down"
import { LogoutIcon, type LogoutIconHandle } from "@/components/ui/logout"

interface SidebarProps {
  user?: {
    name: string
    email: string
    image?: string
  }
  collapsed?: boolean
  onToggleCollapse?: () => void
}

export function Sidebar({ user, collapsed = false, onToggleCollapse }: SidebarProps) {
  const pathname = usePathname()
  const { theme, setTheme, resolvedTheme } = useTheme()
  const [showUserMenu, setShowUserMenu] = useState(false)

  // Refs for all animated icons
  const dashboardRef = useRef<HomeIconHandle>(null)
  const eventsRef = useRef<CalendarDaysIconHandle>(null)
  const noticesRef = useRef<BellIconHandle>(null)
  const pollingRef = useRef<MapPinIconHandle>(null)
  const inventoryRef = useRef<BoxIconHandle>(null)
  const peopleRef = useRef<UsersIconHandle>(null)
  const rolesRef = useRef<ShieldCheckIconHandle>(null)
  const designationsRef = useRef<IdCardIconHandle>(null)
  const collapseOpenRef = useRef<PanelLeftOpenIconHandle>(null)
  const collapseCloseRef = useRef<PanelLeftCloseIconHandle>(null)
  const sunIconRef = useRef<SunIconHandle>(null)
  const moonIconRef = useRef<MoonIconHandle>(null)
  const monitorRef = useRef<MonitorCheckIconHandle>(null)
  const collapsedSunRef = useRef<SunIconHandle>(null)
  const collapsedMoonRef = useRef<MoonIconHandle>(null)
  const chevronRef = useRef<ChevronDownIconHandle>(null)
  const logoutRef = useRef<LogoutIconHandle>(null)

  const mainMenuItems = [
    { href: "/dashboard", label: "Dashboard", ref: dashboardRef, Icon: HomeIcon },
    { href: "/events", label: "Events", ref: eventsRef, Icon: CalendarDaysIcon },
    { href: "/notices", label: "Notices", ref: noticesRef, Icon: BellIcon },
    { href: "/polling-centers", label: "Polling Centers", ref: pollingRef, Icon: MapPinIcon },
    { href: "/inventory", label: "Inventory", ref: inventoryRef, Icon: BoxIcon },
    { href: "/people", label: "People", ref: peopleRef, Icon: UsersIcon },
  ]

  const adminMenuItems = [
    { href: "/roles", label: "Roles", ref: rolesRef, Icon: ShieldCheckIcon },
    { href: "/designations", label: "Designations", ref: designationsRef, Icon: IdCardIcon },
  ]

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 h-screen flex flex-col transition-all duration-300 z-40",
        "bg-sidebar-bg border-r border-sidebar-border",
        collapsed ? "w-18" : "w-64"
      )}
    >
      {/* Logo */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-sidebar-border">
        {!collapsed && (
          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
              <span className="text-white font-bold text-lg">V</span>
            </div>
            <span className="text-lg font-bold text-sidebar-text">ভোটযাত্রা</span>
          </Link>
        )}
        <button
          onClick={onToggleCollapse}
          onMouseEnter={() => {
            if (collapsed) {
              collapseOpenRef.current?.startAnimation()
            } else {
              collapseCloseRef.current?.startAnimation()
            }
          }}
          onMouseLeave={() => {
            collapseOpenRef.current?.stopAnimation()
            collapseCloseRef.current?.stopAnimation()
          }}
          className={cn(
            "p-2 rounded-lg transition-colors",
            "text-sidebar-text-muted hover:text-sidebar-text",
            "hover:bg-sidebar-hover",
            collapsed && "mx-auto"
          )}
        >
          {collapsed ? (
            <PanelLeftOpenIcon ref={collapseOpenRef} size={20} />
          ) : (
            <PanelLeftCloseIcon ref={collapseCloseRef} size={20} />
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3">
        {/* Main Menu */}
        <ul className="space-y-1">
          {mainMenuItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onMouseEnter={() => item.ref.current?.startAnimation()}
                  onMouseLeave={() => item.ref.current?.stopAnimation()}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200",
                    isActive
                      ? "bg-sidebar-active text-sidebar-active-text font-medium"
                      : "text-sidebar-text-muted hover:text-sidebar-text hover:bg-sidebar-hover",
                    collapsed && "justify-center px-2"
                  )}
                  title={collapsed ? item.label : undefined}
                >
                  <item.Icon ref={item.ref} size={20} />
                  {!collapsed && <span>{item.label}</span>}
                </Link>
              </li>
            )
          })}
          {/* Constituency - using regular icon as no animated version available */}
          <li>
            <Link
              href="/constituency"
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200",
                pathname === "/constituency" || pathname.startsWith("/constituency/")
                  ? "bg-sidebar-active text-sidebar-active-text font-medium"
                  : "text-sidebar-text-muted hover:text-sidebar-text hover:bg-sidebar-hover",
                collapsed && "justify-center px-2"
              )}
              title={collapsed ? "Constituency" : undefined}
            >
              <Building2 className="w-5 h-5 shrink-0" />
              {!collapsed && <span>Constituency</span>}
            </Link>
          </li>
        </ul>

        {/* Admin Tools */}
        <div className="mt-8">
          {!collapsed && (
            <p className="px-3 mb-2 text-xs font-semibold text-sidebar-text-muted uppercase tracking-wider">
              Admin Tools
            </p>
          )}
          {collapsed && <div className="h-px bg-sidebar-border mx-2 mb-4" />}
          <ul className="space-y-1">
            {adminMenuItems.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onMouseEnter={() => item.ref.current?.startAnimation()}
                    onMouseLeave={() => item.ref.current?.stopAnimation()}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200",
                      isActive
                        ? "bg-sidebar-active text-sidebar-active-text font-medium"
                        : "text-sidebar-text-muted hover:text-sidebar-text hover:bg-sidebar-hover",
                      collapsed && "justify-center px-2"
                    )}
                    title={collapsed ? item.label : undefined}
                  >
                    <item.Icon ref={item.ref} size={20} />
                    {!collapsed && <span>{item.label}</span>}
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      </nav>

      {/* Theme Switcher */}
      <div className="px-3 py-3 border-t border-sidebar-border">
        {collapsed ? (
          <button
            onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
            onMouseEnter={() => {
              if (resolvedTheme === "dark") {
                collapsedSunRef.current?.startAnimation()
              } else {
                collapsedMoonRef.current?.startAnimation()
              }
            }}
            onMouseLeave={() => {
              collapsedSunRef.current?.stopAnimation()
              collapsedMoonRef.current?.stopAnimation()
            }}
            className="w-full p-2 rounded-lg text-sidebar-text-muted hover:text-sidebar-text hover:bg-sidebar-hover transition-colors flex justify-center"
            title="Toggle theme"
          >
            {resolvedTheme === "dark" ? <SunIcon ref={collapsedSunRef} size={20} /> : <MoonIcon ref={collapsedMoonRef} size={20} />}
          </button>
        ) : (
          <div className="flex items-center gap-1 p-1 bg-sidebar-hover rounded-xl">
            <button
              onClick={() => setTheme("light")}
              onMouseEnter={() => sunIconRef.current?.startAnimation()}
              onMouseLeave={() => sunIconRef.current?.stopAnimation()}
              className={cn(
                "flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-medium transition-all duration-200",
                theme === "light"
                  ? "bg-sidebar-active text-sidebar-active-text shadow-sm"
                  : "text-sidebar-text-muted hover:text-sidebar-text"
              )}
            >
              <SunIcon ref={sunIconRef} size={14} />
              Light
            </button>
            <button
              onClick={() => setTheme("dark")}
              onMouseEnter={() => moonIconRef.current?.startAnimation()}
              onMouseLeave={() => moonIconRef.current?.stopAnimation()}
              className={cn(
                "flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-medium transition-all duration-200",
                theme === "dark"
                  ? "bg-sidebar-active text-sidebar-active-text shadow-sm"
                  : "text-sidebar-text-muted hover:text-sidebar-text"
              )}
            >
              <MoonIcon ref={moonIconRef} size={14} />
              Dark
            </button>
            <button
              onClick={() => setTheme("system")}
              onMouseEnter={() => monitorRef.current?.startAnimation()}
              onMouseLeave={() => monitorRef.current?.stopAnimation()}
              className={cn(
                "flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-medium transition-all duration-200",
                theme === "system"
                  ? "bg-sidebar-active text-sidebar-active-text shadow-sm"
                  : "text-sidebar-text-muted hover:text-sidebar-text"
              )}
            >
              <MonitorCheckIcon ref={monitorRef} size={14} />
              System
            </button>
          </div>
        )}
      </div>

      {/* User Profile */}
      {user && (
        <div className="px-3 py-3 border-t border-sidebar-border">
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              onMouseEnter={() => chevronRef.current?.startAnimation()}
              onMouseLeave={() => chevronRef.current?.stopAnimation()}
              className={cn(
                "w-full flex items-center gap-3 p-2 rounded-xl transition-colors",
                "hover:bg-sidebar-hover",
                collapsed && "justify-center"
              )}
            >
              <div className="w-9 h-9 bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg shadow-blue-500/20">
                {user.image ? (
                  <img
                    src={user.image}
                    alt={user.name}
                    className="w-9 h-9 rounded-xl object-cover"
                  />
                ) : (
                  <span className="text-sm font-semibold text-white">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              {!collapsed && (
                <>
                  <div className="flex-1 text-left min-w-0">
                    <p className="text-sm font-medium text-sidebar-text truncate">{user.name}</p>
                    <p className="text-xs text-sidebar-text-muted truncate">{user.email}</p>
                  </div>
                  <ChevronDownIcon
                    ref={chevronRef}
                    size={16}
                    className={cn(
                      "text-sidebar-text-muted transition-transform",
                      showUserMenu && "rotate-180"
                    )}
                  />
                </>
              )}
            </button>

            {/* User Dropdown */}
            {showUserMenu && !collapsed && (
              <div className="absolute bottom-full left-0 right-0 mb-2 bg-surface-default rounded-xl shadow-lg border border-border-default overflow-hidden animate-slide-in">
                <button
                  onMouseEnter={() => logoutRef.current?.startAnimation()}
                  onMouseLeave={() => logoutRef.current?.stopAnimation()}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-error hover:bg-error-light transition-colors"
                >
                  <LogoutIcon ref={logoutRef} size={16} />
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </aside>
  )
}
