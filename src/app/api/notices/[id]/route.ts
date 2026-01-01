import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const db = await prisma
    const { id } = await params
    const body = await request.json()
    const { subject, details, isPinned } = body

    const notice = await db.notice.update({
      where: { id },
      data: { subject, details, isPinned },
    })
    return NextResponse.json(notice)
  } catch (error) {
    console.error("Error updating notice:", error)
    return NextResponse.json({ error: "Failed to update notice" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const db = await prisma
    const { id } = await params
    await db.notice.delete({ where: { id } })
    return NextResponse.json({ message: "Notice deleted successfully" })
  } catch (error) {
    console.error("Error deleting notice:", error)
    return NextResponse.json({ error: "Failed to delete notice" }, { status: 500 })
  }
}
