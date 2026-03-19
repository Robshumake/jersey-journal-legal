import { PrismaClient } from '@prisma/client'
import { addDays, formatISO } from 'date-fns'
import { logEvent } from './logger'
import { ghlClient } from './ghl-client'

const prisma = new PrismaClient()

interface PublicationSchedule {
  insertionNumber: number
  scheduledDate: Date
}

export async function publishNotice(courtOrderId: string): Promise<boolean> {
  try {
    const courtOrder = await prisma.courtOrder.findUnique({
      where: { id: courtOrderId },
    })

    if (!courtOrder) {
      throw new Error(`Court order not found: ${courtOrderId}`)
    }

    // Create publication record
    const publication = await prisma.publication.create({
      data: {
        courtOrderId,
        insertionNumber: 1,
        publishedAt: new Date(),
        publicationUrl: `https://thejerseyjournal.news/legal-notices/${courtOrder.caseNumber}`,
      },
    })

    // Update court order status
    await prisma.courtOrder.update({
      where: { id: courtOrderId },
      data: { status: 'PUBLISHING' },
    })

    await logEvent('NOTICE_PUBLISHED', 'INFO',
      `Notice published for case: ${courtOrder.caseNumber}`,
      {
        caseNumber: courtOrder.caseNumber,
        insertionNumber: 1,
        publicationUrl: publication.publicationUrl,
      }
    )

    // Schedule future insertions if needed
    if (courtOrder.insertionsRequired > 1) {
      await scheduleInsertions(courtOrderId, courtOrder.insertionsRequired)
    }

    // Update GHL with publication info
    if (courtOrder.ghlContactId) {
      await ghlClient.updateContact(courtOrder.ghlContactId, {
        stage: 'PUBLISHING',
        customFields: {
          publicationUrl: publication.publicationUrl,
          firstInsertionDate: new Date().toISOString(),
        },
      })
    }

    return true
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Unknown error'
    await logEvent('PUBLICATION_ERROR', 'ERROR',
      `Failed to publish notice: ${errorMsg}`,
      { courtOrderId }
    )
    return false
  }
}

async function scheduleInsertions(
  courtOrderId: string,
  insertionsRequired: number
): Promise<void> {
  const schedule = generateInsertionSchedule(insertionsRequired)

  for (const insertion of schedule) {
    if (insertion.insertionNumber > 1) {
      // Store scheduled publication in a queue for cron job
      // In production, this would be a separate cron table or message queue
      await logEvent('INSERTION_SCHEDULED', 'INFO',
        `Insertion ${insertion.insertionNumber} scheduled for ${insertion.scheduledDate.toISOString()}`,
        {
          courtOrderId,
          insertionNumber: insertion.insertionNumber,
          scheduledDate: insertion.scheduledDate.toISOString(),
        }
      )
    }
  }
}

function generateInsertionSchedule(insertionsRequired: number): PublicationSchedule[] {
  const schedule: PublicationSchedule[] = []

  for (let i = 1; i <= insertionsRequired; i++) {
    const daysDelay = (i - 1) * 7 // 7 days between insertions
    schedule.push({
      insertionNumber: i,
      scheduledDate: addDays(new Date(), daysDelay),
    })
  }

  return schedule
}

export async function publishScheduledInsertions(): Promise<number> {
  try {
    const now = new Date()
    let publishedCount = 0

    // Get all court orders with multiple insertions
    const courtOrders = await prisma.courtOrder.findMany({
      where: { insertionsRequired: { gt: 1 } },
      include: { publications: true },
    })

    for (const order of courtOrders) {
      const publishedCount_val = order.publications.length
      
      // Check if next insertion is due
      if (publishedCount_val < order.insertionsRequired) {
        const lastPublication = order.publications.sort(
          (a, b) => b.insertionNumber - a.insertionNumber
        )[0]

        if (lastPublication) {
          const nextScheduledDate = addDays(
            lastPublication.publishedAt,
            7
          )

          if (nextScheduledDate <= now) {
            // Create next insertion
            await prisma.publication.create({
              data: {
                courtOrderId: order.id,
                insertionNumber: publishedCount_val + 1,
                publishedAt: new Date(),
                publicationUrl: `https://thejerseyjournal.news/legal-notices/${order.caseNumber}?insertion=${publishedCount_val + 1}`,
              },
            })

            publishedCount++

            await logEvent('SCHEDULED_INSERTION_PUBLISHED', 'INFO',
              `Insertion ${publishedCount_val + 1} published for case ${order.caseNumber}`,
              {
                caseNumber: order.caseNumber,
                insertionNumber: publishedCount_val + 1,
              }
            )

            // Check if all insertions complete
            if (publishedCount_val + 1 >= order.insertionsRequired) {
              await prisma.courtOrder.update({
                where: { id: order.id },
                data: { status: 'COMPLETE' },
              })

              if (order.ghlContactId) {
                await ghlClient.updateContact(order.ghlContactId, {
                  stage: 'COMPLETE',
                })
              }
            }
          }
        }
      }
    }

    await logEvent('SCHEDULED_INSERTION_BATCH', 'INFO',
      `Published ${publishedCount} scheduled insertions`,
      { count: publishedCount }
    )

    return publishedCount
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Unknown error'
    await logEvent('SCHEDULED_PUBLICATION_ERROR', 'ERROR',
      `Failed to publish scheduled insertions: ${errorMsg}`,
      {}
    )
    return 0
  }
}

export async function getPublicationStats() {
  const thisMonth = new Date()
  thisMonth.setDate(1)

  const publications = await prisma.publication.findMany({
    where: { publishedAt: { gte: thisMonth } },
  })

  const uniqueCases = new Set(publications.map(p => p.courtOrderId)).size

  return {
    thisMonthPublications: publications.length,
    uniqueCases,
    averageInsertionsPerCase:
      uniqueCases > 0 ? publications.length / uniqueCases : 0,
  }
}
