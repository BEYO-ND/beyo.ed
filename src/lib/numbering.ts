import type { Reference } from './types'

/**
 * Citation numbering strategy: numbers are assigned in the order references
 * are first cited within a document (1, 2, 3 …), regardless of bibliography order.
 */
export function computeCitationNumbers(
  refs: Reference[],
  citedRefIds: string[]
): Map<string, number> {
  const numbers = new Map<string, number>()
  const seen = new Set<string>()
  let counter = 1
  for (const id of citedRefIds) {
    if (seen.has(id)) continue
    seen.add(id)
    numbers.set(id, counter)
    counter += 1
  }
  // References never cited keep no number (they are not part of the citation list).
  void refs
  return numbers
}

export function nextCitationNumber(existing: Map<string, number>): number {
  let max = 0
  for (const n of existing.values()) max = Math.max(max, n)
  return max + 1
}
