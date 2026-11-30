export const WARDS = ['Ward 1', 'Ward 2', 'Ward 3', 'Ward 4', 'Ward 5', 'Ward 6', 'Ward 7', 'Ward 8']

export const DEPTS = ['Power', 'Sanitation', 'Roads', 'Water', 'Public Health']

export const DEPT_COLOR = {
  Roads: '#ff9e96',
  Water: '#e9c6a2',
  Power: '#f6d08c',
  Sanitation: '#f0dfca',
  'Public Health': '#cf8d84',
}

function mulberry32(seed) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const rand = mulberry32(0x5eed1234)

function pick(list) {
  return list[Math.floor(rand() * list.length)]
}

function dayFromStart(offset) {
  const date = new Date('2026-08-01T00:00:00Z')
  date.setUTCDate(date.getUTCDate() + Math.min(offset, 121))
  return date.toISOString().slice(0, 10)
}

const seededPatterns = [
  {
    key: 'feeder',
    count: 74,
    start: 8,
    ward: 'Ward 7',
    dept: 'Power',
    asset: 'feeder F-12',
    citizens: ['c_7a31', 'c_7b82', 'c_7c19', 'c_7d44', 'c_7e06', 'c_7f95'],
    lines: [
      (n) => `ward 7 me transformer phir se band hai, ${n} din se bijli nahi`,
      () => 'feeder F-12 trip ho gaya, pura line down',
      (n) => `substation near lane ${n} se current nahi aa raha`,
      () => 'transformer repair ke baad bhi bijli ja rahi hai',
      () => 'power cut ward 7, feeder F-12 again',
    ],
    resolutions: ['Temporary repair done', 'Line restored, no inspection', 'Joint tightened', 'Crew visited'],
  },
  {
    key: 'garbage',
    count: 62,
    start: 26,
    ward: 'Ward 3',
    dept: 'Sanitation',
    asset: 'route B',
    citizens: ['c_3a12', 'c_3b67', 'c_3c90', 'c_3d23', 'c_3e58', 'c_3f71'],
    lines: [
      (n) => `ward 3 me garbage ${n} din se nahi uthaaya`,
      (n) => `kachra route B miss ho gaya, lane ${n} me pile`,
      () => 'sanitation truck nahi aaya, waste dump ho raha',
      () => 'route B pickup skip, foul smell aa raha hai',
    ],
    resolutions: ['Pickup done next morning', 'Complaint closed', 'Sweeper deployed', 'Backlog cleared'],
  },
  {
    key: 'pothole',
    count: 56,
    start: 52,
    ward: 'Ward 5',
    dept: 'Roads',
    asset: 'drain D-4',
    citizens: ['c_5a08', 'c_5b39', 'c_5c64', 'c_5d17', 'c_5e83', 'c_5f26'],
    lines: [
      () => 'ward 5 me rain ke baad gaddha bada ho gaya',
      () => 'pothole near drain D-4, bike girne ka khatra',
      () => 'road repair ke baad bhi pothole wapas aa gaya',
      () => 'barish me water jam, gaddha cover nahi ho pa raha',
    ],
    resolutions: ['Temporary patch laid', 'Mistry visited', 'Patch work done', 'Site inspected'],
  },
]

const backgroundText = {
  Power: ['bijli chali gayi lane me', 'street light nahi jal raha', 'meter reading issue', 'low voltage complaint'],
  Sanitation: ['dustbin nahi hai', 'safaayi nahi hui', 'drain block ho gaya', 'public toilet cleanup pending'],
  Roads: ['road me crack aa gaya', 'traffic signal nahi chal raha', 'chhota pothole hai', 'footpath damaged'],
  Water: ['paani nahi aa raha', 'pipe se leakage ho rahi', 'low pressure complaint', 'water tank empty'],
  'Public Health': ['mosquito problem badh gaya', 'garbage near clinic', 'bad smell from drain', 'spray nahi hua'],
}

const backgroundAssets = {
  Power: ['feeder F-3', 'transformer T-9', 'lane light L-2'],
  Sanitation: ['route A', 'dump D-1', 'bin B-7'],
  Roads: ['road R-4', 'signal S-2', 'drain D-9'],
  Water: ['pipe P-6', 'tank T-2'],
  'Public Health': ['clinic C-1', 'spray zone Z-3'],
}

function makeComplaint(id, dateOffset, text, ward, dept, asset, citizenHash, resolution) {
  const roll = rand()
  return {
    id: `GR-${id}`,
    date: dayFromStart(dateOffset),
    text,
    ward,
    dept,
    asset,
    citizen_hash: citizenHash,
    status: roll < 0.14 ? 'Open' : roll < 0.24 ? 'In progress' : 'Resolved',
    resolution,
  }
}

function buildSynthetic() {
  const rows = []
  let id = 1000

  for (const pattern of seededPatterns) {
    let offset = pattern.start
    for (let i = 0; i < pattern.count; i += 1) {
      const reuse = rand() < 0.72
      const citizenHash = reuse ? pattern.citizens[i % pattern.citizens.length] : `${pattern.key}_solo_${i}`
      const text = pick(pattern.lines)(1 + Math.floor(rand() * 4))
      rows.push(
        makeComplaint(
          id,
          offset,
          text,
          pattern.ward,
          pattern.dept,
          pattern.asset,
          citizenHash,
          pick(pattern.resolutions),
        ),
      )
      id += 1
      offset += 2 + Math.floor(rand() * 5)
    }
  }

  const backgroundCount = 420 - rows.length
  for (let i = 0; i < backgroundCount; i += 1) {
    const dept = pick(DEPTS)
    const ward = pick(WARDS)
    const text = pick(backgroundText[dept])
    const asset = rand() < 0.38 ? pick(backgroundAssets[dept]) : null
    const citizenHash = `c_bg_${Math.floor(rand() * 180)}`
    rows.push(
      makeComplaint(
        id,
        Math.floor(rand() * 300),
        text,
        ward,
        dept,
        asset,
        citizenHash,
        pick(['Closed after visit', 'Clarification sent', 'Not actionable', 'Resolved']),
      ),
    )
    id += 1
  }

  return rows
}

export const syntheticComplaints = buildSynthetic()
