import puppeteer from 'puppeteer'
import { PrismaClient } from '@prisma/client'
import { logEvent } from './logger'

const prisma = new PrismaClient()

interface ScrapedCase {
  caseNumber: string
  caseType: string
  county: string
  courtDivision: string
  judgeName?: string
  plaintiffName: string
  defendantName?: string
  propertyAddress?: string
  orderDate: Date
  publicationDeadline: Date
  insertionsRequired: number
}

const CASE_TYPE_MAP: { [key: string]: string } = {
  'F': 'FORECLOSURE',
  'P': 'PROBATE',
  'FD': 'DIVORCE',
  'FO': 'FAMILY_OTHER',
  'DC': 'DIVORCE',
  'C': 'CIVIL',
  'L': 'CIVIL',
  'CP': 'QUIET_TITLE',
}

const KEYWORDS = [
  'publication',
  'newspaper',
  'notice by publication',
  'general circulation',
  'published',
  'notice',
]

export async function scrapeCourts() {
  let browser
  try {
    browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    })

    const page = await browser.newPage()
    await page.goto('https://ecourts.njcourts.gov/public/', {
      waitUntil: 'networkidle2',
      timeout: 30000,
    })

    const cases = await searchCases(page)
    
    let newCases = 0
    for (const courtCase of cases) {
      const existing = await prisma.courtOrder.findUnique({
        where: { caseNumber: courtCase.caseNumber },
      })

      if (!existing) {
        const created = await prisma.courtOrder.create({
          data: {
            ...courtCase,
            status: 'DETECTED',
          },
        })
        
        await logEvent('CASE_DETECTED', 'INFO', 
          `New case detected: ${courtCase.caseNumber}`, 
          { caseNumber: courtCase.caseNumber, caseType: courtCase.caseType }
        )
        newCases++
      }
    }

    await logEvent('SCRAPE_COMPLETE', 'INFO', 
      `Scrape completed: ${newCases} new cases found`, 
      { newCasesFound: newCases, totalScanned: cases.length }
    )

    return {
      success: true,
      newCasesFound: newCases,
      totalScanned: cases.length,
    }
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Unknown error'
    await logEvent('SCRAPE_ERROR', 'ERROR', `Court scraper failed: ${errorMsg}`, {})
    throw error
  } finally {
    if (browser) await browser.close()
  }
}

async function searchCases(page: any): Promise<ScrapedCase[]> {
  const cases: ScrapedCase[] = []

  // This would connect to the actual NJ courts search form
  // For now, returning empty array as placeholder
  // In production, this would:
  // 1. Fill search form with keywords
  // 2. Filter by case types (F, P, FD, FO, DC, C, L, CP)
  // 3. Extract case details from results
  // 4. Click through to full case records
  // 5. Parse court documents for publication deadlines

  return cases
}

export async function getScraperStats() {
  const lastLog = await prisma.systemLog.findFirst({
    where: { event: 'SCRAPE_COMPLETE' },
    orderBy: { createdAt: 'desc' },
  })

  const detectedToday = await prisma.courtOrder.count({
    where: {
      status: 'DETECTED',
      createdAt: {
        gte: new Date(new Date().setHours(0, 0, 0, 0)),
      },
    },
  })

  return {
    lastScraperRun: lastLog?.createdAt || null,
    detectedToday,
  }
}
