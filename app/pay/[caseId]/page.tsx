'use client'

import { useState, useEffect } from 'react'
import { loadStripe } from '@stripe/stripe-js'
import { Elements } from '@stripe/react-stripe-js'
import CheckoutForm from '@/components/CheckoutForm'

const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!
)

export default function PaymentPage({
  params,
  searchParams,
}: {
  params: { caseId: string }
  searchParams: { insertions?: string }
}) {
  const [caseData, setCaseData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [clientSecret, setClientSecret] = useState('')

  const insertions = parseInt(searchParams.insertions || '1')

  const pricing: { [key: number]: number } = {
    1: 149,
    2: 249,
    3: 299,
    4: 399,
  }

  const amount = pricing[insertions] || 299

  useEffect(() => {
    // In production, fetch from /api/cases/{caseId}
    // For demo purposes, create mock data
    setCaseData({
      caseNumber: params.caseId || 'CASE-2026-001',
      caseType: 'FORECLOSURE',
      county: 'Hudson',
      plaintiffName: 'JPMorgan Chase Bank',
      defendantName: 'John Doe',
      propertyAddress: '123 Main Street, Jersey City, NJ 07302',
      attorneyEmail: 'attorney@example.com',
    })
    setLoading(false)
  }, [params.caseId])

  if (loading) {
    return <div className="text-center py-12">Loading case details...</div>
  }

  if (!caseData) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold mb-4">Case Not Found</h1>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold mb-2">Publish Your Notice</h1>
        <p className="text-gray-600">Complete your publication order</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Case Summary */}
        <div className="space-y-6">
          <div className="bg-gray-50 p-6 rounded-lg">
            <h3 className="font-bold text-lg mb-4">Case Information</h3>
            <dl className="space-y-3">
              <div>
                <dt className="text-sm font-semibold text-gray-600">Case Number</dt>
                <dd className="font-mono">{caseData.caseNumber}</dd>
              </div>
              <div>
                <dt className="text-sm font-semibold text-gray-600">Case Type</dt>
                <dd>{caseData.caseType}</dd>
              </div>
              <div>
                <dt className="text-sm font-semibold text-gray-600">County</dt>
                <dd>{caseData.county}</dd>
              </div>
              <div>
                <dt className="text-sm font-semibold text-gray-600">Plaintiff</dt>
                <dd>{caseData.plaintiffName}</dd>
              </div>
              <div>
                <dt className="text-sm font-semibold text-gray-600">Property Address</dt>
                <dd>{caseData.propertyAddress}</dd>
              </div>
            </dl>
          </div>

          <div className="bg-blue-50 p-6 rounded-lg">
            <h3 className="font-bold text-lg mb-4">Publication Schedule</h3>
            <ul className="space-y-2">
              {Array.from({ length: insertions }).map((_, i) => (
                <li key={i} className="flex items-center gap-2">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-jersey-gold text-white flex items-center justify-center text-sm">
                    {i + 1}
                  </span>
                  <span>
                    {i === 0 ? 'Immediate publication' : `+${i * 7} days`}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-green-50 p-6 rounded-lg">
            <h3 className="font-bold text-lg mb-4">What You Get</h3>
            <ul className="space-y-2 text-sm">
              <li className="flex items-start gap-2">
                <span className="text-green-600 font-bold">✓</span>
                <span>Professional legal notice published in The Jersey Journal</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-600 font-bold">✓</span>
                <span>{insertions} publication{insertions > 1 ? 's' : ''} on schedule</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-600 font-bold">✓</span>
                <span>Official affidavit of publication (PDF)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-600 font-bold">✓</span>
                <span>Email notifications for each publication</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-600 font-bold">✓</span>
                <span>Public archive access with case verification</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Payment Form */}
        <div>
          <div className="bg-white border border-gray-200 rounded-lg p-6 sticky top-6">
            <h3 className="font-bold text-lg mb-6">Secure Payment</h3>

            {/* Price Summary */}
            <div className="mb-6 pb-6 border-b">
              <div className="flex justify-between mb-2">
                <span className="text-gray-600">
                  {insertions} publication{insertions > 1 ? 's' : ''}
                </span>
                <span>${amount}.00</span>
              </div>
              <div className="flex justify-between mb-4">
                <span className="text-gray-600">Processing fee</span>
                <span>$0.00</span>
              </div>
              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span className="text-jersey-gold">${amount}.00</span>
              </div>
            </div>

            {/* Stripe Elements Form */}
            <Elements stripe={stripePromise}>
              <CheckoutForm
                caseId={caseData.caseNumber}
                amount={amount}
                email={caseData.attorneyEmail}
              />
            </Elements>

            {/* Security Info */}
            <div className="mt-6 pt-6 border-t text-center text-sm text-gray-600">
              <p className="mb-2">🔒 Your payment is secure and encrypted</p>
              <p>Powered by Stripe | PCI DSS Compliant</p>
            </div>
          </div>
        </div>
      </div>

      {/* FAQ */}
      <div className="bg-gray-50 p-6 rounded-lg">
        <h3 className="font-bold text-lg mb-4">Common Questions</h3>
        <div className="space-y-4">
          <div>
            <h4 className="font-semibold mb-2">How long does publication take?</h4>
            <p className="text-gray-600">
              The first insertion publishes immediately upon payment confirmation. Subsequent
              insertions publish on schedule (weekly intervals by default).
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-2">What if I need to cancel?</h4>
            <p className="text-gray-600">
              Cancellations are available up to 24 hours before the next scheduled insertion.
              Contact our office at [phone] for assistance.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-2">When do I receive the affidavit?</h4>
            <p className="text-gray-600">
              The affidavit is generated and emailed within 24 hours of the final insertion.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
