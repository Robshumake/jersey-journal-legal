'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { PrismaClient } from '@prisma/client'

interface Notice {
  id: string
  caseNumber: string
  caseType: string
  county: string
  plaintiffName: string
  defendantName?: string
  orderDate: string
  status: string
}

export default function LegalNotices() {
  const [notices, setNotices] = useState<Notice[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // In production, fetch from /api/notices
    setLoading(false)
  }, [])

  const caseTypes = [
    'FORECLOSURE',
    'PROBATE',
    'DIVORCE',
    'NAME_CHANGE',
    'GUARDIANSHIP',
    'QUIET_TITLE',
    'ADOPTION',
    'EXPUNGEMENT',
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold mb-4">Legal Notices Archive</h1>
        <p className="text-gray-600">
          Search all published legal notices. Results are public record per New Jersey law.
        </p>
      </div>

      {/* Search and Filter */}
      <div className="bg-gray-50 p-6 rounded-lg space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Search by Case Number</label>
          <input
            type="text"
            placeholder="e.g., 2026-0001"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-jersey-gold focus:border-transparent"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">Filter by Case Type</label>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-jersey-gold focus:border-transparent"
          >
            <option value="">All Case Types</option>
            {caseTypes.map((type) => (
              <option key={type} value={type}>
                {type.replace(/_/g, ' ')}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Results */}
      <div>
        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-600">Loading notices...</p>
          </div>
        ) : notices.length === 0 ? (
          <div className="bg-gray-50 rounded-lg p-8 text-center">
            <p className="text-gray-600">No notices found. Check back soon.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {notices.map((notice) => (
              <div key={notice.id} className="jersey-notice">
                <Link href={`/legal-notices/${notice.caseNumber}`}>
                  <h3 className="text-lg font-bold hover:text-jersey-gold">
                    Case No. {notice.caseNumber}
                  </h3>
                </Link>
                <p className="text-gray-600 mt-2">
                  <strong>Type:</strong> {notice.caseType.replace(/_/g, ' ')} | 
                  <strong className="ml-4">County:</strong> {notice.county} | 
                  <strong className="ml-4">Status:</strong> <span className={`status-badge status-${notice.status.toLowerCase()}`}>{notice.status}</span>
                </p>
                <p className="text-gray-600">
                  <strong>Plaintiff:</strong> {notice.plaintiffName}
                  {notice.defendantName && <>, <strong>Defendant:</strong> {notice.defendantName}</>}
                </p>
                <p className="jersey-notice-meta">
                  Published: {new Date(notice.orderDate).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Info Box */}
      <div className="bg-blue-50 border-l-4 border-blue-400 p-6 rounded">
        <h3 className="font-bold mb-2">About These Notices</h3>
        <p className="text-gray-700">
          All legal notices are published in compliance with New Jersey Supreme Court orders
          and NJ Rules of Court. These notices are public record. For questions about a
          specific case, contact the court or the attorney listed in the notice.
        </p>
      </div>
    </div>
  )
}
