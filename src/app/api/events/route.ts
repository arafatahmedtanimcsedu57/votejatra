import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(request: NextRequest) {
  try {
    const db = await prisma
    const searchParams = request.nextUrl.searchParams
    const areaId = searchParams.get("areaId")
    const type = searchParams.get("type")
    const upcoming = searchParams.get("upcoming") === "true"

    const where: Record<string, unknown> = {}
    if (areaId) where.locationId = areaId
    if (type) where.eventType = type
    if (upcoming) where.startTime = { gte: new Date() }

    const events = await db.event.findMany({
      where,
      include: {
        location: true,
        coordinator: { select: { id: true, name: true, email: true } },
      },
      orderBy: { startTime: "asc" },
    })

    return NextResponse.json(events)
  } catch (error) {
    console.error("Error fetching events:", error)
    return NextResponse.json({ error: "Failed to fetch events" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const db = await prisma
    const body = await request.json()
    const { title, description, eventType, startTime, endTime, locationId, coordinatorId, notes } = body

    const event = await db.event.create({
      data: {
        title, description, eventType,
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        locationId: locationId || null,
        coordinatorId: coordinatorId || null,
        notes,
      },
      include: {
        location: true,
        coordinator: { select: { id: true, name: true, email: true } },
      },
    })

    return NextResponse.json(event, { status: 201 })
  } catch (error) {
    console.error("Error creating event:", error)
    return NextResponse.json({ error: "Failed to create event" }, { status: 500 })
  }
}
