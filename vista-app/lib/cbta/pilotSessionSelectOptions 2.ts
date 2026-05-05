import { DEMO_MATRIX, DEMO_PEOPLE } from "./data";
import type { PilotSessionCardFieldKey } from "./pilotCardBaseline";

/** Sentinel for `<select>` — value stored in workspace is free text from textarea. */
export const UPCOMING_SELECT_OTHER = "__pw_other__";

const compCodes = DEMO_MATRIX.competencies.map((c) => c.code);
const obCodes = DEMO_MATRIX.observableBehaviors.map((o) => o.code);

const compPick3 = `${compCodes.slice(0, 4).join(", ")} (planned)`;
const compPick2 = `${compCodes[4]}, ${compCodes[5]}, ${compCodes[6]} (planned)`;
const obPick = `${obCodes.slice(0, 4).join(", ")} (planned)`;
const obPick2 = `${obCodes[4]}, ${obCodes[5]}, ${obCodes[6]} (planned)`;

/** Preset strings for upcoming session card fields (dropdowns). Includes demo p1-s7 strings so merged baselines match. */
const rosterRoleDemo = DEMO_PEOPLE.pilot1?.role ?? "First Officer — B777";

export const UPCOMING_FIELD_PRESETS: Record<PilotSessionCardFieldKey, string[]> = {
  role: [
    rosterRoleDemo,
    "First Officer — PF rotation as scheduled",
    "First Officer — PF as scheduled",
    "First Officer — PM as scheduled",
    "Captain — PF",
    "Captain — PM",
    "Relief / cruise relief role (if applicable)",
  ],
  aircraftFleetSim: [
    "B777 · Fleet (demo) · Simulator",
    "B777 · Long-haul fleet · Simulator",
    "B777 · Long-haul fleet · Line training",
    "A350 · Fleet (demo) · Simulator",
    "Match roster aircraft type + sim/line from briefing",
  ],
  lessonPlanTrainingObjective: [
    "Windshear on approach — go-around, re-sequence, windshear escape manoeuvre if required.",
    "Windshear on approach — go-around, re-sequence, escape manoeuvre if required",
    "Scenario per roster — objectives from Session Prep pack",
    "Recurrent module: automation + path management emphasis",
    "Line check: congested TMA + communication discipline",
    "Winter / contaminated runway — deceleration and anti-ice",
  ],
  targetCompetencies: [
    "(To be confirmed in Session Prep)",
    "FPM, FPA, COM, SAW, PSD (planned)",
    compPick3,
    compPick2,
    "COM, WLM, SAW, FPA (planned)",
    "FPM, FPA, SAW, PSD (planned)",
    "As assigned in training portal (TBD)",
  ],
  targetObs: [
    "(To be confirmed in Session Prep)",
    "FPM-01, FPA-01, COM-01, SAW-02, PSD-02 (planned)",
    obPick,
    obPick2,
    "COM-01, FPA-01, SAW-02 (planned)",
    "FPM-01, FPA-01, WLM-01 (planned)",
    "Per instructor focus list (TBD)",
  ],
  conditions: [
    "Sim — windshear models on approach, variable gusts, ATC re-sequence.",
    "Sim — variable weather / ATC load per instructor setup",
    "Line — operational conditions per NOTAM / briefing",
    "Sim — day IMC baseline",
    "Sim — low visibility / windshear models",
  ],
  observedBehaviors: [
    "(After session)",
    "(To be filled after session)",
    "(Pending — post debrief)",
    "Self-observe against target OBs during session",
  ],
  selfAssessment: [
    "(Pre-session) Reviewed windshear SOP and FCTM cues; intent — stable energy before GA thrust application.",
    "(Pre-session) Reviewed SOP / FCTM cues; one personal focus behaviour identified",
    "Confident on technical flow; want sharper PM challenge phrases",
    "Seeking feedback on radio discipline under load",
    "First session on scenario — baseline self-check only",
  ],
  instructorAssessment: ["(After session)", "(Pending)", "(After session — from debrief)", "To be confirmed with TRI/LTC"],
  howMany: [
    "3 approach profiles with windshear injection (planned).",
    "1–2 primary exercise blocks (typical sim)",
    "3+ segments / approaches as per programme",
    "Single sector focus (line)",
    "As per session schedule in portal",
  ],
  howOften: [
    "Recurrent windshear module — once per cycle (demo).",
    "Recurrent / qualification window (per policy)",
    "Ad-hoc — extra session after development item",
    "Annual / seasonal module (e.g. winter)",
  ],
  temOutcome: ["(After session)", "(Pending)", "Threats briefed — mitigation to be assessed in session", "TEM loop: monitor during exercise"],
  gradeByCompetency: ["(After session)", "(Pending)", "(After session — from report)", "Self-predict: mix of SAT/HIGH on focus competencies"],
  noFlags: ["(After session)", "(Pending)", "Expect minimal N/O if scenario fully flown", "N/O possible on non-exercised OBs — normal"],
  debriefNotes: ["(Pending)", "Will capture key instructor quotes after session", "Link to remedial items if issued"],
  remedialAdditionalActions: [
    "(If required after session)",
    "None planned — await debrief",
    "Micro-learning in CoPilot if recommended",
  ],
  trendVsPriorSessions: [
    "Compare to p1-s5 missed / p1-s6 FPM–FPA energy themes after debrief.",
    "Compare to last sim / line check themes after debrief",
    "Track vs personal focus list (COM / FPM / etc.)",
    "No prior same-scenario data — establish baseline",
  ],
};
