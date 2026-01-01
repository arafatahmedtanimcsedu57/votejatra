import { PrismaClient } from "@prisma/client"
import { PrismaLibSql } from "@prisma/adapter-libsql"
import bcrypt from "bcryptjs"

const adapter = new PrismaLibSql({
  url: process.env.DATABASE_URL || "file:./dev.db",
})

const prisma = new PrismaClient({ adapter })

async function main() {
  console.log("Seeding database...")

  // Create Admin Role
  const adminRole = await prisma.role.create({
    data: {
      name: "Admin",
      description: "Access to everything with delete and edit permissions",
      permissions: {
        create: [
          { module: "Events", canView: true, canCreate: true, canEdit: true, canDelete: true },
          { module: "Inventory", canView: true, canCreate: true, canEdit: true, canDelete: true },
          { module: "Team", canView: true, canCreate: true, canEdit: true, canDelete: true },
          { module: "Areas", canView: true, canCreate: true, canEdit: true, canDelete: true },
          { module: "Committee", canView: true, canCreate: true, canEdit: true, canDelete: true },
          { module: "Volunteers", canView: true, canCreate: true, canEdit: true, canDelete: true },
          { module: "Polling Agents", canView: true, canCreate: true, canEdit: true, canDelete: true },
          { module: "Roles", canView: true, canCreate: true, canEdit: true, canDelete: true },
          { module: "Reports", canView: true, canCreate: true, canEdit: true, canDelete: false },
        ],
      },
    },
  })

  console.log("Created Admin role:", adminRole.name)

  // Create Admin User
  const hashedPassword = await bcrypt.hash("admin123", 10)
  const adminUser = await prisma.user.create({
    data: {
      name: "Shamim",
      email: "shamim@votejatra.com",
      password: hashedPassword,
      mobile: "01717065584",
      whatsapp: "01717065584",
      roleId: adminRole.id,
    },
  })

  console.log("Created Admin user:", adminUser.email)

  // Create Constituencies
  const dhaka17 = await prisma.constituency.create({
    data: {
      name: "Dhaka 17",
      children: {
        create: [
          { name: "Ward 16" },
          { name: "Ward 17" },
          { name: "Ward 18" },
        ],
      },
    },
    include: { children: true },
  })

  console.log("Created Constituency:", dhaka17.name, "with", dhaka17.children.length, "wards")

  // Create Designations
  const designations = await prisma.designation.createMany({
    data: [
      { title: "President", weight: 100 },
      { title: "Vice President", weight: 90 },
      { title: "Secretary", weight: 80 },
      { title: "Joint Secretary", weight: 70 },
      { title: "Treasurer", weight: 60 },
      { title: "Executive Member", weight: 50 },
    ],
  })

  console.log("Created", designations.count, "designations")

  // Create Sample Inventory Items
  const inventoryItems = await prisma.inventoryItem.createMany({
    data: [
      {
        name: "Campaign Banners",
        description: "Large vinyl banners for campaign rallies",
        category: "Banners",
        unit: "pieces",
        quantity: 50,
        unitPrice: 500,
        storageLocation: "Warehouse A",
      },
      {
        name: "Pamphlets",
        description: "A5 size campaign pamphlets",
        category: "Print Materials",
        unit: "pieces",
        quantity: 10000,
        unitPrice: 2,
        storageLocation: "Warehouse B",
      },
      {
        name: "T-Shirts",
        description: "Campaign t-shirts with logo",
        category: "Clothing",
        unit: "pieces",
        quantity: 500,
        unitPrice: 150,
        storageLocation: "Warehouse A",
      },
    ],
  })

  console.log("Created", inventoryItems.count, "inventory items")

  // Create Sample Notice
  const notice = await prisma.notice.create({
    data: {
      subject: "Welcome to VoteJatra",
      details: "This is a sample notice. Welcome to the VoteJatra election management system!",
      isPinned: true,
    },
  })

  console.log("Created sample notice:", notice.subject)

  console.log("\n✅ Database seeded successfully!")
  console.log("\n📝 Login credentials:")
  console.log("   Email: shamim@votejatra.com")
  console.log("   Password: admin123")

  await prisma.$disconnect()
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
