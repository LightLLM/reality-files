/** Evidence icon styles — solid pixel chips (no labeled concept atlases). */
export type SpriteIconId =
  | 'chip'
  | 'cell'
  | 'crystal'
  | 'credit'
  | 'keycard'
  | 'document'
  | 'evidence'
  | 'medkit'
  | 'shield';

const ICON_COLOR: Record<SpriteIconId, string> = {
  chip: '#38bdf8',
  cell: '#4ade80',
  crystal: '#c084fc',
  credit: '#fbbf24',
  keycard: '#60a5fa',
  document: '#e2e8f0',
  evidence: '#f59e0b',
  medkit: '#f87171',
  shield: '#2dd4bf',
};

export function iconStyle(id: SpriteIconId): string {
  return [
    `background:${ICON_COLOR[id]}`,
    'border:1px solid rgba(15,23,42,0.65)',
    'border-radius:6px',
    'box-shadow:inset 0 0 0 1px rgba(255,255,255,0.18)',
  ].join(';');
}

export function iconForKind(kind: string): SpriteIconId {
  const key = kind.toLowerCase();
  if (key.includes('photo') || key.includes('camera')) return 'evidence';
  if (key.includes('log') || key.includes('scientific') || key.includes('measure')) return 'chip';
  if (key.includes('equipment') || key.includes('maintenance') || key.includes('power'))
    return 'cell';
  if (key.includes('time') || key.includes('dispatch') || key.includes('stamp')) return 'keycard';
  if (key.includes('memo') || key.includes('ops') || key.includes('spec')) return 'document';
  if (key.includes('sensor') || key.includes('gps') || key.includes('telemetry')) return 'crystal';
  if (key.includes('witness') || key.includes('statement') || key.includes('crew'))
    return 'document';
  if (key.includes('controlled') || key.includes('basement') || key.includes('chamber'))
    return 'shield';
  return 'evidence';
}
