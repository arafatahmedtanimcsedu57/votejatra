import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const db = await prisma
    const { id } = await params
    const body = await request.json()
    const { name, description, permissions } = body

    await db.role.update({ where: { id }, data: { name, description } })

    if (permissions && Array.isArray(permissions)) {
      for (const perm of permissions) {
        await db.permission.upsert({
          where: { roleId_module: { roleId: id, module: perm.module } },
          update: { canView: perm.canView, canCreate: perm.canCreate, canEdit: perm.canEdit, canDelete: perm.canDelete },
          create: { roleId: id, module: perm.module, canView: perm.canView, canCreate: perm.canCreate, canEdit: perm.canEdit, canDelete: perm.canDelete },
        })
      }
    }

    const updatedRole = await db.role.findUnique({
      where: { id },
      include: { permissions: true, _count: { select: { users: true } } },
    })
    return NextResponse.json(updatedRole)
  } catch (error) {
    console.error("Error updating role:", error)
    return NextResponse.json({ error: "Failed to update role" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const db = await prisma
    const { id } = await params
    await db.role.delete({ where: { id } })
    return NextResponse.json({ message: "Role deleted successfully" })
  } catch (error) {
    console.error("Error deleting role:", error)
    return NextResponse.json({ error: "Failed to delete role" }, { status: 500 })
  }
}
