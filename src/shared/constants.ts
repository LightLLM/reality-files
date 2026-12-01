export const MAX_ATTEMPTS = 3;
export const MAX_SCORE = 1000;
export const SCORE_CORRECT_DEDUCTION = 700;
export const SCORE_CORRECT_EVIDENCE = 150;
export const SCORE_ATTEMPT_BONUS = [150, 100, 50] as const;
export const COMMUNITY_INSPECT_REQUIREMENT = 3;
export const DEFAULT_COMMUNITY_THRESHOLD = 3;
/** Season day 0 = Case 001. Reset to current UTC launch so live play starts at Mission 001. */
export const LAUNCH_DATE_UTC = '2026-12-01';
export const TOTAL_LAUNCH_CASES = 7;

export const SIGNAL_STATES = [
  'Signal detected',
  'Evidence accumulating',
  'Signal stabilized',
  'Supplemental evidence unlocked',
] as const;
