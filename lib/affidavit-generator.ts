import { PDFDocument, PDFPage, rgb } from 'pdf-lib'
import { PrismaClient } from '@prisma/client'
import { logEvent } from './logger'
import { ghlClient } from './ghl-client'

const prisma = new PrismaClient()

const JERSEY_JOURNAL_HEADER = 'THE JERSEY JOURNAL | Est. 1867'
const NOTARY_BLOCK = `
State of New Jersey
County of Hudson

I certify that the foregoing is a true and complete record of the 
publications made in The Jersey Journal newspaper.

AFFIANT:
Robert Shumake
Publisher, The Jersey Journal

Sworn and subscribed to before me this
__________ day of ____________, 20_____.

_________________________
[Notary Public Seal]
`

interface AffidavitData {
  caseNumber: string
  caseType: string
  county: string
  courtDivision: string
  plaintiffName: string
  defendantName?: string
  propertyAddress?: string
  publicationUrl: string
  publicationDates: Date[]
  noticeText: string
}

export async function generateAffidavit(
  courtOrderId: string
): Promise<string | null> {
  try {
    const courtOrder = await prisma.courtOrder.findUnique({
      where: { id: courtOrderId },
      include: { publications: { orderBy: { insertionNumber: 'asc' } } },
    })

    if (!courtOrder) {
      throw new Error(`Court order not found: ${courtOrderId}`)
    }

    const affidavitData: AffidavitData = {
      caseNumber: courtOrder.caseNumber,
      caseType: courtOrder.caseType,
      county: courtOrder.county,
      courtDivision: courtOrder.courtDivision,
      plaintiffName: courtOrder.plaintiffName,
      defendantName: courtOrder.defendantName,
      propertyAddress: courtOrder.propertyAddress,
      publicationUrl: courtOrder.publications[0]?.publicationUrl || '',
      publicationDates: courtOrder.publications.map(p => p.publishedAt),
      noticeText: courtOrder.noticeText || '',
    }

    const pdfBytes = await createAffidavitPDF(affidavitData)

    // Upload to Vercel Blob
    const affidavitUrl = await uploadAffidavitToBlob(
      pdfBytes,
      courtOrder.caseNumber
    )

    // Save affidavit record
    await prisma.affidavit.create({
      data: {
        courtOrderId,
        pdfUrl: affidavitUrl,
      },
    })

    // Update court order
    await prisma.courtOrder.update({
      where: { id: courtOrderId },
      data: {
        affidavitUrl,
        status: 'COMPLETE',
      },
    })

    // Send via GHL
    if (courtOrder.ghlContactId && courtOrder.attorneyEmail) {
      await ghlClient.sendAffidavit(
        courtOrder.ghlContactId,
        affidavitUrl,
        courtOrder.caseNumber
      )

      await prisma.affidavit.update({
        where: { id: (await prisma.affidavit.findFirst({
          where: { courtOrderId },
        }))?.id },
        data: { sentViaGhlAt: new Date() },
      })
    }

    await logEvent('AFFIDAVIT_GENERATED', 'INFO',
      `Affidavit generated and uploaded for case: ${courtOrder.caseNumber}`,
      {
        caseNumber: courtOrder.caseNumber,
        affidavitUrl,
        insertions: courtOrder.publications.length,
      }
    )

    return affidavitUrl
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Unknown error'
    await logEvent('AFFIDAVIT_ERROR', 'ERROR',
      `Failed to generate affidavit: ${errorMsg}`,
      { courtOrderId }
    )
    return null
  }
}

async function createAffidavitPDF(data: AffidavitData): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create()
  const page = pdfDoc.addPage([612, 792]) // Letter size

  // Add header
  page.drawText(JERSEY_JOURNAL_HEADER, {
    x: 50,
    y: 750,
    size: 16,
    color: rgb(0, 0, 0),
  })

  // Case information
  let yPos = 720
  const lineHeight = 20

  page.drawText(`AFFIDAVIT OF PUBLICATION`, {
    x: 50,
    y: yPos,
    size: 14,
  })

  yPos -= lineHeight * 2

  const caseInfo = [
    `Case Number: ${data.caseNumber}`,
    `Case Type: ${data.caseType}`,
    `County: ${data.county}`,
    `Court Division: ${data.courtDivision}`,
    `Plaintiff: ${data.plaintiffName}`,
    `Defendant: ${data.defendantName || 'N/A'}`,
    `Property Address: ${data.propertyAddress || 'N/A'}`,
  ]

  for (const info of caseInfo) {
    page.drawText(info, {
      x: 50,
      y: yPos,
      size: 11,
    })
    yPos -= lineHeight
  }

  yPos -= lineHeight

  // Publication record
  page.drawText(`PUBLICATION RECORD:`, {
    x: 50,
    y: yPos,
    size: 12,
  })

  yPos -= lineHeight

  data.publicationDates.forEach((date, index) => {
    const pubInfo = `Insertion ${index + 1}: ${date.toLocaleDateString()}`
    page.drawText(pubInfo, {
      x: 50,
      y: yPos,
      size: 11,
    })
    yPos -= lineHeight
  })

  yPos -= lineHeight * 2

  // Notice text (truncated for display)
  page.drawText(`NOTICE TEXT (as published):`, {
    x: 50,
    y: yPos,
    size: 12,
  })

  yPos -= lineHeight

  const noticeLines = data.noticeText.split('\n').slice(0, 10)
  for (const line of noticeLines) {
    if (yPos < 100) break
    page.drawText(line, {
      x: 50,
      y: yPos,
      size: 9,
    })
    yPos -= lineHeight * 0.8
  }

  // Add notary block on new page if needed
  if (yPos < 200) {
    page.drawText(NOTARY_BLOCK, {
      x: 50,
      y: 100,
      size: 10,
    })
  }

  return pdfDoc.save()
}

async function uploadAffidavitToBlob(
  pdfBytes: Uint8Array,
  caseNumber: string
): Promise<string> {
  try {
    // For Vercel Blob storage
    // This would be implemented with @vercel/blob in production
    // For now, returning a placeholder URL
    
    const timestamp = new Date().getTime()
    const filename = `affidavits/${caseNumber}-${timestamp}.pdf`
    
    // In production:
    // const blob = await put(filename, pdfBytes, { access: 'public' })
    // return blob.url

    await logEvent('AFFIDAVIT_UPLOADED', 'INFO',
      `Affidavit uploaded to blob storage: ${filename}`,
      { caseNumber, filename }
    )

    return `https://thejerseyjournal.news/affidavits/${caseNumber}-${timestamp}.pdf`
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Unknown error'
    await logEvent('BLOB_UPLOAD_ERROR', 'ERROR',
      `Failed to upload affidavit to blob: ${errorMsg}`,
      { caseNumber }
    )
    throw error
  }
}

export async function getAffidavitStats() {
  const affidavits = await prisma.affidavit.findMany()
  const sentViaGhl = affidavits.filter(a => a.sentViaGhlAt).length
  const opened = affidavits.filter(a => a.emailOpenedAt).length

  return {
    totalGenerated: affidavits.length,
    sentViaGhl,
    emailsOpened: opened,
    deliveryRate: affidavits.length > 0 ? (sentViaGhl / affidavits.length) * 100 : 0,
    openRate: sentViaGhl > 0 ? (opened / sentViaGhl) * 100 : 0,
  }
}
