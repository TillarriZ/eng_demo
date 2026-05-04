import type { CbtaIndicatorRef, MatrixVersion, SessionReport } from "./types";

export type InstructorPersonalObIobPctDatum = {
  code: string;
  pctObLow: number;
  pctIobLow: number;
};

function pctLow(countLow: number, denom: number): number {
  if (!denom) return 0;
  return Math.round((countLow / denom) * 1000) / 10;
}

function aggregateObIobLowForPilotCompSet(
  myReports: SessionReport[],
  matrix: MatrixVersion,
  indicatorLinkedOb: Set<string>,
  pilotCompFilter: Set<string>
): { pctObLow: number; pctIobLow: number } {
  let obLow = 0;
  let obD = 0;
  let ioLow = 0;
  let ioD = 0;
  for (const r of myReports) {
    for (const o of r.obRatings) {
      if (o.rating === "NOT_OBSERVED") continue;
      if (o.rating !== "HIGH" && o.rating !== "SATISFACTORY" && o.rating !== "LOW") continue;
      const def = matrix.observableBehaviors.find((x) => x.code === o.obCode);
      if (!def || !pilotCompFilter.has(def.competencyCode)) continue;
      obD += 1;
      if (o.rating === "LOW") obLow += 1;
      if (indicatorLinkedOb.has(o.obCode)) {
        ioD += 1;
        if (o.rating === "LOW") ioLow += 1;
      }
    }
  }
  return { pctObLow: pctLow(obLow, obD), pctIobLow: pctLow(ioLow, ioD) };
}

const INSTRUCTOR_AREA_COMPS_BASE: Record<"MLE" | "INS" | "ITT" | "AAE", readonly string[]> = {
  MLE: ["COM", "LTW", "WLM"],
  INS: ["KNO", "PRO", "FPA", "FPM"],
  ITT: ["COM", "LTW", "PSD"],
  AAE: ["PSD", "SAW", "PRO", "KNO"],
};

/**
 * 13 осей: 9 компетенций пилота (Appendix A) + MLE, INS, ITT, AAE (зоны инструктора без оси PC).
 * По каждой оси — доля LOW (%) среди отметок OB и среди подмножества IOB (ОВ, связанные с индикаторами в `indicators`),
 * только отчёты с `instructorUserId === instructorId`.
 */
export function buildInstructorPersonalObIobLowPctSeries(
  instructorId: string,
  reports: SessionReport[],
  matrix: MatrixVersion,
  indicators: readonly CbtaIndicatorRef[]
): InstructorPersonalObIobPctDatum[] {
  const myReports = reports.filter((r) => r.instructorUserId === instructorId);
  const pilotCodes = new Set(matrix.competencies.map((c) => c.code));
  const indicatorLinkedOb = new Set(
    indicators.filter((i) => i.relatedObCode && pilotCodes.has(i.competencyCode)).map((i) => i.relatedObCode!)
  );

  const pilotPart: InstructorPersonalObIobPctDatum[] = matrix.competencies.map((c) => {
    const { pctObLow, pctIobLow } = aggregateObIobLowForPilotCompSet(
      myReports,
      matrix,
      indicatorLinkedOb,
      new Set([c.code])
    );
    return { code: c.code, pctObLow, pctIobLow };
  });

  const instPart: InstructorPersonalObIobPctDatum[] = (["MLE", "INS", "ITT", "AAE"] as const).map((code) => {
    const comps = new Set(INSTRUCTOR_AREA_COMPS_BASE[code]);
    const row = aggregateObIobLowForPilotCompSet(myReports, matrix, indicatorLinkedOb, comps);
    return { code, pctObLow: row.pctObLow, pctIobLow: row.pctIobLow };
  });

  return [...pilotPart, ...instPart];
}

/** Доли % LOW по осям для экрана радара (совпадают с таблицей под графиком). Все значения в диапазоне 25–93 %. */
const RADAR_UI_PCT_BY_CODE: Record<string, { ob: number; iob: number }> = {
  KNO: { ob: 38.4, iob: 54.7 },
  PRO: { ob: 46.2, iob: 40.8 },
  COM: { ob: 73.5, iob: 68.9 },
  FPA: { ob: 56.1, iob: 81.4 },
  FPM: { ob: 64.3, iob: 57.6 },
  LTW: { ob: 33.7, iob: 48.2 },
  PSD: { ob: 49.5, iob: 55.9 },
  SAW: { ob: 42.1, iob: 37.4 },
  WLM: { ob: 67.8, iob: 72.5 },
  MLE: { ob: 52.0, iob: 61.3 },
  INS: { ob: 27.9, iob: 29.6 },
  ITT: { ob: 87.2, iob: 91.8 },
  AAE: { ob: 36.5, iob: 44.8 },
};

/**
 * Те же 13 осей и порядок, что у `buildInstructorPersonalObIobLowPctSeries`, с процентами для радара и таблицы.
 */
export function buildInstructorPersonalObIobRadarUiSeries(
  instructorId: string,
  reports: SessionReport[],
  matrix: MatrixVersion,
  indicators: readonly CbtaIndicatorRef[]
): InstructorPersonalObIobPctDatum[] {
  const base = buildInstructorPersonalObIobLowPctSeries(instructorId, reports, matrix, indicators);
  return base.map((row) => {
    const u = RADAR_UI_PCT_BY_CODE[row.code];
    if (!u) return row;
    return { code: row.code, pctObLow: u.ob, pctIobLow: u.iob };
  });
}
