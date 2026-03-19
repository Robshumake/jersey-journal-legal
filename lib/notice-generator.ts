import { logEvent } from './logger'

const JERSEY_JOURNAL_MASTHEAD = `
╔════════════════════════════════════════════════════════════╗
║                    THE JERSEY JOURNAL                      ║
║                   Est. 1867 • Est. 1867                    ║
║              www.thejerseyjournal.news                     ║
╚════════════════════════════════════════════════════════════╝
`

interface NoticeData {
  caseNumber: string
  caseType: string
  county: string
  courtDivision: string
  judgeName?: string
  propertyAddress?: string
  plaintiffName: string
  defendantName?: string
  attorneyName?: string
  firmName?: string
  orderDate: Date
  publicationDeadline: Date
  insertionsRequired: number
}

const TEMPLATES: { [key: string]: (data: NoticeData) => string } = {
  FORECLOSURE: generateForeclosureNotice,
  PROBATE: generateProbateNotice,
  NAME_CHANGE: generateNameChangeNotice,
  DIVORCE: generateDivorceNotice,
  GUARDIANSHIP: generateGuardianshipNotice,
  QUIET_TITLE: generateQuietTitleNotice,
  DISSOLUTION: generateDissolutionNotice,
  ADOPTION: generateAdoptionNotice,
  EXPUNGEMENT: generateExpungementNotice,
  OTHER: generateGenericNotice,
}

export function generateNoticeText(data: NoticeData): string {
  const template = TEMPLATES[data.caseType] || TEMPLATES.OTHER
  return template(data)
}

function generateForeclosureNotice(data: NoticeData): string {
  return `${JERSEY_JOURNAL_MASTHEAD}

NOTICE OF FORECLOSURE SALE BY PUBLICATION

TO THE ABOVE-NAMED DEFENDANT(S):

PLEASE TAKE NOTICE that an action for foreclosure of a mortgage has been commenced in the Superior Court of New Jersey, ${data.county} County, under case number ${data.caseNumber}.

The property that is the subject of this foreclosure is located at:
${data.propertyAddress || 'Address to be determined'}

The Plaintiff in this action is ${data.plaintiffName}.

The Defendant(s) are ${data.defendantName || 'as named in the complaint'}.

This notice is being published by order of the Court dated ${data.orderDate.toLocaleDateString()}.

All defendants and all persons against whom the foreclosure is sought are required to file an answer with the Superior Court within 35 days of the first publication of this notice.

YOU ARE IN DANGER OF LOSING YOUR PROPERTY.

If you cannot afford an attorney, you may qualify for free or low-cost legal assistance. Contact the New Jersey Courts' Lawyer Referral Service.

Honorable ${data.judgeName || 'Judge [Name]'}
${data.courtDivision}

Published: ${new Date().toLocaleDateString()}
Case No.: ${data.caseNumber}

This notice has been published in The Jersey Journal as ordered by the Court.`
}

function generateProbateNotice(data: NoticeData): string {
  return `${JERSEY_JOURNAL_MASTHEAD}

NOTICE TO CREDITORS

TO THE CREDITORS OF THE ESTATE OF:

Take notice that the subscriber has been appointed administrator/executrix of the estate of [DECEDENT NAME] who died on [DATE OF DEATH].

Claims against the estate must be presented in writing to the estate representative at [ADDRESS] on or before [DEADLINE DATE].

Estate: Case No. ${data.caseNumber}
County of ${data.county}

This notice is published by order of the Court.

Published: ${new Date().toLocaleDateString()}

For more information, contact:
${data.attorneyName || 'Estate Administrator'}
${data.firmName || ''}
Phone: [Contact Number]`
}

function generateNameChangeNotice(data: NoticeData): string {
  return `${JERSEY_JOURNAL_MASTHEAD}

NOTICE OF APPLICATION FOR CHANGE OF NAME

NOTICE IS HEREBY GIVEN that [APPLICANT NAME] has filed an application for a change of name in the Superior Court of New Jersey, ${data.county} County, Case No. ${data.caseNumber}.

The applicant seeks to change his/her name from [CURRENT NAME] to [PROPOSED NAME].

Objections to this application, if any, should be filed within the time prescribed by law.

Case No.: ${data.caseNumber}
Court: Superior Court, ${data.county} County

Published: ${new Date().toLocaleDateString()}

For information, contact:
${data.attorneyName || 'Applicant'}
${data.firmName || ''}
Phone: [Contact Number]`
}

function generateDivorceNotice(data: NoticeData): string {
  return `${JERSEY_JOURNAL_MASTHEAD}

NOTICE OF DIVORCE ACTION

TO: [DEFENDANT NAME]

PLEASE TAKE NOTICE that an action for divorce has been filed against you in the Superior Court of New Jersey, Family Part, ${data.county} County, Case No. ${data.caseNumber}.

Plaintiff in this action is ${data.plaintiffName}.

You are required to file a response with the Court within 35 days of the first publication of this notice.

If you fail to respond, judgment may be rendered against you by default.

Court: Superior Court, Family Part
County: ${data.county}
Case No.: ${data.caseNumber}

Published: ${new Date().toLocaleDateString()}

Attorney for Plaintiff:
${data.attorneyName || 'Counsel'}
${data.firmName || ''}
Phone: [Contact Number]`
}

function generateGuardianshipNotice(data: NoticeData): string {
  return `${JERSEY_JOURNAL_MASTHEAD}

NOTICE OF APPLICATION FOR GUARDIANSHIP

NOTICE IS HEREBY GIVEN that an application has been filed in the Superior Court of New Jersey for the appointment of a guardian for [WARD NAME], Case No. ${data.caseNumber}.

The application will be heard by the Court on [HEARING DATE] or as soon thereafter as the matter can be heard.

Any person having an interest in the welfare of the proposed ward may appear and be heard.

County: ${data.county}
Case No.: ${data.caseNumber}

Published: ${new Date().toLocaleDateString()}

For further information, contact:
${data.attorneyName || 'Applicant'}
${data.firmName || ''}
Phone: [Contact Number]`
}

function generateQuietTitleNotice(data: NoticeData): string {
  return `${JERSEY_JOURNAL_MASTHEAD}

NOTICE TO QUIET TITLE

NOTICE IS HEREBY GIVEN that an action to quiet title to real property has been commenced in the Superior Court of New Jersey, ${data.county} County, Case No. ${data.caseNumber}.

The property affected by this action is located at:
${data.propertyAddress || 'Property address to be determined'}

The Plaintiff seeks to establish his/her title to said property.

Defendants and all persons claiming any right or interest in the property are required to file a response with the Court within 35 days of the first publication of this notice.

Court: Superior Court, ${data.county} County
Case No.: ${data.caseNumber}

Published: ${new Date().toLocaleDateString()}

Attorney for Plaintiff:
${data.attorneyName || 'Counsel'}
${data.firmName || ''}
Phone: [Contact Number]`
}

function generateDissolutionNotice(data: NoticeData): string {
  return `${JERSEY_JOURNAL_MASTHEAD}

NOTICE OF DISSOLUTION OF PARTNERSHIP

NOTICE IS HEREBY GIVEN that the partnership of [PARTNERSHIP NAME] operating as [DBA], Case No. ${data.caseNumber}, has been dissolved effective [DISSOLUTION DATE].

All creditors and claimants against the partnership are notified to present their claims to:
[LIQUIDATING PARTNER NAME AND ADDRESS]

All debts of the partnership will be paid and discharged from partnership assets.

Case No.: ${data.caseNumber}

Published: ${new Date().toLocaleDateString()}

Liquidating Partner:
${data.attorneyName || 'Partner'}
${data.firmName || ''}
Phone: [Contact Number]`
}

function generateAdoptionNotice(data: NoticeData): string {
  return `${JERSEY_JOURNAL_MASTHEAD}

NOTICE OF ADOPTION PROCEEDING

NOTICE IS HEREBY GIVEN that a petition for adoption has been filed in the Superior Court of New Jersey, ${data.county} County, Case No. ${data.caseNumber}.

Any person having an interest in this matter or any objections to the adoption may appear and be heard by the Court.

The Court will hear this matter on [HEARING DATE] or as soon thereafter as it can be heard.

Court: Superior Court, ${data.county} County
Case No.: ${data.caseNumber}

Published: ${new Date().toLocaleDateString()}

For information, contact:
${data.attorneyName || 'Petitioner'}
${data.firmName || ''}
Phone: [Contact Number]`
}

function generateExpungementNotice(data: NoticeData): string {
  return `${JERSEY_JOURNAL_MASTHEAD}

NOTICE OF MOTION FOR EXPUNGEMENT

NOTICE IS HEREBY GIVEN that [PETITIONER NAME] has filed a motion to expunge criminal records, Case No. ${data.caseNumber}, in the Superior Court of New Jersey, ${data.county} County.

The Court will hear arguments on [HEARING DATE] or as soon thereafter as the matter can be heard.

Any person having an objection to this motion may file a response with the Court.

Court: Superior Court, ${data.county} County
Case No.: ${data.caseNumber}

Published: ${new Date().toLocaleDateString()}

For information, contact:
${data.attorneyName || 'Attorney for Petitioner'}
${data.firmName || ''}
Phone: [Contact Number]`
}

function generateGenericNotice(data: NoticeData): string {
  return `${JERSEY_JOURNAL_MASTHEAD}

LEGAL NOTICE

CASE NO.: ${data.caseNumber}
CASE TYPE: ${data.caseType}
COUNTY: ${data.county}

TO THE PARTIES AND ALL INTERESTED PERSONS:

PLEASE TAKE NOTICE that a legal proceeding has been commenced in the Superior Court of New Jersey.

Parties to this action are ${data.plaintiffName} and ${data.defendantName || 'others as named in the complaint'}.

All interested parties are required to respond within 35 days of the first publication of this notice or such time as may be prescribed by law.

For further information, contact the Court or the attorney for the plaintiff:

${data.attorneyName || 'Counsel'}
${data.firmName || ''}
Phone: [Contact Number]

Published: ${new Date().toLocaleDateString()}

This notice is published in The Jersey Journal as ordered by the Court.`
}

export async function validateNoticeText(text: string): Promise<boolean> {
  const requiredElements = [
    'JERSEY JOURNAL',
    'Case No.',
    'days',
    'court',
    'published',
  ]

  const hasAllElements = requiredElements.every(element =>
    text.toUpperCase().includes(element.toUpperCase())
  )

  if (!hasAllElements) {
    await logEvent('NOTICE_VALIDATION_FAILED', 'WARN',
      'Generated notice missing required elements',
      { missingElements: requiredElements }
    )
  }

  return hasAllElements
}
