import Link from 'next/link'

export default function Home() {
  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="text-center py-12">
        <h2 className="text-4xl font-bold mb-4">Jersey Journal Legal Notices</h2>
        <p className="text-xl text-gray-600 mb-8">
          Official court-ordered legal publications and notices for New Jersey courts.
        </p>
        <div className="flex justify-center gap-4">
          <Link href="/legal-notices" className="btn-primary">
            Search Legal Notices
          </Link>
          <Link href="/pay" className="btn-secondary">
            Publish a Notice
          </Link>
        </div>
      </section>

      {/* Info Sections */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="border-l-4 border-jersey-gold p-6">
          <h3 className="text-xl font-bold mb-2">Fast Publication</h3>
          <p className="text-gray-600">
            Get your legal notice published within 24 hours. Meet court deadlines with confidence.
          </p>
        </div>
        <div className="border-l-4 border-jersey-gold p-6">
          <h3 className="text-xl font-bold mb-2">Affidavits Included</h3>
          <p className="text-gray-600">
            Professional affidavits of publication delivered automatically to your email.
          </p>
        </div>
        <div className="border-l-4 border-jersey-gold p-6">
          <h3 className="text-xl font-bold mb-2">Court Certified</h3>
          <p className="text-gray-600">
            All publications meet New Jersey Supreme Court requirements and NJ Rules of Court.
          </p>
        </div>
      </section>

      {/* How It Works */}
      <section>
        <h2 className="text-3xl font-bold mb-8">How It Works</h2>
        <div className="space-y-4">
          <div className="flex gap-4">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-jersey-gold text-white flex items-center justify-center font-bold">1</div>
            <div>
              <h4 className="font-bold">Submit Your Case</h4>
              <p className="text-gray-600">Provide case details and court order information</p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-jersey-gold text-white flex items-center justify-center font-bold">2</div>
            <div>
              <h4 className="font-bold">Review & Approve</h4>
              <p className="text-gray-600">Check the generated notice text and publication schedule</p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-jersey-gold text-white flex items-center justify-center font-bold">3</div>
            <div>
              <h4 className="font-bold">Secure Payment</h4>
              <p className="text-gray-600">Pay via Stripe for your publication schedule</p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-jersey-gold text-white flex items-center justify-center font-bold">4</div>
            <div>
              <h4 className="font-bold">Auto-Publish</h4>
              <p className="text-gray-600">Notices publish immediately, with scheduled insertions automatic</p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-jersey-gold text-white flex items-center justify-center font-bold">5</div>
            <div>
              <h4 className="font-bold">Affidavit Delivered</h4>
              <p className="text-gray-600">Professional PDF affidavit sent to your email</p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section>
        <h2 className="text-3xl font-bold mb-8">Simple, Transparent Pricing</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="border border-gray-300 rounded-lg p-6 hover:shadow-lg transition">
            <h4 className="text-lg font-bold mb-2">1 Insertion</h4>
            <p className="price-tag mb-4">$149</p>
            <p className="text-gray-600 mb-4">Perfect for quick notices</p>
            <Link href="/pay?insertions=1" className="btn-primary w-full text-center block">
              Get Started
            </Link>
          </div>
          <div className="border border-jersey-gold border-2 rounded-lg p-6 shadow-lg">
            <h4 className="text-lg font-bold mb-2">2 Insertions</h4>
            <p className="price-tag mb-4">$249</p>
            <p className="text-gray-600 mb-4">Most common requirement</p>
            <Link href="/pay?insertions=2" className="btn-secondary w-full text-center block">
              Get Started
            </Link>
          </div>
          <div className="border border-gray-300 rounded-lg p-6 hover:shadow-lg transition">
            <h4 className="text-lg font-bold mb-2">3+ Insertions</h4>
            <p className="price-tag mb-4">$299+</p>
            <p className="text-gray-600 mb-4">Custom packages available</p>
            <Link href="/pay?insertions=3" className="btn-primary w-full text-center block">
              Get Quote
            </Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-jersey-dark text-white rounded-lg p-12 text-center">
        <h2 className="text-3xl font-bold mb-4">Ready to Publish?</h2>
        <p className="mb-6 text-lg">
          Publish your legal notice in minutes, not days.
        </p>
        <Link href="/pay" className="btn-secondary">
          Start Your Publication Now
        </Link>
      </section>
    </div>
  )
}
