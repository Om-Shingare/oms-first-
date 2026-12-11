// ⚠️ SAMPLE DATA ONLY — Baad me ise Supabase PostgreSQL database se replace karenge.

export const EMERGENCY_ZONES = [
  { id: 'ZN-01', code: 'ZONE-A', area: 'Hadapsar Industrial Area', city: 'Pune', riskLevel: 'High' },
  { id: 'ZN-02', code: 'ZONE-B', area: 'Shivajinagar & Riverfront', city: 'Pune', riskLevel: 'Critical' },
  { id: 'ZN-03', code: 'ZONE-C', area: 'Kothrud Main Road', city: 'Pune', riskLevel: 'Medium' },
  { id: 'ZN-04', code: 'ZONE-D', area: 'Katraj Ghat Highway', city: 'Pune', riskLevel: 'High' },
]

export const RESPONSE_UNITS = [
  'NDRF Rescue Team',
  'Fire Brigade (101)',
  '108 Ambulance Medical',
  'Police Control (112)',
  'Municipal Disaster Cell',
]

export const SAMPLE_INCIDENTS = [
  {
    id: 'SOS-9042',
    title: 'Severe waterlogging & stranded vehicles near bridge',
    description: 'Water level crossed 4 feet after heavy rainfall. Around 15 people are stranded on top of a bus.',
    zone: 'ZONE-B',
    location: 'Shivajinagar & Riverfront, Pune',
    category: 'Flood',
    assignedUnit: 'NDRF Rescue Team',
    severity: 'Critical',
    status: 'Dispatched',
    reportedAt: '8 mins ago',
    isSample: true,
  },
  {
    id: 'SOS-9039',
    title: 'Electrical short-circuit fire in warehouse',
    description: 'Thick black smoke coming from the ground floor storage unit. Nearby buildings need evacuation.',
    zone: 'ZONE-A',
    location: 'Hadapsar Industrial Area, Pune',
    category: 'Fire',
    assignedUnit: 'Fire Brigade (101)',
    severity: 'Critical',
    status: 'Pending',
    reportedAt: '14 mins ago',
    isSample: true,
  },
  {
    id: 'SOS-9034',
    title: 'Multi-vehicle highway collision, 3 injured',
    description: 'Two cars and a tempo collided near the tunnel exit. Urgent medical support required.',
    zone: 'ZONE-D',
    location: 'Katraj Ghat Highway, Pune',
    category: 'Medical',
    assignedUnit: '108 Ambulance Medical',
    severity: 'High',
    status: 'Dispatched',
    reportedAt: '27 mins ago',
    isSample: true,
  },
  {
    id: 'SOS-9028',
    title: 'Fallen tree blocking main arterial road',
    description: 'Large banyan tree uprooted due to strong winds, blocking both lanes and snapping a power line.',
    zone: 'ZONE-C',
    location: 'Kothrud Main Road, Pune',
    category: 'Infrastructure',
    assignedUnit: 'Municipal Disaster Cell',
    severity: 'Medium',
    status: 'Resolved',
    reportedAt: '1 hour ago',
    isSample: true,
  },
]