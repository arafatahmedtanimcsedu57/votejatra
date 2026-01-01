import { PrismaClient } from '@prisma/client'
import { PrismaLibSql } from '@prisma/adapter-libsql'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

const libsqlAdapter = new PrismaLibSql({
  url: process.env.DATABASE_URL || 'file:./dev.db',
})

function createPrismaClient(): PrismaClient {
  return new PrismaClient({ adapter: libsqlAdapter })
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
