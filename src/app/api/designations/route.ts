import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const db = await prisma
    const designations = await db.designation.findMany({ orderBy: { weight: "desc" } })
    return NextResponse.json(designations)
  } catch (error) {
    console.error("Error fetching designations:", error)
    return NextResponse.json({ error: "Failed to fetch designations" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const db = await prisma
    const body = await request.json()
    const { title, weight } = body

    const designation = await db.designation.create({ data: { title, weight: weight || 0 } })
    return NextResponse.json(designation, { status: 201 })
  } catch (error) {
    console.error("Error creating designation:", error)
    return NextResponse.json({ error: "Failed to create designation" }, { status: 500 })
  }
}
