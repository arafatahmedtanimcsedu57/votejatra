import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const db = await prisma
    const [
      eventsCount,
      inventoryCount,
      peopleCount,
      committeeMembersCount,
      volunteersCount,
      pollingAgentsCount,
    ] = await Promise.all([
      db.event.count({
        where: {
          startTime: { gte: new Date() },
        },
      }),
      db.inventoryItem.count(),
      db.user.count(),
      db.committeeMember.count({ where: { isActive: true } }),
      db.volunteer.count({ where: { isActive: true } }),
      db.pollingAgent.count({ where: { isActive: true } }),
    ])

    return NextResponse.json({
      events: eventsCount,
      inventoryItems: inventoryCount,
      people: peopleCount,
      committeeMembers: committeeMembersCount,
      volunteers: volunteersCount,
      pollingAgents: pollingAgentsCount,
    })
  } catch (error) {
    console.error("Error fetching dashboard stats:", error)
    return NextResponse.json(
      { error: "Failed to fetch dashboard stats" },
      { status: 500 }
    )
  }
}
