import type { PrivateCase } from './types.js';
import { visuals as svg } from './visuals.js';


export const PRIVATE_CASES: PrivateCase[] = [
  {
    caseId: 'case-001-shadows',
    version: 1,
    episode: 1,
    title: 'The City Without Shadows',
    difficulty: 'standard',
    estimatedSeconds: 120,
    intro:
      'At 12:04 PM, every person and object in Meridian stopped casting a shadow. The sun remained visible. Streetlights continued operating. Nothing appeared physically damaged. Determine what happened.',
    coverVisual: svg.cover001,
    coverAlt: 'Meridian skyline at noon with visible sun but no cast shadows on the street',
    clues: [
      {
        id: 'c1-street',
        title: 'Street Photograph',
        kind: 'Photograph',
        summary: 'Noon plaza with soft, even brightness and no hard shadows.',
        detail:
          'Pedestrians, lamp posts, and building edges show no directional darkening. Brightness is high and evenly distributed, as if light arrives from many angles at once rather than from a single solar source.',
        visual: svg.c1Street,
        alt: 'City street under the sun with no visible shadows',
      },
      {
        id: 'c1-observatory',
        title: 'Observatory Record',
        kind: 'Scientific log',
        summary: 'Solar position matches expected noon azimuth and elevation.',
        detail:
          'Meridian Observatory confirms the sun was in its predicted sky position at 12:04. Photometric readings of direct solar intensity outside the city boundary were normal. The solar disk did not disappear.',
        visual: svg.c1Observatory,
        alt: 'Observatory diagram showing normal solar position',
      },
      {
        id: 'c1-maintenance',
        title: 'Maintenance Record',
        kind: 'Equipment log',
        summary: 'Experimental atmospheric illumination array activated citywide.',
        detail:
          'Civic Optics Lab ticket: Atmos-Array switched to MULTIDIRECTIONAL FILL at 12:03. The system drives eighty-four tower emitters to flood the street canyon with overlapping fill light for an optics trial.',
        visual: svg.c1Maintenance,
        alt: 'Maintenance panel showing atmospheric array active in multidirectional mode',
      },
      {
        id: 'c1-sensor',
        title: 'Optical Sensor Field',
        kind: 'Measurement',
        summary: 'Sensors record illumination arriving from many directions.',
        detail:
          'Roof-mounted vector sensors inside Meridian show dozens of bright incidence angles. No single dominant solar vector remains. The resulting light field cancels hard shadow formation on exposed surfaces.',
        visual: svg.c1Sensor,
        alt: 'Sensor plot with illumination vectors from many directions',
      },
      {
        id: 'c1-basement',
        title: 'Basement Chamber',
        kind: 'Controlled observation',
        summary: 'A sealed room with one focused beam still casts a normal shadow.',
        detail:
          'In a Faraday-isolated basement with the city array blocked, a single spotlight produces a sharp shadow. Objects are opaque and still obstruct light. The anomaly is environmental lighting, not a change to matter itself.',
        visual: svg.c1Basement,
        alt: 'Basement test chamber where a spotlight still creates a sharp shadow',
      },
    ],
    hypotheses: [
      {
        id: 'h1-transparent',
        label: 'A',
        text: 'The city’s objects became transparent to sunlight.',
        rejectReason:
          'The basement beam still casts a solid shadow, proving objects remain opaque.',
      },
      {
        id: 'h1-array',
        label: 'B',
        text: 'An experimental illumination system created multidirectional diffuse lighting.',
        rejectReason: '',
      },
      {
        id: 'h1-sun',
        label: 'C',
        text: 'The sun temporarily disappeared.',
        rejectReason:
          'Observatory logs show a normal solar disk and expected solar position.',
      },
      {
        id: 'h1-timeline',
        label: 'D',
        text: 'The city entered an alternate timeline.',
        rejectReason:
          'No temporal discontinuity is required; local lighting records explain the effect.',
      },
    ],
    correctHypothesisId: 'h1-array',
    acceptedPairs: [
      ['c1-maintenance', 'c1-sensor'],
      ['c1-sensor', 'c1-maintenance'],
      ['c1-maintenance', 'c1-basement'],
      ['c1-basement', 'c1-maintenance'],
      ['c1-sensor', 'c1-basement'],
      ['c1-basement', 'c1-sensor'],
      ['c1-street', 'c1-maintenance'],
      ['c1-maintenance', 'c1-street'],
      ['c1-street', 'c1-sensor'],
      ['c1-sensor', 'c1-street'],
    ],
    explanation:
      'The Atmos-Array flooded Meridian with overlapping fill light from many towers. Multidirectional illumination erased hard shadows while the sun remained present. Opaque objects still cast shadows under a single beam when isolated from the array.',
    incorrectFeedback: {
      wrongHypothesis:
        'Your explanation does not reconcile the observatory sun reading with the street-level lighting field.',
      wrongEvidence:
        'That pair is suggestive, but it does not uniquely establish the lighting mechanism. Re-check the array status against optical vectors or the basement control.',
      bothWrong:
        'The archive needs a tighter causal chain. Compare the active city lighting system with how light behaves inside versus outside its field.',
    },
    softHint:
      'Compare the active city lighting system with a control room outside its field.',
    communityClue: {
      id: 'c1-community',
      title: 'Emitter Timing Overlay',
      summary: 'Community investigators synced tower pulse logs with the 12:03 activation.',
      detail:
        'Shared timing overlays show each Atmos-Array tower phase-locked within 40ms of activation, producing a near-uniform fill hemisphere over downtown Meridian.',
      visual: svg.c1Community,
      alt: 'Community-synced tower pulse overlay',
    },
    reconstruction: [
      'Street photography shows missing directional shadows despite a bright scene.',
      'Observatory data keeps the sun in place, eliminating disappearance theories.',
      'Maintenance records reveal Atmos-Array MULTIDIRECTIONAL FILL activation.',
      'Optical sensors confirm many simultaneous illumination vectors.',
      'The basement control proves matter still blocks light under a single beam.',
      'Conclusion: engineered diffuse lighting erased outdoor shadows.',
    ],
    narrativeFragment:
      'Reality File 001 closed. Meridian’s noon was rewritten by civic light, not by the sun.',
    editorialApproved: true,
  },
  {
    caseId: 'case-002-train',
    version: 1,
    episode: 2,
    title: 'The Train That Arrived Yesterday',
    difficulty: 'standard',
    estimatedSeconds: 130,
    intro:
      'Platform clocks show Chronorail 7 arriving at 18:41. Dispatch records insist the same train did not depart Central until 19:05. Reconstruct the timeline.',
    coverVisual: svg.cover002,
    coverAlt: 'Passenger train at a platform with conflicting arrival and departure stamps',
    clues: [
      {
        id: 'c2-arrival',
        title: 'Arrival Stamp',
        kind: 'Time record',
        summary: 'Station A stamped arrival at 18:41 local official time.',
        detail:
          'The platform validator imprinted ticket stock at 18:41:12. CCTV frame metadata matches that stamp within one second.',
        visual: svg.c2Arrival,
        alt: 'Arrival stamp reading 18:41',
      },
      {
        id: 'c2-departure',
        title: 'Departure Ledger',
        kind: 'Dispatch log',
        summary: 'Central Dispatch logged departure at 19:05.',
        detail:
          'Dispatch used Network Time Protocol synchronized to UTC. The locomotive left Central at 19:05:03 after a late crew handoff.',
        visual: svg.c2Departure,
        alt: 'Dispatch ledger showing 19:05 departure',
      },
      {
        id: 'c2-timezone',
        title: 'Zone Boundary Memo',
        kind: 'Operations memo',
        summary: 'Station A recently switched display clocks to Destination Local Offset.',
        detail:
          'A quiet ops change moved Station A passenger displays to a -24 minute tourist-zone offset while backend logs remained on civic standard time.',
        visual: svg.c2Timezone,
        alt: 'Memo describing a destination local offset of minus 24 minutes',
      },
      {
        id: 'c2-gps',
        title: 'Locomotive Telemetry',
        kind: 'Sensor log',
        summary: 'GPS path is continuous with no spatial jump.',
        detail:
          'Wheel and GPS telemetry show a normal 24-minute run from Central to Station A. There is no teleportation event—only a clock labeling mismatch.',
        visual: svg.c2Gps,
        alt: 'Continuous GPS path between Central and Station A',
      },
      {
        id: 'c2-crew',
        title: 'Crew Statement',
        kind: 'Witness statement',
        summary: 'Engineer reports a routine late departure, ordinary ride.',
        detail:
          'Crew perceived no temporal anomaly. They departed late, arrived on the physical schedule, and were confused by platform signage celebrating an “early” arrival.',
        visual: svg.c2Crew,
        alt: 'Crew statement describing a routine late trip',
      },
    ],
    hypotheses: [
      {
        id: 'h2-time-travel',
        label: 'A',
        text: 'The train traveled backward through time.',
        rejectReason: 'Telemetry shows a continuous forward journey with normal duration.',
      },
      {
        id: 'h2-offset',
        label: 'B',
        text: 'Station clocks used a destination offset that made arrival appear earlier than departure.',
        rejectReason: '',
      },
      {
        id: 'h2-forged',
        label: 'C',
        text: 'Dispatch forged the departure time.',
        rejectReason: 'Independent GPS and crew timing corroborate the 19:05 departure.',
      },
      {
        id: 'h2-clone',
        label: 'D',
        text: 'A duplicate train arrived from a parallel schedule.',
        rejectReason: 'A single continuous vehicle identity is present end to end.',
      },
    ],
    correctHypothesisId: 'h2-offset',
    acceptedPairs: [
      ['c2-arrival', 'c2-timezone'],
      ['c2-timezone', 'c2-arrival'],
      ['c2-departure', 'c2-timezone'],
      ['c2-timezone', 'c2-departure'],
      ['c2-timezone', 'c2-gps'],
      ['c2-gps', 'c2-timezone'],
      ['c2-arrival', 'c2-departure'],
      ['c2-departure', 'c2-arrival'],
    ],
    explanation:
      'Station A passenger clocks displayed Destination Local Offset (−24 minutes) while dispatch remained on civic standard time. A 19:05 departure arriving after a 24-minute run reads as 18:41 on the offset display—an accounting paradox, not a temporal one.',
    incorrectFeedback: {
      wrongHypothesis:
        'Extraordinary travel is unnecessary if the two clocks are not in the same labeling system.',
      wrongEvidence:
        'Link the conflicting stamps to the operations memo that changed Station A displays.',
      bothWrong:
        'Rebuild the timeline in one time standard before concluding the train moved oddly.',
    },
    softHint:
      'Reconcile both timestamps against the Station A display policy memo.',
    communityClue: {
      id: 'c2-community',
      title: 'Offset Conversion Chart',
      summary: 'Investigators published a civic-to-display conversion strip.',
      detail:
        '19:05 civic maps to 18:41 destination display. The chart closes the apparent causality loop.',
      visual: svg.c2Community,
      alt: 'Conversion chart between civic and destination display time',
    },
    reconstruction: [
      'Arrival stamp and CCTV agree on 18:41 display time.',
      'Dispatch and GPS agree on a 19:05 civic departure.',
      'Ops memo reveals Station A used a −24 minute destination offset.',
      'Telemetry duration matches the offset exactly.',
      'Conclusion: mismatched clock labels, not reverse travel.',
    ],
    narrativeFragment:
      'Reality File 002 closed. The timetable lied; the rails did not.',
    editorialApproved: true,
  },
  {
    caseId: 'case-003-museum',
    version: 1,
    episode: 3,
    title: 'The Museum of Tomorrow',
    difficulty: 'advanced',
    estimatedSeconds: 140,
    intro:
      'The Archive Hall displays tomorrow’s newspaper today. The ink is dry. The story describes an event that has not occurred. Find the contradiction that explains the exhibit.',
    coverVisual: svg.cover003,
    coverAlt: 'Museum exhibit case presenting a newspaper dated tomorrow',
    clues: [
      {
        id: 'c3-paper',
        title: 'Exhibit Newspaper',
        kind: 'Artifact',
        summary: 'Front page dated tomorrow, printed with today’s press run code.',
        detail:
          'The masthead shows tomorrow’s date. The printer control strip encodes today’s morning press identification.',
        visual: svg.c3Paper,
        alt: 'Newspaper exhibit dated tomorrow',
      },
      {
        id: 'c3-press',
        title: 'Press Schedule',
        kind: 'Operations log',
        summary: 'Morning edition printed at 09:12 today for a staged preview.',
        detail:
          'City Press ran a sealed “future front page” mock for the museum partnership. Copy was speculative fiction labeled for exhibit use only.',
        visual: svg.c3Press,
        alt: 'Press schedule showing staged future front page print',
      },
      {
        id: 'c3-metadata',
        title: 'File Metadata',
        kind: 'Digital record',
        summary: 'Layout file created yesterday with status DRAFT-FICTION.',
        detail:
          'Design software metadata marks the page as non-publishable fiction. Public wires never received the story.',
        visual: svg.c3Metadata,
        alt: 'Metadata panel showing DRAFT-FICTION status',
      },
      {
        id: 'c3-security',
        title: 'Gallery Camera',
        kind: 'Security log',
        summary: 'Curators installed the paper at 10:05; no later swap occurred.',
        detail:
          'Chain of custody is intact. The exhibited paper is the same mock printed at 09:12.',
        visual: svg.c3Security,
        alt: 'Security timeline of exhibit installation',
      },
      {
        id: 'c3-wire',
        title: 'News Wire Check',
        kind: 'External check',
        summary: 'No cooperating outlet has tomorrow’s story on the live wire.',
        detail:
          'Live civic wire remains empty for that headline. The “prediction” never entered real distribution.',
        visual: svg.c3Wire,
        alt: 'Empty live news wire for the exhibit headline',
      },
    ],
    hypotheses: [
      {
        id: 'h3-precog',
        label: 'A',
        text: 'The museum obtained a genuine future newspaper.',
        rejectReason: 'Press and metadata identify a staged fiction mock, not a future feed.',
      },
      {
        id: 'h3-mock',
        label: 'B',
        text: 'The exhibit is a staged press mock printed today with tomorrow’s date.',
        rejectReason: '',
      },
      {
        id: 'h3-hack',
        label: 'C',
        text: 'Someone hacked reality to insert tomorrow’s events.',
        rejectReason: 'No live wire distribution or post-install swap supports that claim.',
      },
      {
        id: 'h3-loop',
        label: 'D',
        text: 'Visitors are trapped in a closed time loop.',
        rejectReason: 'Only the exhibit artifact is anomalous; museum operations continue linearly.',
      },
    ],
    correctHypothesisId: 'h3-mock',
    acceptedPairs: [
      ['c3-paper', 'c3-press'],
      ['c3-press', 'c3-paper'],
      ['c3-press', 'c3-metadata'],
      ['c3-metadata', 'c3-press'],
      ['c3-paper', 'c3-metadata'],
      ['c3-metadata', 'c3-paper'],
      ['c3-press', 'c3-wire'],
      ['c3-wire', 'c3-press'],
    ],
    explanation:
      'The newspaper is a collaborative mock: printed today, dated tomorrow, tagged DRAFT-FICTION, and never released on the live wire. The museum displays theatrical futures, not recovered tomorrows.',
    incorrectFeedback: {
      wrongHypothesis:
        'Treat the date on the masthead as a claim to test, not as proof of time travel.',
      wrongEvidence:
        'Connect the printed artifact to the press schedule or fiction metadata.',
      bothWrong:
        'Look for production evidence that the page was manufactured as an exhibit prop.',
    },
    softHint:
      'Check whether the page was manufactured as an exhibit prop rather than delivered from tomorrow.',
    communityClue: {
      id: 'c3-community',
      title: 'Partnership Contract Excerpt',
      summary: 'Investigators shared the museum-press preview clause.',
      detail:
        'Contract language authorizes “future-dated fictional fronts” for educational display.',
      visual: svg.c3Community,
      alt: 'Contract excerpt authorizing fictional future front pages',
    },
    reconstruction: [
      'Artifact shows tomorrow’s date with today’s press code.',
      'Press schedule confirms a staged preview print at 09:12.',
      'Metadata labels the layout DRAFT-FICTION.',
      'Live wire never carried the story.',
      'Conclusion: theatrical mock, not precognition.',
    ],
    narrativeFragment:
      'Reality File 003 closed. Tomorrow on display is still only paper.',
    editorialApproved: true,
  },
  {
    caseId: 'case-004-room',
    version: 1,
    episode: 4,
    title: 'The Room That Should Not Exist',
    difficulty: 'advanced',
    estimatedSeconds: 150,
    intro:
      'Floor scanners detect an interior chamber with no matching exterior wall. Staff can enter it. Blueprints from 1998 show empty structure. Map the contradiction.',
    coverVisual: svg.cover004,
    coverAlt: 'Side-by-side blueprint and modern scan showing an impossible interior room',
    clues: [
      {
        id: 'c4-blueprint',
        title: '1998 Blueprint',
        kind: 'Floor plan',
        summary: 'Original plan shows a mechanical shaft, not a room.',
        detail:
          'Permit drawings allocate the volume to an elevator overrun shaft with no occupiable floor.',
        visual: svg.c4Blueprint,
        alt: '1998 blueprint with mechanical shaft',
      },
      {
        id: 'c4-scan',
        title: 'Today’s Lidar Scan',
        kind: 'Spatial scan',
        summary: 'Scan reports a finished 4×4m room with door and lighting.',
        detail:
          'Point cloud includes furniture-scale surfaces and a doorway connecting to the east corridor.',
        visual: svg.c4Scan,
        alt: 'Lidar scan showing a finished interior room',
      },
      {
        id: 'c4-facade',
        title: 'Facade Survey',
        kind: 'Exterior survey',
        summary: 'Outer envelope dimensions unchanged since renovation.',
        detail:
          'Laser facade survey matches 1998 exterior extents. No added bay or bulge exists outside.',
        visual: svg.c4Facade,
        alt: 'Exterior facade measurements matching original envelope',
      },
      {
        id: 'c4-workorder',
        title: 'Renovation Work Order',
        kind: 'Maintenance record',
        summary: 'Shaft converted to secure storage during 2021 retrofit.',
        detail:
          'Contractors floored the overrun shaft, added a corridor door, and reclassified the volume as Secure Storage B. Exterior walls were untouched.',
        visual: svg.c4Workorder,
        alt: 'Work order converting shaft to secure storage',
      },
      {
        id: 'c4-witness',
        title: 'Archivist Note',
        kind: 'Witness statement',
        summary: 'Staff call it the “new room” but use it for boxed files.',
        detail:
          'No one claims supernatural construction. Access began after the 2021 retrofit when keys were issued for Storage B.',
        visual: svg.c4Witness,
        alt: 'Archivist note about Secure Storage B',
      },
    ],
    hypotheses: [
      {
        id: 'h4-pocket',
        label: 'A',
        text: 'A pocket dimension attached itself to the building.',
        rejectReason: 'Work orders document a mundane shaft-to-storage conversion.',
      },
      {
        id: 'h4-conversion',
        label: 'B',
        text: 'A mechanical shaft was converted into an interior room without changing the exterior.',
        rejectReason: '',
      },
      {
        id: 'h4-blueprint-fake',
        label: 'C',
        text: 'The 1998 blueprint is forged and the room always existed.',
        rejectReason: 'Facade survey still matches the original exterior envelope.',
      },
      {
        id: 'h4-scan-error',
        label: 'D',
        text: 'The lidar scan hallucinated the room.',
        rejectReason: 'Staff physically enter and store files in the space.',
      },
    ],
    correctHypothesisId: 'h4-conversion',
    acceptedPairs: [
      ['c4-blueprint', 'c4-workorder'],
      ['c4-workorder', 'c4-blueprint'],
      ['c4-scan', 'c4-workorder'],
      ['c4-workorder', 'c4-scan'],
      ['c4-facade', 'c4-workorder'],
      ['c4-workorder', 'c4-facade'],
      ['c4-blueprint', 'c4-scan'],
      ['c4-scan', 'c4-blueprint'],
    ],
    explanation:
      'The “impossible” room is the old elevator overrun shaft, floored and sealed during the 2021 retrofit. Interior volume appeared without exterior growth because the space was always inside the envelope—just previously non-occupiable.',
    incorrectFeedback: {
      wrongHypothesis:
        'Compare interior change against an unchanged facade before invoking new physics.',
      wrongEvidence:
        'Pair the old shaft plan with the renovation work order that created Storage B.',
      bothWrong:
        'Ask what interior reclassification could add a room without adding outside walls.',
    },
    softHint:
      'Reconcile the lidar volume with whether the exterior walls ever moved.',
    communityClue: {
      id: 'c4-community',
      title: 'Before/After Section Cut',
      summary: 'Community drafted a sectional overlay of shaft versus storage.',
      detail:
        'The overlay shows identical exterior lines with a new floor slab inserted in the shaft void.',
      visual: svg.c4Community,
      alt: 'Section overlay of shaft converted to room',
    },
    reconstruction: [
      '1998 plans allocate the volume to a shaft.',
      'Modern scan shows an occupiable room.',
      'Facade extents never grew.',
      '2021 work order floored the shaft as Storage B.',
      'Conclusion: interior conversion, not extra-dimensional architecture.',
    ],
    narrativeFragment:
      'Reality File 004 closed. The room was always inside the walls—waiting for a floor.',
    editorialApproved: true,
  },
  {
    caseId: 'case-005-astronaut',
    version: 1,
    episode: 5,
    title: "The Astronaut's Duplicate Signal",
    difficulty: 'advanced',
    estimatedSeconds: 140,
    intro:
      'Commander Reyes receives a voice packet that authenticates as her own transmitter—sixteen minutes before she is scheduled to send it. Audit the communication log.',
    coverVisual: svg.cover005,
    coverAlt: 'Orbital communication console showing a self-identified signal arriving early',
    clues: [
      {
        id: 'c5-rx',
        title: 'Receive Log',
        kind: 'Comms log',
        summary: 'Packet received at 14:02 with SELF-ID fingerprint.',
        detail:
          'Cryptographic fingerprint matches Reyes’ suit radio certificate. Payload is a routine status phrase she planned to speak later.',
        visual: svg.c5Rx,
        alt: 'Receive log with self-id packet at 14:02',
      },
      {
        id: 'c5-tx-plan',
        title: 'Transmit Schedule',
        kind: 'Ops plan',
        summary: 'Reyes’ outbound window opens at 14:18.',
        detail:
          'Flight rules schedule her next voice pass at 14:18 after antenna handover.',
        visual: svg.c5TxPlan,
        alt: 'Transmit schedule listing 14:18 window',
      },
      {
        id: 'c5-relay',
        title: 'Relay Buffer Note',
        kind: 'Ground memo',
        summary: 'Ground relay replayed a rehearsal capture by mistake.',
        detail:
          'Overnight rehearsal audio was stored in the active uplink buffer. At 14:02 the relay flushed the buffer to the cabin channel with original certificates intact.',
        visual: svg.c5Relay,
        alt: 'Memo about rehearsal audio flushed from relay buffer',
      },
      {
        id: 'c5-rehearsal',
        title: 'Rehearsal Take',
        kind: 'Audio transcript',
        summary: 'Identical phrase recorded during yesterday’s sim.',
        detail:
          'Transcript of sim take #4 matches the 14:02 cabin audio word for word, including a cough Reyes only made in rehearsal.',
        visual: svg.c5Rehearsal,
        alt: 'Rehearsal transcript matching the early signal',
      },
      {
        id: 'c5-clock',
        title: 'Ship Clock Audit',
        kind: 'Time record',
        summary: 'Vehicle clocks remain synchronized to mission UTC.',
        detail:
          'No shipboard clock skew large enough to move 14:18 to 14:02 exists. The anomaly is content routing, not time dilation.',
        visual: svg.c5Clock,
        alt: 'Clock audit showing synchronized mission time',
      },
    ],
    hypotheses: [
      {
        id: 'h5-future-self',
        label: 'A',
        text: 'A future transmission from Reyes arrived early.',
        rejectReason: 'The audio matches a prior rehearsal, not a future utterance.',
      },
      {
        id: 'h5-buffer',
        label: 'B',
        text: 'A ground relay replayed yesterday’s rehearsal with valid certificates.',
        rejectReason: '',
      },
      {
        id: 'h5-impersonator',
        label: 'C',
        text: 'An external actor forged Reyes’ identity live.',
        rejectReason:
          'The packet carries rehearsal artifacts and was flushed from a known ground buffer.',
      },
      {
        id: 'h5-dilation',
        label: 'D',
        text: 'Orbital time dilation desynchronized the schedule.',
        rejectReason: 'Clock audit shows mission UTC alignment within tolerance.',
      },
    ],
    correctHypothesisId: 'h5-buffer',
    acceptedPairs: [
      ['c5-rx', 'c5-relay'],
      ['c5-relay', 'c5-rx'],
      ['c5-relay', 'c5-rehearsal'],
      ['c5-rehearsal', 'c5-relay'],
      ['c5-rx', 'c5-rehearsal'],
      ['c5-rehearsal', 'c5-rx'],
      ['c5-tx-plan', 'c5-relay'],
      ['c5-relay', 'c5-tx-plan'],
    ],
    explanation:
      'The “message from herself” was a rehearsal take sitting in the ground relay buffer. When the buffer flushed, certificates still validated as Reyes, creating an apparent premature self-transmission.',
    incorrectFeedback: {
      wrongHypothesis:
        'Authentication proves source certificate, not that the audio was spoken in the future.',
      wrongEvidence:
        'Connect the early receive event to the relay buffer or matching rehearsal take.',
      bothWrong:
        'Search ground-side routing before concluding the cabin radio violated causality.',
    },
    softHint:
      'Ask whether the early self-ID could be a buffered replay instead of a live transmit.',
    communityClue: {
      id: 'c5-community',
      title: 'Buffer Hash Match',
      summary: 'Investigators matched cabin audio hash to sim take #4.',
      detail:
        'Byte-identical hash confirms replay rather than a new recording.',
      visual: svg.c5Community,
      alt: 'Hash match between cabin audio and rehearsal take',
    },
    reconstruction: [
      'Cabin received a self-authenticated packet at 14:02.',
      'Outbound window was still 14:18.',
      'Relay memo admits flushing a rehearsal buffer.',
      'Transcript includes rehearsal-only artifacts.',
      'Conclusion: replayed practice audio, not future speech.',
    ],
    narrativeFragment:
      'Reality File 005 closed. Echoes can wear your credentials.',
    editorialApproved: true,
  },
  {
    caseId: 'case-006-lighthouse',
    version: 1,
    episode: 6,
    title: 'The Lighthouse Beneath the Desert',
    difficulty: 'expert',
    estimatedSeconds: 150,
    intro:
      'Dune surveyors map a rotating maritime beacon under dry sand, kilometers from any coast. Interpret the environmental evidence.',
    coverVisual: svg.cover006,
    coverAlt: 'A lighthouse lamp emerging from desert dunes',
    clues: [
      {
        id: 'c6-beacon',
        title: 'Beacon Photograph',
        kind: 'Photograph',
        summary: 'Fresnel lamp assembly protrudes from a dune crest.',
        detail:
          'Housing matches late-industrial coastal lighthouse optics, including salt-resistant fittings now abraded by sand.',
        visual: svg.c6Beacon,
        alt: 'Lighthouse lamp standing in desert sand',
      },
      {
        id: 'c6-strata',
        title: 'Sand Strata Core',
        kind: 'Environmental sample',
        summary: 'Cores show lacustrine clay beneath modern dunes.',
        detail:
          'Sediment layers include freshwater lakebed clay and shoreline gravel—evidence of a vanished inland sea.',
        visual: svg.c6Strata,
        alt: 'Sediment core with lakebed clay under dune sand',
      },
      {
        id: 'c6-chart',
        title: 'Historical Chart',
        kind: 'Map',
        summary: 'Century-old chart marks Beacon Point on Lake Meridian.',
        detail:
          'Before the lake retreated, Beacon Point guided ore barges. The charted coordinates match the modern find within twenty meters.',
        visual: svg.c6Chart,
        alt: 'Historical chart of Lake Meridian with Beacon Point',
      },
      {
        id: 'c6-power',
        title: 'Power Trace',
        kind: 'Equipment reading',
        summary: 'Lamp still draws from a buried geothermal spur.',
        detail:
          'A maintenance spur from an old lakeside plant still energizes the rotation motor on a low duty cycle.',
        visual: svg.c6Power,
        alt: 'Power trace from buried geothermal spur',
      },
      {
        id: 'c6-wind',
        title: 'Wind Pattern Log',
        kind: 'Environmental log',
        summary: 'Seasonal winds exhume and rebury the tower on a multi-year cycle.',
        detail:
          'Survey notes describe previous partial exposures. The desert did not teleport a lighthouse; it uncovered one.',
        visual: svg.c6Wind,
        alt: 'Wind pattern log describing cyclic dune exposure',
      },
    ],
    hypotheses: [
      {
        id: 'h6-portal',
        label: 'A',
        text: 'A coastal lighthouse was transposed here by a spatial anomaly.',
        rejectReason: 'Historical charts place a lake beacon at these coordinates.',
      },
      {
        id: 'h6-relict',
        label: 'B',
        text: 'A relict lake beacon was buried after the inland sea retreated and is now re-exposed.',
        rejectReason: '',
      },
      {
        id: 'h6-mirage',
        label: 'C',
        text: 'The lighthouse is a heat mirage.',
        rejectReason: 'Physical housing, power draw, and sediment context are tangible.',
      },
      {
        id: 'h6-film',
        label: 'D',
        text: 'Filmmakers built a temporary prop overnight.',
        rejectReason: 'Buried foundations and century-old charts contradict a overnight prop.',
      },
    ],
    correctHypothesisId: 'h6-relict',
    acceptedPairs: [
      ['c6-beacon', 'c6-chart'],
      ['c6-chart', 'c6-beacon'],
      ['c6-strata', 'c6-chart'],
      ['c6-chart', 'c6-strata'],
      ['c6-strata', 'c6-wind'],
      ['c6-wind', 'c6-strata'],
      ['c6-beacon', 'c6-strata'],
      ['c6-strata', 'c6-beacon'],
      ['c6-power', 'c6-chart'],
      ['c6-chart', 'c6-power'],
    ],
    explanation:
      'Beacon Point once lit Lake Meridian. When the lake dried, dunes buried the tower. Wind cycles re-exposed the still-powered optic. The desert scene is a shoreline ghost, not a teleported coast.',
    incorrectFeedback: {
      wrongHypothesis:
        'Ask what environment used to be here before assuming the lighthouse moved.',
      wrongEvidence:
        'Pair the physical beacon with the historical lake chart or sediment cores.',
      bothWrong:
        'Look for shoreline history beneath the dunes.',
    },
    softHint:
      'Treat the dunes as cover over an older shoreline, not as a teleported coast.',
    communityClue: {
      id: 'c6-community',
      title: 'Barge Manifest Fragment',
      summary: 'Community recovered a barge log referencing Beacon Point lights.',
      detail:
        'Manifest confirms commercial traffic once depended on this exact lamp.',
      visual: svg.c6Community,
      alt: 'Barge manifest mentioning Beacon Point',
    },
    reconstruction: [
      'A maritime optic stands in dry dunes.',
      'Sediment cores preserve a former lakebed.',
      'Old charts mark Beacon Point at these coordinates.',
      'Buried power and wind cycles explain survival and exposure.',
      'Conclusion: relict inland lighthouse, re-emerged.',
    ],
    narrativeFragment:
      'Reality File 006 closed. Some seas leave their lanterns behind.',
    editorialApproved: true,
  },
  {
    caseId: 'case-007-clock',
    version: 1,
    episode: 7,
    title: 'The Clock That Counted Backward',
    difficulty: 'expert',
    estimatedSeconds: 150,
    intro:
      'In the Chronometrics Lab, analog hands move forward while the digital overlay decrements. Technicians swear both systems are healthy. Rebuild the sequence.',
    coverVisual: svg.cover007,
    coverAlt: 'Laboratory clock with forward hands and backward digits',
    clues: [
      {
        id: 'c7-hands',
        title: 'Analog Mechanism',
        kind: 'Equipment reading',
        summary: 'Escapement advances normally; hands move clockwise.',
        detail:
          'High-speed capture shows correct gear train motion. Mechanical time is progressing forward.',
        visual: svg.c7Hands,
        alt: 'Analog clock mechanism advancing clockwise',
      },
      {
        id: 'c7-digits',
        title: 'Digital Overlay',
        kind: 'Display log',
        summary: 'Seven-segment display decrements one second per second.',
        detail:
          'Overlay firmware renders a countdown buffer, not wall-clock time. Variable name in logs: RETROGRADE_VIEW.',
        visual: svg.c7Digits,
        alt: 'Digital overlay labeled RETROGRADE_VIEW',
      },
      {
        id: 'c7-spec',
        title: 'Instrument Spec',
        kind: 'Scientific document',
        summary: 'Device is a teaching clock demonstrating relative counters.',
        detail:
          'Manual: “Hands show absolute lab time. Digits may mirror a selected countdown target for pedagogy.”',
        visual: svg.c7Spec,
        alt: 'Spec sheet describing pedagogical countdown overlay',
      },
      {
        id: 'c7-target',
        title: 'Countdown Target',
        kind: 'Lab notebook',
        summary: 'Target event is coolant purge at 16:00; overlay shows remaining seconds.',
        detail:
          'Notebook pairs the display with purge T-minus values. At observation time, remaining seconds were decreasing as expected.',
        visual: svg.c7Target,
        alt: 'Notebook linking overlay to purge countdown',
      },
      {
        id: 'c7-sync',
        title: 'Sync Probe',
        kind: 'Measurement',
        summary: 'Both subsystems share one oscillator; only rendering differs.',
        detail:
          'Probe confirms a single timing crystal. Digits invert sign in software before render; physics is not reversing.',
        visual: svg.c7Sync,
        alt: 'Sync probe showing shared oscillator with inverted digital render',
      },
    ],
    hypotheses: [
      {
        id: 'h7-time-reverse',
        label: 'A',
        text: 'Local time is physically running backward.',
        rejectReason: 'Analog mechanism and shared oscillator advance forward.',
      },
      {
        id: 'h7-countdown',
        label: 'B',
        text: 'The digits show a pedagogical countdown while hands show forward lab time.',
        rejectReason: '',
      },
      {
        id: 'h7-broken',
        label: 'C',
        text: 'The analog clock is broken and only digits are trustworthy.',
        rejectReason: 'Escapement capture shows healthy forward motion.',
      },
      {
        id: 'h7-two-universes',
        label: 'D',
        text: 'The clock straddles two universes with opposite arrows of time.',
        rejectReason: 'One oscillator drives both; only the digit renderer inverts sign.',
      },
    ],
    correctHypothesisId: 'h7-countdown',
    acceptedPairs: [
      ['c7-digits', 'c7-spec'],
      ['c7-spec', 'c7-digits'],
      ['c7-digits', 'c7-target'],
      ['c7-target', 'c7-digits'],
      ['c7-spec', 'c7-target'],
      ['c7-target', 'c7-spec'],
      ['c7-hands', 'c7-sync'],
      ['c7-sync', 'c7-hands'],
      ['c7-sync', 'c7-digits'],
      ['c7-digits', 'c7-sync'],
    ],
    explanation:
      'The instrument is a teaching clock: hands track lab time forward while the digital overlay renders a signed countdown to the coolant purge. One oscillator, two presentations—no reversed physics.',
    incorrectFeedback: {
      wrongHypothesis:
        'Separate the rendering mode from the mechanical arrow of time.',
      wrongEvidence:
        'Connect the decrementing digits to the spec or countdown target notes.',
      bothWrong:
        'Identify what quantity the digits were configured to display.',
    },
    softHint:
      'Separate wall-time hands from a countdown digit layer sharing one face.',
    communityClue: {
      id: 'c7-community',
      title: 'Firmware Flag Dump',
      summary: 'Investigators dumped RETROGRADE_VIEW=1 from the overlay board.',
      detail:
        'Flag forces countdown rendering until purge completes.',
      visual: svg.c7Community,
      alt: 'Firmware dump showing RETROGRADE_VIEW enabled',
    },
    reconstruction: [
      'Hands advance with a healthy escapement.',
      'Digits decrement under RETROGRADE_VIEW.',
      'Spec defines digits as optional countdown pedagogy.',
      'Notebook ties the overlay to purge T-minus.',
      'Sync probe shows one forward oscillator.',
      'Conclusion: dual display modes, not reversed time.',
    ],
    narrativeFragment:
      'Reality File 007 closed. Counting backward is still moving forward.',
    editorialApproved: true,
  },
];
