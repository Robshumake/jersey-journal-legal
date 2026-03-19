import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { getScraperStats } from '@/lib/court-scraper'
import { getPublicationStats } from '@/lib/auto-publisher'
import { getAffidavitStats } from '@/lib/affidavit-generator'

const prisma = new PrismaClient()

export async function GET(req: NextRequest) {
  // TODO: Add admin auth check
  
  try {
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const thisWeek = new Date(today)
    thisWeek.setDate(thisWeek.getDate() - thisWeek.getDay())
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1)

    // Revenue stats
    const paidToday = await prisma.courtOrder.aggregate({
      where: {
        status: 'PAID',
        updatedAt: { gte: today },
      },
      _sum: { amount: true },
    })

    const paidThisWeek = await prisma.courtOrder.aggregate({
      where: {
        status: 'PAID',
        updatedAt: { gte: thisWeek },
      },
      _sum: { amount: true },
    })

    const paidThisMonth = await prisma.courtOrder.aggregate({
      where: {
        status: 'PAID',
        updatedAt: { gte: thisMonth },
      },
      _sum: { amount: true },
    })

    const paidTotal = await prisma.courtOrder.aggregate({
      where: { status: { in: ['PAID', 'PUBLISHING', 'COMPLETE'] } },
      _sum: { amount: true },
    })

    // Case stats
    const casesToday = await prisma.courtOrder.count({
      where: { createdAt: { gte: today } },
    })

    const caseComplete = await prisma.courtOrder.count({
      where: { status: 'COMPLETE' },
    })

    const casePublishing = await prisma.courtOrder.count({
      where: { status: 'PUBLISHING' },
    })

    // Payment stats
    const revenueByType = await prisma.courtOrder.groupBy({
      by: ['caseType'],
      where: { status: 'PAID' },
      _sum: { amount: true },
      _count: true,
    })

    // System stats
    const scraperStats = await getScraperStats()
    const pubStats = await getPublicationStats()
    const affidavitStats = await getAffidavitStats()

    const systemHealth = {
      lastScraperRun: scraperStats.lastScraperRun,
      detectedToday: scraperStats.detectedToday,
      emailsTriggered: affidavitStats.sentViaGhl,
      affidavitsSent: affidavitStats.totalGenerated,
      errors: await prisma.systemLog.count({
        where: {
          level: 'ERROR',
          createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
        },
      }),
    }

    return NextResponse.json({
      revenue: {
        today: paidToday._sum.amount || 0,
        thisWeek: paidThisWeek._sum.amount || 0,
        thisMonth: paidThisMonth._sum.amount || 0,
        total: paidTotal._sum.amount || 0,
      },
      cases: {
        detectedToday: casesToday,
        activePublishing: casePublishing,
        completed: caseComplete,
      },
      metrics: {
        avgValuePerCase: revenueByType.length > 0
          ? (paidTotal._sum.amount || 0) / revenueByType.reduce((sum, r) => sum + (r._count || 0), 0)
          : 0,
        conversionRate: casesToday > 0
          ? (casesToday > 0 ? (paidToday._sum.amount ? 1 : 0) : 0) * 100
          : 0,
      },
      revenueByType,
      publications: pubStats,
      affidavits: affidavitStats,
      systemHealth,
    })
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Unknown error'
    return NextResponse.json(
      { error: errorMsg },
      { status: 500 }
    )
  }
}
