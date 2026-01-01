import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"

export async function GET(request: NextRequest) {
  try {
    const db = await prisma
    const searchParams = request.nextUrl.searchParams
    const search = searchParams.get("search")
    const roleId = searchParams.get("roleId")

    const where: Record<string, unknown> = {}
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { email: { contains: search } },
        { mobile: { contains: search } },
      ]
    }
    if (roleId) where.roleId = roleId

    const users = await db.user.findMany({
      where,
      include: { role: { select: { id: true, name: true } } },
      orderBy: { name: "asc" },
    })
    return NextResponse.json(users)
  } catch (error) {
    console.error("Error fetching people:", error)
    return NextResponse.json({ error: "Failed to fetch people" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const db = await prisma
    const body = await request.json()
    const { name, email, mobile, alternativeMobile, whatsapp, roleId, sendPassword } = body

    let password = null
    if (sendPassword && email) {
      const generatedPassword = Math.random().toString(36).slice(-8)
      password = await bcrypt.hash(generatedPassword, 10)
      console.log(`Generated password for ${email}: ${generatedPassword}`)
    }

    const user = await db.user.create({
      data: {
        name,
        email: email || null,
        mobile: mobile || null,
        alternativeMobile: alternativeMobile || null,
        whatsapp: whatsapp || null,
        roleId: roleId || null,
        password,
      },
      include: { role: { select: { id: true, name: true } } },
    })
    return NextResponse.json(user, { status: 201 })
  } catch (error) {
    console.error("Error creating user:", error)
    return NextResponse.json({ error: "Failed to create user" }, { status: 500 })
  }
}
