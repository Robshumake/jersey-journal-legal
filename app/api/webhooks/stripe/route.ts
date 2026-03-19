import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { PrismaClient } from '@prisma/client'
import { publishNotice } from '@/lib/auto-publisher'
import { ghlClient } from '@/lib/ghl-client'
import { logEvent } from '@/lib/logger'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)
const prisma = new PrismaClient()

export async function POST(req: NextRequest) {
  const signature = req.headers.get('stripe-signature')

  if (!signature) {
    return NextResponse.json(
      { error: 'Missing signature' },
      { status: 400 }
    )
  }

  let event: Stripe.Event

  try {
    const body = await req.text()
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Unknown error'
    return NextResponse.json(
      { error: `Webhook error: ${errorMsg}` },
      { status: 400 }
    )
  }

  try {
    switch (event.type) {
      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent

        // Find court order by case number in metadata
        const caseId = paymentIntent.metadata?.caseId
        if (!caseId) {
          await logEvent('STRIPE_WEBHOOK_ERROR', 'ERROR',
            'No caseId in payment intent metadata',
            { paymentIntentId: paymentIntent.id }
          )
          break
        }

        // Update court order
        const courtOrder = await prisma.courtOrder.findUnique({
          where: { caseNumber: caseId },
        })

        if (courtOrder) {
          await prisma.courtOrder.update({
            where: { caseNumber: caseId },
            data: {
              status: 'PAID',
              stripePaymentIntentId: paymentIntent.id,
              amount: paymentIntent.amount / 100,
            },
          })

          // Update GHL contact
          if (courtOrder.ghlContactId) {
            await ghlClient.updateContact(courtOrder.ghlContactId, {
              stage: 'PAID',
              customFields: {
                paymentIntentId: paymentIntent.id,
                paidAt: new Date().toISOString(),
              },
            })
          }

          // Publish notice
          const published = await publishNotice(courtOrder.id)

          await logEvent('STRIPE_PAYMENT_SUCCESS', 'INFO',
            `Payment received and published: ${caseId}`,
            {
              paymentIntentId: paymentIntent.id,
              amount: paymentIntent.amount / 100,
              caseId,
              published,
            }
          )
        }
        break
      }

      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent
        const caseId = paymentIntent.metadata?.caseId

        await logEvent('STRIPE_PAYMENT_FAILED', 'WARN',
          `Payment failed: ${caseId}`,
          {
            paymentIntentId: paymentIntent.id,
            reason: paymentIntent.last_payment_error?.message,
          }
        )
        break
      }
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Unknown error'
    await logEvent('STRIPE_WEBHOOK_ERROR', 'ERROR',
      `Webhook processing error: ${errorMsg}`,
      { eventType: event.type }
    )
    return NextResponse.json(
      { error: errorMsg },
      { status: 500 }
    )
  }
}
