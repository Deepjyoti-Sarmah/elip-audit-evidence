// Experience filter prototype: read the minimum years a posting asks for, and drop Matches the Candidate can't reach.
// Deterministic (regex plus rules), so the same posting always gives the same answer.

export type ExperienceSource = "years" | "fresher" | "title";
export type Requirement =
  | { kind: "known"; minYears: number; source: ExperienceSource; quote: string }
  | { kind: "unknown" };

export type FilterDecision = "kept" | "dropped" | "kept_unknown";

const YEARS = /(?:minimum|min\.?|at least)?\s*(?:of\s*)?(\d{1,2})\s*(?:\+|plus)?\s*(?:(?:-|–|—|to)\s*(\d{1,2})\s*\+?)?\s*(?:years?|yrs?)\b/gi;
const FRESHER = /\bfreshers?\b|\bfresh graduates?\b|\bentry[- ]level\b|\bno experience\b/i;
const INTERN_TITLE = /\bintern(ship)?\b|\btrainee\b|\bentry\b/i;
const SENIOR_TITLE = /\b(senior|sr\.?|lead|principal|staff)\b/i;
const LEVEL_TITLE = /\b(?:sde|engineer|developer)\s*[- ]?\s*(ii|iii|2|3)\b/i;
// Above this a number next to "years" is a date or a count, not an experience requirement.
const MAX_YEARS = 20;
const SENIOR_YEARS = 5;

function quoteAround(text: string, index: number, length: number): string {
  const start = Math.max(0, index - 30);
  const end = Math.min(text.length, index + length + 30);
  return text.slice(start, end).replace(/\s+/g, " ").trim();
}

/**
 * Explicit years win over everything. When a posting states several, the strictest lower bound counts,
 * unless it also says freshers are welcome ("Fresh graduate or 2–3 years"). With no years, an
 * intern/entry/fresher signal means 0 and a senior or level-2/3 title gives a floor. Otherwise unknown.
 */
export function parseRequirement(title: string, postingText: string): Requirement {
  const text = `${title}\n${postingText}`;
  const fresher = FRESHER.exec(text);
  if (fresher) return { kind: "known", minYears: 0, source: "fresher", quote: quoteAround(text, fresher.index, fresher[0].length) };

  let best: Requirement = { kind: "unknown" };
  for (const m of text.matchAll(YEARS)) {
    const low = Number(m[1]);
    if (low > MAX_YEARS) continue;
    if (best.kind === "unknown" || low > best.minYears) best = { kind: "known", minYears: low, source: "years", quote: quoteAround(text, m.index, m[0].length) };
  }
  if (best.kind === "known") return best;

  if (INTERN_TITLE.test(title)) return { kind: "known", minYears: 0, source: "title", quote: title };
  if (SENIOR_TITLE.test(title)) return { kind: "known", minYears: SENIOR_YEARS, source: "title", quote: title };
  const level = LEVEL_TITLE.exec(title);
  if (level?.[1]) return { kind: "known", minYears: /3|iii/i.test(level[1]) ? 3 : 2, source: "title", quote: title };
  return { kind: "unknown" };
}

/** Drop when the job asks for more than the Candidate's confirmed years plus slack. Unknown is kept and flagged. */
export function decide(req: Requirement, candidateYears: number, slack: number): FilterDecision {
  if (req.kind === "unknown") return "kept_unknown";
  return req.minYears > candidateYears + slack ? "dropped" : "kept";
}

/** Lower bound of a confirmed range like "0-1 years"; a confirm step should store a number, so take the cautious end. */
export function parseCandidateYears(value: string): number | null {
  const m = /(\d{1,2})/.exec(value);
  return m?.[1] === undefined ? null : Number(m[1]);
}

export interface EvalRow {
  matchId: string;
  title: string;
  experienceFail: boolean;
  gettable: boolean;
  requirement: Requirement;
  decision: FilterDecision;
}

export interface FilterEval {
  experienceFails: number;
  removed: number;
  gettable: number;
  wronglyRemoved: number;
  unknown: number;
  misses: EvalRow[];
  wrongDrops: EvalRow[];
}

/** Score the filter against the Human labels: experience fails should be dropped, gettable jobs kept. */
export function evaluateFilter(rows: readonly EvalRow[]): FilterEval {
  const fails = rows.filter((r) => r.experienceFail);
  const gettable = rows.filter((r) => r.gettable);
  const misses = fails.filter((r) => r.decision !== "dropped");
  const wrongDrops = gettable.filter((r) => r.decision === "dropped");
  return {
    experienceFails: fails.length,
    removed: fails.length - misses.length,
    gettable: gettable.length,
    wronglyRemoved: wrongDrops.length,
    unknown: rows.filter((r) => r.decision === "kept_unknown").length,
    misses,
    wrongDrops,
  };
}
