import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function logEvent(
  event: string,
  level: 'INFO' | 'WARN' | 'ERROR',
  message: string,
  metadata?: any
): Promise<void> {
  try {
    await prisma.systemLog.create({
      data: {
        event,
        level,
        message,
        metadata: metadata ? JSON.stringify(metadata) : undefined,
      },
    })

    // Also log to console
    const timestamp = new Date().toISOString()
    const logMessage = `[${timestamp}] [${level}] ${event}: ${message}`
    
    if (metadata) {
      console.log(logMessage, metadata)
    } else {
      console.log(logMessage)
    }
  } catch (error) {
    // Fallback to console if database logging fails
    console.error('Logging error:', error)
  }
}

export async function getSystemLogs(
  event?: string,
  level?: string,
  limit: number = 100
) {
  const where: any = {}
  if (event) where.event = event
  if (level) where.level = level

  return prisma.systemLog.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: limit,
  })
}

export async function clearOldLogs(daysOld: number = 30): Promise<number> {
  const cutoffDate = new Date()
  cutoffDate.setDate(cutoffDate.getDate() - daysOld)

  const result = await prisma.systemLog.deleteMany({
    where: {
      createdAt: { lt: cutoffDate },
    },
  })

  return result.count
}
