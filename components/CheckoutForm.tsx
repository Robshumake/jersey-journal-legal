'use client'

import { useState } from 'react'
import {
  CardElement,
  useElements,
  useStripe,
} from '@stripe/react-stripe-js'

export default function CheckoutForm({
  caseId,
  amount,
  email,
}: {
  caseId: string
  amount: number
  email: string
}) {
  const stripe = useStripe()
  const elements = useElements()

  const [error, setError] = useState<string | null>(null)
  const [processing, setProcessing] = useState(false)
  const [succeeded, setSucceeded] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!stripe || !elements) {
      return
    }

    setProcessing(true)

    try {
      // Create payment intent
      const response = await fetch('/api/stripe/create-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: amount * 100, // Convert to cents
          caseId,
          email,
        }),
      })

      const { clientSecret } = await response.json()

      // Confirm payment
      const result = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: elements.getElement(CardElement)!,
          billing_details: { email },
        },
      })

      if (result.error) {
        setError(result.error.message || 'Payment failed')
        setProcessing(false)
      } else {
        setError(null)
        setSucceeded(true)
        setProcessing(false)

        // Redirect to success page
        setTimeout(() => {
          window.location.href = `/success?caseId=${caseId}`
        }, 2000)
      }
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Payment failed'
      setError(errorMsg)
      setProcessing(false)
    }
  }

  if (succeeded) {
    return (
      <div className="text-center p-6 bg-green-50 rounded-lg">
        <p className="text-green-700 font-bold">✓ Payment successful!</p>
        <p className="text-gray-600 text-sm mt-2">
          Redirecting to confirmation page...
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-2">Card Details</label>
        <div className="border border-gray-300 rounded-lg p-4 bg-white">
          <CardElement
            options={{
              style: {
                base: {
                  fontSize: '16px',
                  color: '#424770',
                  '::placeholder': {
                    color: '#aab7c4',
                  },
                },
                invalid: {
                  color: '#9e2146',
                },
              },
            }}
          />
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      <button
        type="submit"
        disabled={!stripe || processing}
        className={`w-full py-3 rounded-lg font-bold text-white transition ${
          processing
            ? 'bg-gray-400 cursor-not-allowed'
            : 'bg-jersey-dark hover:bg-gray-800'
        }`}
      >
        {processing ? 'Processing...' : `Pay $${amount}.00`}
      </button>

      <p className="text-xs text-gray-600 text-center">
        Your payment information is secure and encrypted.
      </p>
    </form>
  )
}
