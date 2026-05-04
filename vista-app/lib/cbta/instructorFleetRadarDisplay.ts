import { DEMO_MATRIX } from "./data";
import type { RadarAxis } from "@/components/cbta/instructor/InstructorRadarChart";

const FLEET_RADAR_CODES = ["COM", "FPA", "PRO", "KNO", "WLM", "LTW", "PSD", "SAW", "FPM"] as const;

/** Comp = строки competency ratings; OB = сумма строк OB по ОВ этой компетенции. */
const FLEET_RADAR_COUNTS: Record<(typeof FLEET_RADAR_CODES)[number], { comp: number; ob: number }> = {
  COM: { comp: 48, ob: 31 },
  FPA: { comp: 34, ob: 53 },
  PRO: { comp: 42, ob: 37 },
  KNO: { comp: 28, ob: 45 },
  WLM: { comp: 47, ob: 32 },
  LTW: { comp: 23, ob: 44 },
  PSD: { comp: 33, ob: 41 },
  SAW: { comp: 36, ob: 27 },
  FPM: { comp: 39, ob: 49 },
};

/**
 * Девять осей (Appendix A) и счётчики для «Instructor radar — all pilots»: те же значения на полигоне и в таблице «Счётчики по осям».
 */
export function getInstructorFleetRadarDisplayAxes(): RadarAxis[] {
  return FLEET_RADAR_CODES.map((code) => {
    const def = DEMO_MATRIX.competencies.find((c) => c.code === code);
    const p = FLEET_RADAR_COUNTS[code];
    return {
      shortLabel: code,
      label: def?.label ?? code,
      compValue: p.comp,
      obValue: p.ob,
    };
  });
}
