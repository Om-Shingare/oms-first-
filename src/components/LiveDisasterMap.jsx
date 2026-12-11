import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { MapPin } from 'lucide-react'

// Pune ke areas ke fallback coordinates (jab live GPS na ho)
const AREA_COORDS = [
  { match: ['shivajinagar', 'z-01', 'zone-1', 'zone 1'], coords: [18.5308, 73.8475] },
  { match: ['hadapsar', 'z-02', 'zone-2', 'zone 2'], coords: [18.5089, 73.9259] },
  { match: ['kothrud', 'z-03', 'zone-3', 'zone 3'], coords: [18.5074, 73.8077] },
  { match: ['kharadi', 'hinjewadi', 'z-04', 'zone-4', 'zone 4'], coords: [18.5515, 73.9348] },
  { match: ['swargate', 'katraj'], coords: [18.5018, 73.8636] },
  { match: ['wakad', 'baner'], coords: [18.559, 73.7868] },
]

const SEVERITY_COLORS = {
  Critical: '#e11d48', // rose-600
  High: '#ea580c',     // orange-600
  Medium: '#d97706',   // amber-600
  Low: '#475569',      // slate-600
}

// Incident location se real GPS ya zone ke hisaab se lat/lng nikalna
function getIncidentCoords(incident, index) {
  const locText = `${incident.location || ''} ${incident.zone || ''}`

  // 1. Agar real GPS coordinates hain (e.g. "18.5204° N, 73.8567° E")
  const gpsMatch = locText.match(/(\d+\.\d+)°\s*N,\s*(\d+\.\d+)°\s*E/i)
  if (gpsMatch) {
    return [parseFloat(gpsMatch[1]), parseFloat(gpsMatch[2])]
  }

  // 2. Zone ya area name match karna
  const lower = locText.toLowerCase()
  let base = [18.5204, 73.8567] // Default: Pune Center
  for (const entry of AREA_COORDS) {
    if (entry.match.some((key) => lower.includes(key))) {
      base = entry.coords
      break
    }
  }

  // 3. Thoda sa offset taaki ek hi area ke 2 pins overlap na hon
  const offsetLat = ((index % 5) - 2) * 0.0045
  const offsetLng = (((index * 3) % 5) - 2) * 0.0045
  return [base[0] + offsetLat, base[1] + offsetLng]
}

export default function LiveDisasterMap({ incidents = [] }) {
  const mapContainerRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const markersLayerRef = useRef(null)

  // Map ko ek baar initialize karna
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return

    const map = L.map(mapContainerRef.current, {
      center: [18.5204, 73.8567], // Pune center
      zoom: 12,
      scrollWheelZoom: false,
    })

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map)

    markersLayerRef.current = L.layerGroup().addTo(map)
    mapInstanceRef.current = map

    return () => {
      map.remove()
      mapInstanceRef.current = null
      markersLayerRef.current = null
    }
  }, [])

  // Jab bhi incidents list update ho, pins refresh karna
  useEffect(() => {
    const layer = markersLayerRef.current
    if (!layer) return

    layer.clearLayers()

    incidents.forEach((item, index) => {
      const [lat, lng] = getIncidentCoords(item, index)
      const color = SEVERITY_COLORS[item.severity] || '#475569'
      const isCritical = item.severity === 'Critical'

      const marker = L.circleMarker([lat, lng], {
        radius: isCritical ? 11 : 8,
        fillColor: color,
        color: '#ffffff',
        weight: 2.5,
        opacity: 1,
        fillOpacity: 0.9,
      })

      marker.bindPopup(`
        <div style="font-family: sans-serif; min-width: 190px;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:4px;">
            <strong style="color:#e11d48; font-size:12px;">${item.id}</strong>
            <span style="background:${color}; color:#fff; padding:2px 7px; border-radius:999px; font-size:10px; font-weight:600;">
              ${item.severity}
            </span>
          </div>
          <div style="font-weight:700; font-size:13px; color:#0f172a; margin-bottom:4px;">
            ${item.title}
          </div>
          <div style="font-size:11px; color:#475569; margin-bottom:4px;">
            📍 ${item.location}
          </div>
          <div style="font-size:11px; color:#334155;">
            <strong>Unit:</strong> ${item.assignedUnit}<br/>
            <strong>Status:</strong> ${item.status}
          </div>
        </div>
      `)

      marker.addTo(layer)
    })
  }, [incidents])

  return (
    <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
      {/* Map Header & Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-rose-600" />
          <h2 className="text-sm font-bold text-slate-900">
            Live Disaster Heatmap ({incidents.length} Active Pins)
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-600" />
            Critical
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-orange-600" />
            High
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-600" />
            Medium
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-600" />
            Low
          </span>
        </div>
      </div>

      {/* Leaflet Map Container */}
      <div ref={mapContainerRef} className="z-0 h-80 w-full" />
    </div>
  )
}