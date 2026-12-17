import type { WorkloadLine } from '../types';

const STOP_WORDS = new Set([
  'ai',
  'llm',
  'workload',
  'task',
  'tasks',
  'requests',
  'request',
  'monthly',
  'the',
  'for',
  'and',
  'with',
]);

function tokenizeName(name: string): string[] {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w));
}

function nameSimilarity(a: string, b: string): number {
  const normA = a.trim().toLowerCase();
  const normB = b.trim().toLowerCase();
  if (!normA || !normB) return 0;
  if (normA === normB) return 1;
  if (normA.includes(normB) || normB.includes(normA)) return 0.8;

  const tokensA = new Set(tokenizeName(a));
  const tokensB = new Set(tokenizeName(b));
  if (tokensA.size === 0 || tokensB.size === 0) return 0;

  let intersection = 0;
  for (const t of tokensA) {
    if (tokensB.has(t)) intersection++;
  }
  const union = new Set([...tokensA, ...tokensB]).size;
  return union > 0 ? intersection / union : 0;
}

export interface DuplicateMatch {
  candidate: WorkloadLine;
  existing: WorkloadLine;
  reason: string;
}

export function findSimilarWorkload(
  candidate: WorkloadLine,
  existingList: WorkloadLine[]
): DuplicateMatch | null {
  for (const existing of existingList) {
    if (existing.id === candidate.id) continue;

    const sim = nameSimilarity(candidate.label, existing.label);
    const sameProvider = candidate.provider === existing.provider;
    const sameModel = candidate.modelId === existing.modelId;
    const sameTask = candidate.taskType === existing.taskType;

    // Exact or very close name + same task
    if (sim >= 0.5 && sameTask) {
      return {
        candidate,
        existing,
        reason: `Both have similar names ("${existing.label}" and "${candidate.label}") and perform ${existing.taskType} tasks.`,
      };
    }

    // Same provider, same model, same task, and at least some name/purpose overlap
    if (sameProvider && sameModel && sameTask && sim >= 0.25) {
      return {
        candidate,
        existing,
        reason: `Both use ${existing.provider} (${existing.modelId}) for ${existing.taskType} tasks with overlapping purpose.`,
      };
    }
  }

  return null;
}
