import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const db = await prisma
    const constituencies = await db.constituency.findMany({
      include: { children: { include: { children: true } }, parent: true },
      where: { parentId: null },
      orderBy: { name: "asc" },
    })
    return NextResponse.json(constituencies)
  } catch (error) {
    console.error("Error fetching constituencies:", error)
    return NextResponse.json({ error: "Failed to fetch constituencies" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const db = await prisma
    const body = await request.json()
    const { name, parentId } = body

    const constituency = await db.constituency.create({
      data: { name, parentId: parentId || null },
      include: { parent: true, children: true },
    })
    return NextResponse.json(constituency, { status: 201 })
  } catch (error) {
    console.error("Error creating constituency:", error)
    return NextResponse.json({ error: "Failed to create constituency" }, { status: 500 })
  }
}
