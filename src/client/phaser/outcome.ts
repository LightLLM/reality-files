import type { CommunityProgress, PlayerProfile, PublicCase, ScoreBreakdown, SessionState } from '../../shared/types';

export type PostDeductionOutcome = {
  correct: boolean;
  score: number;
  breakdown: ScoreBreakdown | null;
  explanation: string | null;
  reconstruction: string[] | null;
  rejectedAlternatives: string[] | null;
  shareText: string | null;
  achievementsUnlocked: string[];
  hypothesisLabel: string | null;
  hypothesisText: string | null;
  evidenceATitle: string | null;
  evidenceBTitle: string | null;
  communityBonusTitle: string | null;
  communityBonusDetail: string | null;
  session: SessionState;
  community: CommunityProgress;
  profile: PlayerProfile;
  caseData: PublicCase | null;
  msUntilTomorrow: number;
};

let outcome: PostDeductionOutcome | null = null;

export function setPostDeductionOutcome(next: PostDeductionOutcome | null): void {
  outcome = next;
}

export function getPostDeductionOutcome(): PostDeductionOutcome | null {
  return outcome;
}

export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
