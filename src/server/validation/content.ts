import { getAllPrivateCases } from '../content/library.js';
import type { PrivateCase } from '../content/private/types.js';

export type ContentIssue = {
  caseId: string;
  message: string;
};

export function validatePrivateCase(privateCase: PrivateCase): ContentIssue[] {
  const issues: ContentIssue[] = [];
  const id = privateCase.caseId;

  if (!privateCase.editorialApproved) {
    issues.push({ caseId: id, message: 'Case is not editorially approved' });
  }
  if (privateCase.clues.length !== 5) {
    issues.push({ caseId: id, message: 'Case must have exactly five primary clues' });
  }
  if (privateCase.hypotheses.length < 3 || privateCase.hypotheses.length > 4) {
    issues.push({ caseId: id, message: 'Case must have 3 or 4 hypotheses' });
  }

  const clueIds = privateCase.clues.map((clue) => clue.id);
  if (new Set(clueIds).size !== clueIds.length) {
    issues.push({ caseId: id, message: 'Duplicate clue IDs' });
  }

  const hypothesisIds = privateCase.hypotheses.map((hypothesis) => hypothesis.id);
  if (new Set(hypothesisIds).size !== hypothesisIds.length) {
    issues.push({ caseId: id, message: 'Duplicate hypothesis IDs' });
  }

  if (!hypothesisIds.includes(privateCase.correctHypothesisId)) {
    issues.push({ caseId: id, message: 'Correct hypothesis missing from hypotheses list' });
  }

  for (const pair of privateCase.acceptedPairs) {
    if (!clueIds.includes(pair[0]) || !clueIds.includes(pair[1])) {
      issues.push({ caseId: id, message: `Accepted pair references unknown clue: ${pair}` });
    }
    if (pair[0] === pair[1]) {
      issues.push({ caseId: id, message: 'Accepted pair must use distinct clues' });
    }
  }

  if (privateCase.acceptedPairs.length === 0) {
    issues.push({ caseId: id, message: 'At least one accepted evidence pair required' });
  }

  if (!privateCase.explanation.trim()) {
    issues.push({ caseId: id, message: 'Explanation required' });
  }

  if (!privateCase.softHint.trim()) {
    issues.push({ caseId: id, message: 'Soft hint required' });
  }

  if (privateCase.reconstruction.length < 4) {
    issues.push({ caseId: id, message: 'Reconstruction sequence too short' });
  }

  return issues;
}

export function validateCaseLibrary(): ContentIssue[] {
  const cases = getAllPrivateCases();
  const issues: ContentIssue[] = [];
  const ids = cases.map((entry) => entry.caseId);
  if (new Set(ids).size !== ids.length) {
    issues.push({ caseId: '*', message: 'Duplicate case IDs in library' });
  }

  for (const entry of cases) {
    issues.push(...validatePrivateCase(entry));
  }

  return issues;
}
