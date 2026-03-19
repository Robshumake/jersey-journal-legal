'use client'

import { useSearchParams } from 'next/navigation'
import Link from 'next/link'

export default function SuccessPage() {
  const searchParams = useSearchParams()
  const caseId = searchParams.get('caseId')

  return (
    <div className="max-w-2xl mx-auto space-y-8 py-12">
      <div className="text-center space-y-4">
        <div className="text-6xl">✓</div>
        <h1 className="text-4xl font-bold">Publication Confirmed!</h1>
        <p className="text-xl text-gray-600">
          Your legal notice has been successfully paid and scheduled for publication.
        </p>
      </div>

      <div className="bg-green-50 border border-green-200 rounded-lg p-8 space-y-4">
        <h2 className="text-2xl font-bold text-green-900">What Happens Next</h2>
        <ol className="space-y-3 text-green-900">
          <li className="flex gap-3">
            <span className="flex-shrink-0 w-8 h-8 rounded-full bg-green-200 flex items-center justify-center font-bold">1</span>
            <div>
              <p className="font-semibold">Immediate Publication</p>
              <p className="text-sm text-green-800">Your notice is now live in The Jersey Journal</p>
            </div>
          </li>
          <li className="flex gap-3">
            <span className="flex-shrink-0 w-8 h-8 rounded-full bg-green-200 flex items-center justify-center font-bold">2</span>
            <div>
              <p className="font-semibold">Confirmation Email</p>
              <p className="text-sm text-green-800">You'll receive a confirmation with publication details</p>
            </div>
          </li>
          <li className="flex gap-3">
            <span className="flex-shrink-0 w-8 h-8 rounded-full bg-green-200 flex items-center justify-center font-bold">3</span>
            <div>
              <p className="font-semibold">Scheduled Insertions</p>
              <p className="text-sm text-green-800">Additional insertions will publish on schedule</p>
            </div>
          </li>
          <li className="flex gap-3">
            <span className="flex-shrink-0 w-8 h-8 rounded-full bg-green-200 flex items-center justify-center font-bold">4</span>
            <div>
              <p className="font-semibold">Affidavit Delivery</p>
              <p className="text-sm text-green-800">Professional PDF affidavit sent after final insertion</p>
            </div>
          </li>
        </ol>
      </div>

      {caseId && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="font-bold mb-2">Case Reference</h3>
          <p className="font-mono text-center text-lg">{caseId}</p>
          <p className="text-sm text-gray-600 text-center mt-2">
            Save this case number for your records
          </p>
        </div>
      )}

      <div className="bg-white border border-gray-200 rounded-lg p-6 space-y-4">
        <h2 className="text-lg font-bold">Your Publication Details</h2>
        <dl className="space-y-3">
          <div>
            <dt className="text-sm font-semibold text-gray-600">Status</dt>
            <dd className="font-bold text-green-600">✓ Confirmed</dd>
          </div>
          <div>
            <dt className="text-sm font-semibold text-gray-600">Publication Date</dt>
            <dd>{new Date().toLocaleDateString()}</dd>
          </div>
          <div>
            <dt className="text-sm font-semibold text-gray-600">You Will Receive</dt>
            <dd className="list-disc list-inside space-y-1">
              <li>Confirmation email</li>
              <li>Publication verification</li>
              <li>Affidavit of publication (PDF)</li>
            </dd>
          </div>
        </dl>
      </div>

      <div className="space-y-3">
        <h2 className="text-lg font-bold">Next Steps</h2>
        <p className="text-gray-600">
          You can track your publication status at any time. Check your email for updates
          on your insertions and affidavit delivery.
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <Link href="/legal-notices" className="btn-primary text-center">
            View in Archive
          </Link>
          <Link href="/" className="btn-secondary text-center">
            Return to Home
          </Link>
        </div>
      </div>

      <div className="bg-gray-50 p-6 rounded-lg text-center text-sm text-gray-600">
        <p>Questions? Contact The Jersey Journal</p>
        <p className="mt-2">
          <strong>Email:</strong> legal@thejerseyjournal.news<br />
          <strong>Phone:</strong> (201) 555-0123
        </p>
      </div>
    </div>
  )
}
