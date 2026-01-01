import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(request: NextRequest) {
  try {
    const db = await prisma
    const searchParams = request.nextUrl.searchParams
    const itemId = searchParams.get("itemId")
    const type = searchParams.get("type")

    const where: Record<string, unknown> = {}
    if (itemId) where.itemId = itemId
    if (type) where.type = type

    const history = await db.inventoryHistory.findMany({
      where,
      include: {
        item: { select: { id: true, name: true } },
        performedBy: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: "desc" },
    })
    return NextResponse.json(history)
  } catch (error) {
    console.error("Error fetching inventory history:", error)
    return NextResponse.json({ error: "Failed to fetch inventory history" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const db = await prisma
    const body = await request.json()
    const { itemId, type, quantity, notes, performedById } = body

    const history = await db.inventoryHistory.create({
      data: { itemId, type, quantity, notes, performedById: performedById || null },
    })

    const quantityChange = type === "in" ? quantity : -quantity
    await db.inventoryItem.update({
      where: { id: itemId },
      data: { quantity: { increment: quantityChange } },
    })
    return NextResponse.json(history, { status: 201 })
  } catch (error) {
    console.error("Error creating inventory history:", error)
    return NextResponse.json({ error: "Failed to create inventory history" }, { status: 500 })
  }
}
