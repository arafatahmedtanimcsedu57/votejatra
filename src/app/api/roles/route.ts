import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

const MODULES = ["Events", "Inventory", "Team", "Areas", "Committee", "Volunteers", "Polling Agents", "Roles", "Reports"]

export async function GET() {
  try {
    const db = await prisma
    const roles = await db.role.findMany({
      include: { permissions: true, _count: { select: { users: true } } },
      orderBy: { name: "asc" },
    })
    return NextResponse.json(roles)
  } catch (error) {
    console.error("Error fetching roles:", error)
    return NextResponse.json({ error: "Failed to fetch roles" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const db = await prisma
    const body = await request.json()
    const { name, description, permissions } = body

    const role = await db.role.create({
      data: {
        name, description,
        permissions: {
          create: permissions || MODULES.map((module) => ({
            module, canView: false, canCreate: false, canEdit: false, canDelete: false,
          })),
        },
      },
      include: { permissions: true, _count: { select: { users: true } } },
    })
    return NextResponse.json(role, { status: 201 })
  } catch (error) {
    console.error("Error creating role:", error)
    return NextResponse.json({ error: "Failed to create role" }, { status: 500 })
  }
}
