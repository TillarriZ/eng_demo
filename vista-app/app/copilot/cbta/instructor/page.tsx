"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Card, { CardBody } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import ExpandChevron, { DetailsExpandChevron } from "@/components/ui/ExpandChevron";
import CbtaBackLink from "@/components/cbta/CbtaBackLink";
import InstructorPersonalObIobPctRadar from "@/components/cbta/instructor/InstructorPersonalObIobPctRadar";
import InstructorRadarChart, { type RadarAxis } from "@/components/cbta/instructor/InstructorRadarChart";
import { INSTRUCTOR_JOURNEY_STEPS } from "@/components/cbta/instructor/instructorJourneyMap";
import {
  CURRENT_INSTRUCTOR_ID,
  DEMO_INDICATORS,
  DEMO_MATRIX,
  DEMO_PEOPLE,
  DEMO_REPORTS,
  DEMO_SCENARIOS,
  DEMO_SESSIONS,
  reportBySessionId,
} from "@/lib/cbta/data";
import { buildInstructorPersonalObIobRadarUiSeries } from "@/lib/cbta/instructorPersonalObIobRadar";
import { getInstructorFleetRadarDisplayAxes } from "@/lib/cbta/instructorFleetRadarDisplay";
import { matchCompetencies, matchIndicators, matchObs, matchScenarios } from "@/lib/cbta/match";
import type { CbtaSession, MatrixVersion, ObservationRating, SessionReport } from "@/lib/cbta/types";

const RATINGS: ObservationRating[] = ["HIGH", "SATISFACTORY", "LOW", "NOT_OBSERVED"];
const PILOT_SUMMARY_STORAGE = "vista-cbta-instructor-pilot-overall-summary";

const CONDITIONS_PRESETS = [
  "",
  "Low context complexity · High instructor support",
  "Medium context complexity · Medium instructor support",
  "High context complexity · Low instructor support (line representative conditions)",
  "Mixed threats · Standard IOS support package",
  "Oceanic / procedural · Reduced C2 voice",
  "High-density TMA · Full instructor monitoring",
];

const HOW_OFTEN_PRESETS = [
  "",
  "To be captured during session (not planned a priori)",
  "Rare / isolated instances expected",
  "Occasional / few opportunities to observe",
  "Frequent / multiple observation windows planned",
];

const TEM_OUTCOME_PRESETS = [
  "",
  "Threats managed — safety margins preserved",
  "Threats managed — reduced margins, recovered",
  "Undesired aircraft state avoided / recovered",
  "Error detected and managed — no UAS",
  "Focus on TEM cross-check items in briefing",
];

const GRADE_PLAN_PRESETS = [
  "",
  "Not yet graded — evidence collection only",
  "Target: satisfactory or above on all assessed competencies",
  "Target: ≥ grade 3 on focus competencies; others as observed",
  "Remediation focus — expect grade 2 band on selected items",
  "Line check — no formal grade; competency evidence only",
];

const NO_FLAGS_PLAN_PRESETS = [
  "",
  "No N/O expected — all target OBs observable in scenario",
  "N/O possible — document conditions if OB not observable",
  "Planned N/O for specific OBs (state in workspace)",
  "Use NOT OBSERVED only with insufficient-evidence note",
];

const REMEDIAL_PRESETS = [
  "",
  "None planned — standard session",
  "Pass / continue",
  "Continue with coaching emphasis",
  "Remedial training module",
  "Additional training / line consolidation",
  "Escalation per operator policy — TBD",
];

const TREND_PRESETS = [
  "",
  "First session with this trainee (no prior pair trend)",
  "Improving vs prior sessions",
  "Stable vs prior sessions",
  "Attention required — recurring theme",
  "Mixed — depends on scenario load",
  "Insufficient prior data",
];

const CALIBRATION_TAG_PRESETS = [
  "",
  "None",
  "Line standardization / programme alignment",
  "Inter-rater calibration session",
  "IOS / FSTD scenario package version",
  "Operator CBTA matrix version alignment",
  "Other — see workspace",
];

const TRAINING_SYSTEM_TAG_PRESETS = [
  "",
  "None",
  "FSTD / device limitation",
  "LMS / records system",
  "Scheduling / roster",
  "Data export / forms integration",
  "Other — see workspace",
];

/** Stable demo-string picker for completed sessions (different cards -> different copy). */
function completedDemoPick(sessionId: string, salt: number, variants: readonly string[]): string {
  let h = salt;
  for (let i = 0; i < sessionId.length; i++) h = (h * 33 + sessionId.charCodeAt(i)) >>> 0;
  return variants[h % variants.length]!;
}

const COMPLETED_DEMO_SELF_ASSESSMENT = [
  "Trainee self-assessment saved in the pilot card.",
  "Summary highlights SA strengths and communication growth areas.",
  "Self-assessment focus: SOP discipline during configuration changes and clear FMA verbalization.",
  "Trainee noted the need for more structured readback under high workload.",
  "Short takeaway: TEM remains stable; increase proactive briefing in the next session.",
  "Trainee summary: priority on mode monitoring and crew coordination consistency.",
] as const;

const COMPLETED_DEMO_HOW_MANY = [
  "Assessment workspace notes: episodes are mostly isolated, without a persistent pattern.",
  "Session log: several observation windows for target OBs; frequency remains within scenario expectations.",
  "Assessment entries: mostly one-off deviations; context is high-density TMA workload.",
  "Notes: episodic pattern recorded; 'how often' observations concentrate in workload-heavy segments.",
  "Assessment notes link event frequency to planned scenario triggers.",
  "'How many / how often' alignment with the scenario plan is within policy limits.",
] as const;

const COMPLETED_DEMO_REMEDIAL = [
  "No additional operator-policy module required; report recommendations are sufficient.",
  "Recommend a dedicated simulator slot focused on upset prevention/recovery.",
  "Program decision: continue without remedial; increase coaching on selected OBs in the next event.",
  "No re-check planned; targeted actions recorded in instructor notes.",
  "Line consolidation requested in coordination with training management.",
  "Short-term plan: additional self-study on operator material before next simulator.",
] as const;

const COMPLETED_DEMO_TREND = [
  "Compared with previous sim: trend is stable, no degradation in focus competencies.",
  "Trend: improved FPA and path management versus previous session.",
  "Mixed picture - strongly dependent on scenario load versus earlier approaches.",
  "Progress versus previous check; readback discipline remains a recurring theme.",
  "Not enough comparable sessions for a robust trend conclusion.",
  "In the instructor-trainee pair, a recurring theme is automation/manual flying balance.",
] as const;

const COMPLETED_DEMO_CALIBRATION = [
  "Line standardization package v3; synchronized with current matrix revision.",
  "Inter-instructor COM/WLM calibration scheduled as a quarterly session.",
  "IOS scenario package version aligned with training program baseline.",
  "Additional tag: rating cross-check between line and simulator contexts.",
  "Operator CBTA matrix currency confirmed for this aircraft type.",
  "Participation in high-density TMA standardization reflected in records.",
] as const;

const COMPLETED_DEMO_TEM_OUTCOME = [
  "Threats were managed; safety margins narrowed in a controlled way - see debrief for details.",
  "TEM: scenario threats were contained without irreversible margin degradation.",
  "Errors were identified and corrected; session outcome is within program expectations.",
  "Margin reduction observed with successful recovery - see debrief breakdown.",
  "Scenario focus was path/energy control; outcome aligned with event objective.",
  "Minor altitude/speed margin reduction with recovery and no escalation.",
] as const;

const COMPLETED_DEMO_TRAINING_SYSTEM = [
  "None recorded.",
  "FSTD limitation noted in the device log.",
  "LMS export issue identified and assigned to records team.",
  "Session scheduling issue noted with no impact on assessment.",
  "Forms integration operating normally; no remarks.",
] as const;

type AssignedKey =
  | "roleTrainee"
  | "aircraftFleetSim"
  | "lessonPlan"
  | "targetCompetencies"
  | "targetObs"
  | "conditions"
  | "observedBehaviors"
  | "selfAssessment"
  | "instructorAssessment"
  | "howManyOften"
  | "temOutcome"
  | "gradeByCompetency"
  | "noFlags"
  | "debriefNotes"
  | "remedialActions"
  | "trendPrior"
  | "calibrationTag"
  | "trainingSystemTag";

type LibPanelKey = "competencies" | "observable" | "scenarios" | "indicators";

function useDebounced<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

function ratingToGradeHint(r: ObservationRating): string {
  if (r === "HIGH") return "3–4";
  if (r === "SATISFACTORY") return "2–3";
  if (r === "LOW") return "1–2";
  return "N/O";
}

export default function CbtaInstructorPage() {
  const me = CURRENT_INSTRUCTOR_ID;
  const mySessions = useMemo(
    () => DEMO_SESSIONS.filter((s) => s.instructorUserId === me).sort((a, b) => b.scheduledStart.localeCompare(a.scheduledStart)),
    [me]
  );
  const assigned = mySessions.filter((s) => s.status === "SCHEDULED" || s.status === "IN_PROGRESS");
  const completed = mySessions.filter((s) => s.status === "COMPLETED");

  const assignedRoleOptions = useMemo(() => {
    const roles = new Set<string>();
    for (const p of Object.values(DEMO_PEOPLE)) {
      if (p.id.startsWith("pilot")) roles.add(p.role);
    }
    return ["", ...[...roles].sort(), "Other / specify in workspace"];
  }, []);

  const assignedSessionDeviceOptions = useMemo(() => {
    const devices = new Set(DEMO_SESSIONS.map((sess) => `${sess.type.replace(/_/g, " ")} · ${sess.aircraftType}`));
    return ["", ...[...devices].sort()];
  }, []);

  const scenarioPlanOptions = useMemo(
    () => DEMO_SCENARIOS.map((sc) => ({ value: sc.id, label: sc.label })),
    []
  );

  const competencyPickOptions = useMemo(
    () => DEMO_MATRIX.competencies.map((c) => ({ value: c.code, label: `${c.code} — ${c.label}` })),
    []
  );

  const conditionsPickOptions = useMemo(
    () => CONDITIONS_PRESETS.filter((p) => p !== "").map((p) => ({ value: p, label: p })),
    []
  );

  const plannedRatingOptions = useMemo(
    () =>
      RATINGS.map((r) => ({
        value: r,
        label: r === "NOT_OBSERVED" ? "NOT OBSERVED (planned)" : r,
      })),
    []
  );

  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [libFilterComp, setLibFilterComp] = useState("");
  const [libFilterOb, setLibFilterOb] = useState("");
  const [libFilterScen, setLibFilterScen] = useState("");
  const [libFilterInd, setLibFilterInd] = useState("");
  const debouncedLibComp = useDebounced(libFilterComp, 280);
  const debouncedLibOb = useDebounced(libFilterOb, 280);
  const debouncedLibScen = useDebounced(libFilterScen, 280);
  const debouncedLibInd = useDebounced(libFilterInd, 280);
  const [libOpen, setLibOpen] = useState<Record<LibPanelKey, boolean>>({
    competencies: false,
    observable: false,
    scenarios: false,
    indicators: false,
  });
  const [overall, setOverall] = useState("");
  const [draftComp, setDraftComp] = useState<{ code: string; rating: ObservationRating }[]>([]);
  const [draftOb, setDraftOb] = useState<{ code: string; rating: ObservationRating }[]>([]);
  const [ddComp, setDdComp] = useState("");
  const [ddOb, setDdOb] = useState("");
  const [ddInd, setDdInd] = useState("");
  const [ddScen, setDdScen] = useState("");
  const [pinnedScenarioId, setPinnedScenarioId] = useState<string | null>(null);
  const [sectionOpen, setSectionOpen] = useState({ assigned: false, completed: false });
  const [expandedSessionIds, setExpandedSessionIds] = useState<Set<string>>(() => new Set());
  const [journeyOpen, setJourneyOpen] = useState(false);
  const [instructorReportSummaryOpen, setInstructorReportSummaryOpen] = useState(false);
  const [activeSessionEditorOpen, setActiveSessionEditorOpen] = useState(false);
  const [assignedForm, setAssignedForm] = useState<Record<string, Partial<Record<AssignedKey | "briefingYn" | "safetyYn" | "limitsYn" | "rolesYn" | "assessYn" | "recYn" | "exportYn", string>>>>({});
  const [pilotCardSummaries, setPilotCardSummaries] = useState<Record<string, string>>(() => {
    if (typeof window === "undefined") return {};
    try {
      const raw = localStorage.getItem(PILOT_SUMMARY_STORAGE);
      return raw ? (JSON.parse(raw) as Record<string, string>) : {};
    } catch {
      return {};
    }
  });
  const [workspaceSectionOpen, setWorkspaceSectionOpen] = useState<Record<string, boolean>>({});

  const activeSession = activeSessionId ? mySessions.find((s) => s.id === activeSessionId) : undefined;

  useEffect(() => {
    setActiveSessionEditorOpen(false);
  }, [activeSessionId]);

  const persistPilotSummaries = useCallback((next: Record<string, string>) => {
    setPilotCardSummaries(next);
    try {
      localStorage.setItem(PILOT_SUMMARY_STORAGE, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  }, []);

  const activePilotUserId = activeSession?.pilotUserId ?? null;
  const pilotName = activePilotUserId ? DEMO_PEOPLE[activePilotUserId]?.fullName : "—";

  const previousWithSamePair =
    activePilotUserId == null
      ? []
      : DEMO_REPORTS.filter((r) => {
          const s = DEMO_SESSIONS.find((x) => x.id === r.sessionId);
          return (
            s &&
            s.pilotUserId === activePilotUserId &&
            s.instructorUserId === me &&
            s.status === "COMPLETED" &&
            s.id !== activeSessionId
          );
        });

  const suggestedComp = debouncedLibComp.trim()
    ? matchCompetencies(debouncedLibComp, DEMO_MATRIX.competencies, 500)
    : DEMO_MATRIX.competencies;
  const suggestedOb = debouncedLibOb.trim()
    ? matchObs(debouncedLibOb, DEMO_MATRIX.observableBehaviors, 500)
    : DEMO_MATRIX.observableBehaviors;
  const suggestedScen = debouncedLibScen.trim()
    ? matchScenarios(debouncedLibScen, DEMO_SCENARIOS, 500)
    : DEMO_SCENARIOS;
  const suggestedInd = debouncedLibInd.trim()
    ? matchIndicators(debouncedLibInd, DEMO_INDICATORS, 500)
    : DEMO_INDICATORS;

  let aiAssist: string[] = [];
  if (activePilotUserId) {
    aiAssist = [
      "Recommended aggregate focus: as workload increases, reinforce concise ATC communication structure. This aligns with COM/WLM focus without exposing personal data.",
      "If automation modes change frequently in the scenario, include FMA verbalization in PM challenge flow (FPA/SAW).",
    ];
    const past = DEMO_REPORTS.filter((r) => {
      const s = DEMO_SESSIONS.find((x) => x.id === r.sessionId);
      return s?.pilotUserId === activePilotUserId;
    });
    const lowCom = new Set<string>();
    for (const r of past) {
      for (const row of r.competencyRatings) {
        if (row.rating === "LOW" || row.rating === "SATISFACTORY") lowCom.add(row.competencyCode);
      }
    }
    if (lowCom.has("COM"))
      aiAssist.push(
        "Historical pattern: COM is often rated satisfactory, so the next scenario should emphasize structured readbacks."
      );
  }

  const radarAxes = useMemo(() => getInstructorFleetRadarDisplayAxes(), []);
  const personalObIobPctSeries = useMemo(
    () => buildInstructorPersonalObIobRadarUiSeries(me, DEMO_REPORTS, DEMO_MATRIX, DEMO_INDICATORS),
    [me]
  );

  const radarRollup = useMemo(() => {
    const compTotal = radarAxes.reduce((acc, a) => acc + a.compValue, 0);
    const obTotal = radarAxes.reduce((acc, a) => acc + a.obValue, 0);
    const instructorReports = DEMO_REPORTS.filter((r) => {
      const sess = DEMO_SESSIONS.find((x) => x.id === r.sessionId);
      return sess?.instructorUserId === me;
    }).length;
    return { compTotal, obTotal, axes: radarAxes.length, instructorReports };
  }, [radarAxes, me]);

  const instructorReportSummary = useMemo(() => {
    const myReports = DEMO_REPORTS.filter((r) => {
      const sess = DEMO_SESSIONS.find((x) => x.id === r.sessionId);
      return sess?.instructorUserId === me;
    });
    const totalComp = myReports.reduce((acc, r) => acc + r.competencyRatings.length, 0);
    const totalOb = myReports.reduce((acc, r) => acc + r.obRatings.length, 0);
    return [
      `Submitted reports: ${myReports.length}. Competency rows: ${totalComp}. OB rows: ${totalOb}.`,
      "Radar axes show relative activity density by competency code, not quality or severity.",
      "Use this section for calibration and consistency review across reports and scenarios.",
    ];
  }, [me]);

  type YnKey = "briefingYn" | "safetyYn" | "limitsYn" | "rolesYn" | "assessYn" | "recYn" | "exportYn";
  const assignedField = (sessionId: string, key: AssignedKey | YnKey) => assignedForm[sessionId]?.[key] ?? "";
  const setAssignedField = (sessionId: string, key: AssignedKey | YnKey, value: string) => {
    setAssignedForm((prev) => ({
      ...prev,
      [sessionId]: { ...prev[sessionId], [key]: value },
    }));
  };

  const toggleLibPanel = (k: LibPanelKey) => setLibOpen((o) => ({ ...o, [k]: !o[k] }));

  const addComp = (code: string) => {
    if (draftComp.some((x) => x.code === code)) return;
    setDraftComp((d) => [...d, { code, rating: "SATISFACTORY" }]);
  };
  const addOb = (code: string) => {
    if (draftOb.some((x) => x.code === code)) return;
    setDraftOb((d) => [...d, { code, rating: "SATISFACTORY" }]);
  };

  const addFromIndicator = (code: string) => {
    const ind = DEMO_INDICATORS.find((i) => i.code === code);
    if (!ind) return;
    addComp(ind.competencyCode);
    if (ind.relatedObCode) addOb(ind.relatedObCode);
  };

  const toggleSessionCard = (id: string, currentlyExpanded: boolean) => {
    setExpandedSessionIds((prev) => {
      const n = new Set(prev);
      if (currentlyExpanded) n.delete(id);
      else n.add(id);
      return n;
    });
    if (currentlyExpanded) {
      setActiveSessionId((cur) => (cur === id ? null : cur));
    }
  };

  const selectSession = (s: CbtaSession, rep: SessionReport | undefined) => {
    setPinnedScenarioId(null);
    setDdComp("");
    setDdOb("");
    setDdInd("");
    setDdScen("");
    setActiveSessionId(s.id);
    if (rep) {
      setOverall(rep.overallSummary);
      setDraftComp(rep.competencyRatings.map((c) => ({ code: c.competencyCode, rating: c.rating })));
      setDraftOb(rep.obRatings.map((o) => ({ code: o.obCode, rating: o.rating })));
    } else {
      setOverall("");
      setDraftComp([]);
      setDraftOb([]);
    }
  };

  const saveOverallToPilotCard = () => {
    if (!activePilotUserId) return;
    persistPilotSummaries({ ...pilotCardSummaries, [activePilotUserId]: overall });
  };

  const wsKey = (id: string, k: string) => `${id}::${k}`;
  const toggleWs = (id: string, k: string) => {
    const key = wsKey(id, k);
    setWorkspaceSectionOpen((o) => ({ ...o, [key]: !o[key] }));
  };
  const isWsOpen = (id: string, k: string, defaultOpen: boolean) => workspaceSectionOpen[wsKey(id, k)] ?? defaultOpen;

  const renderWorkspaceBlock = (workspaceId: string) => (
    <div className="rounded-lg border border-slate-200 bg-slate-50/90 p-2">
      <div className="text-[11px] font-semibold text-slate-700 uppercase tracking-wide mb-2">Session workspace</div>
      <WorkspaceAccordion
        title="1. Training Event Designer"
        open={isWsOpen(workspaceId, "ted", false)}
        onToggle={() => toggleWs(workspaceId, "ted")}
        bullets={[
          "Session type: SIMULATOR / LINE_CHECK / LINE_TRAINING — align with operator programme.",
          "Target competencies: link to training objectives.",
          "Conditions: context complexity; instructor support level; aircraft / FSTD / tool.",
          "Observable behaviours in focus: tie to scenario evidence plan.",
          "Scenario triggers & likely disruptions: document for briefing + assessment.",
        ]}
      />
      <WorkspaceAccordion
        title="2. Briefing Assistant"
        open={isWsOpen(workspaceId, "brief", false)}
        onToggle={() => toggleWs(workspaceId, "brief")}
        bullets={[
          "Objective of session; roles and expected support level.",
          "Safety procedures; aircraft / FSTD / training device limitations.",
          "Success criteria and what will be assessed.",
          "What the pilot should verbalise / demonstrate; space for trainee questions.",
        ]}
      />
      <WorkspaceAccordion
        title="3. Assessment Workspace"
        open={isWsOpen(workspaceId, "asmt", false)}
        onToggle={() => toggleWs(workspaceId, "asmt")}
        bullets={[
          "Note capture for effective / ineffective behaviours.",
          "Map notes to OBs; competency auto-clustering (CoPilot assist).",
          "HOW MANY / HOW OFTEN / TEM outcome assistant; N/O option.",
          "Root-cause suggestion layer; calibration hints for inter-rater consistency.",
        ]}
      />
      <WorkspaceAccordion
        title="4. Grading & Decision Panel"
        open={isWsOpen(workspaceId, "grade", false)}
        onToggle={() => toggleWs(workspaceId, "grade")}
        bullets={[
          "Suggested grade; instructor override with rationale.",
          "Outcome: pass / continue / remedial / additional training.",
          "Mandatory escalation if: grade 1; repeated grade 2 same competency; risk of not reaching grade 3 next session.",
        ]}
      />
      <WorkspaceAccordion
        title="5. Debrief Builder"
        open={isWsOpen(workspaceId, "deb", false)}
        onToggle={() => toggleWs(workspaceId, "deb")}
        bullets={[
          "What went well; what was below standard.",
          "Safety consequence / TEM outcome; root cause hypothesis.",
          "Next actions and standards for the next session.",
        ]}
      />
      <WorkspaceAccordion
        title="6. Record & Report"
        open={isWsOpen(workspaceId, "rec", false)}
        onToggle={() => toggleWs(workspaceId, "rec")}
        bullets={[
          "Record of session; competency grades; observed OBs.",
          "Threats / errors / reduction of safety margin; instructor notes.",
          "Trainee self-assessment summary; signed recommendations.",
          "Export to organization forms / media.",
        ]}
      />
    </div>
  );

  const renderAssignedSessionBody = (s: CbtaSession) => {
    const sid = s.id;
    const ta = "mt-0.5 w-full border border-slate-200 rounded px-2 py-1 text-xs bg-white";
    const yn = (key: YnKey, label: string) => (
      <div key={key} className="border-b border-slate-100 pb-2 sm:border-b-0 sm:pb-0">
        <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{label}</div>
        <select value={assignedField(sid, key)} onChange={(e) => setAssignedField(sid, key, e.target.value)} className={ta}>
          <option value="">—</option>
          <option value="Y">Y</option>
          <option value="N">N</option>
        </select>
      </div>
    );
    const selOpts = (key: AssignedKey, label: string, options: { value: string; label: string }[]) => (
      <div key={key} className="border-b border-slate-100 pb-2 sm:border-b-0 sm:pb-0">
        <label className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{label}</label>
        <select value={assignedField(sid, key)} onChange={(e) => setAssignedField(sid, key, e.target.value)} className={ta}>
          <option value="">—</option>
          {options.map((o) => (
            <option key={o.value || "__empty"} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>
    );
    const selStrings = (key: AssignedKey, label: string, presets: string[]) =>
      selOpts(
        key,
        label,
        presets.filter((p) => p !== "").map((p) => ({ value: p, label: p }))
      );
    const tx = (key: AssignedKey, label: string, rows = 2) => (
      <div key={key} className="border-b border-slate-100 pb-2 sm:col-span-2 sm:border-b-0 sm:pb-0">
        <label className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{label}</label>
        <textarea
          value={assignedField(sid, key)}
          onChange={(e) => setAssignedField(sid, key, e.target.value)}
          rows={rows}
          className={`${ta} min-h-[2.25rem]`}
          placeholder=""
        />
      </div>
    );
    const roleSelectOptions = assignedRoleOptions.filter((r) => r !== "").map((r) => ({ value: r, label: r }));
    const deviceSelectOptions = assignedSessionDeviceOptions.filter((d) => d !== "").map((d) => ({ value: d, label: d }));
    const targetCompetencyCodes = assignedField(sid, "targetCompetencies")
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean);
    const targetObPickerKey = [...targetCompetencyCodes].sort().join("|");
    const targetObPickOptions = DEMO_MATRIX.observableBehaviors
      .filter((o) => targetCompetencyCodes.includes(o.competencyCode))
      .map((o) => ({ value: o.code, label: `${o.code} — ${o.label}` }));
    return (
      <div className="mt-3 space-y-3 border-t border-slate-200 pt-3 text-sm">
        <p className="text-[11px] text-slate-500">
          Record your plan before the session with pilot {DEMO_PEOPLE[s.pilotUserId]?.fullName ?? "—"}
        </p>
        <div className="grid sm:grid-cols-2 gap-x-4 gap-y-2 text-xs">
          <div className="border-b border-slate-100 pb-2 sm:border-b-0 sm:pb-0">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Session ID</div>
            <div className="font-mono text-slate-800 mt-0.5">{sid}</div>
          </div>
          {selOpts("roleTrainee", "Role (trainee)", roleSelectOptions)}
          {selOpts("aircraftFleetSim", "Aircraft / fleet / sim (planned format & device)", deviceSelectOptions)}
          {selOpts("lessonPlan", "Lesson plan / training objective (scenario template)", [
            ...scenarioPlanOptions,
            { value: "__custom", label: "Custom objective — describe in Debrief notes" },
          ])}
          <AssignedMultiPicker
            key={`${sid}-targetCompetencies`}
            label="Target competencies (multi-select)"
            items={competencyPickOptions}
            value={assignedField(sid, "targetCompetencies")}
            onChange={(csv) => {
              const codes = csv
                .split(",")
                .map((x) => x.trim())
                .filter(Boolean);
              const allowedObs = new Set(
                DEMO_MATRIX.observableBehaviors.filter((o) => codes.includes(o.competencyCode)).map((o) => o.code)
              );
              const currentObs = assignedField(sid, "targetObs")
                .split(",")
                .map((x) => x.trim())
                .filter(Boolean);
              const pruned = currentObs.filter((c) => allowedObs.has(c)).join(", ");
              setAssignedForm((prev) => ({
                ...prev,
                [sid]: { ...prev[sid], targetCompetencies: csv, targetObs: pruned },
              }));
            }}
          />
          <AssignedMultiPicker
            key={`${sid}-targetObs-${targetObPickerKey}`}
            label="Target OBs (multi-select)"
            items={targetObPickOptions}
            value={assignedField(sid, "targetObs")}
            onChange={(csv) => setAssignedField(sid, "targetObs", csv)}
            disabled={targetCompetencyCodes.length === 0}
          />
          <AssignedMultiPicker
            key={`${sid}-conditions`}
            label="Conditions (context & support) (multi-select)"
            items={conditionsPickOptions}
            value={assignedField(sid, "conditions")}
            onChange={(csv) => setAssignedField(sid, "conditions", csv)}
          />
          <ObservedBehaviorsCompetencySearchPicker
            key={`${sid}-observedBehaviors`}
            label="Observed behaviours to focus on (multi-select)"
            matrix={DEMO_MATRIX}
            value={assignedField(sid, "observedBehaviors")}
            onChange={(csv) => setAssignedField(sid, "observedBehaviors", csv)}
          />
          {selOpts("selfAssessment", "Self-assessment (planned — expected band)", plannedRatingOptions)}
          {selOpts("instructorAssessment", "Instructor assessment (planned — expected band)", plannedRatingOptions)}
          {selStrings("howManyOften", "How many / how often (plan)", HOW_OFTEN_PRESETS)}
          {selStrings("temOutcome", "TEM outcome (expected focus)", TEM_OUTCOME_PRESETS)}
          {selStrings("gradeByCompetency", "Grade by competency (planned)", GRADE_PLAN_PRESETS)}
          {selStrings("noFlags", "N/O flags (plan)", NO_FLAGS_PLAN_PRESETS)}
          {tx("debriefNotes", "Debrief notes (free text — pre-session structure / custom objective)", 3)}
          {selStrings("remedialActions", "Remedial / additional actions", REMEDIAL_PRESETS)}
          {selStrings("trendPrior", "Trend vs prior sessions", TREND_PRESETS)}
          {yn("briefingYn", "Briefing completed (Y/N)")}
          {yn("safetyYn", "Safety procedures briefed (Y/N)")}
          {yn("limitsYn", "Limitations briefed (Y/N)")}
          {yn("rolesYn", "Roles clarified (Y/N)")}
          {yn("assessYn", "Assessment process explained (Y/N)")}
          {yn("recYn", "Recommendation issued (Y/N)")}
          {yn("exportYn", "Report exported (Y/N)")}
          {selStrings("calibrationTag", "Calibration / standardization (tag)", CALIBRATION_TAG_PRESETS)}
          {selStrings("trainingSystemTag", "Training system issue (tag)", TRAINING_SYSTEM_TAG_PRESETS)}
        </div>
      </div>
    );
  };

  const renderCompletedSessionBody = (s: CbtaSession, rep: SessionReport | undefined) => {
    const pilot = DEMO_PEOPLE[s.pilotUserId];
    const isCompleted = s.status === "COMPLETED" && !!rep;
    const compRows = rep?.competencyRatings ?? [];
    const obRows = rep?.obRatings ?? [];
    if (!isCompleted) {
      return (
        <div className="mt-3 text-xs text-slate-500 border-t border-slate-200 pt-3">
          The report for this session has not been submitted yet.
        </div>
      );
    }
    const briefingY = "Y";
    const checklist = { safety: "Y", limits: "Y", roles: "Y", assessExplained: "Y", recIssued: "Y", exported: "Y" };

    return (
      <div className="mt-3 space-y-3 border-t border-slate-200 pt-3 text-sm">
        <div className="grid sm:grid-cols-2 gap-x-4 gap-y-2 text-xs">
          <Field label="Session ID" value={s.id} />
          <Field label="Role (trainee)" value={pilot?.role ?? "—"} />
          <Field label="Aircraft / fleet / sim" value={`${s.type.replace("_", " ")} · ${s.aircraftType}`} />
          <Field label="Lesson plan / training objective" value={rep?.overallSummary?.slice(0, 120) ?? s.scenarioLabel} />
          <Field label="Target competencies" value={compRows.map((c) => c.competencyCode).join(", ") || "—"} />
          <Field label="Target OBs" value={obRows.map((o) => o.obCode).join(", ") || "—"} />
          <Field label="Conditions" value={s.scenarioLabel} />
          <Field label="Observed behaviors" value={obRows.map((o) => `${o.obCode}:${o.rating}`).join("; ") || "—"} />
          <Field label="Self-assessment" value={completedDemoPick(s.id, 11, COMPLETED_DEMO_SELF_ASSESSMENT)} />
          <Field label="Instructor assessment" value={compRows.map((c) => `${c.competencyCode}:${c.rating}`).join("; ") || "—"} />
          <Field label="How many / how often" value={completedDemoPick(s.id, 19, COMPLETED_DEMO_HOW_MANY)} />
          <Field label="TEM outcome" value={completedDemoPick(s.id, 23, COMPLETED_DEMO_TEM_OUTCOME)} />
          <Field label="Grade by competency" value={compRows.map((c) => `${c.competencyCode} → ${ratingToGradeHint(c.rating)}`).join("; ")} />
          <Field
            label="N/O flags"
            value={
              [...compRows, ...obRows].some((x) => x.rating === "NOT_OBSERVED")
                ? "See flagged items in the report."
                : "None in this session."
            }
          />
          <Field label="Debrief notes" value={rep?.overallSummary ?? "—"} />
          <Field label="Remedial / additional actions" value={completedDemoPick(s.id, 29, COMPLETED_DEMO_REMEDIAL)} />
          <Field label="Trend vs prior sessions" value={completedDemoPick(s.id, 37, COMPLETED_DEMO_TREND)} />
          <Field label="Briefing completed (Y/N)" value={briefingY} />
          <Field label="Safety procedures briefed (Y/N)" value={checklist.safety} />
          <Field label="Limitations briefed (Y/N)" value={checklist.limits} />
          <Field label="Roles clarified (Y/N)" value={checklist.roles} />
          <Field label="Assessment process explained (Y/N)" value={checklist.assessExplained} />
          <Field label="Recommendation issued (Y/N)" value={checklist.recIssued} />
          <Field label="Report exported (Y/N)" value={checklist.exported} />
          <Field label="Calibration / standardization (tag)" value={completedDemoPick(s.id, 41, COMPLETED_DEMO_CALIBRATION)} />
          <Field label="Training system issue (tag)" value={completedDemoPick(s.id, 43, COMPLETED_DEMO_TRAINING_SYSTEM)} />
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8">
      <div>
        <CbtaBackLink />
        <h1 className="text-xl font-bold text-slate-800 mt-2">Instructors</h1>
        <p className="text-sm text-slate-600 max-w-3xl mt-1">
          Instructor journey map, session cards with workspace blocks, matrix-linked observation library, and dual-line
          radar analytics.
        </p>
      </div>

      <Card>
        <CardBody className="p-0">
          <button
            type="button"
            onClick={() => setJourneyOpen((v) => !v)}
            className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left font-semibold text-slate-800 border-b border-slate-100 hover:bg-slate-50/80"
            aria-expanded={journeyOpen}
          >
            <span>Instructor Journey Map</span>
            <ExpandChevron open={journeyOpen} className="text-slate-400" />
          </button>
          {journeyOpen ? (
            <div className="p-4 space-y-2 max-h-[min(70vh,520px)] overflow-y-auto sidebar-scroll">
              {INSTRUCTOR_JOURNEY_STEPS.map((step) => (
                <details key={step.id} className="rounded-lg border border-slate-200 bg-white group">
                  <summary className="cursor-pointer list-none px-3 py-2.5 font-medium text-slate-800 flex items-center justify-between gap-2 marker:content-none [&::-webkit-details-marker]:hidden">
                    <span>{step.title}</span>
                    <DetailsExpandChevron className="text-slate-400" />
                  </summary>
                  <div className="px-3 pb-3 pt-0 text-xs text-slate-600 space-y-2 border-t border-slate-100">
                    <p>
                      <span className="font-semibold text-slate-700">Goal:</span> {step.goal}
                    </p>
                    <p>
                      <span className="font-semibold text-slate-700">Action:</span> {step.action}
                    </p>
                    <p>
                      <span className="font-semibold text-slate-700">Challenge:</span> {step.challengesAndGapsEn}
                    </p>
                    <p>
                      <span className="font-semibold text-slate-700">CoPilot role:</span> {step.copilotRole}
                    </p>
                  </div>
                </details>
              ))}
            </div>
          ) : null}
        </CardBody>
      </Card>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card>
          <CardBody className="p-0">
            <button
              type="button"
              className="flex w-full items-center justify-between px-4 py-3 text-left font-semibold text-slate-800 border-b border-slate-100 hover:bg-slate-50/80"
              onClick={() => setSectionOpen((s) => ({ ...s, assigned: !s.assigned }))}
            >
              <span>Assigned sessions</span>
              <ExpandChevron open={sectionOpen.assigned} />
            </button>
            {sectionOpen.assigned ? (
              <div className="p-4 space-y-2">
                {assigned.length === 0 ? (
                  <p className="text-sm text-slate-500">No data available.</p>
                ) : (
                  assigned.map((s) => {
                    const rep = reportBySessionId(s.id);
                    const open = expandedSessionIds.has(s.id);
                    return (
                      <div key={s.id} className="rounded-lg border border-slate-200 bg-white overflow-hidden">
                        <div className="flex items-stretch">
                          <button
                            type="button"
                            className="px-2 text-slate-500 hover:bg-slate-50 border-r border-slate-100"
                            aria-label={open ? "Collapse session" : "Expand session"}
                            onClick={() => toggleSessionCard(s.id, open)}
                          >
                            <ExpandChevron open={open} />
                          </button>
                          <button
                            type="button"
                            onClick={() => selectSession(s, rep)}
                            className={`flex-1 text-left px-3 py-2 text-sm transition-colors ${
                              activeSessionId === s.id ? "bg-[var(--accent-light)]" : "hover:bg-slate-50"
                            }`}
                          >
                            <div className="font-medium text-slate-800">{s.scenarioLabel}</div>
                            <div className="text-xs text-slate-500">
                              {DEMO_PEOPLE[s.pilotUserId]?.fullName} · {new Date(s.scheduledStart).toLocaleString()}
                            </div>
                          </button>
                        </div>
                        {open ? renderAssignedSessionBody(s) : null}
                      </div>
                    );
                  })
                )}
                {assigned.length > 0 ? <div className="pt-1">{renderWorkspaceBlock("assigned-shared")}</div> : null}
              </div>
            ) : null}
          </CardBody>
        </Card>
        <Card>
          <CardBody className="p-0">
            <button
              type="button"
              className="flex w-full items-center justify-between px-4 py-3 text-left font-semibold text-slate-800 border-b border-slate-100 hover:bg-slate-50/80"
              onClick={() => setSectionOpen((s) => ({ ...s, completed: !s.completed }))}
            >
              <span>Completed sessions</span>
              <ExpandChevron open={sectionOpen.completed} />
            </button>
            {sectionOpen.completed ? (
              <div className="p-4 space-y-2">
                {completed.length === 0 ? (
                  <p className="text-sm text-slate-500">No data available.</p>
                ) : (
                  completed.map((s) => {
                    const rep = reportBySessionId(s.id);
                    const open = expandedSessionIds.has(s.id);
                    return (
                      <div key={s.id} className="rounded-lg border border-slate-200 bg-white overflow-hidden">
                        <div className="flex items-stretch">
                          <button
                            type="button"
                            className="px-2 text-slate-500 hover:bg-slate-50 border-r border-slate-100"
                            onClick={() => toggleSessionCard(s.id, open)}
                            aria-label={open ? "Collapse session" : "Expand session"}
                          >
                            <ExpandChevron open={open} />
                          </button>
                          <button
                            type="button"
                            onClick={() => selectSession(s, rep)}
                            className={`flex-1 text-left px-3 py-2 text-sm transition-colors ${
                              activeSessionId === s.id ? "bg-[var(--accent-light)]" : "hover:bg-slate-50"
                            }`}
                          >
                            <div className="font-medium text-slate-800">{s.scenarioLabel}</div>
                            <div className="text-xs text-slate-500">{DEMO_PEOPLE[s.pilotUserId]?.fullName}</div>
                          </button>
                        </div>
                        {open ? renderCompletedSessionBody(s, rep) : null}
                      </div>
                    );
                  })
                )}
              </div>
            ) : null}
          </CardBody>
        </Card>
      </div>

      {activeSession && (
        <Card>
          <CardBody className="p-0">
            <button
              type="button"
              onClick={() => setActiveSessionEditorOpen((v) => !v)}
              className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left font-semibold text-slate-800 border-b border-slate-100 hover:bg-slate-50/80"
              aria-expanded={activeSessionEditorOpen}
            >
              <span>Active session (editor)</span>
              <ExpandChevron open={activeSessionEditorOpen} />
            </button>
            {activeSessionEditorOpen ? (
              <div className="p-4">
                <div className="grid xl:grid-cols-3 gap-4">
                  <Card className="xl:col-span-1 border-slate-200 shadow-none">
                    <CardBody className="space-y-3 text-sm">
                      <p className="text-[11px] text-slate-500 leading-snug">
                        Short summary for selected session: pilot, event type, scenario, and recent reports for the same
                        instructor-trainee pair.
                      </p>
                      <div>
                        <div className="text-slate-500 text-xs">Pilot</div>
                        <div className="font-medium text-slate-800">{pilotName}</div>
                        {activePilotUserId && pilotCardSummaries[activePilotUserId] ? (
                          <p className="text-[11px] text-slate-500 mt-1 border-l-2 border-green-600 pl-2">
                            Saved to Pilot Card: {pilotCardSummaries[activePilotUserId].slice(0, 100)}
                            {pilotCardSummaries[activePilotUserId].length > 100 ? "…" : ""}
                          </p>
                        ) : null}
                      </div>
                      <div>
                        <div className="text-slate-500 text-xs">Type / aircraft</div>
                        <div>
                          {activeSession.type.replace("_", " ")} · {activeSession.aircraftType}
                        </div>
                      </div>
                      <div>
                        <div className="text-slate-500 text-xs">Scenario</div>
                        <div>{activeSession.scenarioLabel}</div>
                      </div>
                      {pinnedScenarioId ? (
                        <div className="rounded border border-slate-200 bg-slate-50 p-2 text-xs text-slate-600">
                          <span className="font-semibold text-slate-700">Pinned scenario template: </span>
                          {DEMO_SCENARIOS.find((sc) => sc.id === pinnedScenarioId)?.label ?? "—"}
                        </div>
                      ) : null}
                      <div>
                        <h3 className="text-xs font-semibold text-slate-600 uppercase mb-1">Previous with this instructor</h3>
                        {previousWithSamePair.length === 0 ? (
                          <p className="text-slate-500 text-xs">
                            No previously submitted reports for this instructor-trainee pair.
                          </p>
                        ) : (
                          <ul className="space-y-2">
                            {previousWithSamePair.map((r) => {
                              const s = DEMO_SESSIONS.find((x) => x.id === r.sessionId);
                              return (
                                <li key={r.id} className="rounded border border-slate-100 p-2 bg-slate-50/80">
                                  <div className="text-xs text-slate-500">{s && new Date(s.scheduledStart).toLocaleDateString()}</div>
                                  <div className="text-xs mt-1 line-clamp-2">{r.overallSummary}</div>
                                  <div className="flex flex-wrap gap-1 mt-1">
                                    {r.competencyRatings.slice(0, 4).map((c) => (
                                      <span key={c.competencyCode} className="text-[10px] px-1.5 py-0.5 rounded bg-white border">
                                        {c.competencyCode}:{c.rating}
                                      </span>
                                    ))}
                                  </div>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>
                    </CardBody>
                  </Card>

                  <Card className="xl:col-span-2 border-slate-200 shadow-none">
                    <CardBody className="space-y-4">
                      <h2 className="text-sm font-semibold text-slate-800">Report constructor</h2>
                      <p className="text-[11px] text-slate-500 leading-snug">
                        Report constructor: matrix item selection, observation library, draft ratings, and CoPilot
                        recommendations. Section and field names follow CBTA/EBT working materials (English).
                      </p>
              <div className="rounded-lg border border-slate-200 bg-slate-50/80 p-3 space-y-3">
                <p className="text-xs font-semibold text-slate-700 uppercase tracking-wide">
                  Structured selectors (IATA CBTA Manual 2025 / EBT alignment)
                </p>
                <p className="text-[10px] text-slate-600 leading-snug">
                  Quick selectors for matrix rows (competency, OB, indicator, scenario template) aligned with IATA CBTA
                  Manual (2025) and EBT.
                </p>
                <div className="grid sm:grid-cols-2 gap-3 text-sm">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-600">Competency (Appendix A — Manual 2025)</label>
                    <div className="flex gap-2">
                      <select
                        value={ddComp}
                        onChange={(e) => setDdComp(e.target.value)}
                        className="flex-1 min-w-0 border border-slate-300 rounded-lg px-2 py-1.5 text-sm bg-white"
                      >
                        <option value="">— Select competency —</option>
                        {DEMO_MATRIX.competencies.map((c) => (
                          <option key={c.code} value={c.code}>
                            {c.code} — {c.label}
                          </option>
                        ))}
                      </select>
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          if (ddComp) addComp(ddComp);
                          setDdComp("");
                        }}
                      >
                        Add
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-600">Observable behaviour (OB)</label>
                    <div className="flex gap-2">
                      <select
                        value={ddOb}
                        onChange={(e) => setDdOb(e.target.value)}
                        className="flex-1 min-w-0 border border-slate-300 rounded-lg px-2 py-1.5 text-sm bg-white"
                      >
                        <option value="">— Select OB —</option>
                        {DEMO_MATRIX.observableBehaviors.map((o) => (
                          <option key={o.code} value={o.code}>
                            {o.code} — {o.label}
                          </option>
                        ))}
                      </select>
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          if (ddOb) addOb(ddOb);
                          setDdOb("");
                        }}
                      >
                        Add
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-600">Performance indicator (L2-style)</label>
                    <div className="flex gap-2">
                      <select
                        value={ddInd}
                        onChange={(e) => setDdInd(e.target.value)}
                        className="flex-1 min-w-0 border border-slate-300 rounded-lg px-2 py-1.5 text-sm bg-white"
                      >
                        <option value="">— Select performance indicator —</option>
                        {DEMO_INDICATORS.map((i) => (
                          <option key={i.code} value={i.code}>
                            {i.code} — {i.label}
                          </option>
                        ))}
                      </select>
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          if (ddInd) addFromIndicator(ddInd);
                          setDdInd("");
                        }}
                      >
                        Add
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-600">EBT / line scenario template</label>
                    <div className="flex flex-wrap gap-2">
                      <select
                        value={ddScen}
                        onChange={(e) => setDdScen(e.target.value)}
                        className="flex-1 min-w-[140px] border border-slate-300 rounded-lg px-2 py-1.5 text-sm bg-white"
                      >
                        <option value="">— Select scenario template —</option>
                        {DEMO_SCENARIOS.map((sc) => (
                          <option key={sc.id} value={sc.id}>
                            {sc.label}
                          </option>
                        ))}
                      </select>
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          const sc = DEMO_SCENARIOS.find((x) => x.id === ddScen);
                          if (sc) {
                            setLibFilterScen(sc.keywords.join(" "));
                            setLibOpen((o) => ({ ...o, scenarios: true }));
                          }
                        }}
                        disabled={!ddScen}
                      >
                        Keywords → filter Scenarios
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          if (ddScen) setPinnedScenarioId(ddScen);
                        }}
                        disabled={!ddScen}
                      >
                        Pin to session
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border-2 border-slate-200 bg-white p-4 shadow-sm space-y-3">
                <div>
                  <h3 className="text-sm font-semibold text-slate-800">Observation library</h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Expand a section to browse the full matrix. Optional filter narrows results after input (debounced).
                    The Add button inserts selected items into the draft cards below.
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="rounded-lg border border-slate-200 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => toggleLibPanel("competencies")}
                      className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm font-medium text-slate-800 bg-slate-50 hover:bg-slate-100/90"
                    >
                      <span>Competencies</span>
                      <ExpandChevron open={libOpen.competencies} />
                    </button>
                    {libOpen.competencies ? (
                      <div className="p-3 space-y-2 border-t border-slate-100">
                        <input
                          value={libFilterComp}
                          onChange={(e) => setLibFilterComp(e.target.value)}
                          placeholder="Optional filter, e.g.: communication, workload"
                          className="w-full border border-slate-300 rounded-lg px-2 py-1.5 text-sm"
                        />
                        <p className="text-[10px] text-slate-500">
                          Showing {suggestedComp.length} of {DEMO_MATRIX.competencies.length}
                          {libFilterComp.trim() ? " (filtered)" : " (full list)"}.
                        </p>
                        <ul className="max-h-48 overflow-y-auto sidebar-scroll space-y-2 text-sm rounded-md border border-slate-100 bg-slate-50/50 p-2">
                          {suggestedComp.length === 0 ? (
                            <li className="text-slate-500 text-xs py-3 text-center">No matches for this filter.</li>
                          ) : (
                            suggestedComp.map((c) => (
                              <li key={c.code} className="flex justify-between gap-3 items-start rounded bg-white border border-slate-100 p-2">
                                <div>
                                  <span className="font-mono text-xs text-green-800">{c.code}</span>
                                  <div className="text-slate-800">{c.label}</div>
                                  <div className="text-[10px] text-slate-400">Source: {c.source}</div>
                                </div>
                                <Button type="button" size="sm" variant="secondary" onClick={() => addComp(c.code)}>
                                  Add
                                </Button>
                              </li>
                            ))
                          )}
                        </ul>
                      </div>
                    ) : null}
                  </div>
                  <div className="rounded-lg border border-slate-200 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => toggleLibPanel("observable")}
                      className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm font-medium text-slate-800 bg-slate-50 hover:bg-slate-100/90"
                    >
                      <span>Observable behaviours</span>
                      <ExpandChevron open={libOpen.observable} />
                    </button>
                    {libOpen.observable ? (
                      <div className="p-3 space-y-2 border-t border-slate-100">
                        <input
                          value={libFilterOb}
                          onChange={(e) => setLibFilterOb(e.target.value)}
                          placeholder="Optional filter, e.g.: FMA, assertive, manual"
                          className="w-full border border-slate-300 rounded-lg px-2 py-1.5 text-sm"
                        />
                        <p className="text-[10px] text-slate-500">
                          Showing {suggestedOb.length} of {DEMO_MATRIX.observableBehaviors.length}
                          {libFilterOb.trim() ? " (filtered)" : " (full list)"}.
                        </p>
                        <ul className="max-h-48 overflow-y-auto sidebar-scroll space-y-2 text-sm rounded-md border border-slate-100 bg-slate-50/50 p-2">
                          {suggestedOb.length === 0 ? (
                            <li className="text-slate-500 text-xs py-3 text-center">No matches for this filter.</li>
                          ) : (
                            suggestedOb.map((o) => (
                              <li key={o.code} className="flex justify-between gap-3 items-start rounded bg-white border border-slate-100 p-2">
                                <div>
                                  <span className="font-mono text-xs text-orange-800">{o.code}</span>
                                  <div className="text-slate-800">{o.label}</div>
                                  <div className="text-[10px] text-slate-400">Source: {o.source}</div>
                                </div>
                                <Button type="button" size="sm" variant="secondary" onClick={() => addOb(o.code)}>
                                  Add
                                </Button>
                              </li>
                            ))
                          )}
                        </ul>
                      </div>
                    ) : null}
                  </div>
                  <div className="rounded-lg border border-slate-200 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => toggleLibPanel("scenarios")}
                      className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm font-medium text-slate-800 bg-slate-50 hover:bg-slate-100/90"
                    >
                      <span>Scenarios</span>
                      <ExpandChevron open={libOpen.scenarios} />
                    </button>
                    {libOpen.scenarios ? (
                      <div className="p-3 space-y-2 border-t border-slate-100">
                        <input
                          value={libFilterScen}
                          onChange={(e) => setLibFilterScen(e.target.value)}
                          placeholder="Optional filter, e.g.: windshear, oceanic, TCAS"
                          className="w-full border border-slate-300 rounded-lg px-2 py-1.5 text-sm"
                        />
                        <p className="text-[10px] text-slate-500">
                          Showing {suggestedScen.length} of {DEMO_SCENARIOS.length}
                          {libFilterScen.trim() ? " (filtered)" : " (full list)"}.
                        </p>
                        <ul className="max-h-48 overflow-y-auto sidebar-scroll space-y-2 text-sm rounded-md border border-slate-100 bg-slate-50/50 p-2">
                          {suggestedScen.length === 0 ? (
                            <li className="text-slate-500 text-xs py-3 text-center">No matches for this filter.</li>
                          ) : (
                            suggestedScen.map((sc) => (
                              <li key={sc.id} className="flex justify-between gap-3 items-start rounded bg-white border border-slate-100 p-2">
                                <div className="text-slate-800">{sc.label}</div>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="secondary"
                                  onClick={() => {
                                    setDdScen(sc.id);
                                    setLibFilterScen(sc.keywords.join(" "));
                                  }}
                                >
                                  Apply
                                </Button>
                              </li>
                            ))
                          )}
                        </ul>
                      </div>
                    ) : null}
                  </div>
                  <div className="rounded-lg border border-slate-200 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => toggleLibPanel("indicators")}
                      className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm font-medium text-slate-800 bg-slate-50 hover:bg-slate-100/90"
                    >
                      <span>Indicators</span>
                      <ExpandChevron open={libOpen.indicators} />
                    </button>
                    {libOpen.indicators ? (
                      <div className="p-3 space-y-2 border-t border-slate-100">
                        <input
                          value={libFilterInd}
                          onChange={(e) => setLibFilterInd(e.target.value)}
                          placeholder="Optional filter, e.g.: SOP, FMA, CRM"
                          className="w-full border border-slate-300 rounded-lg px-2 py-1.5 text-sm"
                        />
                        <p className="text-[10px] text-slate-500">
                          Showing {suggestedInd.length} of {DEMO_INDICATORS.length}
                          {libFilterInd.trim() ? " (filtered)" : " (full list)"}.
                        </p>
                        <ul className="max-h-48 overflow-y-auto sidebar-scroll space-y-2 text-sm rounded-md border border-slate-100 bg-slate-50/50 p-2">
                          {suggestedInd.length === 0 ? (
                            <li className="text-slate-500 text-xs py-3 text-center">No matches for this filter.</li>
                          ) : (
                            suggestedInd.map((i) => (
                              <li key={i.code} className="flex justify-between gap-3 items-start rounded bg-white border border-slate-100 p-2">
                                <div>
                                  <span className="font-mono text-xs text-slate-500">{i.code}</span>
                                  <div className="text-slate-800">{i.label}</div>
                                  <div className="text-[10px] text-slate-400">Source: {i.source}</div>
                                </div>
                                <Button type="button" size="sm" variant="secondary" onClick={() => addFromIndicator(i.code)}>
                                  Add
                                </Button>
                              </li>
                            ))
                          )}
                        </ul>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <label className="text-xs font-medium text-slate-600">Overall summary</label>
                    <p className="text-[10px] text-slate-500 mt-0.5">Short session summary for report and Pilot Card.</p>
                  </div>
                  <Button type="button" size="sm" variant="secondary" onClick={saveOverallToPilotCard} disabled={!activePilotUserId}>
                    Save to Pilot Card
                  </Button>
                </div>
                <textarea
                  value={overall}
                  onChange={(e) => setOverall(e.target.value)}
                  rows={4}
                  placeholder="Overall narrative text…"
                  className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <div className="text-xs font-semibold text-slate-600 mb-0.5">Draft — competencies</div>
                  <p className="text-[10px] text-slate-500 mb-2">Draft competency ratings before report submission.</p>
                  <ul className="space-y-2">
                    {draftComp.map((row) => (
                      <li key={row.code} className="flex items-center gap-2 text-sm">
                        <span className="w-12 font-mono text-xs">{row.code}</span>
                        <select
                          value={row.rating}
                          onChange={(e) =>
                            setDraftComp((d) =>
                              d.map((x) => (x.code === row.code ? { ...x, rating: e.target.value as ObservationRating } : x))
                            )
                          }
                          className="border border-slate-200 rounded px-2 py-1 text-xs"
                        >
                          {RATINGS.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          className="text-lg font-medium text-red-600 hover:text-red-700 leading-none min-w-[1.25rem] text-center"
                          aria-label="Remove"
                          onClick={() => setDraftComp((d) => d.filter((x) => x.code !== row.code))}
                        >
                          -
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-600 mb-0.5">Draft — OBs</div>
                  <p className="text-[10px] text-slate-500 mb-2">Draft for observable behaviors (OB).</p>
                  <ul className="space-y-2">
                    {draftOb.map((row) => (
                      <li key={row.code} className="flex items-center gap-2 text-sm">
                        <span className="w-14 font-mono text-xs">{row.code}</span>
                        <select
                          value={row.rating}
                          onChange={(e) =>
                            setDraftOb((d) =>
                              d.map((x) => (x.code === row.code ? { ...x, rating: e.target.value as ObservationRating } : x))
                            )
                          }
                          className="border border-slate-200 rounded px-2 py-1 text-xs"
                        >
                          {RATINGS.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          className="text-lg font-medium text-red-600 hover:text-red-700 leading-none min-w-[1.25rem] text-center"
                          aria-label="Remove"
                          onClick={() => setDraftOb((d) => d.filter((x) => x.code !== row.code))}
                        >
                          -
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="rounded-lg border border-amber-100 bg-amber-50/60 p-3">
                <div className="text-xs font-semibold text-amber-900 uppercase mb-2">AI-bot (recommendations)</div>
                <ul className="text-sm text-amber-950 space-y-1 list-disc pl-4">
                  {aiAssist.map((t, i) => (
                    <li key={i}>{t}</li>
                  ))}
                </ul>
                <p className="text-[11px] text-amber-900/80 mt-2">
                  Personal and medical raw data are not used in recommendations; only aggregated training signals are used.
                </p>
              </div>

              <Button
                type="button"
                onClick={() => {
                  alert(
                    "MVP: the draft report is stored locally in demo mode only. Backend submission is not implemented."
                  );
                }}
              >
                Save draft (demo)
              </Button>
                    </CardBody>
                  </Card>
                </div>
              </div>
            ) : null}
          </CardBody>
        </Card>
      )}

      <Card className="overflow-hidden border border-slate-200/90 shadow-sm rounded-xl">
        <CardBody className="p-0">
          <div className="border-b border-slate-200 bg-gradient-to-br from-slate-50 via-white to-emerald-50/30 px-4 py-3.5">
            <h2 className="text-sm font-semibold text-slate-900 tracking-tight">Instructor radar — all pilots (your reports)</h2>
            <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
              Green and orange lines represent <strong className="text-slate-800">row counts</strong> in reports (competency
              and OB on the same axis), not rating quality. Polygon radius on each axis is relative to max(Comp, OB) for
              that axis; the table shows the same raw counters. Orange <strong className="text-slate-800">does not</strong>
              mean LOW.
            </p>
            <dl className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] text-slate-700">
              <div className="rounded-md bg-white/70 border border-slate-200/80 px-2 py-1">
                <dt className="inline text-slate-500">Reports submitted: </dt>
                <dd className="inline font-semibold tabular-nums text-slate-900">{radarRollup.instructorReports}</dd>
              </div>
              <div className="rounded-md bg-white/70 border border-slate-200/80 px-2 py-1">
                <dt className="inline text-slate-500">Radar axes: </dt>
                <dd className="inline font-semibold tabular-nums text-slate-900">{radarRollup.axes}</dd>
              </div>
              <div className="rounded-md bg-white/70 border border-slate-200/80 px-2 py-1">
                <dt className="inline text-slate-500">Σ competency: </dt>
                <dd className="inline font-semibold tabular-nums text-green-800">{radarRollup.compTotal}</dd>
              </div>
              <div className="rounded-md bg-white/70 border border-slate-200/80 px-2 py-1">
                <dt className="inline text-slate-500">Σ OB: </dt>
                <dd className="inline font-semibold tabular-nums text-orange-800">{radarRollup.obTotal}</dd>
              </div>
            </dl>
          </div>
          <InstructorRadarChart
            axes={radarAxes as RadarAxis[]}
            className="border-t border-slate-100"
            seriesLabels={{ primary: "Comp", secondary: "OB" }}
          />

          <div className="border-t border-slate-200 bg-slate-50/40">
            <button
              type="button"
              onClick={() => setInstructorReportSummaryOpen((v) => !v)}
              className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left text-sm font-semibold text-slate-800 hover:bg-slate-100/80"
              aria-expanded={instructorReportSummaryOpen}
            >
              <span>Summary of instructor reports</span>
              <ExpandChevron open={instructorReportSummaryOpen} />
            </button>
            {instructorReportSummaryOpen ? (
              <div className="px-4 pb-4 pt-0 text-xs text-slate-700 space-y-2.5 leading-relaxed border-t border-slate-100">
                {instructorReportSummary.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            ) : null}
          </div>
        </CardBody>
      </Card>

      <Card className="overflow-hidden border-slate-200/90 shadow-sm">
        <CardBody className="space-y-3 p-0">
          <div className="border-b border-slate-200 bg-gradient-to-r from-emerald-50/50 to-white px-4 py-3">
            <h2 className="text-sm font-semibold text-slate-900">Instructor personal competencies - OB and IOB</h2>
            <p className="text-xs text-slate-600 mt-1 leading-snug">
              13 axes: nine pilot competencies (Appendix A) and four instructor domains (MLE, INS, ITT, AAE). Based on your
              reports only (<span className="font-mono text-slate-700">{me}</span>). <strong className="text-slate-700">OB % LOW</strong> is
              the LOW share among OB marks for each axis; <strong className="text-slate-700">IOB % LOW</strong> is the LOW
              share among indicator-linked OB marks (IOB). Both radar series use the same scale: center{" "}
              <strong className="text-slate-700">0%</strong> to outer ring <strong className="text-slate-700">100%</strong>{" "}
              (green and orange lines share the same range).
            </p>
          </div>
          <InstructorPersonalObIobPctRadar data={personalObIobPctSeries} className="pt-1" />
        </CardBody>
      </Card>
    </div>
  );
}

function parseObCsv(csv: string): string[] {
  return csv
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
}

/** Search by competency code (prefix), then multi-select OBs for matched competencies. */
function ObservedBehaviorsCompetencySearchPicker({
  label,
  matrix,
  value,
  onChange,
}: {
  label: string;
  matrix: MatrixVersion;
  value: string;
  onChange: (csv: string) => void;
}) {
  const [query, setQuery] = useState("");
  const selected = useMemo(() => parseObCsv(value), [value]);
  const labelByCode = useMemo(
    () => Object.fromEntries(matrix.observableBehaviors.map((o) => [o.code, `${o.code} — ${o.label}`])),
    [matrix.observableBehaviors]
  );

  const q = query.trim().toUpperCase();
  const matchedCompetencies = useMemo(() => {
    if (!q) return [];
    return matrix.competencies.filter((c) => c.code.toUpperCase().startsWith(q));
  }, [matrix.competencies, q]);

  const toggleOb = (code: string) => {
    if (selected.includes(code)) {
      onChange(selected.filter((c) => c !== code).join(", "));
    } else {
      onChange([...selected, code].join(", "));
    }
  };

  const remove = (code: string) => {
    onChange(selected.filter((c) => c !== code).join(", "));
  };

  return (
    <div className="border-b border-slate-100 pb-2 sm:col-span-2 sm:border-b-0 sm:pb-0">
      <label className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{label}</label>
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Competency code (e.g. COM, FPA, KNO)…"
        autoComplete="off"
        className="mt-1 w-full border border-slate-200 rounded px-2 py-1.5 text-xs bg-white font-mono placeholder:font-sans placeholder:text-slate-400"
      />
      {q && matchedCompetencies.length === 0 ? (
        <p className="text-[10px] text-slate-500 mt-1.5">No competency with this code prefix.</p>
      ) : null}
      {matchedCompetencies.length > 0 ? (
        <div className="mt-2 space-y-2 max-h-[min(40vh,280px)] overflow-y-auto sidebar-scroll pr-0.5">
          {matchedCompetencies.map((c) => {
            const obs = matrix.observableBehaviors.filter((o) => o.competencyCode === c.code);
            return (
              <div key={c.code} className="rounded border border-slate-200 bg-slate-50/90 p-2">
                <div className="text-[10px] font-semibold text-slate-700 mb-1.5">
                  {c.code} <span className="font-normal text-slate-600">— {c.label}</span>
                </div>
                <div className="flex flex-col gap-1.5">
                  {obs.map((o) => (
                    <label
                      key={o.code}
                      className="flex items-start gap-2 text-[11px] text-slate-800 cursor-pointer select-none"
                    >
                      <input
                        type="checkbox"
                        className="mt-0.5 shrink-0"
                        checked={selected.includes(o.code)}
                        onChange={() => toggleOb(o.code)}
                      />
                      <span>
                        <span className="font-mono text-[10px] text-slate-600">{o.code}</span>
                        <span className="text-slate-600"> — </span>
                        {o.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : null}
      {selected.length > 0 ? (
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {selected.map((code) => (
            <li
              key={code}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] text-slate-800 max-w-full"
            >
              <span className="truncate" title={labelByCode[code] ?? code}>
                {labelByCode[code] ?? code}
              </span>
              <button
                type="button"
                className="text-base font-medium text-red-600 hover:text-red-700 leading-none shrink-0 min-w-[1rem] text-center"
                aria-label="Remove"
                onClick={() => remove(code)}
              >
                -
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function AssignedMultiPicker({
  label,
  items,
  value,
  onChange,
  disabled = false,
}: {
  label: string;
  items: { value: string; label: string }[];
  value: string;
  onChange: (csv: string) => void;
  disabled?: boolean;
}) {
  const [pending, setPending] = useState("");
  const selected = useMemo(
    () =>
      value
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean),
    [value]
  );
  const labelByValue = useMemo(() => Object.fromEntries(items.map((i) => [i.value, i.label])), [items]);

  const add = () => {
    if (disabled || !pending || selected.includes(pending)) return;
    onChange([...selected, pending].join(", "));
    setPending("");
  };

  const remove = (code: string) => {
    onChange(selected.filter((c) => c !== code).join(", "));
  };

  return (
    <div className="border-b border-slate-100 pb-2 sm:col-span-2 sm:border-b-0 sm:pb-0">
      <label className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{label}</label>
      <div className="mt-1 flex flex-wrap gap-2 items-center">
        <select
          value={pending}
          onChange={(e) => setPending(e.target.value)}
          disabled={disabled}
          title={disabled ? "Select target competencies first." : undefined}
          className="flex-1 min-w-[12rem] border border-slate-200 rounded px-2 py-1 text-xs bg-white disabled:bg-slate-100 disabled:text-slate-400"
        >
          <option value="">— Select an option to add —</option>
          {items.map((it) => (
            <option key={it.value} value={it.value}>
              {it.label}
            </option>
          ))}
        </select>
        <Button
          type="button"
          size="sm"
          variant="secondary"
          onClick={add}
          disabled={disabled || !pending || selected.includes(pending)}
        >
          Add
        </Button>
      </div>
      {selected.length > 0 ? (
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {selected.map((code) => (
            <li
              key={code}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] text-slate-800 max-w-full"
            >
              <span className="truncate" title={labelByValue[code] ?? code}>
                {labelByValue[code] ?? code}
              </span>
              <button
                type="button"
                className="text-base font-medium text-red-600 hover:text-red-700 leading-none shrink-0 min-w-[1rem] text-center"
                aria-label="Remove"
                onClick={() => remove(code)}
              >
                -
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-b border-slate-100 pb-1 sm:border-b-0 sm:pb-0">
      <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{label}</div>
      <div className="text-slate-800 mt-0.5">{value}</div>
    </div>
  );
}

function WorkspaceAccordion({
  title,
  open,
  onToggle,
  bullets,
}: {
  title: string;
  open: boolean;
  onToggle: () => void;
  bullets: string[];
}) {
  return (
    <div className="mb-1 rounded border border-slate-100 bg-white">
      <button type="button" onClick={onToggle} className="flex w-full items-center justify-between gap-2 px-2 py-1.5 text-left text-xs font-medium text-slate-800 hover:bg-slate-50">
        <span>{title}</span>
        <ExpandChevron open={open} className="text-slate-400" />
      </button>
      {open ? (
        <ul className="list-disc pl-5 pr-2 pb-2 text-[11px] text-slate-600 space-y-0.5">
          {bullets.map((b, idx) => (
            <li key={idx}>{b}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
