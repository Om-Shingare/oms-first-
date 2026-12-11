import { useState } from 'react'
import {
  ShieldAlert,
  ArrowLeft,
  Plus,
  Search,
  MapPin,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Radio,
  PhoneCall,
} from 'lucide-react'
import ComplaintModal from './ComplaintModal'
import LiveDisasterMap from './LiveDisasterMap'

const STATUS_STYLES = {
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Dispatched: 'bg-blue-50 text-blue-700 border-blue-200',
  Resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
}

const SEVERITY_STYLES = {
  Critical: 'bg-rose-100 text-rose-700',
  High: 'bg-orange-100 text-orange-700',
  Medium: 'bg-amber-50 text-amber-700',
  Low: 'bg-slate-100 text-slate-600',
}

export default function StudentDashboard({ incidents, onAddIncident, onBack }) {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [isModalOpen, setIsModalOpen] = useState(false)

  // Live Stats
  const totalCount = incidents.length
  const pendingCount = incidents.filter((i) => i.status === 'Pending').length
  const dispatchedCount = incidents.filter((i) => i.status === 'Dispatched').length
  const resolvedCount = incidents.filter((i) => i.status === 'Resolved').length

  // Search & Status Filter
  const filteredIncidents = incidents.filter((item) => {
    const matchesStatus = statusFilter === 'All' || item.status === statusFilter
    const query = searchQuery.toLowerCase()
    const matchesSearch =
      item.title.toLowerCase().includes(query) ||
      item.location.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query) ||
      item.id.toLowerCase().includes(query)

    return matchesStatus && matchesSearch
  })

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 transition cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Home
            </button>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-600 text-white">
                <ShieldAlert className="h-4 w-4" />
              </div>
              <span className="text-base font-bold tracking-tight">
                ResQ <span className="text-rose-600">AI</span>
              </span>
            </div>
            <span className="hidden rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700 sm:inline-block">
              Citizen Portal
            </span>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-rose-700 transition cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Report SOS
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        {/* Emergency Helplines Banner */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50/70 px-5 py-3.5 text-xs">
          <div className="flex items-center gap-2 font-semibold text-rose-800">
            <PhoneCall className="h-4 w-4 text-rose-600" />
            <span>India Emergency Helplines:</span>
          </div>
          <div className="flex flex-wrap items-center gap-4 font-bold text-rose-700">
            <span>National Emergency: 112</span>
            <span>Ambulance: 108</span>
            <span>Fire: 101</span>
          </div>
        </div>

        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Live Emergency Alerts & Reports
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Report disasters or track active rescue operations in your area.
          </p>
        </div>

        {/* Summary Stat Cards */}
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <p className="text-xs font-medium text-slate-500">Total Alerts</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">{totalCount}</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-500">Pending</p>
              <AlertTriangle className="h-4 w-4 text-amber-500" />
            </div>
            <p className="mt-2 text-2xl font-bold text-amber-600">{pendingCount}</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-500">Dispatched</p>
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
              placeholder="Search by area, disaster type, or SOS ID..."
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

        {/* Incidents List */}
        <div className="mt-6 space-y-3">
          {filteredIncidents.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <p className="text-sm font-medium text-slate-600">
                No emergency reports match your filter.
              </p>
            </div>
          ) : (
            filteredIncidents.map((incident) => (
              <div
                key={incident.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-slate-300 transition"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-rose-600">
                        {incident.id}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          SEVERITY_STYLES[incident.severity] || 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {incident.severity} Severity
                      </span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                        {incident.category}
                      </span>
                    </div>

                    <h3 className="mt-2 text-base font-semibold text-slate-900">
                      {incident.title}
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">
                      {incident.description}
                    </p>
                  </div>

                  <span
                    className={`inline-flex shrink-0 items-center rounded-full border px-3 py-1 text-xs font-semibold ${
                      STATUS_STYLES[incident.status] || 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {incident.status}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                    {incident.zone} • {incident.location}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                    <Radio className="h-3.5 w-3.5 text-rose-500" />
                    {incident.assignedUnit}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                    {incident.reportedAt}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </main>

      {/* Emergency SOS Modal */}
      <ComplaintModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={onAddIncident}
      />
    </div>
  )
}