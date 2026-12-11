import { useState, useEffect } from 'react'
import {
  ShieldAlert,
  Sparkles,
  Radio,
  ArrowRight,
  Clock,
  CheckCircle2,
  MapPin,
  Siren,
  PhoneCall,
} from 'lucide-react'
import { SAMPLE_INCIDENTS } from './data/sampleData'
import { supabase } from './lib/supabase'
import StudentDashboard from './components/StudentDashboard'
import AdminDashboard from './components/AdminDashboard'

// Database row (snake_case) ko UI format (camelCase) me convert karne ke liye
const mapRowToIncident = (row) => ({
  id: row.id,
  title: row.title,
  description: row.description,
  zone: row.zone,
  location: row.location,
  category: row.category,
  assignedUnit: row.assigned_unit,
  severity: row.severity,
  status: row.status,
  photoName: row.photo_name || null,
  reportedAt: row.created_at
    ? new Date(row.created_at).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'Just now',
})

export default function App() {
  const [activeView, setActiveView] = useState('landing')
  const [incidents, setIncidents] = useState(SAMPLE_INCIDENTS)
  const [dbConnected, setDbConnected] = useState(false)

  // App open hote hi Supabase se live incidents load karo
  useEffect(() => {
    const fetchIncidents = async () => {
      const { data, error } = await supabase
        .from('incidents')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Supabase fetch error:', error.message)
        return
      }

      setDbConnected(true)
      if (data && data.length > 0) {
        setIncidents(data.map(mapRowToIncident))
      }
    }

    fetchIncidents()
  }, [])

  // Naya SOS alert add karna (UI + Supabase)
  const handleAddIncident = async (newIncident) => {
    setIncidents((prev) => [newIncident, ...prev])

    const { error } = await supabase.from('incidents').insert([
      {
        id: newIncident.id,
        title: newIncident.title,
        description: newIncident.description,
        zone: newIncident.zone,
        location: newIncident.location,
        category: newIncident.category,
        assigned_unit: newIncident.assignedUnit,
        severity: newIncident.severity,
        status: newIncident.status,
        photo_name: newIncident.photoName || null,
      },
    ])

    if (error) {
      console.error('Supabase insert error:', error.message)
    }
  }

  // Command Center se status update (UI + Supabase)
  const handleUpdateStatus = async (id, newStatus) => {
    setIncidents((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: newStatus } : item
      )
    )

    const { error } = await supabase
      .from('incidents')
      .update({ status: newStatus })
      .eq('id', id)

    if (error) {
      console.error('Supabase status update error:', error.message)
    }
  }

  // Command Center se response unit change (UI + Supabase)
  const handleUpdateUnit = async (id, newUnit) => {
    setIncidents((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, assignedUnit: newUnit } : item
      )
    )

    const { error } = await supabase
      .from('incidents')
      .update({ assigned_unit: newUnit })
      .eq('id', id)

    if (error) {
      console.error('Supabase unit update error:', error.message)
    }
  }

  // Citizen Emergency Portal View
  if (activeView === 'citizen') {
    return (
      <StudentDashboard
        incidents={incidents}
        onAddIncident={handleAddIncident}
        onBack={() => setActiveView('landing')}
      />
    )
  }

  // Emergency Command Center View
  if (activeView === 'command') {
    return (
      <AdminDashboard
        incidents={incidents}
        onUpdateStatus={handleUpdateStatus}
        onUpdateUnit={handleUpdateUnit}
        onBack={() => setActiveView('landing')}
      />
    )
  }

  // Default: ResQ AI Landing Page
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Top Navbar */}
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-rose-600 text-white shadow-sm">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              ResQ <span className="text-rose-600">AI</span>
            </span>
          </div>

          <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
            <a href="#features" className="hover:text-slate-900 transition">
              Capabilities
            </a>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">
              <PhoneCall className="h-3.5 w-3.5" />
              Helplines: 112 • 108 • 101
            </span>
          </nav>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveView('command')}
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 transition cursor-pointer"
            >
              Command Center
            </button>
            <button
              onClick={() => setActiveView('citizen')}
              className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-rose-700 transition cursor-pointer"
            >
              Citizen Portal
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main>
        <section className="mx-auto max-w-6xl px-6 pt-20 pb-24 text-center">
          <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50/70 px-3.5 py-1.5 text-xs font-semibold text-rose-700">
            <Sparkles className="h-3.5 w-3.5" />
            AI-Based Emergency Response & Disaster Management
          </div>

          <h1 className="mx-auto max-w-3xl text-4xl font-bold tracking-tight text-slate-900 sm:text-6xl">
            Dispatch rescue in{' '}
            <span className="text-rose-600">seconds</span>, save lives faster.
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Report floods, fires, or medical emergencies with one-tap GPS lock.
            AI classifies severity and routes alerts straight to NDRF, Fire
            Brigade, 108 Ambulance, and Police control rooms.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <button
              onClick={() => setActiveView('citizen')}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-rose-700 transition cursor-pointer"
            >
              <Siren className="h-4 w-4" />
              Report Emergency SOS
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={() => setActiveView('command')}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 transition cursor-pointer"
            >
              <Radio className="h-4 w-4" />
              Open Command Center
            </button>
          </div>

          {/* Live Status Preview Strip */}
          <div className="mx-auto mt-16 grid max-w-4xl grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-xs">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>AVG. DISPATCH TIME</span>
                <Clock className="h-4 w-4 text-rose-500" />
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-900">2.4 mins</p>
              <p className="mt-1 text-xs text-slate-500">
                Automated AI severity routing
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-xs">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>DATABASE STATUS</span>
                <MapPin className="h-4 w-4 text-blue-500" />
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {dbConnected ? 'Live Sync' : 'Local Mode'}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {dbConnected
                  ? 'Connected to Supabase PostgreSQL'
                  : 'Using sample fallback data'}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-xs">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>ACTIVE INCIDENTS</span>
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {incidents.length} Reports
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Synced with Command Center
              </p>
            </div>
          </div>
        </section>

        {/* Core Capabilities Section */}
        <section
          id="features"
          className="border-t border-slate-200 bg-white py-20"
        >
          <div className="mx-auto max-w-6xl px-6">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Built for rapid disaster response
              </h2>
              <p className="mt-3 text-slate-600">
                Connecting citizens on the ground with emergency responders in
                real time.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
                  <MapPin className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-slate-900">
                  One-Tap GPS & Zone Lock
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Automatically captures exact latitude/longitude coordinates so
                  rescue teams never waste time finding the site.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                  <Sparkles className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-slate-900">
                  AI Severity & Unit Triage
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Classifies critical vs. moderate incidents and routes alerts
                  directly to NDRF, Fire Brigade, 108 Ambulance, or Police.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                  <Radio className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-slate-900">
                  Live Command Center Sync
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Citizens track rescue status from Pending to Dispatched to
                  Resolved as officers update operations live.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}