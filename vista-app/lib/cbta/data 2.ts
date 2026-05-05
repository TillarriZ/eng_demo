import type {
  CbtaIndicatorRef,
  CbtaInstructorCompetencyRef,
  CbtaLibraryLink,
  CbtaLibraryPdfCategory,
  CbtaScenarioRef,
  CbtaSession,
  MatrixVersion,
  MicrolearningItem,
  ObservationRating,
  PersonRef,
  PilotProgramKind,
  SessionReport,
} from "./types";

/** Canonical publication label for in-app competency copy (pilot Appendix A + instructor additions). */
export const CBTA_MANUAL_2025_LABEL = "IATA CBTA Manual (2025)";

/**
 * Instructor / evaluator competencies beyond Appendix A pilot ratings (IATA CBTA Manual 2025).
 * Codes (PC, MLE, INS, ITT, AAE) are UI mnemonics for this app, not a substitute for the Manual’s wording in audits.
 */
export const IATA_CBTA_2025_INSTRUCTOR_ADDITIONAL_COMPETENCIES: readonly CbtaInstructorCompetencyRef[] = [
  {
    code: "PC",
    label: "Pilot competencies",
    noteRu: "Используются компетенции пилота (те же девять кодов).",
  },
  { code: "MLE", label: "Management of the learning environment" },
  { code: "INS", label: "Instruction" },
  { code: "ITT", label: "Interaction with the trainees" },
  { code: "AAE", label: "Assessment and Evaluation" },
] as const;

/**
 * Demo matrix: nine pilot competencies — titles as in IATA CBTA Manual (2025), Appendix A (with standard abbreviations).
 * Observable behaviours: counts aligned with IATA GM (2025) Appendix A (e.g. COM OB 2.1–2.10, LTW 5.1–5.11); in-app codes use
 * COM-01…COM-10 etc. White Paper FPM doc may cite OB 4.x (e.g. p.40); full pilot OB list is in the GM PDF (~pp.31–34).
 */
export const DEMO_MATRIX: MatrixVersion = {
  id: "mv-2026-q1",
  versionLabel: "2026-Q1-v1",
  effectiveFrom: "2026-01-01",
  competencies: [
    { code: "KNO", label: "Application of knowledge", source: "IATA", keywords: ["knowledge", "systems", "theory", "aircraft"] },
    {
      code: "PRO",
      label: "Application of procedures and compliance with regulations",
      source: "IATA",
      keywords: ["procedure", "sop", "regulation", "compliance", "om-a"],
    },
    { code: "COM", label: "Communication", source: "IATA", keywords: ["communication", "radio", "briefing", "callout"] },
    {
      code: "FPA",
      label: "Aeroplane Flight Path Management, automation",
      source: "IATA",
      keywords: ["automation", "fms", "mcp", "ap", "fma"],
    },
    {
      code: "FPM",
      label: "Aeroplane Flight Path Management, manual control",
      source: "IATA",
      keywords: ["manual", "hand flying", "raw data", "flight path", "energy"],
    },
    { code: "LTW", label: "Leadership and Teamwork", source: "IATA", keywords: ["leadership", "teamwork", "crm", "cooperation"] },
    { code: "PSD", label: "Problem Solving and Decision-Making", source: "IATA", keywords: ["decision", "problem", "judgement", "priorit"] },
    {
      code: "SAW",
      label: "Situation awareness and management of information",
      source: "IATA",
      keywords: ["awareness", "monitoring", "picture", "situat", "information"],
    },
    { code: "WLM", label: "Workload Management", source: "IATA", keywords: ["workload", "task", "time", "priority"] },
  ],
  observableBehaviors: [
    {
      code: "KNO-01",
      label: "Demonstrates relevant and accurate knowledge",
      competencyCode: "KNO",
      source: "IATA",
      keywords: ["knowledge", "systems", "regulations"],
    },
    {
      code: "KNO-02",
      label: "Applies knowledge of aircraft systems interaction and limitations",
      competencyCode: "KNO",
      source: "IATA",
      keywords: ["systems", "limitations"],
    },
    {
      code: "KNO-03",
      label: "Uses published operating instructions and regulatory context correctly",
      competencyCode: "KNO",
      source: "IATA",
      keywords: ["om-a", "regulation"],
    },
    {
      code: "KNO-04",
      label: "Updates knowledge when environment or aircraft state changes",
      competencyCode: "KNO",
      source: "IATA",
      keywords: ["notam", "environment"],
    },
    {
      code: "KNO-05",
      label: "Knows where to source required information (IATA GM Appendix A — OB 0.5)",
      competencyCode: "KNO",
      source: "IATA",
      keywords: ["information", "source"],
    },
    {
      code: "KNO-06",
      label: "Demonstrates a positive interest in acquiring knowledge (IATA GM Appendix A — OB 0.6)",
      competencyCode: "KNO",
      source: "IATA",
      keywords: ["learning", "knowledge"],
    },
    {
      code: "KNO-07",
      label: "Is able to apply knowledge effectively (IATA GM Appendix A — OB 0.7)",
      competencyCode: "KNO",
      source: "IATA",
      keywords: ["apply", "knowledge"],
    },
    {
      code: "PRO-01",
      label: "Applies relevant operating instructions, procedures and techniques in a timely manner",
      competencyCode: "PRO",
      source: "IATA",
      keywords: ["procedure", "sop", "compliance"],
    },
    {
      code: "PRO-02",
      label: "Complies with sterile flight deck and SOP discipline",
      competencyCode: "PRO",
      source: "IATA",
      keywords: ["sterile", "sop"],
    },
    {
      code: "PRO-03",
      label: "Uses checklists and flows without undue rush or omission",
      competencyCode: "PRO",
      source: "IATA",
      keywords: ["checklist", "flow"],
    },
    {
      code: "PRO-04",
      label: "Recognises and corrects deviations from published procedures",
      competencyCode: "PRO",
      source: "IATA",
      keywords: ["deviation", "correction"],
    },
    {
      code: "PRO-05",
      label: "Monitors aircraft systems status (IATA GM Appendix A — OB 1.5)",
      competencyCode: "PRO",
      source: "IATA",
      keywords: ["systems", "monitor"],
    },
    {
      code: "PRO-06",
      label: "Complies with applicable regulations (IATA GM Appendix A — OB 1.6)",
      competencyCode: "PRO",
      source: "IATA",
      keywords: ["regulation", "compliance"],
    },
    {
      code: "PRO-07",
      label: "Applies relevant procedural knowledge (IATA GM Appendix A — OB 1.7)",
      competencyCode: "PRO",
      source: "IATA",
      keywords: ["procedure", "knowledge"],
    },
    { code: "COM-01", label: "Communicates clearly and concisely", competencyCode: "COM", source: "IATA", keywords: ["clear", "concise"] },
    { code: "COM-02", label: "Uses appropriate assertiveness", competencyCode: "COM", source: "IATA", keywords: ["assertive", "speak up"] },
    {
      code: "COM-03",
      label: "Confirms and challenges safety-critical clearances and readbacks",
      competencyCode: "COM",
      source: "IATA",
      keywords: ["readback", "challenge"],
    },
    {
      code: "COM-04",
      label: "Adapts communication style to workload and ATC environment",
      competencyCode: "COM",
      source: "IATA",
      keywords: ["atc", "workload"],
    },
    {
      code: "COM-05",
      label: "Listens actively and demonstrates understanding when receiving information (IATA GM Appendix A — OB 2.5)",
      competencyCode: "COM",
      source: "IATA",
      keywords: ["listen", "understand"],
    },
    {
      code: "COM-06",
      label: "Asks relevant and effective questions (IATA GM Appendix A — OB 2.6)",
      competencyCode: "COM",
      source: "IATA",
      keywords: ["question", "clarify"],
    },
    {
      code: "COM-07",
      label: "Uses appropriate escalation in communication to resolve identified deviations (IATA GM Appendix A — OB 2.7)",
      competencyCode: "COM",
      source: "IATA",
      keywords: ["escalation", "deviation"],
    },
    {
      code: "COM-08",
      label: "Uses and interprets non-verbal communication in a manner appropriate to the organizational and social culture (IATA GM Appendix A — OB 2.8)",
      competencyCode: "COM",
      source: "IATA",
      keywords: ["non-verbal", "culture"],
    },
    {
      code: "COM-09",
      label: "Adheres to standard radiotelephone phraseology and procedures (IATA GM Appendix A — OB 2.9)",
      competencyCode: "COM",
      source: "IATA",
      keywords: ["rtf", "phraseology"],
    },
    {
      code: "COM-10",
      label: "Accurately reads, interprets, constructs and responds to datalink messages in English (IATA GM Appendix A — OB 2.10)",
      competencyCode: "COM",
      source: "IATA",
      keywords: ["cpdlc", "datalink"],
    },
    {
      code: "FPA-01",
      label: "Manages the flight path using automation as appropriate to the conditions",
      competencyCode: "FPA",
      source: "IATA",
      keywords: ["automation", "mode"],
    },
    {
      code: "FPA-02",
      label: "Selects and monitors appropriate modes and targets",
      competencyCode: "FPA",
      source: "IATA",
      keywords: ["fms", "mode"],
    },
    {
      code: "FPA-03",
      label: "Manages energy and configuration using automation within SOP",
      competencyCode: "FPA",
      source: "IATA",
      keywords: ["energy", "configuration"],
    },
    {
      code: "FPA-04",
      label: "Transitions between automation levels smoothly and with crew coordination",
      competencyCode: "FPA",
      source: "IATA",
      keywords: ["handover", "ap"],
    },
    {
      code: "FPA-05",
      label: "Selects appropriate level and mode of automation in a timely manner considering phase of flight and workload (IATA GM Appendix A — OB 3.5)",
      competencyCode: "FPA",
      source: "IATA",
      keywords: ["automation", "workload", "mode"],
    },
    {
      code: "FPA-06",
      label: "Effectively monitors automation, including engagement and automatic mode transitions (IATA GM Appendix A — OB 3.6)",
      competencyCode: "FPA",
      source: "IATA",
      keywords: ["monitor", "automation", "mode"],
    },
    {
      code: "FPM-01",
      label: "Controls the aircraft manually with accuracy appropriate to the situation",
      competencyCode: "FPM",
      source: "IATA",
      keywords: ["manual", "raw", "flight path"],
    },
    {
      code: "FPM-02",
      label: "Maintains stabilised path and energy on manual segments",
      competencyCode: "FPM",
      source: "IATA",
      keywords: ["stabilised", "energy"],
    },
    {
      code: "FPM-03",
      label: "Uses appropriate raw-data references when automation is reduced",
      competencyCode: "FPM",
      source: "IATA",
      keywords: ["raw data", "scan"],
    },
    {
      code: "FPM-04",
      label: "Coordinates manual flying tasks with PM monitoring and callouts",
      competencyCode: "FPM",
      source: "IATA",
      keywords: ["pm", "callout"],
    },
    {
      code: "FPM-05",
      label: "Maintains the intended flight path during manual flight while managing other tasks and distractions (IATA GM Appendix A — OB 4.5)",
      competencyCode: "FPM",
      source: "IATA",
      keywords: ["distraction", "manual"],
    },
    {
      code: "FPM-06",
      label: "Uses appropriate flight management and guidance systems, as installed and applicable to the conditions (IATA GM Appendix A — OB 4.6)",
      competencyCode: "FPM",
      source: "IATA",
      keywords: ["fms", "guidance"],
    },
    {
      code: "FPM-07",
      label: "Effectively monitors flight guidance systems including engagement and automatic mode transitions (IATA GM Appendix A — OB 4.7)",
      competencyCode: "FPM",
      source: "IATA",
      keywords: ["monitor", "fgfs"],
    },
    { code: "LTW-01", label: "Encourages and participates in CRM", competencyCode: "LTW", source: "IATA", keywords: ["crm", "team"] },
    { code: "LTW-02", label: "Coordinates crew tasks and roles", competencyCode: "LTW", source: "IATA", keywords: ["roles", "coordination"] },
    {
      code: "LTW-03",
      label: "Supports open communication and timely intervention when safety is at risk",
      competencyCode: "LTW",
      source: "IATA",
      keywords: ["intervention", "speak up"],
    },
    {
      code: "LTW-04",
      label: "Balances authority and teamwork in high-tempo phases",
      competencyCode: "LTW",
      source: "IATA",
      keywords: ["authority", "teamwork"],
    },
    {
      code: "LTW-05",
      label: "Gives and receives feedback constructively (IATA GM Appendix A — OB 5.5)",
      competencyCode: "LTW",
      source: "IATA",
      keywords: ["feedback"],
    },
    {
      code: "LTW-06",
      label: "Addresses and resolves conflicts and disagreements in a constructive manner (IATA GM Appendix A — OB 5.6)",
      competencyCode: "LTW",
      source: "IATA",
      keywords: ["conflict", "resolution"],
    },
    {
      code: "LTW-07",
      label: "Exercises decisive leadership when required (IATA GM Appendix A — OB 5.7)",
      competencyCode: "LTW",
      source: "IATA",
      keywords: ["leadership", "decisive"],
    },
    {
      code: "LTW-08",
      label: "Accepts responsibility for decisions and actions (IATA GM Appendix A — OB 5.8)",
      competencyCode: "LTW",
      source: "IATA",
      keywords: ["responsibility"],
    },
    {
      code: "LTW-09",
      label: "Carries out instructions when directed (IATA GM Appendix A — OB 5.9)",
      competencyCode: "LTW",
      source: "IATA",
      keywords: ["instructions"],
    },
    {
      code: "LTW-10",
      label: "Applies effective intervention strategies to resolve identified deviations (IATA GM Appendix A — OB 5.10)",
      competencyCode: "LTW",
      source: "IATA",
      keywords: ["intervention", "deviation"],
    },
    {
      code: "LTW-11",
      label: "Manages cultural and language challenges, as applicable (IATA GM Appendix A — OB 5.11)",
      competencyCode: "LTW",
      source: "IATA",
      keywords: ["culture", "language"],
    },
    {
      code: "PSD-01",
      label: "Identifies, assesses and manages threats and errors in a timely manner (IATA GM Appendix A — OB 6.1)",
      competencyCode: "PSD",
      source: "IATA",
      keywords: ["threat", "error", "tem"],
    },
    {
      code: "PSD-02",
      label: "Seeks accurate and adequate information from appropriate sources (IATA GM Appendix A — OB 6.2)",
      competencyCode: "PSD",
      source: "IATA",
      keywords: ["information", "sources"],
    },
    {
      code: "PSD-03",
      label: "Identifies and verifies what and why things have gone wrong, if appropriate (IATA GM Appendix A — OB 6.3)",
      competencyCode: "PSD",
      source: "IATA",
      keywords: ["verify", "root cause"],
    },
    {
      code: "PSD-04",
      label: "Perseveres in working through problems while prioritizing safety (IATA GM Appendix A — OB 6.4)",
      competencyCode: "PSD",
      source: "IATA",
      keywords: ["persevere", "safety"],
    },
    {
      code: "PSD-05",
      label: "Identifies and considers appropriate options (IATA GM Appendix A — OB 6.5)",
      competencyCode: "PSD",
      source: "IATA",
      keywords: ["options", "decision"],
    },
    {
      code: "PSD-06",
      label: "Applies appropriate and timely decision-making techniques (IATA GM Appendix A — OB 6.6)",
      competencyCode: "PSD",
      source: "IATA",
      keywords: ["decision", "technique"],
    },
    {
      code: "PSD-07",
      label: "Monitors, reviews and adapts decisions as required (IATA GM Appendix A — OB 6.7)",
      competencyCode: "PSD",
      source: "IATA",
      keywords: ["review", "adapt"],
    },
    {
      code: "PSD-08",
      label: "Adapts when faced with situations where no guidance or procedure exists (IATA GM Appendix A — OB 6.8)",
      competencyCode: "PSD",
      source: "IATA",
      keywords: ["novel", "uncertainty"],
    },
    {
      code: "PSD-09",
      label: "Demonstrates resilience when encountering an unexpected event (IATA GM Appendix A — OB 6.9)",
      competencyCode: "PSD",
      source: "IATA",
      keywords: ["resilience", "unexpected"],
    },
    { code: "SAW-01", label: "Maintains accurate mental model", competencyCode: "SAW", source: "IATA", keywords: ["mental model", "monitor"] },
    { code: "SAW-02", label: "Monitors automation and flight path", competencyCode: "SAW", source: "IATA", keywords: ["fma", "automation", "monitor"] },
    {
      code: "SAW-03",
      label: "Anticipates trajectory and configuration changes using available cues",
      competencyCode: "SAW",
      source: "IATA",
      keywords: ["anticipat", "trajectory"],
    },
    {
      code: "SAW-04",
      label: "Manages information sources (FMS, ND, traffic, terrain) without fixation",
      competencyCode: "SAW",
      source: "IATA",
      keywords: ["nd", "traffic", "terrain"],
    },
    {
      code: "SAW-05",
      label: "Maintains awareness of the people involved in or affected by the operation and their capacity to perform as expected (IATA GM Appendix A — OB 7.5)",
      competencyCode: "SAW",
      source: "IATA",
      keywords: ["team", "capacity"],
    },
    {
      code: "SAW-06",
      label: "Develops effective contingency plans based upon potential risks associated with threats and errors (IATA GM Appendix A — OB 7.6)",
      competencyCode: "SAW",
      source: "IATA",
      keywords: ["contingency", "risk"],
    },
    {
      code: "SAW-07",
      label: "Responds to indications of reduced situation awareness (IATA GM Appendix A — OB 7.7)",
      competencyCode: "SAW",
      source: "IATA",
      keywords: ["situat", "awareness"],
    },
    { code: "WLM-01", label: "Prioritises and delegates effectively", competencyCode: "WLM", source: "IATA", keywords: ["priority", "delegate"] },
    {
      code: "WLM-02",
      label: "Sheds or defers non-critical tasks when workload increases",
      competencyCode: "WLM",
      source: "IATA",
      keywords: ["task shedding", "defer"],
    },
    {
      code: "WLM-03",
      label: "Maintains self-monitoring and fatigue awareness across duty phases",
      competencyCode: "WLM",
      source: "IATA",
      keywords: ["fatigue", "self-monitor"],
    },
    {
      code: "WLM-04",
      label: "Uses time-buying strategies and crew resources before task overload",
      competencyCode: "WLM",
      source: "IATA",
      keywords: ["time", "crew resource"],
    },
    {
      code: "WLM-05",
      label: "Delegates tasks (IATA GM Appendix A — OB 8.5)",
      competencyCode: "WLM",
      source: "IATA",
      keywords: ["delegate"],
    },
    {
      code: "WLM-06",
      label: "Seeks and accepts assistance, when appropriate (IATA GM Appendix A — OB 8.6)",
      competencyCode: "WLM",
      source: "IATA",
      keywords: ["assistance", "crm"],
    },
    {
      code: "WLM-07",
      label: "Monitors, reviews and cross-checks actions conscientiously (IATA GM Appendix A — OB 8.7)",
      competencyCode: "WLM",
      source: "IATA",
      keywords: ["cross-check", "monitor"],
    },
    {
      code: "WLM-08",
      label: "Verifies that tasks are completed to the expected outcome (IATA GM Appendix A — OB 8.8)",
      competencyCode: "WLM",
      source: "IATA",
      keywords: ["verify", "closure"],
    },
    {
      code: "WLM-09",
      label: "Manages and recovers from interruptions, distractions, variations and failures effectively while performing tasks (IATA GM Appendix A — OB 8.9)",
      competencyCode: "WLM",
      source: "IATA",
      keywords: ["distraction", "recovery"],
    },
  ],
};

/** EBT-style recurrent / line scenarios (instructor selector). */
export const DEMO_SCENARIOS: CbtaScenarioRef[] = [
  { id: "sc-ebt-01", label: "EBT Module A — upset prevention & recovery (sim)", sessionType: "SIMULATOR", keywords: ["upset", "recovery", "stall"] },
  { id: "sc-ebt-02", label: "EBT Module B — adverse weather / contaminated runway", sessionType: "SIMULATOR", keywords: ["winter", "contaminated", "windshear"] },
  { id: "sc-ebt-03", label: "EBT Module C — aircraft malfunction + diversion", sessionType: "SIMULATOR", keywords: ["ecam", "hydraulic", "diversion"] },
  { id: "sc-line-01", label: "Line check — congested terminal airspace", sessionType: "LINE_CHECK", keywords: ["congested", "atc", "traffic"] },
  { id: "sc-line-02", label: "Line check — oceanic / procedural track", sessionType: "LINE_CHECK", keywords: ["oceanic", "cpdlc", "procedural"] },
  { id: "sc-line-03", label: "Line training — steep descent programme", sessionType: "LINE_TRAINING", keywords: ["descent", "terrain", "star"] },
  { id: "sc-line-04", label: "Line check — RNAV GNSS approach + missed", sessionType: "LINE_CHECK", keywords: ["rnav", "missed", "approach"] },
  { id: "sc-sim-01", label: "Simulator — TCAS RA + traffic pattern", sessionType: "SIMULATOR", keywords: ["tcas", "ra", "traffic"] },
  { id: "sc-sim-02", label: "Simulator — engine failure after V1", sessionType: "SIMULATOR", keywords: ["engine", "v1", "rejected"] },
  { id: "sc-sim-03", label: "Simulator — smoke / fire on ground and evac prep", sessionType: "SIMULATOR", keywords: ["smoke", "fire", "evac"] },
  { id: "sc-line-05", label: "Line training — ETOPS en-route alternate", sessionType: "LINE_TRAINING", keywords: ["etops", "alternate", "fuel"] },
  { id: "sc-sim-04", label: "Simulator — windshear on approach (re-cue)", sessionType: "SIMULATOR", keywords: ["windshear", "approach", "go-around"] },
];

/** Level-2 style indicators (IATA competency assessment / OB alignment). */
export const DEMO_INDICATORS: CbtaIndicatorRef[] = [
  { code: "IND-COM-01", label: "Radio discipline & structured readbacks", competencyCode: "COM", relatedObCode: "COM-01", source: "IATA" },
  { code: "IND-COM-02", label: "Assertiveness when safety is at risk", competencyCode: "COM", relatedObCode: "COM-02", source: "IATA" },
  { code: "IND-LTW-01", label: "CRM leadership in high workload", competencyCode: "LTW", relatedObCode: "LTW-01", source: "IATA" },
  { code: "IND-PSD-01", label: "Decision quality under time pressure", competencyCode: "PSD", relatedObCode: "PSD-06", source: "IATA" },
  { code: "IND-SAW-01", label: "Mode / FMA awareness & cross-check", competencyCode: "SAW", relatedObCode: "SAW-02", source: "IATA" },
  { code: "IND-WLM-01", label: "Task shedding & prioritisation", competencyCode: "WLM", relatedObCode: "WLM-01", source: "IATA" },
  { code: "IND-KNO-01", label: "Accurate knowledge recall (systems / environment)", competencyCode: "KNO", relatedObCode: "KNO-01", source: "IATA" },
  { code: "IND-PRO-01", label: "SOP & regulatory compliance in execution", competencyCode: "PRO", relatedObCode: "PRO-01", source: "IATA" },
  { code: "IND-FPA-01", label: "Automation management & flight path", competencyCode: "FPA", relatedObCode: "FPA-01", source: "IATA" },
  { code: "IND-FPM-01", label: "Manual flight path stability", competencyCode: "FPM", relatedObCode: "FPM-01", source: "IATA" },
  { code: "IND-SAW-02", label: "Traffic / terrain picture maintenance", competencyCode: "SAW", relatedObCode: "SAW-01", source: "ICAO" },
  { code: "IND-PSD-02", label: "Plan review when threats emerge", competencyCode: "PSD", relatedObCode: "PSD-07", source: "ICAO" },
];

const PILOT_NAMES: { id: string; fullName: string; role: string }[] = [
  { id: "pilot1", fullName: "Orlov Kirill", role: "First Officer — B777" },
  { id: "pilot2", fullName: "Chen Wei", role: "First Officer — A350" },
  { id: "pilot3", fullName: "Garcia Maria", role: "First Officer — B777" },
  { id: "pilot4", fullName: "Novak Tomas", role: "First Officer — B737" },
  { id: "pilot5", fullName: "Li Anna", role: "First Officer — A320" },
  { id: "pilot6", fullName: "Brown James", role: "Captain — A330" },
  { id: "pilot7", fullName: "Müller Stefan", role: "First Officer — B777" },
  { id: "pilot8", fullName: "Rossi Marco", role: "First Officer — A350" },
  { id: "pilot9", fullName: "Petersen Ida", role: "First Officer — B737" },
  { id: "pilot10", fullName: "Yamada Hiro", role: "First Officer — B777" },
  { id: "pilot11", fullName: "van Berg Lotte", role: "First Officer — A320" },
  { id: "pilot12", fullName: "Okafor Chidi", role: "First Officer — A350" },
  { id: "pilot13", fullName: "Svensson Erik", role: "First Officer — B737" },
  { id: "pilot14", fullName: "Popescu Ana", role: "First Officer — B777" },
  { id: "pilot15", fullName: "Kim Jin", role: "First Officer — A330" },
];

const INSTRUCTOR_NAMES: { id: string; fullName: string; role: string }[] = [
  { id: "ins1", fullName: "Laptev Denis", role: "TRI / SFI" },
  { id: "ins2", fullName: "Voronina Anna", role: "LTC / TRE" },
  { id: "ins3", fullName: "Walsh Patrick", role: "SFI" },
  { id: "ins4", fullName: "Koslov Mikhail", role: "TRI" },
  { id: "ins5", fullName: "Dubois Claire", role: "SFE" },
  { id: "ins6", fullName: "Nakamura Ken", role: "TRI" },
  { id: "ins7", fullName: "Adebayo Funmi", role: "LTC" },
  { id: "ins8", fullName: "Schmidt Tim", role: "SFI" },
  { id: "ins9", fullName: "Paolucci Sara", role: "TRI" },
  { id: "ins10", fullName: "Andersen Mette", role: "SFE" },
  { id: "ins11", fullName: "Reyes Carlos", role: "SFI" },
  { id: "ins12", fullName: "Gallo Francesca", role: "TRI" },
  { id: "ins13", fullName: "Zielinski Paweł", role: "SFI" },
  { id: "ins14", fullName: "Olsen Trine", role: "TRI" },
  { id: "ins15", fullName: "Coste Juliette", role: "SFE" },
];

export const DEMO_PEOPLE: Record<string, PersonRef> = Object.fromEntries(
  [...PILOT_NAMES, ...INSTRUCTOR_NAMES, { id: "dir1", fullName: "Flight Operations Director (demo)", role: "Director of Flight Operations" }, { id: "safe1", fullName: "Flight Safety Director (demo)", role: "Director of Flight Safety" }].map((p) => [
    p.id,
    { id: p.id, fullName: p.fullName, role: p.role },
  ])
);

export const CURRENT_PILOT_ID = "pilot1";
export const CURRENT_INSTRUCTOR_ID = "ins1";

/** Director view: demo statistical flags (not regulatory). Scale: mean of LOW=1, SAT=2, HIGH=3 per rated competency, then per session. */
export const DIRECTOR_RATING_HIGH_THRESHOLD = 2.45;
export const DIRECTOR_RATING_LOW_THRESHOLD = 2.05;
export const DIRECTOR_MIN_SESSIONS_FOR_FLAG = 3;

/** Flight safety: minimum reports before trend callouts are considered stable. */
/** Illustrative stability threshold — demo shows a banner below this count. */
export const SAFETY_MIN_REPORTS_FOR_TRENDS = 70;

/**
 * Демо-сводка для блока Just Culture на странице Flight safety: объёмы добровольных сообщений и
 * заявленные корреляции с темами ОВ / осями матрицы компетенций (IATA / оператор). Иллюстративно.
 */
export const FLIGHT_SAFETY_JUST_CULTURE_BRIDGE = {
  windowLabel: "Скользящее окно 90 дней",
  messagesReceived: 47,
  /** Темы из потока voluntary, для которых найдено сопоставление с кодами OB демо-матрицы. */
  themesMappedToOb: 12,
  /** Оси компетенций матрицы, по которым есть хотя бы одна корреляция с темой сообщения (агрегировано). */
  matrixCompetencyAxesWithSignal: 9,
} as const;

const COMP_CODES = DEMO_MATRIX.competencies.map((c) => c.code);
const OB_LIST = DEMO_MATRIX.observableBehaviors;

function rotateRating(seed: number, i: number): ObservationRating {
  const v = (seed + i * 7) % 10;
  /* Slightly HIGH-heavy mix so director rollups show High / Mid / Low, not almost all Mid. */
  if (v <= 5) return "HIGH";
  if (v <= 8) return "SATISFACTORY";
  return "LOW";
}

function buildCompetencyRatings(seed: number) {
  return COMP_CODES.slice(0, 6).map((code, i) => ({
    competencyCode: code,
    rating: rotateRating(seed + 3, i),
    comment: rotateRating(seed + 3, i) === "LOW" ? "Development area — see OB notes." : undefined,
  }));
}

function buildObRatings(seed: number) {
  return OB_LIST.slice(0, 5).map((o, i) => ({
    obCode: o.code,
    rating: rotateRating(seed + 1, i + 2),
  }));
}

/** Primary demo pilot: 7 sessions (2× same instructor ins1), mixed sim/line. */
const PILOT1_SESSIONS: CbtaSession[] = [
  {
    id: "p1-s1",
    type: "SIMULATOR",
    scheduledStart: "2026-02-04T08:00:00",
    aircraftType: "B777",
    scenarioLabel: "ECAM — hydraulic failure + RNAV approach",
    pilotUserId: "pilot1",
    instructorUserId: "ins1",
    matrixVersionId: DEMO_MATRIX.id,
    status: "COMPLETED",
    pilotProgramKind: "planned",
  },
  {
    id: "p1-s2",
    type: "LINE_CHECK",
    scheduledStart: "2026-02-12T06:30:00",
    aircraftType: "B777",
    scenarioLabel: "International sector — congested airspace",
    pilotUserId: "pilot1",
    instructorUserId: "ins2",
    matrixVersionId: DEMO_MATRIX.id,
    status: "COMPLETED",
    pilotProgramKind: "planned",
  },
  {
    id: "p1-s3",
    type: "SIMULATOR",
    scheduledStart: "2026-02-20T08:00:00",
    aircraftType: "B777",
    scenarioLabel: "Winter ops — contaminated runway + low vis",
    pilotUserId: "pilot1",
    instructorUserId: "ins3",
    matrixVersionId: DEMO_MATRIX.id,
    status: "COMPLETED",
    pilotProgramKind: "upgrade",
  },
  {
    id: "p1-s4",
    type: "LINE_CHECK",
    scheduledStart: "2026-02-28T05:00:00",
    aircraftType: "B777",
    scenarioLabel: "Oceanic track — CPDLC + contingency",
    pilotUserId: "pilot1",
    instructorUserId: "ins4",
    matrixVersionId: DEMO_MATRIX.id,
    status: "COMPLETED",
    pilotProgramKind: "planned",
  },
  {
    id: "p1-s5",
    type: "SIMULATOR",
    scheduledStart: "2026-03-08T08:00:00",
    aircraftType: "B777",
    scenarioLabel: "RNAV GNSS — missed approach + hold",
    pilotUserId: "pilot1",
    instructorUserId: "ins1",
    matrixVersionId: DEMO_MATRIX.id,
    status: "COMPLETED",
    pilotProgramKind: "additional",
  },
  {
    id: "p1-s6",
    type: "LINE_TRAINING",
    scheduledStart: "2026-03-16T04:00:00",
    aircraftType: "B777",
    scenarioLabel: "Steep descent programme — terrain sector",
    pilotUserId: "pilot1",
    instructorUserId: "ins5",
    matrixVersionId: DEMO_MATRIX.id,
    status: "COMPLETED",
    pilotProgramKind: "introduction",
  },
  {
    id: "p1-s7",
    type: "SIMULATOR",
    scheduledStart: "2026-04-28T08:00:00",
    aircraftType: "B777",
    scenarioLabel: "Windshear on approach — go-around + re-sequence",
    pilotUserId: "pilot1",
    instructorUserId: "ins6",
    matrixVersionId: DEMO_MATRIX.id,
    status: "SCHEDULED",
    pilotProgramKind: "planned",
  },
];

const PILOT1_REPORTS: SessionReport[] = [
  {
    id: "rp1-1",
    sessionId: "p1-s1",
    instructorUserId: "ins1",
    submittedAt: "2026-02-04T12:10:00",
    overallSummary:
      "Уверенное техническое пилотирование; повысить лаконичность readback на ATC при высокой загрузке. Осведомлённость по режимам автоматизации на хорошем уровне.",
    matrixVersionId: DEMO_MATRIX.id,
    competencyRatings: [
      { competencyCode: "FPA", rating: "HIGH" },
      { competencyCode: "COM", rating: "SATISFACTORY", comment: "Иногда избыточная многословность на частоте" },
      { competencyCode: "WLM", rating: "HIGH" },
      { competencyCode: "SAW", rating: "HIGH" },
      { competencyCode: "KNO", rating: "HIGH" },
      { competencyCode: "PSD", rating: "SATISFACTORY", comment: "Приоритизация при множественных ECAM — ок" },
    ],
    obRatings: [
      { obCode: "FPA-01", rating: "HIGH" },
      { obCode: "COM-01", rating: "SATISFACTORY" },
      { obCode: "SAW-01", rating: "HIGH" },
      { obCode: "WLM-01", rating: "HIGH" },
    ],
  },
  {
    id: "rp1-2",
    sessionId: "p1-s2",
    instructorUserId: "ins2",
    submittedAt: "2026-02-12T14:00:00",
    overallSummary:
      "Сильные CRM и дисциплина брифинга. Усилить кросс-проверку траектории снижения на быстрых сегментах программы descent.",
    matrixVersionId: DEMO_MATRIX.id,
    competencyRatings: [
      { competencyCode: "LTW", rating: "HIGH" },
      { competencyCode: "COM", rating: "HIGH" },
      { competencyCode: "SAW", rating: "SATISFACTORY" },
      { competencyCode: "FPM", rating: "SATISFACTORY" },
      { competencyCode: "PSD", rating: "HIGH" },
    ],
    obRatings: [
      { obCode: "LTW-01", rating: "HIGH" },
      { obCode: "COM-01", rating: "HIGH" },
      { obCode: "SAW-01", rating: "SATISFACTORY" },
      { obCode: "FPM-01", rating: "SATISFACTORY" },
    ],
  },
  {
    id: "rp1-3",
    sessionId: "p1-s3",
    instructorUserId: "ins3",
    submittedAt: "2026-02-20T12:30:00",
    overallSummary:
      "Хорошее планирование торможения; закрепить пункты брифинга по загрязнённой ВПП и дисциплину anti-ice.",
    matrixVersionId: DEMO_MATRIX.id,
    competencyRatings: [
      { competencyCode: "KNO", rating: "HIGH" },
      { competencyCode: "PRO", rating: "SATISFACTORY" },
      { competencyCode: "WLM", rating: "HIGH" },
      { competencyCode: "SAW", rating: "HIGH" },
    ],
    obRatings: [
      { obCode: "KNO-01", rating: "HIGH" },
      { obCode: "PRO-01", rating: "SATISFACTORY" },
      { obCode: "WLM-01", rating: "HIGH" },
    ],
  },
  {
    id: "rp1-4",
    sessionId: "p1-s4",
    instructorUserId: "ins4",
    submittedAt: "2026-02-28T13:15:00",
    overallSummary:
      "Океанический процедурный сегмент под контролем; раньше озвучивать contingency altitudes при входе в oceanic.",
    matrixVersionId: DEMO_MATRIX.id,
    competencyRatings: [
      { competencyCode: "COM", rating: "HIGH" },
      { competencyCode: "PSD", rating: "SATISFACTORY" },
      { competencyCode: "SAW", rating: "HIGH" },
      { competencyCode: "KNO", rating: "HIGH" },
    ],
    obRatings: [
      { obCode: "COM-01", rating: "HIGH" },
      { obCode: "PSD-01", rating: "SATISFACTORY" },
      { obCode: "SAW-02", rating: "HIGH" },
    ],
  },
  {
    id: "rp1-5",
    sessionId: "p1-s5",
    instructorUserId: "ins1",
    submittedAt: "2026-03-08T12:05:00",
    overallSummary:
      "Уход на второй круг выполнен по стандарту; после реверсии режима PM мог бы точнее challenge по FMA.",
    matrixVersionId: DEMO_MATRIX.id,
    competencyRatings: [
      { competencyCode: "FPA", rating: "SATISFACTORY" },
      { competencyCode: "SAW", rating: "SATISFACTORY" },
      { competencyCode: "COM", rating: "HIGH" },
      { competencyCode: "FPM", rating: "HIGH" },
    ],
    obRatings: [
      { obCode: "FPA-01", rating: "SATISFACTORY" },
      { obCode: "SAW-02", rating: "SATISFACTORY" },
      { obCode: "COM-01", rating: "HIGH" },
      { obCode: "FPM-01", rating: "HIGH" },
    ],
  },
  {
    id: "rp1-6",
    sessionId: "p1-s6",
    instructorUserId: "ins5",
    submittedAt: "2026-03-16T11:40:00",
    overallSummary:
      "Осведомлённость по рельефу на хорошем уровне; стабилизировать энергию раньше до FAF в программе steep approach.",
    matrixVersionId: DEMO_MATRIX.id,
    competencyRatings: [
      { competencyCode: "FPM", rating: "SATISFACTORY" },
      { competencyCode: "FPA", rating: "HIGH" },
      { competencyCode: "SAW", rating: "HIGH" },
      { competencyCode: "WLM", rating: "HIGH" },
    ],
    obRatings: [
      { obCode: "FPM-01", rating: "SATISFACTORY" },
      { obCode: "FPA-01", rating: "HIGH" },
      { obCode: "SAW-01", rating: "HIGH" },
    ],
  },
];

function demoFleetProgramKind(pi: number, k: number, t: number): PilotProgramKind {
  if (k === 0 && pi % 5 === 0) return "introduction";
  if (k === 1 && pi % 6 === 0) return "upgrade";
  if ((pi + k * 3 + t) % 8 === 0) return "additional";
  return "planned";
}

function buildFleetSessionsAndReports(): { sessions: CbtaSession[]; reports: SessionReport[] } {
  const sessions: CbtaSession[] = [];
  const reports: SessionReport[] = [];
  const types: Array<"SIMULATOR" | "LINE_CHECK" | "LINE_TRAINING"> = ["SIMULATOR", "LINE_CHECK", "LINE_TRAINING"];
  const scenarios = [
    "TCAS RA traffic pattern",
    "Engine failure after V1",
    "Smoke in cockpit — diversion",
    "ETOPS en-route alternate",
    "Cat II approach + autoland",
    "Volcanic ash avoidance",
    "Unstabilised approach go-around",
    "CPDLC failure — voice backup",
  ];
  let t = 0;
  for (let pi = 2; pi <= 15; pi++) {
    const pid = `pilot${pi}`;
    const count = pi % 4 === 0 ? 4 : 3;
    for (let k = 0; k < count; k++) {
      const insNum = ((pi + k + t) % 15) + 1;
      const iid = `ins${insNum}`;
      const day = 10 + pi + k * 2;
      const type = types[(pi + k) % types.length];
      const sid = `fleet-p${pi}-${k}`;
      const completed = !(pi === 15 && k === count - 1);
      sessions.push({
        id: sid,
        type,
        scheduledStart: `2026-03-${String(Math.min(28, day)).padStart(2, "0")}T${8 + (k % 3)}:00:00`,
        aircraftType: pi % 3 === 0 ? "A350" : pi % 2 === 0 ? "B737" : "B777",
        scenarioLabel: scenarios[(pi + k) % scenarios.length],
        pilotUserId: pid,
        instructorUserId: iid,
        matrixVersionId: DEMO_MATRIX.id,
        status: completed ? "COMPLETED" : "SCHEDULED",
        pilotProgramKind: demoFleetProgramKind(pi, k, t),
      });
      if (completed) {
        reports.push({
          id: `rep-${sid}`,
          sessionId: sid,
          instructorUserId: iid,
          submittedAt: `2026-03-${String(Math.min(28, day)).padStart(2, "0")}T16:00:00`,
          overallSummary: `Fleet demo report — ${scenarios[(pi + k) % scenarios.length]}. Competency snapshot for training analytics.`,
          matrixVersionId: DEMO_MATRIX.id,
          competencyRatings: buildCompetencyRatings(pi * 11 + k),
          obRatings: buildObRatings(pi * 5 + k),
        });
      }
      t++;
    }
  }
  /** Extra sessions for ins1 with pilots pilot2..pilot10 (instructor roster depth). */
  for (let pi = 2; pi <= 10; pi++) {
    if (pi >= 2 && pi <= 6) continue;
    const sid = `ins1-extra-p${pi}`;
    if (sessions.some((s) => s.id === sid)) continue;
    sessions.push({
      id: sid,
      type: "SIMULATOR",
      scheduledStart: `2026-04-${String(Math.min(22, 2 + pi)).padStart(2, "0")}T09:00:00`,
      aircraftType: "B777",
      scenarioLabel: `Recurrent sim — competency mix (pilot roster slot ${pi})`,
      pilotUserId: `pilot${pi}`,
      instructorUserId: "ins1",
      matrixVersionId: DEMO_MATRIX.id,
      status: "COMPLETED",
      pilotProgramKind: "planned",
    });
    reports.push({
      id: `rep-${sid}`,
      sessionId: sid,
      instructorUserId: "ins1",
      submittedAt: `2026-04-${String(Math.min(22, 2 + pi)).padStart(2, "0")}T15:30:00`,
      overallSummary: "Standard recurrent module; use CBTA card for OB evidence.",
      matrixVersionId: DEMO_MATRIX.id,
      competencyRatings: buildCompetencyRatings(40 + pi),
      obRatings: buildObRatings(20 + pi),
    });
  }
  return { sessions, reports };
}

/**
 * Five pilot–ins1 pairs (pilot2..pilot6): three COMPLETED sim sessions each, all-HIGH competency rows,
 * so Director pair rollups have n = 3 and mean = 3.0 (High). These pilots are skipped in the `ins1-extra`
 * loop so a mixed `buildCompetencyRatings` session does not pull the pair mean below the threshold.
 */
function buildDirectorHighPairDemoData(): { sessions: CbtaSession[]; reports: SessionReport[] } {
  const sessions: CbtaSession[] = [];
  const reports: SessionReport[] = [];
  const competencyRatings = DEMO_MATRIX.competencies.map((c) => ({
    competencyCode: c.code,
    rating: "HIGH" as ObservationRating,
  }));
  const obRatings = DEMO_MATRIX.observableBehaviors.slice(0, 6).map((o) => ({
    obCode: o.code,
    rating: "HIGH" as ObservationRating,
  }));
  const pilotIndices = [2, 3, 4, 5, 6] as const;
  for (const pi of pilotIndices) {
    for (let seq = 1; seq <= 3; seq++) {
      const sid = `ins1-high-p${pi}-s${seq}`;
      const day = 8 + pi * 2 + seq;
      sessions.push({
        id: sid,
        type: "SIMULATOR",
        scheduledStart: `2026-05-${String(day).padStart(2, "0")}T09:00:00`,
        aircraftType: "B777",
        scenarioLabel: `Director demo — recurrent HIGH mix (pilot ${pi}, slot ${seq})`,
        pilotUserId: `pilot${pi}`,
        instructorUserId: "ins1",
        matrixVersionId: DEMO_MATRIX.id,
        status: "COMPLETED",
        pilotProgramKind: "planned",
      });
      reports.push({
        id: `rep-${sid}`,
        sessionId: sid,
        instructorUserId: "ins1",
        submittedAt: `2026-05-${String(day).padStart(2, "0")}T15:30:00`,
        overallSummary: "Director demo: uniform HIGH competency snapshot for pair analytics.",
        matrixVersionId: DEMO_MATRIX.id,
        competencyRatings,
        obRatings,
      });
    }
  }
  return { sessions, reports };
}

const fleet = buildFleetSessionsAndReports();
const directorHighPairDemo = buildDirectorHighPairDemoData();

/** Additional open slots for instructor ins1 (roster depth demo). */
const INS1_ASSIGNED_EXTRA: CbtaSession[] = [
  {
    id: "ins1-asg-11",
    type: "SIMULATOR",
    scheduledStart: "2026-05-02T08:00:00",
    aircraftType: "B777",
    scenarioLabel: "Recurrent — upset prevention refresher (assigned)",
    pilotUserId: "pilot11",
    instructorUserId: "ins1",
    matrixVersionId: DEMO_MATRIX.id,
    status: "SCHEDULED",
    pilotProgramKind: "planned",
  },
  {
    id: "ins1-asg-12",
    type: "LINE_CHECK",
    scheduledStart: "2026-05-09T05:30:00",
    aircraftType: "A320",
    scenarioLabel: "Line check — high-density TMA (assigned)",
    pilotUserId: "pilot12",
    instructorUserId: "ins1",
    matrixVersionId: DEMO_MATRIX.id,
    status: "SCHEDULED",
    pilotProgramKind: "planned",
  },
];

export const DEMO_SESSIONS: CbtaSession[] = [
  ...PILOT1_SESSIONS,
  ...fleet.sessions,
  ...directorHighPairDemo.sessions,
  ...INS1_ASSIGNED_EXTRA,
];

export const DEMO_REPORTS: SessionReport[] = [...PILOT1_REPORTS, ...fleet.reports, ...directorHighPairDemo.reports];

/** Reference PDFs — grouped in hub by `category`. */
export const CBTA_LIBRARY_LINKS: CbtaLibraryLink[] = [
  {
    category: "flight_path_energy",
    label: "Flight Path Management Recommendations (White Paper, First Edition, 2026)",
    url: "https://www.iata.org/contentassets/c0f61fc821dc4f62bb6441d7abedb076/flight-path-management-recommendations-white-paper.pdf",
  },
  {
    category: "assessment_instructor",
    label:
      "Competency Assessment and Evaluation for Pilots, and Instructors/Evaluators — Guidance Material (Fourth Edition, 2025)",
    url: "https://www.iata.org/contentassets/c0f61fc821dc4f62bb6441d7abedb076/competency-assessment-and-evaluation-for-pilots-instructors-and-evaluators-gm.pdf",
  },
  {
    category: "system_qualification",
    label: "Competency-Based Training and Assessment (CBTA) Expansion within the Aviation System (White Paper, March 2024)",
    url: "https://www.iata.org/contentassets/c0f61fc821dc4f62bb6441d7abedb076/cbta-expansion-within-the-aviation-system.pdf",
  },
  {
    category: "ebt_program_data",
    label: "Evidence-Based Training Implementation Guide, Edition 2",
    url: "https://www.iata.org/contentassets/c0f61fc821dc4f62bb6441d7abedb076/ebt-implementation-guide.pdf",
  },
  {
    category: "ebt_program_data",
    label: "Data Report for Evidence-Based Training Amendment (2021)",
    url: "https://www.iata.org/contentassets/c0f61fc821dc4f62bb6441d7abedb076/data-report-for-ebt-amendment-2021.pdf",
  },
  {
    category: "system_qualification",
    label: "White Paper on Cross Crew Qualification for IATA",
    url: "https://www.iata.org/contentassets/c0f61fc821dc4f62bb6441d7abedb076/white-paper_cross-crew-qualification.pdf",
  },
  {
    category: "easa_research_digital",
    label: "DATAPP D-1.1 — Review of existing literature and identification of digital solutions (EASA)",
    url: "https://www.easa.europa.eu/sites/default/files/dfu/datapp_-_d-1.1_review_of_existing_literature_and_identification_of_digital_solutions.pdf",
  },
];

export const CBTA_LIBRARY_PDF_GROUP_LABELS: Record<CbtaLibraryPdfCategory, string> = {
  flight_path_energy: "Flight path management (IATA white paper)",
  assessment_instructor: "Assessment & instructor / evaluator (GM)",
  ebt_program_data: "EBT programme & data",
  system_qualification: "CBTA system & qualification",
  easa_research_digital: "EASA — research & digital solutions landscape",
};

/** Official IATA index for CBTA publications (website catalog). */
export const CBTA_IATA_LIBRARY_CATALOG_URL = "https://www.iata.org/en/publications/manuals/cbta-library/";

/** IATA — Pilot & Maintenance Training & Licensing (CBTA pilot training tab). */
export const CBTA_IATA_PILOT_MAINTENANCE_TRAINING_URL =
  "https://www.iata.org/en/programs/ops-infra/training-licensing/#tab-2";

/** ICAO CBTA hub — regulatory / implementation context alongside IATA materials. */
export const CBTA_ICAO_CBTA_URL = "https://www.icao.int/competency-based-training";

/** Shown next to “Links verified”; update when URLs are re-checked. */
export const CBTA_LIBRARY_LINKS_VERIFIED_ISO = "2026-05";
export const CBTA_LIBRARY_LINKS_VERIFIED_LABEL = "May 2026";

export const DEMO_MICROLEARNING: MicrolearningItem[] = [
  {
    id: "ml1",
    pilotUserId: "pilot1",
    title: "Micro-lesson: concise ATC readbacks",
    body: "Under high workload, use structured readbacks (clearance limit, altitude, heading). Tie to IATA COM / WLM indicators before next sim.",
    linkedCompetencyCodes: ["COM", "WLM"],
    linkedObCodes: ["COM-01"],
    sourceSessionId: "p1-s1",
    pushedToCopilotChat: true,
  },
  {
    id: "ml2",
    pilotUserId: "pilot1",
    title: "Micro-lesson: automation mode cross-check",
    body: "After FMS changes, verbalise FMA with PM. Link to SOP cross-check items for your fleet.",
    linkedCompetencyCodes: ["FPA", "SAW"],
    linkedObCodes: ["FPA-01", "SAW-02"],
    sourceSessionId: "p1-s1",
    pushedToCopilotChat: true,
  },
  {
    id: "ml3",
    pilotUserId: "pilot1",
    title: "Micro-lesson: oceanic contingency altitudes",
    body: "Brief contingency levels at oceanic entry; cross-check CPDLC and voice readbacks.",
    linkedCompetencyCodes: ["COM", "KNO", "PSD"],
    linkedObCodes: ["COM-01", "PSD-02"],
    sourceSessionId: "p1-s4",
    pushedToCopilotChat: false,
  },
  {
    id: "ml4",
    pilotUserId: "pilot1",
    title: "Micro-lesson: energy before FAF (steep programme)",
    body: "Plan thrust and configuration earlier when vertical path is compressed.",
    linkedCompetencyCodes: ["FPM", "FPA"],
    linkedObCodes: ["FPM-01", "FPA-01"],
    sourceSessionId: "p1-s6",
    pushedToCopilotChat: true,
  },
];

export function sessionById(id: string) {
  return DEMO_SESSIONS.find((s) => s.id === id);
}

export function reportBySessionId(sessionId: string) {
  return DEMO_REPORTS.find((r) => r.sessionId === sessionId);
}

export function instructorName(id: string) {
  return DEMO_PEOPLE[id]?.fullName ?? id;
}
