import axios from 'axios'
import { logEvent } from './logger'

const GHL_API_URL = 'https://rest.gohighlevel.com'

interface GHLContactData {
  firstName: string
  lastName: string
  email?: string
  phone?: string
  companyName?: string
  customFields?: {
    [key: string]: string | number | boolean
  }
}

interface GHLUpdateData {
  stage?: string
  customFields?: {
    [key: string]: string | number | boolean
  }
}

class GHLClient {
  private apiKey: string
  private pipelineId: string
  private workflowId: string

  constructor() {
    this.apiKey = process.env.GHL_API_KEY || ''
    this.pipelineId = process.env.GHL_PIPELINE_ID || ''
    this.workflowId = process.env.GHL_WORKFLOW_ID || ''

    if (!this.apiKey || !this.pipelineId || !this.workflowId) {
      throw new Error('Missing GHL configuration')
    }
  }

  private getHeaders() {
    return {
      'Authorization': `Bearer ${this.apiKey}`,
      'Content-Type': 'application/json',
    }
  }

  async createContact(data: GHLContactData): Promise<string | null> {
    try {
      const response = await axios.post(
        `${GHL_API_URL}/v1/contacts/`,
        {
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          phone: data.phone,
          companyName: data.companyName,
          pipelineId: this.pipelineId,
          customFields: data.customFields || {},
        },
        { headers: this.getHeaders(), timeout: 10000 }
      )

      const contactId = response.data?.contact?.id

      if (contactId) {
        await logEvent('GHL_CONTACT_CREATED', 'INFO',
          `GHL contact created: ${contactId}`,
          { contactId, email: data.email }
        )

        // Trigger workflow
        await this.triggerWorkflow(contactId, data.customFields)
      }

      return contactId || null
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error'
      await logEvent('GHL_CONTACT_ERROR', 'ERROR',
        `Failed to create GHL contact: ${errorMsg}`,
        { email: data.email }
      )
      throw error
    }
  }

  async updateContact(contactId: string, data: GHLUpdateData): Promise<boolean> {
    try {
      await axios.put(
        `${GHL_API_URL}/v1/contacts/${contactId}`,
        {
          stage: data.stage,
          customFields: data.customFields || {},
        },
        { headers: this.getHeaders(), timeout: 10000 }
      )

      await logEvent('GHL_CONTACT_UPDATED', 'INFO',
        `GHL contact updated: ${contactId}`,
        { contactId, stage: data.stage }
      )

      return true
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error'
      await logEvent('GHL_UPDATE_ERROR', 'ERROR',
        `Failed to update GHL contact: ${errorMsg}`,
        { contactId }
      )
      return false
    }
  }

  async triggerWorkflow(
    contactId: string,
    customFields?: { [key: string]: string | number | boolean }
  ): Promise<boolean> {
    try {
      await axios.post(
        `${GHL_API_URL}/v1/workflows/${this.workflowId}/trigger`,
        {
          contactId,
          data: customFields || {},
        },
        { headers: this.getHeaders(), timeout: 10000 }
      )

      await logEvent('GHL_WORKFLOW_TRIGGERED', 'INFO',
        `Workflow triggered for contact: ${contactId}`,
        { contactId, workflowId: this.workflowId }
      )

      return true
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error'
      await logEvent('GHL_WORKFLOW_ERROR', 'ERROR',
        `Failed to trigger workflow: ${errorMsg}`,
        { contactId }
      )
      return false
    }
  }

  async sendAffidavit(
    contactId: string,
    affidavitUrl: string,
    caseNumber: string
  ): Promise<boolean> {
    try {
      // Send via GHL workflow/email
      await axios.post(
        `${GHL_API_URL}/v1/contacts/${contactId}/emails/send`,
        {
          templateId: process.env.GHL_AFFIDAVIT_EMAIL_TEMPLATE_ID,
          customFields: {
            affidavitUrl,
            caseNumber,
          },
        },
        { headers: this.getHeaders(), timeout: 10000 }
      )

      await logEvent('GHL_AFFIDAVIT_SENT', 'INFO',
        `Affidavit sent via GHL for case: ${caseNumber}`,
        { contactId, caseNumber }
      )

      return true
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error'
      await logEvent('GHL_AFFIDAVIT_ERROR', 'ERROR',
        `Failed to send affidavit: ${errorMsg}`,
        { contactId, caseNumber }
      )
      return false
    }
  }
}

export const ghlClient = new GHLClient()

export async function createGHLContact(
  attorneyName: string,
  attorneyEmail: string,
  attorneyPhone: string,
  firmName: string,
  caseNumber: string,
  caseType: string,
  county: string,
  propertyAddress: string,
  deadline: Date,
  insertions: number,
  amount: number,
  noticeText: string
): Promise<string | null> {
  const [firstName, ...lastNameParts] = attorneyName.split(' ')
  const lastName = lastNameParts.join(' ') || 'Attorney'

  return ghlClient.createContact({
    firstName,
    lastName,
    email: attorneyEmail,
    phone: attorneyPhone,
    companyName: firmName,
    customFields: {
      caseNumber,
      caseType,
      county,
      propertyAddress,
      deadline: deadline.toISOString(),
      insertions,
      amount,
      noticeText,
    },
  })
}
