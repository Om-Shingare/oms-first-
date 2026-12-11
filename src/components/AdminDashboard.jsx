import { useState } from 'react'
import {
  Shield,
  ArrowLeft,
  Search,
  AlertTriangle,
  Radio,
  CheckCircle2,
  MapPin,
  Clock,
  Siren,
} from 'lucide-react'
import { RESPONSE_UNITS } from '../data/sampleData'
import LiveDisasterMap from './LiveDisasterMap'

const STATUS_OPTIONS = ['Pending', 'Dispatched', 'Resolved']

const SEVERITY_STYLES = {
  Critical: 'bg-rose-100 text-rose-700 border-rose-200',
  High: 'bg-orange-100 text-orange-700 border-orange-200',
  Medium: 'bg-amber-50 text-amber-700 border-amber-200',
  Low: 'bg-slate-100 text-slate-600 border-slate-200',
}

export default function AdminDashboard({
  incidents,
  onUpdateStatus,
  onUpdateUnit,
  onBack,
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  // Live Command Center Stats
  const totalCount = incidents.length
  const pendingCount = incidents.filter((i) => i.status === 'Pending').length
  const dispatchedCount = incidents.filter((i) => i.status === 'Dispatched').length
  const resolvedCount = incidents.filter((i) => i.status === 'Resolved').length

  // Search & Filter Logic
  const filteredIncidents = incidents.filter((item) => {
    const matchesStatus = statusFilter === 'All' || item.status === statusFilter
    const query = searchQuery.toLowerCase()
    const matchesSearch =
      item.title.toLowerCase().includes(query) ||
      item.location.toLowerCase().includes(query) ||
      item.assignedUnit.toLowerCase().includes(query) ||
      item.id.toLowerCase().includes(query)

    return matchesStatus && matchesSearch
  })

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3.5">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 transition cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Home
            </button>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
                <Shield className="h-4 w-4" />
              </div>
              <span className="text-base font-bold tracking-tight">
                ResQ <span className="text-rose-600">Command</span>
              </span>
            </div>
            <span className="hidden rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700 sm:inline-block">
              Control Room
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Siren className="h-4 w-4 text-rose-500" />
            <span>Live Operations</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Emergency Dispatch & Operations
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Assign rescue units (NDRF, Fire, 108, Police) and update live operation status.
          </p>
        </div>

        {/* Summary Stat Cards */}
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <p className="text-xs font-medium text-slate-500">Total Incidents</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">{totalCount}</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-500">Pending SOS</p>
              <AlertTriangle className="h-4 w-4 text-amber-500" />
            </div>
            <p className="mt-2 text-2xl font-bold text-amber-600">{pendingCount}</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-500">Units Dispatched</p>
              <Radio className="h-4 w-4 text-blue-500" />
            </div>
            <p className="mt-2 text-2xl font-bold text-blue-600">{dispatchedCount}</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-500">Resolved</p>
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            </div>
            <p className="mt-2 text-2xl font-bold text-emerald-600">{resolvedCount}</p>
          </div>
        </div>

        {/* Live Disaster Map */}
        <LiveDisasterMap incidents={filteredIncidents} />

        {/* Search & Filter Bar */}
        <div className="mt-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by SOS ID, area, incident, or unit..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {['All', 'Pending', 'Dispatched', 'Resolved'].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  statusFilter === status
                    ? 'bg-slate-900 text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Command Center Table */}
        <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Incident & SOS ID</th>
                  <th className="px-5 py-3.5">Zone & Location</th>
                  <th className="px-5 py-3.5">Severity</th>
                  <th className="px-5 py-3.5">Assigned Response Unit</th>
                  <th className="px-5 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredIncidents.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-5 py-10 text-center text-slate-500">
                      No emergency incidents found matching your search.
                    </td>
                  </tr>
                ) : (
                  filteredIncidents.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/70 transition">
                      <td className="px-5 py-4 max-w-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-rose-600">
                            {item.id}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                            <Clock className="h-3 w-3" />
                            {item.reportedAt}
                          </span>
                        </div>
                        <p className="mt-1 font-semibold text-slate-900">{item.title}</p>
                        <p className="mt-0.5 text-xs text-slate-500 line-clamp-1">
                          {item.description}
                        </p>
                      </td>

                      <td className="px-5 py-4 whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                          <MapPin className="h-3.5 w-3.5 text-rose-500" />
                          {item.zone}
                        </div>
                        <p className="text-xs text-slate-500">{item.location}</p>
                      </td>

                      <td className="px-5 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                            SEVERITY_STYLES[item.severity] || 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {item.severity}
                        </span>
                      </td>

                      <td className="px-5 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <Radio className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          <select
                            value={item.assignedUnit}
                            onChange={(e) => onUpdateUnit(item.id, e.target.value)}
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-rose-500 focus:outline-none cursor-pointer"
                          >
                            {RESPONSE_UNITS.map((unit) => (
                              <option key={unit} value={unit}>
                                {unit}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>

                      <td className="px-5 py-4 whitespace-nowrap">
                        <select
                          value={item.status}
                          onChange={(e) => onUpdateStatus(item.id, e.target.value)}
                          className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold focus:outline-none cursor-pointer ${
                            item.status === 'Resolved'
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                              : item.status === 'Dispatched'
                                ? 'border-blue-200 bg-blue-50 text-blue-700'
                                : 'border-amber-200 bg-amber-50 text-amber-700'
                          }`}
                        >
                          {STATUS_OPTIONS.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  )
}