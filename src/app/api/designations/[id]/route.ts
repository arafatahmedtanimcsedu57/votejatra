import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const db = await prisma
    const { id } = await params
    const body = await request.json()
    const { title, weight } = body

    const designation = await db.designation.update({ where: { id }, data: { title, weight } })
    return NextResponse.json(designation)
  } catch (error) {
    console.error("Error updating designation:", error)
    return NextResponse.json({ error: "Failed to update designation" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const db = await prisma
    const { id } = await params
    await db.designation.delete({ where: { id } })
    return NextResponse.json({ message: "Designation deleted successfully" })
  } catch (error) {
    console.error("Error deleting designation:", error)
    return NextResponse.json({ error: "Failed to delete designation" }, { status: 500 })
  }
}
