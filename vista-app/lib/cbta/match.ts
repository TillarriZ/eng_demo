import type { CbtaIndicatorRef, CbtaScenarioRef, CompetencyDef, ObDef } from "./types";

function scoreText(query: string, text: string, keywords: string[]): number {
  const q = query.toLowerCase().trim();
  if (!q) return 0;
  let score = 0;
  if (text.toLowerCase().includes(q)) score += 5;
  for (const k of keywords) {
    if (q.includes(k) || k.includes(q)) score += 3;
    if (text.toLowerCase().includes(k)) score += 2;
  }
  const tokens = q.split(/\s+/).filter(Boolean);
  for (const t of tokens) {
    if (t.length < 3) continue;
    if (text.toLowerCase().includes(t)) score += 1;
    for (const k of keywords) {
      if (k.includes(t)) score += 1;
    }
  }
  return score;
}

export function matchCompetencies(query: string, list: CompetencyDef[], limit = 6): CompetencyDef[] {
  const scored = list
    .map((c) => ({
      c,
      s: scoreText(query, c.label, c.keywords),
    }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s);
  return scored.slice(0, limit).map((x) => x.c);
}

export function matchObs(query: string, list: ObDef[], limit = 8): ObDef[] {
  const scored = list
    .map((o) => ({
      o,
      s: scoreText(query, o.label, o.keywords),
    }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s);
  return scored.slice(0, limit).map((x) => x.o);
}

export function matchScenarios(query: string, list: CbtaScenarioRef[], limit = 8): CbtaScenarioRef[] {
  const scored = list
    .map((sc) => ({
      sc,
      s: scoreText(query, sc.label, sc.keywords),
    }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s);
  return scored.slice(0, limit).map((x) => x.sc);
}

export function matchIndicators(query: string, list: CbtaIndicatorRef[], limit = 8): CbtaIndicatorRef[] {
  const scored = list
    .map((ind) => ({
      ind,
      s: scoreText(query, ind.label, [ind.competencyCode, ind.code]),
    }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s);
  return scored.slice(0, limit).map((x) => x.ind);
}
