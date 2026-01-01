import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const db = await prisma
    const { id } = await params
    const event = await db.event.findUnique({
      where: { id },
      include: {
        location: true,
        coordinator: { select: { id: true, name: true, email: true } },
      },
    })
    if (!event) return NextResponse.json({ error: "Event not found" }, { status: 404 })
    return NextResponse.json(event)
  } catch (error) {
    console.error("Error fetching event:", error)
    return NextResponse.json({ error: "Failed to fetch event" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const db = await prisma
    const { id } = await params
    const body = await request.json()
    const { title, description, eventType, startTime, endTime, locationId, coordinatorId, notes } = body

    const event = await db.event.update({
      where: { id },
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
    return NextResponse.json(event)
  } catch (error) {
    console.error("Error updating event:", error)
    return NextResponse.json({ error: "Failed to update event" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const db = await prisma
    const { id } = await params
    await db.event.delete({ where: { id } })
    return NextResponse.json({ message: "Event deleted successfully" })
  } catch (error) {
    console.error("Error deleting event:", error)
    return NextResponse.json({ error: "Failed to delete event" }, { status: 500 })
  }
}
