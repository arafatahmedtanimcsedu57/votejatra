import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(request: NextRequest) {
  try {
    const db = await prisma
    const searchParams = request.nextUrl.searchParams
    const constituencyId = searchParams.get("constituencyId")

    const where: Record<string, unknown> = {}
    if (constituencyId) where.constituencyId = constituencyId

    const pollingCenters = await db.pollingCenter.findMany({
      where,
      include: { constituency: true },
      orderBy: { name: "asc" },
    })
    return NextResponse.json(pollingCenters)
  } catch (error) {
    console.error("Error fetching polling centers:", error)
    return NextResponse.json({ error: "Failed to fetch polling centers" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const db = await prisma
    const body = await request.json()
    const { name, address, constituencyId } = body

    const pollingCenter = await db.pollingCenter.create({
      data: { name, address, constituencyId },
      include: { constituency: true },
    })
    return NextResponse.json(pollingCenter, { status: 201 })
  } catch (error) {
    console.error("Error creating polling center:", error)
    return NextResponse.json({ error: "Failed to create polling center" }, { status: 500 })
  }
}
