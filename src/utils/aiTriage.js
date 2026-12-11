// AI Emergency Triage Engine — Keyword + Context Scoring
// (Baad me ise direct Gemini API se bhi upgrade kiya ja sakta hai)

const CATEGORY_RULES = [
  {
    name: 'Fire',
    unit: 'Fire Brigade (101)',
    keywords: ['fire', 'aag', 'smoke', 'dhua', 'burn', 'blast', 'explosion', 'gas leak', 'cylinder', 'short circuit', 'flames'],
    safetyTip: 'Stay low to avoid inhaling smoke. Do NOT use elevators. Evacuate immediately and dial 101.',
  },
  {
    name: 'Flood',
    unit: 'NDRF Rescue Team',
    keywords: ['flood', 'baadh', 'waterlogging', 'paani', 'drowning', 'river', 'dam', 'submerged', 'rain', 'bridge', 'stranded'],
    safetyTip: 'Move to higher ground or upper floors immediately. Avoid walking or driving through moving water.',
  },
  {
    name: 'Medical',
    unit: '108 Ambulance Medical',
    keywords: ['medical', 'heart', 'blood', 'bleeding', 'khoon', 'unconscious', 'behosh', 'injured', 'ambulance', 'breathing', 'stroke', 'hospital', 'fracture'],
    safetyTip: 'Keep the patient calm and still. Apply gentle pressure to any bleeding wounds and call 108.',
  },
  {
    name: 'Road Accident',
    unit: 'Police Control (112)',
    keywords: ['accident', 'collision', 'crash', 'highway', 'truck', 'bus', 'car', 'bike', 'hit', 'overturned', 'traffic'],
    safetyTip: 'Turn on hazard lights, move away from oncoming traffic, and avoid moving severely injured victims.',
  },
  {
    name: 'Earthquake / Landslide',
    unit: 'NDRF Rescue Team',
    keywords: ['earthquake', 'bhukamp', 'tremor', 'landslide', 'collapse', 'building fell', 'debris', 'mudslide', 'cracks'],
    safetyTip: 'Drop, Cover, and Hold On away from windows and heavy furniture. Move to an open area once shaking stops.',
  },
  {
    name: 'Infrastructure',
    unit: 'Municipal Disaster Cell',
    keywords: ['tree', 'pole', 'wire', 'electric', 'power', 'road blocked', 'sinkhole', 'drain', 'wall'],
    safetyTip: 'Maintain at least 10 meters distance from fallen power lines or unstable structures.',
  },
]

const CRITICAL_WORDS = [
  'trapped', 'phanse', 'dead', 'dying', 'critical', 'severe', 'blast',
  'explosion', 'unconscious', 'behosh', 'drowning', 'collapse', 'children',
  'fire', 'aag', 'bleeding', 'urgent', 'help', 'sos', 'many people',
]

const HIGH_WORDS = [
  'injured', 'smoke', 'blocked', 'leak', 'heavy', 'fast', 'dangerous',
  'accident', 'crash', 'hospital', 'stranded', 'waterlogging',
]

export function analyzeEmergencyText(title = '', description = '') {
  const combinedText = `${title} ${description}`.toLowerCase().trim()

  if (!combinedText) {
    return null
  }

  // 1. Best matching disaster category dhoondhna
  let bestCategory = {
    name: 'Road Accident',
    unit: 'Police Control (112)',
    safetyTip: 'Stay in a safe location, keep your phone charged, and share your live GPS with responders.',
  }
  let maxMatches = 0
  let matchedKeywords = []

  for (const rule of CATEGORY_RULES) {
    const found = rule.keywords.filter((kw) => combinedText.includes(kw))
    if (found.length > maxMatches) {
      maxMatches = found.length
      bestCategory = rule
      matchedKeywords = found
    }
  }

  // 2. Severity level calculate karna
  const criticalHits = CRITICAL_WORDS.filter((w) => combinedText.includes(w))
  const highHits = HIGH_WORDS.filter((w) => combinedText.includes(w))

  let severity = 'Medium'
  if (criticalHits.length > 0 || bestCategory.name === 'Fire') {
    severity = 'Critical'
  } else if (highHits.length > 0 || maxMatches >= 2) {
    severity = 'High'
  } else if (combinedText.length < 20) {
    severity = 'Low'
  }

  // 3. Confidence score (78% to 98% based on signal strength)
  const totalSignals = maxMatches + criticalHits.length + highHits.length
  const confidence = Math.min(98, 76 + totalSignals * 5)

  return {
    category: bestCategory.name,
    assignedUnit: bestCategory.unit,
    severity,
    confidence,
    safetyTip: bestCategory.safetyTip,
    detectedKeywords: [...new Set([...matchedKeywords, ...criticalHits, ...highHits])].slice(0, 5),
  }
}