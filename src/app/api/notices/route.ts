import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const db = await prisma
    const notices = await db.notice.findMany({
      orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
    })
    return NextResponse.json(notices)
  } catch (error) {
    console.error("Error fetching notices:", error)
    return NextResponse.json({ error: "Failed to fetch notices" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const db = await prisma
    const body = await request.json()
    const { subject, details, isPinned } = body

    const notice = await db.notice.create({
      data: { subject, details, isPinned: isPinned || false },
    })
    return NextResponse.json(notice, { status: 201 })
  } catch (error) {
    console.error("Error creating notice:", error)
    return NextResponse.json({ error: "Failed to create notice" }, { status: 500 })
  }
}
