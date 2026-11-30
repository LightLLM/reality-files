/** Pixel item icons from the Reality Investigator atlas (`items-row.png`). */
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

const ICON_INDEX: Record<SpriteIconId, number> = {
  chip: 0,
  cell: 1,
  crystal: 2,
  credit: 3,
  keycard: 4,
  document: 5,
  evidence: 6,
  medkit: 7,
  shield: 8,
};

/** Tuned against `public/sprites/items-row.png` (680×90). */
const CELL = 67;
const ORIGIN_X = 14;
const ORIGIN_Y = 2;

export function iconStyle(id: SpriteIconId): string {
  const index = ICON_INDEX[id];
  const x = ORIGIN_X + index * CELL;
  return [
    'background-image:url(/sprites/items-row.png)',
    'background-repeat:no-repeat',
    `background-position:-${x}px -${ORIGIN_Y}px`,
    'background-size:680px 90px',
    'image-rendering:pixelated',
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
