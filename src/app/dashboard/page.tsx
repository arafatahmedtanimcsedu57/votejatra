"use client"

import { useEffect, useState, useRef } from "react"
import { MainLayout, PageHeader } from "@/components/layout"
import { StatCard, Button } from "@/components/ui"
import Link from "next/link"

// Animated icons from lucide-animated
import { CalendarDaysIcon, type CalendarDaysIconHandle } from "@/components/ui/calendar-days"
import { BoxIcon, type BoxIconHandle } from "@/components/ui/box"
import { UsersIcon, type UsersIconHandle } from "@/components/ui/users"
import { UserCheckIcon, type UserCheckIconHandle } from "@/components/ui/user-check"
import { HeartIcon, type HeartIconHandle } from "@/components/ui/heart"
import { UserRoundCheckIcon, type UserRoundCheckIconHandle } from "@/components/ui/user-round-check"

interface DashboardStats {
  events: number
  inventoryItems: number
  people: number
  committeeMembers: number
  volunteers: number
  pollingAgents: number
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    events: 0,
    inventoryItems: 0,
    people: 0,
    committeeMembers: 0,
    volunteers: 0,
    pollingAgents: 0,
  })
  const [loading, setLoading] = useState(true)

  // Refs for animated icons
  const eventsIconRef = useRef<CalendarDaysIconHandle>(null)
  const inventoryIconRef = useRef<BoxIconHandle>(null)
  const peopleIconRef = useRef<UsersIconHandle>(null)
  const committeeIconRef = useRef<UserCheckIconHandle>(null)
  const volunteersIconRef = useRef<HeartIconHandle>(null)
  const pollingIconRef = useRef<UserRoundCheckIconHandle>(null)

  // Quick action refs
  const createEventRef = useRef<CalendarDaysIconHandle>(null)
  const addInventoryRef = useRef<BoxIconHandle>(null)
  const addPersonRef = useRef<UsersIconHandle>(null)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/dashboard")
      const data = await res.json()
      setStats(data)
    } catch (error) {
      console.error("Error fetching stats:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <MainLayout>
      <PageHeader
        title="Dashboard"
        subtitle="Welcome back, Shamim"
      />

      {/* Overview Section */}
      <section className="mb-8">
        <h2 className="text-lg font-semibold text-text-primary mb-4">Overview</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Events"
            value={loading ? "..." : stats.events}
            subtitle="Scheduled events"
            icon={<CalendarDaysIcon ref={eventsIconRef} size={20} />}
            iconRef={eventsIconRef}
          />
          <StatCard
            title="Inventory Items"
            value={loading ? "..." : stats.inventoryItems}
            subtitle="Items in inventory"
            icon={<BoxIcon ref={inventoryIconRef} size={20} />}
            iconRef={inventoryIconRef}
          />
          <StatCard
            title="People"
            value={loading ? "..." : stats.people}
            subtitle="Team members"
            icon={<UsersIcon ref={peopleIconRef} size={20} />}
            iconRef={peopleIconRef}
          />
          <StatCard
            title="Committee Members"
            value={loading ? "..." : stats.committeeMembers}
            subtitle="Active committee members"
            icon={<UserCheckIcon ref={committeeIconRef} size={20} />}
            iconRef={committeeIconRef}
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
          <StatCard
            title="Volunteers"
            value={loading ? "..." : stats.volunteers}
            subtitle="Active volunteers"
            icon={<HeartIcon ref={volunteersIconRef} size={20} />}
            iconRef={volunteersIconRef}
          />
          <StatCard
            title="Polling Agents"
            value={loading ? "..." : stats.pollingAgents}
            subtitle="Active polling agents"
            icon={<UserRoundCheckIcon ref={pollingIconRef} size={20} />}
            iconRef={pollingIconRef}
          />
        </div>
      </section>

      {/* Quick Actions Section */}
      <section>
        <h2 className="text-lg font-semibold text-text-primary mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link href="/events?create=true">
            <div
              onMouseEnter={() => createEventRef.current?.startAnimation()}
              onMouseLeave={() => createEventRef.current?.stopAnimation()}
              className="bg-surface-default rounded-xl border border-border-default p-6 hover:shadow-md hover:border-border-strong transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-4">
                <div className="p-3 bg-bg-tertiary rounded-xl group-hover:bg-brand-primary transition-colors text-text-muted group-hover:text-white">
                  <CalendarDaysIcon ref={createEventRef} size={24} />
                </div>
                <div>
                  <h3 className="font-semibold text-text-primary">Create Event</h3>
                  <p className="text-sm text-text-muted">Schedule a new event</p>
                </div>
              </div>
            </div>
          </Link>

          <Link href="/inventory?create=true">
            <div
              onMouseEnter={() => addInventoryRef.current?.startAnimation()}
              onMouseLeave={() => addInventoryRef.current?.stopAnimation()}
              className="bg-surface-default rounded-xl border border-border-default p-6 hover:shadow-md hover:border-border-strong transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-4">
                <div className="p-3 bg-bg-tertiary rounded-xl group-hover:bg-brand-primary transition-colors text-text-muted group-hover:text-white">
                  <BoxIcon ref={addInventoryRef} size={24} />
                </div>
                <div>
                  <h3 className="font-semibold text-text-primary">Add Inventory</h3>
                  <p className="text-sm text-text-muted">Add new inventory item</p>
                </div>
              </div>
            </div>
          </Link>

          <Link href="/people?create=true">
            <div
              onMouseEnter={() => addPersonRef.current?.startAnimation()}
              onMouseLeave={() => addPersonRef.current?.stopAnimation()}
              className="bg-surface-default rounded-xl border border-border-default p-6 hover:shadow-md hover:border-border-strong transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-4">
                <div className="p-3 bg-bg-tertiary rounded-xl group-hover:bg-brand-primary transition-colors text-text-muted group-hover:text-white">
                  <UsersIcon ref={addPersonRef} size={24} />
                </div>
                <div>
                  <h3 className="font-semibold text-text-primary">Add Person</h3>
                  <p className="text-sm text-text-muted">Add new team member</p>
                </div>
              </div>
            </div>
          </Link>
        </div>
      </section>
    </MainLayout>
  )
}
