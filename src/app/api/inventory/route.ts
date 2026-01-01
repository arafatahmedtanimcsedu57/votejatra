import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(request: NextRequest) {
  try {
    const db = await prisma
    const searchParams = request.nextUrl.searchParams
    const search = searchParams.get("search")
    const category = searchParams.get("category")

    const where: Record<string, unknown> = {}
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
      ]
    }
    if (category) where.category = category

    const items = await db.inventoryItem.findMany({
      where,
      orderBy: { updatedAt: "desc" },
    })
    return NextResponse.json(items)
  } catch (error) {
    console.error("Error fetching inventory:", error)
    return NextResponse.json({ error: "Failed to fetch inventory" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const db = await prisma
    const body = await request.json()
    const { name, description, category, unit, quantity, unitPrice, storageLocation, photoUrl } = body

    const item = await db.inventoryItem.create({
      data: {
        name, description, category, unit,
        quantity: quantity || 0,
        unitPrice: unitPrice || null,
        storageLocation, photoUrl,
      },
    })

    if (quantity > 0) {
      await db.inventoryHistory.create({
        data: { itemId: item.id, type: "in", quantity, notes: "Initial stock" },
      })
    }
    return NextResponse.json(item, { status: 201 })
  } catch (error) {
    console.error("Error creating inventory item:", error)
    return NextResponse.json({ error: "Failed to create inventory item" }, { status: 500 })
  }
}
