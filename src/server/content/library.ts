import type { PublicCase, PublicCommunityClue } from '../../shared/types.js';
import { PRIVATE_CASES } from './private/cases.js';
import type { PrivateCase } from './private/types.js';

export function getAllPrivateCases(): PrivateCase[] {
  return PRIVATE_CASES;
}

export function getPrivateCaseById(caseId: string): PrivateCase | undefined {
  return PRIVATE_CASES.find((entry) => entry.caseId === caseId);
}

export function getPrivateCaseByEpisode(episode: number): PrivateCase | undefined {
  return PRIVATE_CASES.find((entry) => entry.episode === episode);
}

export function toPublicCase(
  privateCase: PrivateCase,
  communityUnlocked: boolean
): PublicCase {
  const communityClue: PublicCommunityClue | null = communityUnlocked
    ? {
        ...privateCase.communityClue,
        unlocked: true,
      }
    : {
        id: privateCase.communityClue.id,
        title: 'Supplemental Signal',
        summary: 'Community investigators are still stabilizing this channel.',
        detail:
          'Contribute after inspecting three evidence cards to help unlock supplemental evidence. This clue is optional for solving.',
        visual: privateCase.communityClue.visual,
        alt: 'Locked community signal placeholder',
        unlocked: false,
      };

  return {
    caseId: privateCase.caseId,
    episode: privateCase.episode,
    title: privateCase.title,
    difficulty: privateCase.difficulty,
    estimatedSeconds: privateCase.estimatedSeconds,
    intro: privateCase.intro,
    coverVisual: privateCase.coverVisual,
    coverAlt: privateCase.coverAlt,
    clues: privateCase.clues.map((clue) => ({ ...clue })),
    hypotheses: privateCase.hypotheses.map((hypothesis) => ({
      id: hypothesis.id,
      label: hypothesis.label,
      text: hypothesis.text,
    })),
    communityClue,
  };
}
