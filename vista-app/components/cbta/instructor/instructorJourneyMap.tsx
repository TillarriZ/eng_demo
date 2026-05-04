export type JourneyStep = {
  id: string;
  title: string;
  goal: string;
  action: string;
  /** Programme / assessment challenges and gaps (IATA CBTA Manual 2025 / programme materials: challenges, gaps, barriers — not informal “pain points”). */
  challengesAndGapsEn: string;
  copilotRole: string;
};

export const INSTRUCTOR_JOURNEY_STEPS: JourneyStep[] = [
  {
    id: "session-setup",
    title: "Session setup",
    goal: "Design a training event aligned with declared training objectives.",
    action: "Select competencies, conditions, support level, and scenario context.",
    challengesAndGapsEn: "Scenario variability and inter-instructor standardization drift.",
    copilotRole: "Scenario builder + standard prompts + assessment guide linkage.",
  },
  {
    id: "briefing-assistant",
    title: "Briefing assistant",
    goal: "Align trainee expectations with the observable-evidence plan.",
    action: "Confirm objectives, roles, limits, success criteria, and assessment focus.",
    challengesAndGapsEn: "Incomplete briefing evidence trail for regulatory review.",
    copilotRole: "Checklist-driven briefing prompts + linkage to OBs in focus.",
  },
  {
    id: "observation-notes",
    title: "Observation notes",
    goal: "Capture observable performance without premature grading.",
    action: "Maintain time-stamped notes, threat/error cues, and OB-tagged excerpts.",
    challengesAndGapsEn: "High note-to-OB mapping workload in high-tempo sessions.",
    copilotRole: "Semantic routing of notes to OB / competency tags (instructor confirms).",
  },
  {
    id: "assessment-workspace",
    title: "Assessment workspace",
    goal: "Structure evidence -> OB -> competency clusters within TEM context.",
    action: "Link notes, frequency/severity, N/O approach, and calibration hints.",
    challengesAndGapsEn: "Inconsistent use of NOT OBSERVED versus insufficient evidence.",
    copilotRole: "Auto-cluster + HOW MANY / HOW OFTEN / TEM assistants + calibration hints.",
  },
  {
    id: "grading-decision",
    title: "Grading & decision",
    goal: "Produce justified grades and training decisions using escalation rules.",
    action: "Set suggested grade, override rationale, and pass/continue/remedial path.",
    challengesAndGapsEn: "Weak traceability from observation to grade and recommendation.",
    copilotRole: "Rule-based escalation prompts + evidence sufficiency nudges.",
  },
  {
    id: "debrief-builder",
    title: "Debrief builder",
    goal: "Build a standards-linked debrief narrative.",
    action: "Capture: what went well, what was below standard, safety consequence, root cause, and next actions.",
    challengesAndGapsEn: "Feedback too generic to close the training loop.",
    copilotRole: "Structured debrief scaffold + link to prior similar episodes.",
  },
  {
    id: "report-records",
    title: "Report & records",
    goal: "Produce an exportable record aligned with operator and CBTA record-keeping needs.",
    action: "Capture competency grades, OBs, threats/errors, signatures, and media export.",
    challengesAndGapsEn: "Double documentation burden (session notes vs official forms).",
    copilotRole: "Populate organization templates + trainee self-assessment rollup.",
  },
  {
    id: "training-system-feedback",
    title: "Training system feedback",
    goal: "Close the feedback loop on program quality and device issues.",
    action: "Tag calibration/standardization issues and training-system defects.",
    challengesAndGapsEn: "Lost line/sim signals that never reach program owners.",
    copilotRole: "Aggregate anonymized themes for training management review.",
  },
];
