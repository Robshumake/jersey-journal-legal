'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface AdminStats {
  revenue: {
    today: number
    thisWeek: number
    thisMonth: number
    total: number
  }
  cases: {
    detectedToday: number
    activePublishing: number
    completed: number
  }
  metrics: {
    avgValuePerCase: number
    conversionRate: number
  }
  systemHealth: {
    lastScraperRun?: string
    detectedToday: number
    emailsTriggered: number
    affidavitsSent: number
    errors: number
  }
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [cases, setCases] = useState<any[]>([])

  useEffect(() => {
    fetchStats()
    // Fetch cases for Kanban
  }, [])

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/admin/stats')
      const data = await response.json()
      setStats(data)
    } catch (error) {
      console.error('Failed to fetch stats:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="text-center py-12">Loading dashboard...</div>
  }

  if (!stats) {
    return <div className="text-center py-12">Failed to load stats</div>
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold mb-2">Admin Dashboard</h1>
        <p className="text-gray-600">System health and performance metrics</p>
      </div>

      {/* Revenue Dashboard */}
      <section>
        <h2 className="text-2xl font-bold mb-4">Revenue</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-lg">
            <p className="text-green-600 text-sm font-semibold">TODAY</p>
            <p className="text-3xl font-bold mt-2">${stats.revenue.today.toFixed(2)}</p>
          </div>
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-lg">
            <p className="text-blue-600 text-sm font-semibold">THIS WEEK</p>
            <p className="text-3xl font-bold mt-2">${stats.revenue.thisWeek.toFixed(2)}</p>
          </div>
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-lg">
            <p className="text-purple-600 text-sm font-semibold">THIS MONTH</p>
            <p className="text-3xl font-bold mt-2">${stats.revenue.thisMonth.toFixed(2)}</p>
          </div>
          <div className="bg-gradient-to-br from-jersey-gold to-yellow-200 p-6 rounded-lg">
            <p className="text-gray-700 text-sm font-semibold">TOTAL</p>
            <p className="text-3xl font-bold mt-2">${stats.revenue.total.toFixed(2)}</p>
          </div>
        </div>
      </section>

      {/* Cases Pipeline */}
      <section>
        <h2 className="text-2xl font-bold mb-4">Cases Pipeline</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-6 rounded">
            <p className="text-yellow-700 text-sm font-semibold">DETECTED</p>
            <p className="text-4xl font-bold mt-2">{stats.cases.detectedToday}</p>
            <p className="text-sm text-gray-600 mt-2">Today</p>
          </div>
          <div className="bg-orange-50 border-l-4 border-orange-400 p-6 rounded">
            <p className="text-orange-700 text-sm font-semibold">PUBLISHING</p>
            <p className="text-4xl font-bold mt-2">{stats.cases.activePublishing}</p>
            <p className="text-sm text-gray-600 mt-2">Active</p>
          </div>
          <div className="bg-green-50 border-l-4 border-green-400 p-6 rounded">
            <p className="text-green-700 text-sm font-semibold">COMPLETED</p>
            <p className="text-4xl font-bold mt-2">{stats.cases.completed}</p>
            <p className="text-sm text-gray-600 mt-2">All time</p>
          </div>
        </div>
      </section>

      {/* Key Metrics */}
      <section>
        <h2 className="text-2xl font-bold mb-4">Key Metrics</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white border border-gray-200 p-6 rounded-lg">
            <p className="text-gray-600 text-sm">Average Value per Case</p>
            <p className="text-3xl font-bold mt-2 text-jersey-gold">
              ${stats.metrics.avgValuePerCase.toFixed(2)}
            </p>
          </div>
          <div className="bg-white border border-gray-200 p-6 rounded-lg">
            <p className="text-gray-600 text-sm">Conversion Rate (Today)</p>
            <p className="text-3xl font-bold mt-2 text-jersey-gold">
              {stats.metrics.conversionRate.toFixed(1)}%
            </p>
          </div>
        </div>
      </section>

      {/* System Health */}
      <section>
        <h2 className="text-2xl font-bold mb-4">System Health</h2>
        <div className="bg-white border border-gray-200 rounded-lg p-6 space-y-4">
          <div className="flex justify-between items-center pb-4 border-b">
            <span className="text-gray-600">Last Scraper Run</span>
            <span className="font-mono">
              {stats.systemHealth.lastScraperRun
                ? new Date(stats.systemHealth.lastScraperRun).toLocaleTimeString()
                : 'Never'}
            </span>
          </div>
          <div className="flex justify-between items-center pb-4 border-b">
            <span className="text-gray-600">Detected Today</span>
            <span className="font-bold">{stats.systemHealth.detectedToday} cases</span>
          </div>
          <div className="flex justify-between items-center pb-4 border-b">
            <span className="text-gray-600">Emails Triggered</span>
            <span className="font-bold">{stats.systemHealth.emailsTriggered}</span>
          </div>
          <div className="flex justify-between items-center pb-4 border-b">
            <span className="text-gray-600">Affidavits Sent</span>
            <span className="font-bold">{stats.systemHealth.affidavitsSent}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Errors (24h)</span>
            <span className={`font-bold ${stats.systemHealth.errors > 0 ? 'text-red-600' : 'text-green-600'}`}>
              {stats.systemHealth.errors}
            </span>
          </div>
        </div>
      </section>

      {/* Kanban Pipeline - Placeholder */}
      <section>
        <h2 className="text-2xl font-bold mb-4">Pipeline View</h2>
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
          {['DETECTED', 'NOTIFIED', 'OPENED', 'CLICKED', 'PAID', 'PUBLISHING', 'COMPLETE', 'LOST'].map((status) => (
            <div key={status} className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-bold text-sm text-gray-600 mb-4">{status}</h4>
              <div className="space-y-3 h-96 overflow-y-auto">
                {/* Cases would populate here */}
                <div className="text-xs text-gray-400 text-center py-12">
                  No cases
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Refresh */}
      <div className="flex justify-end">
        <button
          onClick={fetchStats}
          className="btn-primary"
        >
          Refresh Stats
        </button>
      </div>
    </div>
  )
}
