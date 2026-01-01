import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const db = await prisma
    const constituencies = await db.constituency.findMany({
      include: { parent: true },
      orderBy: { name: "asc" },
    })
    return NextResponse.json(constituencies)
  } catch (error) {
    console.error("Error fetching all constituencies:", error)
    return NextResponse.json({ error: "Failed to fetch constituencies" }, { status: 500 })
  }
}
