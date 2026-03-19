import { NextRequest, NextResponse } from 'next/server'
import { publishScheduledInsertions } from '@/lib/auto-publisher'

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
    const publishedCount = await publishScheduledInsertions()
    return NextResponse.json({
      success: true,
      publishedInsertions: publishedCount,
    })
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Unknown error'
    return NextResponse.json(
      { error: errorMsg },
      { status: 500 }
    )
  }
}
