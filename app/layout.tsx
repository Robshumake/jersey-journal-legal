import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'The Jersey Journal | Legal Notices',
  description: 'New Jersey legal notices and court publications',
  openGraph: {
    title: 'The Jersey Journal | Legal Notices',
    description: 'New Jersey legal notices and court publications',
    url: 'https://thejerseyjournal.news',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="bg-white text-gray-900 font-sans">
        <header className="bg-jersey-dark text-white py-4 border-b-4 border-jersey-gold">
          <div className="max-w-7xl mx-auto px-4">
            <h1 className="text-3xl font-bold">THE JERSEY JOURNAL</h1>
            <p className="text-jersey-gold">Est. 1867</p>
          </div>
        </header>
        <main className="max-w-7xl mx-auto px-4 py-8">
          {children}
        </main>
        <footer className="bg-jersey-dark text-white py-6 mt-12 border-t">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <p>&copy; {new Date().getFullYear()} The Jersey Journal. All rights reserved.</p>
            <p className="text-sm text-gray-400 mt-2">
              Published in compliance with New Jersey court orders for legal notice publication.
            </p>
          </div>
        </footer>
      </body>
    </html>
  )
}
