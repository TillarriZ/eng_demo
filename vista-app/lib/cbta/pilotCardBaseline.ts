import { DEMO_MATRIX, DEMO_PEOPLE } from "./data";
import type { CbtaSession, ObservationRating, PilotSessionWorkspaceEntry, SessionReport, SessionType } from "./types";

/** Human-readable descriptors for pilot card fields. */
const COMP_LABEL_RU: Record<string, string> = {
  KNO: "Application of knowledge",
  PRO: "Application of procedures and regulatory compliance",
  COM: "Communication",
  FPA: "Aeroplane flight path management, automation",
  FPM: "Aeroplane flight path management, manual control",
  LTW: "Leadership and teamwork",
  PSD: "Problem solving and decision-making",
  SAW: "Situation awareness and information management",
  WLM: "Workload management",
};

const OB_LABEL_RU: Record<string, string> = {
  "COM-01": "Clear and concise communication",
  "COM-02": "Appropriate assertiveness",
  "LTW-01": "Encourages and participates in CRM",
  "LTW-02": "Coordinates crew tasks and roles",
  "PSD-01": "Identifies and validates effective solutions",
  "PSD-02": "Reviews and adapts plan as conditions change",
  "SAW-01": "Maintains an accurate mental model",
  "SAW-02": "Monitors automation and flight path",
  "WLM-01": "Prioritizes and delegates effectively",
  "KNO-01": "Demonstrates relevant and accurate knowledge",
  "PRO-01": "Applies operating instructions and procedures in a timely way",
  "FPA-01": "Manages flight path with automation appropriate to conditions",
  "FPM-01": "Manages aircraft manually with situation-appropriate precision",
};

/** Scenario fallback lines for demo pilot sessions. */
const PILOT_SESSION_SCENARIO_RU: Record<string, string> = {
  "p1-s1": "ECAM - hydraulic failure + RNAV approach",
  "p1-s2": "International sector - dense airspace",
  "p1-s3": "Winter operations - contaminated runway + low visibility",
  "p1-s4": "Oceanic track - CPDLC + contingency",
  "p1-s5": "RNAV GNSS - missed approach + hold",
  "p1-s6": "Steep approach program - terrain sector",
  "p1-s7": "Windshear on approach - GA + re-sequence",
};

function sessionVenueRu(type: SessionType): string {
  switch (type) {
    case "SIMULATOR":
      return "Simulator";
    case "LINE_CHECK":
      return "Line check";
    case "LINE_TRAINING":
      return "Line training";
    default:
      return type;
  }
}

function conditionsFallback(session: CbtaSession): string {
  const scenario = PILOT_SESSION_SCENARIO_RU[session.id] ?? session.scenarioLabel;
  return `${sessionVenueRu(session.type)} · ${scenario}`;
}

/** CBTA card body fields (excludes pre/post note toggles). */
export type PilotSessionCardFieldKey = Exclude<
  keyof PilotSessionWorkspaceEntry,
  "pre" | "post" | "preInclude" | "postInclude"
>;

function ratingWord(r: ObservationRating): string {
  return r.replaceAll("_", " ");
}

function competencyLabelRu(code: string): string {
  return COMP_LABEL_RU[code] ?? DEMO_MATRIX.competencies.find((c) => c.code === code)?.label ?? code;
}

function obLabelRu(code: string): string {
  return OB_LABEL_RU[code] ?? DEMO_MATRIX.observableBehaviors.find((o) => o.code === code)?.label ?? code;
}

function formatGradeByCompetency(rep: SessionReport | undefined): string {
  if (!rep?.competencyRatings.length) return "—";
  return rep.competencyRatings
    .map((row) => {
      const label = competencyLabelRu(row.competencyCode);
      const tail = row.comment ? ` — ${row.comment}` : "";
      return `${row.competencyCode} (${label}): ${ratingWord(row.rating)}${tail}`;
    })
    .join("\n");
}

function formatObservedBehaviors(rep: SessionReport | undefined): string {
  if (!rep?.obRatings.length) return "—";
  return rep.obRatings
    .map((row) => {
      const label = obLabelRu(row.obCode);
      return `${row.obCode} (${label}): ${ratingWord(row.rating)}`;
    })
    .join("\n");
}

function formatNoFlags(rep: SessionReport | undefined): string {
  if (!rep) return "—";
  const parts: string[] = [];
  for (const row of rep.competencyRatings) {
    if (row.rating === "NOT_OBSERVED") parts.push(`Competency ${row.competencyCode}: N/O`);
  }
  for (const row of rep.obRatings) {
    if (row.rating === "NOT_OBSERVED") parts.push(`OB ${row.obCode}: N/O`);
  }
  return parts.length ? parts.join("; ") : "No N/O flags in this report snapshot.";
}

function aircraftFleetSimLine(session: CbtaSession): string {
  return `${session.aircraftType} · Fleet (demo) · ${sessionVenueRu(session.type)}`;
}

function targetCompetenciesFromReport(rep: SessionReport | undefined): string {
  if (!rep?.competencyRatings.length) return "—";
  return rep.competencyRatings.map((r) => r.competencyCode).join(", ");
}

function targetObsFromReport(rep: SessionReport | undefined): string {
  if (!rep?.obRatings.length) return "—";
  return rep.obRatings.map((r) => r.obCode).join(", ");
}

/** Demo narrative lines — keyed by session id for pilot1 completed set. */
const DEMO_EXTRAS: Record<
  string,
  Pick<
    PilotSessionWorkspaceEntry,
    | "conditions"
    | "howMany"
    | "howOften"
    | "temOutcome"
    | "debriefNotes"
    | "remedialAdditionalActions"
    | "trendVsPriorSessions"
    | "lessonPlanTrainingObjective"
    | "selfAssessment"
  >
> = {
  "p1-s1": {
    lessonPlanTrainingObjective: "Hydraulic failure + RNAV approach — PM/PF roles, ECAM then navigation.",
    conditions: "Simulator - daytime IMC, dual hydraulic failure scenario, RNAV (GNSS) approach.",
    howMany: "1 approach segment; 2 go-around rehearsals (cold).",
    howOften: "Recurrent window: once per training cycle (demo).",
    temOutcome: "Threats: task fixation / frequency overload. Mitigation: structured readback - acceptable outcome.",
    selfAssessment: "Compare COM self-perception with instructor notes under ECAM workload and RNAV approach.",
    debriefNotes: "COM-01 focus under ECAM load; instructor noted positive FPA/SAW dynamics.",
    remedialAdditionalActions: "Optional: CoPilot COM micro-lesson before the next sector.",
    trendVsPriorSessions: "Relative to prior sessions: COM variance under peak workload (recurring theme).",
  },
  "p1-s2": {
    lessonPlanTrainingObjective: "Congested TMA — communication, descent path monitoring, crew coordination.",
    conditions: "Line - high ATC load with multiple speed and heading changes.",
    howMany: "Sector length ~6h block; 12+ frequency changes (illustrative).",
    howOften: "Line check per policy (demo).",
    temOutcome: "Traffic and ATC complexity stayed within controlled limits; no separation loss (demo).",
    selfAssessment: "Assess conciseness on frequency versus handoff completeness in high-tempo descent segments.",
    debriefNotes: "Strong LTW/COM; focus zones are SAW/FPM in rapid descent segments.",
    remedialAdditionalActions: "Verbalize descent-path cross-check earlier.",
    trendVsPriorSessions: "Compared with p1-s1: different load profile (line vs simulator); COM improved.",
  },
  "p1-s3": {
    lessonPlanTrainingObjective: "Winter contaminated runway — braking action, anti-ice, rollout energy.",
    conditions: "Simulator - contaminated runway, low visibility, braking action medium.",
    howMany: "3 landing rolls + briefing cycles (demo).",
    howOften: "Seasonal module as scheduled.",
    temOutcome: "Runway-state threats were briefed; deceleration plan executed as intended.",
    selfAssessment: "Record self-assessment on runway briefing completeness and anti-ice discipline vs actual rollout.",
    debriefNotes: "Balanced KNO/PRO for winter ops; instructor noted strong briefing completeness.",
    remedialAdditionalActions: "Review contaminated-runway braking mindset map.",
    trendVsPriorSessions: "Relative to previous checks: FPM variance when runway condition changed late.",
  },
  "p1-s4": {
    lessonPlanTrainingObjective: "Oceanic CPDLC + contingency levels + voice backup.",
    conditions: "Line - oceanic procedural track with CPDLC as primary channel.",
    howMany: "1 oceanic entry, 2 contingency drills discussed.",
    howOften: "As per oceanic qualification refresh (demo).",
    temOutcome: "Communication plan remained stable; contingency altitudes should be verbalized earlier in briefing cycle.",
    selfAssessment: "Reflect on how early contingency altitudes and Plan B were verbalized before actual oceanic entry.",
    debriefNotes: "PSD-01 - SAT on plan adaptation timing.",
    remedialAdditionalActions: "Brief contingency altitudes at entry point, not after level-off.",
    trendVsPriorSessions: "Stable PSD trend vs simulator sessions; oceanic specifics add a new nuance.",
  },
  "p1-s5": {
    lessonPlanTrainingObjective: "RNAV GNSS missed approach, hold, mode reversion cues.",
    conditions: "Simulator - GNSS approach with missed approach and hold.",
    howMany: "2 missed segments, 1 full hold (demo).",
    howOften: "EBT module rotation (demo).",
    temOutcome: "Path control acceptable; mode-reversion threat mitigated partially (FMA / automation).",
    selfAssessment: "Assess PM/PF interaction after mode change and FMA challenge completeness on missed/hold segments.",
    debriefNotes: "FPA/SAW - SAT; PM FMA challenge after mode transition remains a focus.",
    remedialAdditionalActions: "Automation micro-lesson + paired PM cueing in simulator.",
    trendVsPriorSessions: "Aligns with automation micro-lesson #2 theme from p1-s1 notes.",
  },
  "p1-s6": {
    lessonPlanTrainingObjective: "Steep programme — terrain, FAF energy gates, go-around escape.",
    conditions: "Line training - terrain sector with compressed vertical profile.",
    howMany: "4 approaches / segments in programme (demo).",
    howOften: "Annual steep programme exposure (demo).",
    temOutcome: "Terrain threats remained within limits; energy before FAF is still a high-attention zone.",
    selfAssessment: "Match subjective pre-FAF energy perception with debrief profile facts (FPM/FPA).",
    debriefNotes: "FPM - SAT; FPA/SAW/WLM positive.",
    remedialAdditionalActions: "Rehearse FPM/FPA items before next sector; instructor cue recorded.",
    trendVsPriorSessions: "Pre-FAF FPM energy shows minor regression vs rollout discipline in p1-s3.",
  },
};

const UPCOMING_P1_S7: PilotSessionWorkspaceEntry = {
  role: "First Officer — PF rotation as scheduled",
  aircraftFleetSim: "B777 · Fleet (demo) · Simulator",
  lessonPlanTrainingObjective: "Windshear on approach — go-around, re-sequence, windshear escape manoeuvre if required.",
  targetCompetencies: "FPM, FPA, COM, SAW, PSD (planned)",
  targetObs: "FPM-01, FPA-01, COM-01, SAW-02, PSD-02 (planned)",
  conditions: "Simulator - windshear models on approach, gusts, ATC re-sequence.",
  observedBehaviors: "(After session)",
  selfAssessment:
    "(Pre-session) Reviewed windshear SOP and FCTM; intent is stable energy before GA thrust application.",
  instructorAssessment: "(After session)",
  howMany: "3 approach profiles with windshear injection (planned).",
  howOften: "Recurrent windshear module — once per cycle (demo).",
  temOutcome: "(After session)",
  gradeByCompetency: "(After session)",
  noFlags: "(After session)",
  debriefNotes: "(After session)",
  remedialAdditionalActions: "(If required after session)",
  trendVsPriorSessions:
    "Compare against p1-s5 (missed) and p1-s6 (energy/path FPM-FPA) themes after debrief.",
};

export const PILOT_CARD_FIELD_ROWS: { key: PilotSessionCardFieldKey; label: string }[] = [
  { key: "role", label: "Role" },
  { key: "aircraftFleetSim", label: "Aircraft / fleet / sim" },
  { key: "lessonPlanTrainingObjective", label: "Lesson plan / training objective" },
  { key: "targetCompetencies", label: "Target competencies" },
  { key: "targetObs", label: "Target OBs" },
  { key: "conditions", label: "Conditions" },
  { key: "observedBehaviors", label: "Observed behaviors" },
  { key: "selfAssessment", label: "Self-assessment" },
  { key: "instructorAssessment", label: "Instructor assessment" },
  { key: "howMany", label: "How many" },
  { key: "howOften", label: "How often" },
  { key: "temOutcome", label: "TEM outcome" },
  { key: "gradeByCompetency", label: "Grade by competency" },
  { key: "noFlags", label: "N/O flags" },
  { key: "debriefNotes", label: "Debrief notes" },
  { key: "remedialAdditionalActions", label: "Remedial / additional actions" },
  { key: "trendVsPriorSessions", label: "Trend vs prior sessions" },
];

export function buildPilotSessionBaseline(
  session: CbtaSession,
  report: SessionReport | undefined,
  pilotUserId: string
): PilotSessionWorkspaceEntry {
  const pilot = DEMO_PEOPLE[pilotUserId];
  const extras = DEMO_EXTRAS[session.id];

  if (session.status === "SCHEDULED" || session.status === "IN_PROGRESS") {
    if (session.id === "p1-s7") {
      return { ...UPCOMING_P1_S7 };
    }
    return {
      role: pilot?.role ?? "—",
      aircraftFleetSim: aircraftFleetSimLine(session),
      lessonPlanTrainingObjective: session.scenarioLabel,
      targetCompetencies: "(To be confirmed in Session Prep)",
      targetObs: "(To be confirmed in Session Prep)",
      conditions: `${sessionVenueRu(session.type)} · ${new Date(session.scheduledStart).toLocaleString()}`,
      observedBehaviors: "(After session)",
      selfAssessment: "",
      instructorAssessment: "(After session)",
      howMany: "",
      howOften: "",
      temOutcome: "(After session)",
      gradeByCompetency: "(After session)",
      noFlags: "(After session)",
      debriefNotes: "",
      remedialAdditionalActions: "",
      trendVsPriorSessions: "",
    };
  }

  const base: PilotSessionWorkspaceEntry = {
    role: pilot?.role ?? "—",
    aircraftFleetSim: aircraftFleetSimLine(session),
    lessonPlanTrainingObjective: extras?.lessonPlanTrainingObjective ?? session.scenarioLabel,
    targetCompetencies: targetCompetenciesFromReport(report),
    targetObs: targetObsFromReport(report),
    conditions: extras?.conditions ?? conditionsFallback(session),
    observedBehaviors: formatObservedBehaviors(report),
    selfAssessment: extras?.selfAssessment ?? "Capture a brief post-session self-assessment and compare with instructor feedback.",
    instructorAssessment: report?.overallSummary ?? "—",
    howMany: extras?.howMany ?? "—",
    howOften: extras?.howOften ?? "—",
    temOutcome: extras?.temOutcome ?? "—",
    gradeByCompetency: formatGradeByCompetency(report),
    noFlags: formatNoFlags(report),
    debriefNotes: extras?.debriefNotes ?? "—",
    remedialAdditionalActions: extras?.remedialAdditionalActions ?? "—",
    trendVsPriorSessions: extras?.trendVsPriorSessions ?? "—",
  };

  return base;
}

export function mergeBaselineIntoWorkspace(
  loaded: Record<string, PilotSessionWorkspaceEntry>,
  sessions: CbtaSession[],
  pilotUserId: string,
  reportById: (sessionId: string) => SessionReport | undefined
): Record<string, PilotSessionWorkspaceEntry> {
  const hasCyrillic = (value: string) => /[А-Яа-яЁё]/.test(value);
  const out: Record<string, PilotSessionWorkspaceEntry> = { ...loaded };
  for (const s of sessions) {
    if (s.pilotUserId !== pilotUserId) continue;
    const baseline = buildPilotSessionBaseline(s, reportById(s.id), pilotUserId);
    const cur = out[s.id] ? { ...out[s.id] } : {};
    for (const [k, v] of Object.entries(baseline)) {
      const key = k as keyof PilotSessionWorkspaceEntry;
      const curVal = cur[key];
      if (curVal === undefined || curVal === "") {
        (cur as Record<string, unknown>)[key] = v;
        continue;
      }
      if (
        typeof curVal === "string" &&
        typeof v === "string" &&
        hasCyrillic(curVal) &&
        !hasCyrillic(v)
      ) {
        /**
         * Legacy RU seed values can stay in localStorage forever because only empty fields are refreshed.
         * If a field still has Cyrillic copy and baseline has current EN text, prefer baseline so cards stay native EN.
         */
        (cur as Record<string, unknown>)[key] = v;
      }
    }
    out[s.id] = cur;
  }
  return out;
}
