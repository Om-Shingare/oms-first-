import { useState } from 'react'
import {
  X,
  Upload,
  MapPin,
  AlertTriangle,
  Crosshair,
  Sparkles,
  ShieldCheck,
} from 'lucide-react'
import { EMERGENCY_ZONES } from '../data/sampleData'
import { analyzeEmergencyText } from '../utils/aiTriage'

const EMERGENCY_TYPES = [
  { name: 'Flood', unit: 'NDRF Rescue Team' },
  { name: 'Fire', unit: 'Fire Brigade (101)' },
  { name: 'Medical', unit: '108 Ambulance Medical' },
  { name: 'Road Accident', unit: 'Police Control (112)' },
  { name: 'Infrastructure', unit: 'Municipal Disaster Cell' },
  { name: 'Earthquake / Landslide', unit: 'NDRF Rescue Team' },
]

export default function ComplaintModal({ isOpen, onClose, onSubmit }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [zoneCode, setZoneCode] = useState(EMERGENCY_ZONES[0].code)
  const [category, setCategory] = useState(EMERGENCY_TYPES[0].name)
  const [severity, setSeverity] = useState('Critical')
  const [gpsText, setGpsText] = useState('')
  const [photoName, setPhotoName] = useState('')
  const [aiResult, setAiResult] = useState(null)
  const [error, setError] = useState('')

  if (!isOpen) return null

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      setPhotoName(file.name)
    }
  }

  const handleDetectGPS = () => {
    if (!navigator.geolocation) {
      setGpsText('GPS not supported on this browser')
      return
    }
    setGpsText('Detecting live coordinates...')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(4)
        const lng = pos.coords.longitude.toFixed(4)
        setGpsText(`GPS Locked: ${lat}° N, ${lng}° E`)
      },
      () => {
        setGpsText('Location permission denied — using selected Zone')
      }
    )
  }

  // AI Triage Trigger
  const handleRunAI = () => {
    if (!title.trim() && !description.trim()) {
      setError('Type a short headline or situation first so AI can analyze it.')
      return
    }
    setError('')
    const result = analyzeEmergencyText(title, description)
    if (result) {
      setAiResult(result)
      setCategory(result.category)
      setSeverity(result.severity)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!title.trim() || !description.trim()) {
      setError('Please enter both an emergency headline and situation details.')
      return
    }

    const selectedZone = EMERGENCY_ZONES.find((z) => z.code === zoneCode)
    const selectedType = EMERGENCY_TYPES.find((t) => t.name === category)

    const newIncident = {
      id: `SOS-${Math.floor(9050 + Math.random() * 900)}`,
      title: title.trim(),
      description: description.trim(),
      zone: selectedZone ? selectedZone.code : zoneCode,
      location: gpsText.startsWith('GPS Locked')
        ? `${selectedZone?.area || 'Pune'} (${gpsText.replace('GPS Locked: ', '')})`
        : selectedZone
          ? `${selectedZone.area}, ${selectedZone.city}`
          : 'Pune, Maharashtra',
      category: category,
      assignedUnit: aiResult?.assignedUnit || selectedType?.unit || 'Police Control (112)',
      severity: severity,
      status: 'Pending',
      reportedAt: 'Just now',
      photoName: photoName || null,
      isSample: true,
    }

    onSubmit(newIncident)

    // Form reset karo aur modal band karo
    setTitle('')
    setDescription('')
    setGpsText('')
    setPhotoName('')
    setAiResult(null)
    setError('')
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Report Emergency SOS</h2>
              <p className="text-xs text-slate-500">
                AI-powered severity triage & instant unit dispatch.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          {/* Zone & GPS */}
          <div>
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-slate-700">
                Affected Zone / Area
              </label>
              <button
                type="button"
                onClick={handleDetectGPS}
                className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
              >
                <Crosshair className="h-3.5 w-3.5" />
                Detect My GPS
              </button>
            </div>
            <div className="relative mt-1.5">
              <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <select
                value={zoneCode}
                onChange={(e) => setZoneCode(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-4 text-sm text-slate-900 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
              >
                {EMERGENCY_ZONES.map((z) => (
                  <option key={z.id} value={z.code}>
                    {z.code} — {z.area} ({z.city})
                  </option>
                ))}
              </select>
            </div>
            {gpsText && (
              <p className="mt-1 text-xs font-medium text-emerald-600">{gpsText}</p>
            )}
          </div>

          {/* Emergency Title */}
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Emergency Headline
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Gas cylinder blast and fire in shop, people trapped"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
            />
          </div>

          {/* Situation Details */}
          <div>
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-slate-700">
                Situation Details
              </label>
              <button
                type="button"
                onClick={handleRunAI}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 transition cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Analyze with AI
              </button>
            </div>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what happened (English or Hinglish) — then click 'Analyze with AI'..."
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
            />
          </div>

          {/* AI Triage Result Card */}
          {aiResult && (
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-bold text-indigo-800">
                  <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                  AI Triage Complete
                </span>
                <span className="rounded-full bg-indigo-100 px-2 py-0.5 font-semibold text-indigo-700">
                  {aiResult.confidence}% Confidence
                </span>
              </div>

              <div className="mt-2 grid grid-cols-2 gap-2 text-slate-700">
                <div>
                  <span className="text-slate-500">Recommended Unit:</span>
                  <p className="font-semibold text-slate-900">{aiResult.assignedUnit}</p>
                </div>
                <div>
                  <span className="text-slate-500">Auto-Severity:</span>
                  <p className="font-semibold text-rose-700">{aiResult.severity}</p>
                </div>
              </div>

              <div className="mt-2.5 flex items-start gap-2 rounded-lg bg-white/80 p-2.5 text-slate-700">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <p>
                  <span className="font-semibold text-slate-900">Safety Tip: </span>
                  {aiResult.safetyTip}
                </p>
              </div>
            </div>
          )}

          {/* Type & Severity */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Disaster / Incident Type
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
              >
                {EMERGENCY_TYPES.map((type) => (
                  <option key={type.name} value={type.name}>
                    {type.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Severity Level
              </label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
              >
                <option value="Critical">Critical (Life-Threatening)</option>
                <option value="High">High (Urgent)</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>

          {/* Photo Upload */}
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Attach Site Photo (Optional)
            </label>
            <label className="mt-1.5 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-xs font-medium text-slate-600 hover:bg-slate-100 transition">
              <Upload className="h-4 w-4 text-slate-400" />
              <span>{photoName ? `Attached: ${photoName}` : 'Click to upload site photo'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="hidden"
              />
            </label>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-rose-600 px-5 py-2 text-sm font-semibold text-white shadow-xs hover:bg-rose-700 transition cursor-pointer"
            >
              Broadcast SOS Alert
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}