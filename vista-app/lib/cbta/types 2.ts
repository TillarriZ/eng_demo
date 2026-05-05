/** CBTA — shared types; pilot competency labels align with IATA CBTA Manual (2025), Appendix A. */

export type SessionType = "SIMULATOR" | "LINE_CHECK" | "LINE_TRAINING";

export type SessionStatus = "SCHEDULED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";

/**
 * Program axis for Director pilot analytics (UI labels in English).
 * Venue (simulator vs line) is derived from `CbtaSession.type`, not stored here.
 */
export type PilotProgramKind = "introduction" | "upgrade" | "planned" | "additional";

export type ObservationRating = "HIGH" | "SATISFACTORY" | "LOW" | "NOT_OBSERVED";

export type NotePhase = "PRE" | "POST";

export interface CompetencyDef {
  code: string;
  label: string;
  source: "ICAO" | "IATA" | "OPERATOR";
  keywords: string[];
}

export interface ObDef {
  code: string;
  label: string;
  competencyCode: string;
  source: "ICAO" | "IATA" | "OPERATOR";
  keywords: string[];
}

export interface MatrixVersion {
  id: string;
  versionLabel: string;
  effectiveFrom: string;
  competencies: CompetencyDef[];
  observableBehaviors: ObDef[];
}

export interface PersonRef {
  id: string;
  fullName: string;
  role: string;
}

export interface CbtaSession {
  id: string;
  type: SessionType;
  scheduledStart: string;
  aircraftType: string;
  scenarioLabel: string;
  pilotUserId: string;
  instructorUserId: string;
  matrixVersionId: string;
  status: SessionStatus;
  /** Optional: defaults to `planned` in analytics helpers. */
  pilotProgramKind?: PilotProgramKind;
}

export interface SessionReport {
  id: string;
  sessionId: string;
  instructorUserId: string;
  submittedAt: string;
  overallSummary: string;
  matrixVersionId: string;
  competencyRatings: { competencyCode: string; rating: ObservationRating; comment?: string }[];
  obRatings: { obCode: string; rating: ObservationRating; comment?: string }[];
}

export interface PilotSessionNote {
  sessionId: string;
  phase: NotePhase;
  body: string;
  includeInAnalytics: boolean;
}

/** Pilot workspace card — CBTA session record fields (EN labels in UI). */
export interface PilotSessionWorkspaceEntry {
  pre?: string;
  post?: string;
  preInclude?: boolean;
  postInclude?: boolean;
  role?: string;
  aircraftFleetSim?: string;
  lessonPlanTrainingObjective?: string;
  targetCompetencies?: string;
  targetObs?: string;
  conditions?: string;
  observedBehaviors?: string;
  selfAssessment?: string;
  instructorAssessment?: string;
  howMany?: string;
  howOften?: string;
  temOutcome?: string;
  gradeByCompetency?: string;
  noFlags?: string;
  debriefNotes?: string;
  remedialAdditionalActions?: string;
  trendVsPriorSessions?: string;
}

export interface MicrolearningItem {
  id: string;
  pilotUserId: string;
  title: string;
  body: string;
  linkedCompetencyCodes: string[];
  linkedObCodes: string[];
  sourceSessionId?: string;
  pushedToCopilotChat: boolean;
}

/** Hub grouping for IATA PDF references (CBTA Library). */
export type CbtaLibraryPdfCategory =
  | "flight_path_energy"
  | "assessment_instructor"
  | "ebt_program_data"
  | "system_qualification"
  | "easa_research_digital";

/** IATA PDF / reference entries for the CBTA hub “CBTA Library” disclosure. */
export interface CbtaLibraryLink {
  label: string;
  url: string;
  category: CbtaLibraryPdfCategory;
}

/** EBT-style scenario labels for instructor report context (IATA EBT / CBTA materials). */
export interface CbtaScenarioRef {
  id: string;
  label: string;
  /** Typical session type for filtering / hints */
  sessionType: SessionType;
  keywords: string[];
}

/** Instructor / evaluator competencies in addition to Appendix A (IATA CBTA Manual 2025). */
export interface CbtaInstructorCompetencyRef {
  code: string;
  label: string;
  /** Optional Russian gloss for UI. */
  noteRu?: string;
}

/**
 * Level-2 style performance indicators (competency-linked), aligned with
 * IATA competency assessment / observable-behaviour guidance in the CBTA Library.
 */
export interface CbtaIndicatorRef {
  code: string;
  label: string;
  competencyCode: string;
  relatedObCode?: string;
  source: "IATA" | "ICAO";
}
