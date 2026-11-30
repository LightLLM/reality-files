type Motif =
  | 'skyline'
  | 'sunDial'
  | 'arrayPanel'
  | 'vectorField'
  | 'chamber'
  | 'trainCar'
  | 'stamp'
  | 'ledger'
  | 'offsetMemo'
  | 'gpsPath'
  | 'crew'
  | 'newspaper'
  | 'press'
  | 'metadata'
  | 'camera'
  | 'wire'
  | 'blueprint'
  | 'lidar'
  | 'facade'
  | 'workorder'
  | 'note'
  | 'rxLog'
  | 'txPlan'
  | 'relay'
  | 'rehearsal'
  | 'clockAudit'
  | 'beacon'
  | 'strata'
  | 'chart'
  | 'power'
  | 'wind'
  | 'hands'
  | 'digits'
  | 'spec'
  | 'target'
  | 'sync'
  | 'overlay';

type ArtSpec = {
  code: string;
  caption: string;
  motif: Motif;
};

function motifMarkup(motif: Motif): string {
  switch (motif) {
    case 'skyline':
      return `<circle cx="520" cy="70" r="34" fill="#FBBF24"/><rect x="40" y="180" width="70" height="140" fill="#243044"/><rect x="140" y="150" width="90" height="170" fill="#2a3650"/><rect x="260" y="190" width="60" height="130" fill="#243044"/><rect x="360" y="140" width="110" height="180" fill="#31415f"/><circle cx="180" cy="250" r="16" fill="#94a3b8"/><circle cx="300" cy="260" r="14" fill="#94a3b8"/>`;
    case 'sunDial':
      return `<circle cx="320" cy="180" r="88" fill="none" stroke="#818CF8" stroke-width="2"/><circle cx="320" cy="180" r="4" fill="#FBBF24"/><line x1="320" y1="92" x2="320" y2="268" stroke="#334155"/><line x1="232" y1="180" x2="408" y2="180" stroke="#334155"/><path d="M320 180 L392 118" stroke="#2DD4BF" stroke-width="3"/>`;
    case 'arrayPanel':
      return `<rect x="70" y="78" width="500" height="190" rx="8" fill="#0B1020" stroke="#2DD4BF"/><circle cx="140" cy="160" r="10" fill="#2DD4BF"/><circle cx="220" cy="160" r="10" fill="#2DD4BF"/><circle cx="300" cy="160" r="10" fill="#2DD4BF"/><circle cx="380" cy="160" r="10" fill="#818CF8"/><circle cx="460" cy="160" r="10" fill="#818CF8"/><line x1="140" y1="160" x2="460" y2="160" stroke="#334155"/>`;
    case 'vectorField':
      return `<g stroke="#2DD4BF" fill="none"><circle cx="320" cy="175" r="36"/><circle cx="320" cy="175" r="66"/><circle cx="320" cy="175" r="96"/><line x1="320" y1="175" x2="420" y2="115"/><line x1="320" y1="175" x2="220" y2="125"/><line x1="320" y1="175" x2="250" y2="245"/><line x1="320" y1="175" x2="400" y2="245"/></g>`;
    case 'chamber':
      return `<rect x="120" y="70" width="400" height="200" fill="#151E30" stroke="#475569"/><circle cx="190" cy="140" r="18" fill="#FBBF24"/><rect x="300" y="180" width="36" height="60" fill="#94a3b8"/><polygon points="336,240 420,240 336,180" fill="#1e293b" opacity="0.9"/>`;
    case 'trainCar':
      return `<rect x="60" y="150" width="520" height="70" rx="8" fill="#243044"/><circle cx="140" cy="240" r="16" fill="#64748b"/><circle cx="220" cy="240" r="16" fill="#64748b"/><circle cx="420" cy="240" r="16" fill="#64748b"/><circle cx="500" cy="240" r="16" fill="#64748b"/><rect x="90" y="165" width="70" height="30" fill="#0B1020"/>`;
    case 'stamp':
      return `<rect x="160" y="100" width="320" height="140" rx="10" fill="#151E30" stroke="#FBBF24" stroke-width="3"/><text x="210" y="160" fill="#FBBF24" font-family="monospace" font-size="28">18:41:12</text><text x="230" y="200" fill="#94a3b8" font-family="monospace" font-size="14">PLATFORM A VALIDATOR</text>`;
    case 'ledger':
      return `<rect x="90" y="90" width="460" height="180" fill="#151E30" stroke="#2DD4BF"/><line x1="110" y1="140" x2="520" y2="140" stroke="#334155"/><line x1="110" y1="180" x2="520" y2="180" stroke="#334155"/><text x="120" y="125" fill="#F1F5F9" font-family="monospace" font-size="16">DEPART 19:05:03  NTP-SYNC</text><text x="120" y="165" fill="#94a3b8" font-family="monospace" font-size="14">CREW HANDOFF COMPLETE</text>`;
    case 'offsetMemo':
      return `<rect x="100" y="85" width="440" height="190" fill="#0B1020" stroke="#818CF8"/><text x="130" y="140" fill="#FBBF24" font-family="monospace" font-size="18">DEST LOCAL OFFSET</text><text x="130" y="180" fill="#2DD4BF" font-family="monospace" font-size="28">-24 MIN</text><text x="130" y="220" fill="#94a3b8" font-size="14">Passenger displays only</text>`;
    case 'gpsPath':
      return `<polyline points="80,240 180,200 280,210 380,150 520,130" fill="none" stroke="#2DD4BF" stroke-width="3"/><circle cx="80" cy="240" r="7" fill="#FBBF24"/><circle cx="520" cy="130" r="7" fill="#818CF8"/><text x="70" y="270" fill="#94a3b8" font-size="12">CENTRAL</text><text x="470" y="110" fill="#94a3b8" font-size="12">STATION A</text>`;
    case 'crew':
      return `<circle cx="180" cy="150" r="34" fill="#243044" stroke="#94a3b8"/><rect x="260" y="110" width="260" height="120" rx="8" fill="#151E30" stroke="#2DD4BF"/><text x="280" y="155" fill="#F1F5F9" font-size="14">“Routine late departure.</text><text x="280" y="185" fill="#F1F5F9" font-size="14">Ordinary ride.”</text>`;
    case 'newspaper':
      return `<rect x="100" y="70" width="440" height="210" fill="#0B1020" stroke="#818CF8"/><text x="130" y="120" fill="#F1F5F9" font-size="18">TOMORROW’S FRONT PAGE</text><text x="130" y="160" fill="#FBBF24" font-family="monospace" font-size="14">Printed: today 09:12</text><text x="130" y="195" fill="#94a3b8" font-size="14">Headline dated tomorrow</text>`;
    case 'press':
      return `<rect x="80" y="90" width="480" height="180" fill="#151E30" stroke="#2DD4BF"/><text x="110" y="150" fill="#FBBF24" font-family="monospace" font-size="16">PRESS WINDOW 08:40–09:20</text><text x="110" y="190" fill="#F1F5F9" font-size="14">Exhibit prop run · Hall C</text>`;
    case 'metadata':
      return `<rect x="90" y="85" width="460" height="190" fill="#0B1020" stroke="#64748b"/><text x="120" y="140" fill="#2DD4BF" font-family="monospace" font-size="14">created: todayT09:12:08Z</text><text x="120" y="175" fill="#2DD4BF" font-family="monospace" font-size="14">title: “Tomorrow Edition”</text><text x="120" y="210" fill="#94a3b8" font-family="monospace" font-size="14">origin: exhibit-desk</text>`;
    case 'camera':
      return `<rect x="140" y="90" width="360" height="180" fill="#151E30" stroke="#475569"/><circle cx="320" cy="180" r="42" fill="#0B1020" stroke="#FBBF24"/><circle cx="320" cy="180" r="18" fill="#243044"/><rect x="170" y="110" width="50" height="18" fill="#2DD4BF"/>`;
    case 'wire':
      return `<rect x="90" y="100" width="460" height="160" fill="#151E30" stroke="#818CF8"/><text x="120" y="160" fill="#FB7185" font-family="monospace" font-size="16">WIRE STATUS: NO MATCH</text><text x="120" y="200" fill="#94a3b8" font-size="14">No tomorrow edition on feed</text>`;
    case 'blueprint':
      return `<rect x="70" y="70" width="220" height="210" fill="none" stroke="#64748b" stroke-width="2"/><rect x="120" y="120" width="80" height="90" fill="none" stroke="#94a3b8"/><text x="90" y="55" fill="#94a3b8" font-size="12">BLUEPRINT 1998</text>`;
    case 'lidar':
      return `<rect x="350" y="70" width="220" height="210" fill="none" stroke="#2DD4BF" stroke-width="2"/><rect x="400" y="130" width="80" height="90" fill="#818CF8" opacity="0.45"/><text x="370" y="55" fill="#2DD4BF" font-size="12">SCAN TODAY</text>`;
    case 'facade':
      return `<rect x="180" y="80" width="280" height="200" fill="#243044"/><rect x="210" y="110" width="40" height="50" fill="#0B1020"/><rect x="280" y="110" width="40" height="50" fill="#0B1020"/><rect x="350" y="110" width="40" height="50" fill="#0B1020"/><text x="200" y="310" fill="#94a3b8" font-size="13">Exterior wall count unchanged</text>`;
    case 'workorder':
      return `<rect x="100" y="90" width="440" height="180" fill="#151E30" stroke="#FBBF24"/><text x="130" y="150" fill="#FBBF24" font-family="monospace" font-size="16">WO-4418 · INTERIOR INFILL</text><text x="130" y="190" fill="#F1F5F9" font-size="14">Create reading alcove · no facade cut</text>`;
    case 'note':
      return `<rect x="130" y="95" width="380" height="170" rx="6" fill="#1a2336" stroke="#94a3b8"/><text x="160" y="150" fill="#F1F5F9" font-size="14">“Room appeared after</text><text x="160" y="180" fill="#F1F5F9" font-size="14">the quiet renovation.”</text>`;
    case 'rxLog':
      return `<rect x="60" y="95" width="320" height="160" rx="6" fill="#151E30" stroke="#2DD4BF"/><text x="80" y="140" fill="#FBBF24" font-family="monospace" font-size="13">RX 14:02 SELF-ID OK</text><text x="80" y="175" fill="#FB7185" font-family="monospace" font-size="13">DELTA -16m vs TX plan</text><circle cx="500" cy="120" r="48" fill="#1e293b" stroke="#94a3b8"/>`;
    case 'txPlan':
      return `<rect x="100" y="100" width="440" height="160" fill="#151E30" stroke="#818CF8"/><text x="130" y="160" fill="#F1F5F9" font-family="monospace" font-size="16">TX WINDOW 14:18</text><text x="130" y="200" fill="#94a3b8" font-size="14">Primary uplink · Channel 7</text>`;
    case 'relay':
      return `<circle cx="200" cy="180" r="40" fill="none" stroke="#2DD4BF"/><circle cx="320" cy="180" r="40" fill="none" stroke="#818CF8"/><circle cx="440" cy="180" r="40" fill="none" stroke="#FBBF24"/><path d="M240 180 H280 M360 180 H400" stroke="#94a3b8" stroke-width="2"/><text x="180" y="250" fill="#94a3b8" font-size="12">BUFFERED RELAY</text>`;
    case 'rehearsal':
      return `<rect x="110" y="100" width="420" height="150" fill="#0B1020" stroke="#64748b"/><text x="140" y="160" fill="#FBBF24" font-family="monospace" font-size="15">REHEARSAL TAKE · CACHED</text><text x="140" y="200" fill="#94a3b8" font-size="14">Playback timestamp 14:02</text>`;
    case 'clockAudit':
      return `<circle cx="320" cy="170" r="70" fill="#151E30" stroke="#2DD4BF" stroke-width="3"/><line x1="320" y1="170" x2="320" y2="120" stroke="#FBBF24" stroke-width="3"/><line x1="320" y1="170" x2="360" y2="190" stroke="#818CF8" stroke-width="3"/><text x="250" y="280" fill="#94a3b8" font-size="13">Ship chronometers aligned</text>`;
    case 'beacon':
      return `<polygon points="0,250 640,250 640,360 0,360" fill="#3f2e1e"/><rect x="300" y="90" width="40" height="160" fill="#cbd5e1"/><polygon points="290,90 350,90 320,60" fill="#FBBF24"/><circle cx="320" cy="75" r="8" fill="#fff"/>`;
    case 'strata':
      return `<rect x="120" y="80" width="400" height="40" fill="#5b4636"/><rect x="120" y="120" width="400" height="40" fill="#7c5a3b"/><rect x="120" y="160" width="400" height="40" fill="#3f6b7a"/><rect x="120" y="200" width="400" height="40" fill="#94a3b8"/><text x="140" y="280" fill="#F1F5F9" font-size="13">Lakebed clay · shoreline gravel</text>`;
    case 'chart':
      return `<rect x="90" y="80" width="460" height="200" fill="#151E30" stroke="#818CF8"/><path d="M130 220 Q250 80 400 160 T530 140" fill="none" stroke="#2DD4BF" stroke-width="2"/><circle cx="400" cy="160" r="6" fill="#FBBF24"/><text x="360" y="140" fill="#FBBF24" font-size="12">inland sea</text>`;
    case 'power':
      return `<polyline points="100,220 180,220 200,120 280,120 300,220 420,220 440,140 540,140" fill="none" stroke="#FBBF24" stroke-width="3"/><text x="120" y="260" fill="#94a3b8" font-size="13">Intermittent barge feed</text>`;
    case 'wind':
      return `<path d="M80 200 Q160 120 240 200 T400 200 T560 200" fill="none" stroke="#2DD4BF" stroke-width="2"/><path d="M80 230 Q160 150 240 230 T400 230 T560 230" fill="none" stroke="#818CF8" stroke-width="2"/><text x="200" y="290" fill="#94a3b8" font-size="13">Prevailing dune transport</text>`;
    case 'hands':
      return `<circle cx="320" cy="170" r="95" fill="#151E30" stroke="#FBBF24" stroke-width="3"/><line x1="320" y1="170" x2="320" y2="95" stroke="#2DD4BF" stroke-width="4"/><line x1="320" y1="170" x2="255" y2="195" stroke="#818CF8" stroke-width="3"/>`;
    case 'digits':
      return `<rect x="150" y="120" width="340" height="110" rx="8" fill="#0B1020" stroke="#FB7185"/><text x="200" y="190" fill="#FB7185" font-family="monospace" font-size="36">00:59 → 00:58</text>`;
    case 'spec':
      return `<rect x="100" y="90" width="440" height="180" fill="#151E30" stroke="#2DD4BF"/><text x="130" y="150" fill="#FBBF24" font-family="monospace" font-size="15">MODE: COUNTDOWN_DISPLAY</text><text x="130" y="190" fill="#F1F5F9" font-size="14">Hands = wall time · Digits = T-minus</text>`;
    case 'target':
      return `<circle cx="320" cy="170" r="80" fill="none" stroke="#FBBF24"/><circle cx="320" cy="170" r="50" fill="none" stroke="#818CF8"/><circle cx="320" cy="170" r="8" fill="#2DD4BF"/><text x="250" y="280" fill="#94a3b8" font-size="13">Launch window T-0 locked</text>`;
    case 'sync':
      return `<rect x="110" y="110" width="180" height="130" fill="#151E30" stroke="#2DD4BF"/><rect x="350" y="110" width="180" height="130" fill="#151E30" stroke="#FB7185"/><text x="145" y="185" fill="#2DD4BF" font-family="monospace" font-size="14">HANDS OK</text><text x="375" y="185" fill="#FB7185" font-family="monospace" font-size="14">DIGITS INV</text>`;
    case 'overlay':
      return `<rect x="90" y="90" width="460" height="180" fill="#0B1020" stroke="#818CF8"/><line x1="140" y1="140" x2="500" y2="140" stroke="#2DD4BF" stroke-width="2"/><line x1="140" y1="180" x2="420" y2="180" stroke="#FBBF24" stroke-width="2"/><line x1="140" y1="220" x2="360" y2="220" stroke="#818CF8" stroke-width="2"/>`;
  }
}

function makeArt(spec: ArtSpec): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" role="img"><rect width="640" height="360" fill="#0B1020"/>${motifMarkup(spec.motif)}<text x="24" y="36" fill="#2DD4BF" font-family="monospace" font-size="15">${spec.code}</text><text x="24" y="330" fill="#F1F5F9" font-size="14">${spec.caption}</text></svg>`;
}

export const visuals = {
  cover001: makeArt({
    code: 'CASE 001 // MERIDIAN',
    caption: 'No directional shadows detected',
    motif: 'skyline',
  }),
  c1Street: makeArt({
    code: 'EVIDENCE // STREET PHOTO',
    caption: 'Even noon light · hard shadows absent',
    motif: 'skyline',
  }),
  c1Observatory: makeArt({
    code: 'OBS-LOG 12:04',
    caption: 'Solar azimuth normal for latitude',
    motif: 'sunDial',
  }),
  c1Maintenance: makeArt({
    code: 'ATMOS-ARRAY // ACTIVE',
    caption: 'Mode: MULTIDIRECTIONAL FILL',
    motif: 'arrayPanel',
  }),
  c1Sensor: makeArt({
    code: 'OPTICAL SENSOR FIELD',
    caption: 'Illumination vectors: many directions',
    motif: 'vectorField',
  }),
  c1Basement: makeArt({
    code: 'ISOLATED CHAMBER',
    caption: 'Focused beam still casts a sharp shadow',
    motif: 'chamber',
  }),
  c1Community: makeArt({
    code: 'COMMUNITY // TIMING',
    caption: 'Tower pulses phase-locked ±40ms',
    motif: 'overlay',
  }),

  cover002: makeArt({
    code: 'CASE 002 // CHRONORAIL',
    caption: 'ARRIVAL stamped before DEPARTURE',
    motif: 'trainCar',
  }),
  c2Arrival: makeArt({
    code: 'ARRIVAL STAMP',
    caption: 'Platform A validator imprint',
    motif: 'stamp',
  }),
  c2Departure: makeArt({
    code: 'DEPARTURE LEDGER',
    caption: 'Central Dispatch NTP record',
    motif: 'ledger',
  }),
  c2Timezone: makeArt({
    code: 'ZONE BOUNDARY MEMO',
    caption: 'Passenger clocks on destination offset',
    motif: 'offsetMemo',
  }),
  c2Gps: makeArt({
    code: 'LOCOMOTIVE TELEMETRY',
    caption: 'Continuous 24-minute GPS path',
    motif: 'gpsPath',
  }),
  c2Crew: makeArt({
    code: 'CREW STATEMENT',
    caption: 'No temporal anomaly perceived',
    motif: 'crew',
  }),
  c2Community: makeArt({
    code: 'COMMUNITY // CONVERT',
    caption: '19:05 civic ↔ 18:41 display',
    motif: 'offsetMemo',
  }),

  cover003: makeArt({
    code: 'CASE 003 // ARCHIVE HALL',
    caption: 'Exhibit dated tomorrow, printed today',
    motif: 'newspaper',
  }),
  c3Paper: makeArt({
    code: 'EXHIBIT NEWSPAPER',
    caption: 'Tomorrow’s front page on display',
    motif: 'newspaper',
  }),
  c3Press: makeArt({
    code: 'PRESS SCHEDULE',
    caption: 'Prop print window this morning',
    motif: 'press',
  }),
  c3Metadata: makeArt({
    code: 'FILE METADATA',
    caption: 'Created today · exhibit-desk origin',
    motif: 'metadata',
  }),
  c3Security: makeArt({
    code: 'GALLERY CAMERA',
    caption: 'Paper placed during install overnight',
    motif: 'camera',
  }),
  c3Wire: makeArt({
    code: 'NEWS WIRE CHECK',
    caption: 'No matching tomorrow edition on wire',
    motif: 'wire',
  }),
  c3Community: makeArt({
    code: 'COMMUNITY // CONTRACT',
    caption: 'Partnership for staged future issue',
    motif: 'press',
  }),

  cover004: makeArt({
    code: 'CASE 004 // VOID ROOM',
    caption: 'Extra interior volume · no new wall',
    motif: 'blueprint',
  }),
  c4Blueprint: makeArt({
    code: '1998 BLUEPRINT',
    caption: 'Original plan lacks the alcove',
    motif: 'blueprint',
  }),
  c4Scan: makeArt({
    code: 'LIDAR SCAN TODAY',
    caption: 'New interior volume detected',
    motif: 'lidar',
  }),
  c4Facade: makeArt({
    code: 'FACADE SURVEY',
    caption: 'Exterior envelope unchanged',
    motif: 'facade',
  }),
  c4Workorder: makeArt({
    code: 'RENOVATION WO-4418',
    caption: 'Interior infill · no facade cut',
    motif: 'workorder',
  }),
  c4Witness: makeArt({
    code: 'ARCHIVIST NOTE',
    caption: 'Room after quiet renovation',
    motif: 'note',
  }),
  c4Community: makeArt({
    code: 'COMMUNITY // SECTION',
    caption: 'Before/after cut clarifies infill',
    motif: 'lidar',
  }),

  cover005: makeArt({
    code: 'CASE 005 // ORBIT LOG',
    caption: 'Self-ID arrived before transmit window',
    motif: 'rxLog',
  }),
  c5Rx: makeArt({
    code: 'RECEIVE LOG',
    caption: 'RX 14:02 · sixteen minutes early',
    motif: 'rxLog',
  }),
  c5TxPlan: makeArt({
    code: 'TRANSMIT SCHEDULE',
    caption: 'Primary uplink locked at 14:18',
    motif: 'txPlan',
  }),
  c5Relay: makeArt({
    code: 'RELAY BUFFER NOTE',
    caption: 'Store-and-forward can replay early',
    motif: 'relay',
  }),
  c5Rehearsal: makeArt({
    code: 'REHEARSAL TAKE',
    caption: 'Cached self-ID at 14:02 stamp',
    motif: 'rehearsal',
  }),
  c5Clock: makeArt({
    code: 'SHIP CLOCK AUDIT',
    caption: 'Chronometers remain synchronized',
    motif: 'clockAudit',
  }),
  c5Community: makeArt({
    code: 'COMMUNITY // HASH',
    caption: 'Buffer hash matches rehearsal take',
    motif: 'relay',
  }),

  cover006: makeArt({
    code: 'CASE 006 // DUNE SIGNAL',
    caption: 'Maritime beacon under arid dunes',
    motif: 'beacon',
  }),
  c6Beacon: makeArt({
    code: 'BEACON PHOTOGRAPH',
    caption: 'Rotating lamp in dry sand',
    motif: 'beacon',
  }),
  c6Strata: makeArt({
    code: 'SAND STRATA CORE',
    caption: 'Lakebed clay beneath dune sand',
    motif: 'strata',
  }),
  c6Chart: makeArt({
    code: 'HISTORICAL CHART',
    caption: 'Vanished inland sea mapped here',
    motif: 'chart',
  }),
  c6Power: makeArt({
    code: 'POWER TRACE',
    caption: 'Intermittent barge-era feed',
    motif: 'power',
  }),
  c6Wind: makeArt({
    code: 'WIND PATTERN LOG',
    caption: 'Dunes migrated over old shoreline',
    motif: 'wind',
  }),
  c6Community: makeArt({
    code: 'COMMUNITY // MANIFEST',
    caption: 'Barge delivered lighthouse kit inland',
    motif: 'power',
  }),

  cover007: makeArt({
    code: 'CASE 007 // RETROGRADE',
    caption: 'Hands advance while digits decrement',
    motif: 'hands',
  }),
  c7Hands: makeArt({
    code: 'ANALOG MECHANISM',
    caption: 'Hands track ordinary wall time',
    motif: 'hands',
  }),
  c7Digits: makeArt({
    code: 'DIGITAL OVERLAY',
    caption: 'Digits count down to T-0',
    motif: 'digits',
  }),
  c7Spec: makeArt({
    code: 'INSTRUMENT SPEC',
    caption: 'Dual-mode countdown display',
    motif: 'spec',
  }),
  c7Target: makeArt({
    code: 'COUNTDOWN TARGET',
    caption: 'Launch window T-0 is fixed',
    motif: 'target',
  }),
  c7Sync: makeArt({
    code: 'SYNC PROBE',
    caption: 'Hands ok · digits intentionally inverse',
    motif: 'sync',
  }),
  c7Community: makeArt({
    code: 'COMMUNITY // FIRMWARE',
    caption: 'Flag COUNTDOWN_DISPLAY enabled',
    motif: 'spec',
  }),
} as const;
