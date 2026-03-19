'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

export default function NoticePage({
  params,
}: {
  params: { caseNumber: string }
}) {
  const [notice, setNotice] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // In production, fetch from /api/cases/{id}
    setLoading(false)
  }, [params.caseNumber])

  if (loading) {
    return <div className="text-center py-12">Loading...</div>
  }

  if (!notice) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold mb-4">Notice Not Found</h1>
        <p className="text-gray-600 mb-6">
          Case number {params.caseNumber} could not be found in our records.
        </p>
        <Link href="/legal-notices" className="btn-primary">
          Back to Search
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <Link href="/legal-notices" className="text-jersey-gold hover:underline">
          ← Back to All Notices
        </Link>
        <h1 className="text-4xl font-bold mt-4 mb-2">Case No. {params.caseNumber}</h1>
        <p className="text-gray-600">Published in The Jersey Journal</p>
      </div>

      {/* Case Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gray-50 p-6 rounded-lg">
          <h3 className="font-bold mb-4">Case Information</h3>
          <dl className="space-y-2">
            <div>
              <dt className="font-semibold text-gray-600">Case Type</dt>
              <dd>Foreclosure</dd>
            </div>
            <div>
              <dt className="font-semibold text-gray-600">County</dt>
              <dd>Hudson</dd>
            </div>
            <div>
              <dt className="font-semibold text-gray-600">Division</dt>
              <dd>Civil</dd>
            </div>
            <div>
              <dt className="font-semibold text-gray-600">Status</dt>
              <dd>
                <span className="status-badge status-publishing">Publishing</span>
              </dd>
            </div>
          </dl>
        </div>

        <div className="bg-gray-50 p-6 rounded-lg">
          <h3 className="font-bold mb-4">Publication Record</h3>
          <dl className="space-y-2">
            <div>
              <dt className="font-semibold text-gray-600">Total Insertions</dt>
              <dd>3</dd>
            </div>
            <div>
              <dt className="font-semibold text-gray-600">First Published</dt>
              <dd>{new Date().toLocaleDateString()}</dd>
            </div>
            <div>
              <dt className="font-semibold text-gray-600">Schedule</dt>
              <dd>
                <ul className="list-disc list-inside space-y-1">
                  <li>Insertion 1: Today</li>
                  <li>Insertion 2: 7 days</li>
                  <li>Insertion 3: 14 days</li>
                </ul>
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Parties Information */}
      <div className="bg-gray-50 p-6 rounded-lg">
        <h3 className="font-bold mb-4">Parties to the Action</h3>
        <dl className="space-y-4">
          <div>
            <dt className="font-semibold text-gray-600">Plaintiff</dt>
            <dd>JPMorgan Chase Bank, N.A.</dd>
          </div>
          <div>
            <dt className="font-semibold text-gray-600">Defendant</dt>
            <dd>John Doe, et al.</dd>
          </div>
          <div>
            <dt className="font-semibold text-gray-600">Attorney</dt>
            <dd>Jane Smith, Esq. | Law Firm Name | NJ Bar #123456</dd>
          </div>
        </dl>
      </div>

      {/* Notice Text */}
      <div className="legal-notice-container">
        <div className="legal-notice-header">
          <h1>THE JERSEY JOURNAL</h1>
          <p className="masthead">Est. 1867</p>
        </div>

        <h2 className="text-xl font-bold mb-4 text-center">NOTICE OF FORECLOSURE SALE BY PUBLICATION</h2>

        <p className="mb-4">
          TO THE ABOVE-NAMED DEFENDANT(S):
        </p>

        <p className="mb-4">
          PLEASE TAKE NOTICE that an action for foreclosure of a mortgage has been commenced in the
          Superior Court of New Jersey, Hudson County, under case number {params.caseNumber}.
        </p>

        <p className="mb-4">
          The property that is the subject of this foreclosure is located at:
          <br />
          <strong>123 Main Street, Jersey City, NJ 07302</strong>
        </p>

        <p className="mb-4">
          The Plaintiff in this action is <strong>JPMorgan Chase Bank, N.A.</strong>
        </p>

        <p className="mb-4">
          The Defendant(s) are <strong>as named in the complaint</strong>.
        </p>

        <p className="mb-4">
          This notice is being published by order of the Court dated {new Date().toLocaleDateString()}.
        </p>

        <p className="mb-4">
          All defendants and all persons against whom the foreclosure is sought are required to file an
          answer with the Superior Court within 35 days of the first publication of this notice.
        </p>

        <p className="mb-4 font-bold text-red-600">
          YOU ARE IN DANGER OF LOSING YOUR PROPERTY.
        </p>

        <p className="mb-4">
          If you cannot afford an attorney, you may qualify for free or low-cost legal assistance. Contact
          the New Jersey Courts' Lawyer Referral Service.
        </p>

        <p className="text-center mb-4">
          ___________________________<br />
          Honorable Judge [Name]<br />
          Superior Court, Civil Division
        </p>

        <p className="text-center text-sm text-gray-600">
          Published: {new Date().toLocaleDateString()}<br />
          Case No.: {params.caseNumber}
        </p>
      </div>

      {/* Affidavit Download */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-6">
        <h3 className="font-bold mb-2">Affidavit of Publication</h3>
        <p className="text-gray-600 mb-4">
          The official affidavit of publication is available to attorneys and interested parties.
        </p>
        <button className="btn-primary">
          Download Affidavit (PDF)
        </button>
      </div>

      {/* Verification */}
      <div className="bg-blue-50 border-l-4 border-blue-400 p-6 rounded">
        <h3 className="font-bold mb-2">Verification</h3>
        <p className="text-sm text-gray-700">
          This notice has been published in The Jersey Journal in compliance with court order.
          Publication is verified in our official records. For questions about publication or to
          verify publication status, contact The Jersey Journal at [phone] or [email].
        </p>
      </div>
    </div>
  )
}
