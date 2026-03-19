import { NextRequest, NextResponse } from 'next/server'
import { scrapeCourts } from '@/lib/court-scraper'

export const maxDuration = 300

export async function POST(req: NextRequest) {
  // Verify CRON_SECRET
  const secret = req.headers.get('x-api-key')
  if (secret !== process.env.CRON_SECRET) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    )
  }

  try {
    const result = await scrapeCourts()
    return NextResponse.json(result)
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Unknown error'
    return NextResponse.json(
      { error: errorMsg },
      { status: 500 }
    )
  }
}
