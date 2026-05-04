"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Card, { CardBody } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { DetailsExpandChevron } from "@/components/ui/ExpandChevron";
import CbtaBackLink from "@/components/cbta/CbtaBackLink";
import CbtaCompetencyRadar from "@/components/cbta/CbtaCompetencyRadar";
import PilotSessionFieldsPanel from "@/components/cbta/PilotSessionFieldsPanel";
import PilotJourneyMap from "@/components/cbta/PilotJourneyMap";
import { mergeBaselineIntoWorkspace } from "@/lib/cbta/pilotCardBaseline";
import {
  CURRENT_PILOT_ID,
  DEMO_MATRIX,
  DEMO_MICROLEARNING,
  DEMO_REPORTS,
  DEMO_SESSIONS,
  instructorName,
  reportBySessionId,
} from "@/lib/cbta/data";
import type { ObservationRating, PilotSessionWorkspaceEntry } from "@/lib/cbta/types";

const NOTES_STORAGE_LEGACY = "vista_cbta_pilot_notes_v1";
/** Bump when demo baseline copy changes so merged fields refresh (not only empty keys). */
const WORKSPACE_STORAGE = "vista_cbta_pilot_workspace_v4";

/** Demo pre/post copy per completed session (merged into localStorage when fields are unset). */
const DEMO_PILOT_SESSION_NOTES: Record<string, { pre: string; post: string }> = {
  "p1-s1": {
    pre: "Reviewed hydraulic QRH synoptics, RNAV minima, and GA route logic. Personal goal: keep readbacks within 8 seconds on busy frequencies.",
    post: "Debrief: satisfied with flight path control; still too verbose with ATC during active ECAM workload. I will review micro-lesson COM-01 before the next simulator.",
  },
  "p1-s2": {
    pre: "Briefed sector hotspots, contingency fuel, and PM challenge phraseology for dense TMA traffic. Intent: concise handoff communication.",
    post: "Line check felt stable; PM cross-check on descent path can start earlier. I will lock one specific phrase set for the next sector.",
  },
  "p1-s3": {
    pre: "Winter briefing: braking action codes, SOP anti-ice flow, and braking mindset on a contaminated runway. Visualized deceleration gates down to exit speed.",
    post: "Good energy management on rollout; post-sim, reverser selection callouts need tighter discipline. Added to my personal SOP card.",
  },
  "p1-s4": {
    pre: "Oceanic prep: reviewed CPDLC voice backup failure flow, contingency levels, and strategic lateral offset. Aligned PM responsibilities for oceanic entry.",
    post: "Procedural segment stayed stable; next time contingency altitudes should be briefed at entry, not after leveling off.",
  },
  "p1-s5": {
    pre: "RNAV missed approach prep: briefed mode-reversion triggers, hold entry, and fuel margins. Practiced FMA callouts aloud in crew room.",
    post: "Go-around executed to standard; key focus is stronger PM challenge after mode changes, aligned with CoPilot automation micro-lesson.",
  },
  "p1-s6": {
    pre: "Steep approach program: terrain map review, energy gates to FAF, and escape GA profile. Focus: stable thrust to final configuration.",
    post: "Energy before FAF remains my hot zone; instructor cue matches scenario profile. I will rehearse FPM/FPA items before the next sector.",
  },
};

type WorkspaceMap = Record<string, PilotSessionWorkspaceEntry>;

const LEGACY_PILOT_RU_TO_EN: Array<[string, string]> = [
  ["Тренажёр — модели windshear на заходе, порывы, повторный заход по ATC.", "Simulator - windshear models on approach, gusts, ATC re-sequence."],
  ["Тренажёр —", "Simulator -"],
  ["Линия —", "Line -"],
  ["Линия (training) —", "Line training -"],
  ["Контрольный рейс", "Line check"],
  ["Тренажёр", "Simulator"],
  ["(После сессии)", "(After session)"],
  ["(При необходимости после сессии)", "(If required after session)"],
  ["(Предсессионно)", "(Pre-session)"],
  ["Повторил SOP и FCTM", "Reviewed SOP and FCTM"],
  ["Сопоставить", "Compare"],
];

function migrateLegacyPilotWorkspaceText(input: WorkspaceMap): WorkspaceMap {
  const next: WorkspaceMap = {};
  for (const [sessionId, entry] of Object.entries(input)) {
    const migrated: PilotSessionWorkspaceEntry = { ...entry };
    for (const [key, value] of Object.entries(migrated)) {
      if (typeof value !== "string") continue;
      let out = value;
      for (const [ru, en] of LEGACY_PILOT_RU_TO_EN) {
        out = out.replaceAll(ru, en);
      }
      (migrated as Record<string, unknown>)[key] = out;
    }
    next[sessionId] = migrated;
  }
  return next;
}

function loadWorkspace(): WorkspaceMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(WORKSPACE_STORAGE);
    if (raw) return migrateLegacyPilotWorkspaceText(JSON.parse(raw) as WorkspaceMap);
    const legacy = localStorage.getItem(NOTES_STORAGE_LEGACY);
    if (legacy) {
      const parsed = JSON.parse(legacy) as Record<
        string,
        Pick<PilotSessionWorkspaceEntry, "pre" | "post" | "preInclude" | "postInclude">
      >;
      return migrateLegacyPilotWorkspaceText(parsed as WorkspaceMap);
    }
  } catch {
    /* ignore */
  }
  return {};
}

function saveWorkspace(n: WorkspaceMap) {
  localStorage.setItem(WORKSPACE_STORAGE, JSON.stringify(n));
}

function mergeDemoSessionNotes(loaded: WorkspaceMap, completedSessionIds: string[]): WorkspaceMap {
  const out: WorkspaceMap = { ...loaded };
  for (const sid of completedSessionIds) {
    const demo = DEMO_PILOT_SESSION_NOTES[sid];
    if (!demo) continue;
    const cur = out[sid] ? { ...out[sid] } : {};
    if (cur.pre === undefined || cur.pre === "") cur.pre = demo.pre;
    if (cur.post === undefined || cur.post === "") cur.post = demo.post;
    if (cur.preInclude === undefined) cur.preInclude = true;
    if (cur.postInclude === undefined) cur.postInclude = true;
    out[sid] = cur;
  }
  return out;
}

function ratingWeight(r: ObservationRating): number {
  switch (r) {
    case "HIGH":
      return 3;
    case "SATISFACTORY":
      return 2;
    case "LOW":
      return 1;
    default:
      return 0;
  }
}

export default function CbtaPilotPage() {
  const pilotId = CURRENT_PILOT_ID;
  const sessions = useMemo(
    () => DEMO_SESSIONS.filter((s) => s.pilotUserId === pilotId).sort((a, b) => b.scheduledStart.localeCompare(a.scheduledStart)),
    [pilotId]
  );
  const completedSessions = useMemo(() => sessions.filter((s) => s.status === "COMPLETED"), [sessions]);
  const [workspace, setWorkspace] = useState<WorkspaceMap>(() => {
    const withDemoNotes = mergeDemoSessionNotes({}, completedSessions.map((s) => s.id));
    const merged = mergeBaselineIntoWorkspace(withDemoNotes, sessions, pilotId, reportBySessionId);
    return merged;
  });
  const upcoming = sessions.filter((s) => s.status === "SCHEDULED" || s.status === "IN_PROGRESS");

  useEffect(() => {
    const loaded = loadWorkspace();
    const withDemoNotes = mergeDemoSessionNotes(loaded, completedSessions.map((s) => s.id));
    const merged = mergeBaselineIntoWorkspace(withDemoNotes, sessions, pilotId, reportBySessionId);
    saveWorkspace(merged);
    const timer = setTimeout(() => setWorkspace(merged), 0);
    return () => clearTimeout(timer);
  }, [completedSessions, sessions, pilotId]);

  const competencyAgg = useMemo(() => {
    const map = new Map<string, { sum: number; n: number; highs: number; lows: number }>();
    for (const rep of DEMO_REPORTS) {
      const s = DEMO_SESSIONS.find((x) => x.id === rep.sessionId);
      if (!s || s.pilotUserId !== pilotId) continue;
      for (const row of rep.competencyRatings) {
        const cur = map.get(row.competencyCode) || { sum: 0, n: 0, highs: 0, lows: 0 };
        cur.sum += ratingWeight(row.rating);
        cur.n += 1;
        if (row.rating === "HIGH") cur.highs += 1;
        if (row.rating === "LOW") cur.lows += 1;
        map.set(row.competencyCode, cur);
      }
    }
    return DEMO_MATRIX.competencies.map((c) => {
      const v = map.get(c.code);
      const avg = v && v.n ? v.sum / v.n : 0;
      return { code: c.code, label: c.label, avg, highs: v?.highs ?? 0, lows: v?.lows ?? 0, sessions: v?.n ?? 0 };
    });
  }, [pilotId]);

  const obAgg = useMemo(() => {
    const map = new Map<string, { sum: number; n: number; highs: number; lows: number }>();
    for (const rep of DEMO_REPORTS) {
      const s = DEMO_SESSIONS.find((x) => x.id === rep.sessionId);
      if (!s || s.pilotUserId !== pilotId) continue;
      for (const row of rep.obRatings) {
        const cur = map.get(row.obCode) || { sum: 0, n: 0, highs: 0, lows: 0 };
        cur.sum += ratingWeight(row.rating);
        cur.n += 1;
        if (row.rating === "HIGH") cur.highs += 1;
        if (row.rating === "LOW") cur.lows += 1;
        map.set(row.obCode, cur);
      }
    }
    return DEMO_MATRIX.observableBehaviors.map((o) => {
      const v = map.get(o.code);
      const avg = v && v.n ? v.sum / v.n : 0;
      return { code: o.code, label: o.label, avg, highs: v?.highs ?? 0, lows: v?.lows ?? 0, sessions: v?.n ?? 0 };
    }).filter((x) => x.sessions > 0);
  }, [pilotId]);

  const micro = DEMO_MICROLEARNING.filter((m) => m.pilotUserId === pilotId);

  const radarData = useMemo(() => {
    return competencyAgg.map((c) => {
      const n = c.sessions;
      const sats = n > 0 ? Math.max(0, n - c.highs - c.lows) : 0;
      const green = n > 0 ? Math.min(100, (c.avg / 3) * 100) : 0;
      const red =
        n > 0
          ? Math.min(100, ((c.lows / n) * 58 + (sats / n) * 32 + (c.highs / n) * 4) * 1.15)
          : 0;
      return { code: c.code, green, red };
    });
  }, [competencyAgg]);

  const updateWorkspaceEntry = (sessionId: string, patch: Partial<PilotSessionWorkspaceEntry>) => {
    setWorkspace((prev) => {
      const next = { ...prev, [sessionId]: { ...prev[sessionId], ...patch } };
      saveWorkspace(next);
      return next;
    });
  };

  return (
    <div className="w-full max-w-none space-y-6">
      <div className="flex flex-col gap-2">
        <CbtaBackLink />
        <h1 className="text-xl font-bold text-slate-800">Pilots</h1>
        <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">
          Session history with instructors, feedback, competency analytics, and observable behavior (OB) patterns, with
          profile correlation and personal notes (including an "include in analytics" option). Briefing materials
          (micro-learning) are also available in the{" "}
          <Link href="/copilot?from=cbta" className="text-[var(--accent)] font-medium hover:underline">
            CoPilot AI chat
          </Link>
          .
        </p>
      </div>

      <PilotJourneyMap />

      <Card className="border-slate-200">
        <CardBody className="p-0">
          <details className="group rounded-lg">
            <summary className="cursor-pointer list-none flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-left [&::-webkit-details-marker]:hidden">
              <div className="min-w-0">
                <span className="font-semibold text-slate-800">Upcoming sessions</span>
                <span className="font-normal text-slate-500 text-sm ml-1">({upcoming.length})</span>
              </div>
              <DetailsExpandChevron />
            </summary>
            <div className="border-t border-slate-100 px-4 py-3 space-y-3">
              {upcoming.length === 0 ? (
                <p className="text-sm text-slate-500 leading-relaxed">No upcoming sessions.</p>
              ) : (
                <div className="grid gap-3">
                  {upcoming.map((s) => (
                    <Card key={s.id}>
                      <CardBody className="space-y-3 text-sm">
                        <div className="flex flex-wrap justify-between gap-2">
                          <div>
                            <div className="font-medium text-slate-800 leading-snug">{s.scenarioLabel}</div>
                            <div className="text-slate-500 leading-relaxed mt-0.5">
                              {s.type.replace("_", " ")} · {new Date(s.scheduledStart).toLocaleString()} · {s.aircraftType}
                            </div>
                            <div className="text-slate-600 mt-1 leading-relaxed">Instructor: {instructorName(s.instructorUserId)}</div>
                          </div>
                          <span className="text-xs uppercase px-2 py-1 rounded bg-amber-50 text-amber-800 h-fit">{s.status}</span>
                        </div>
                        <PilotSessionFieldsPanel
                          mode="upcoming"
                          sessionId={s.id}
                          values={workspace[s.id] ?? {}}
                          onChange={(patch) => updateWorkspaceEntry(s.id, patch)}
                        />
                      </CardBody>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </details>
        </CardBody>
      </Card>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-700">Micro-learning (from checks & simulators)</h2>
        <Card className="border-slate-200">
          <CardBody className="p-0">
            <details className="group">
              <summary className="cursor-pointer list-none flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-left [&::-webkit-details-marker]:hidden">
                <div className="flex flex-wrap items-center gap-3 min-w-0">
                  <span className="font-semibold text-slate-800">
                    All micro-learning items
                    <span className="font-normal text-slate-500 text-sm ml-1">({micro.length})</span>
                  </span>
                </div>
                <span className="shrink-0 flex items-center gap-2">
                  <span onClick={(e) => e.stopPropagation()}>
                    <Link href="/copilot?from=cbta">
                      <Button variant="secondary" size="sm" type="button">
                        Open CoPilot AI (CBTA context)
                      </Button>
                    </Link>
                  </span>
                  <DetailsExpandChevron />
                </span>
              </summary>
              <div className="border-t border-slate-100 px-4 py-3 space-y-3">
                {micro.length === 0 ? (
                  <p className="text-sm text-slate-500 leading-relaxed">No micro-learning items for this period.</p>
                ) : (
                  micro.map((m) => (
                    <div key={m.id} className="rounded-lg border border-slate-100 bg-slate-50/60 p-3 space-y-2">
                      <div className="font-medium text-slate-800 leading-snug">{m.title}</div>
                      <p className="text-sm text-slate-600 leading-relaxed">{m.body}</p>
                      <div className="flex flex-wrap gap-1">
                        {m.linkedCompetencyCodes.map((c) => (
                          <span key={c} className="text-[10px] px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600">
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </details>
          </CardBody>
        </Card>
      </section>

      <section className="space-y-4">
        <h2 className="text-sm font-semibold text-slate-700">Competency and OB analytics</h2>
        <Card>
          <CardBody className="space-y-2">
            <h3 className="text-sm font-medium text-slate-800">Personal competency radar</h3>
            <CbtaCompetencyRadar data={radarData} />
          </CardBody>
        </Card>
        <div className="grid lg:grid-cols-2 gap-4">
          <Card>
            <CardBody className="space-y-3">
              <h3 className="text-sm font-medium text-slate-800">Competencies (completed sessions)</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Bar = normalized score by ratings. (+) frequent HIGH, (−) LOW count.
              </p>
              <ul className="space-y-2">
                {competencyAgg
                  .filter((c) => c.sessions > 0)
                  .map((c) => (
                    <li key={c.code} className="text-sm">
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-700 leading-relaxed">
                          {c.label}{" "}
                          <span className="text-slate-400">({c.code})</span>
                        </span>
                        <span className="text-xs text-slate-500 shrink-0">
                          {c.highs ? <span className="text-green-600">+{c.highs} </span> : null}
                          {c.lows ? <span className="text-red-600">−{c.lows}</span> : null}
                        </span>
                      </div>
                      <div className="h-2 rounded bg-slate-100 mt-1 overflow-hidden">
                        <div
                          className="h-full rounded bg-[var(--accent)]"
                          style={{ width: `${Math.min(100, (c.avg / 3) * 100)}%` }}
                        />
                      </div>
                    </li>
                  ))}
              </ul>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="space-y-3">
              <h3 className="text-sm font-medium text-slate-800">Observable behavior patterns (OB)</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Each OB shows intensity by average rating and frequency of positive/weak observations.
              </p>
              <ul className="space-y-2">
                {obAgg.map((o) => (
                  <li key={o.code} className="text-sm">
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-700 leading-relaxed">{o.label}</span>
                      <span className="text-xs shrink-0">
                        {o.highs ? <span className="text-green-600">+{o.highs} </span> : null}
                        {o.lows ? <span className="text-red-600">−{o.lows}</span> : null}
                      </span>
                    </div>
                    <div className="h-2 rounded bg-slate-100 mt-1 overflow-hidden">
                      <div
                        className="h-full rounded bg-[#638e59]"
                        style={{ width: `${Math.min(100, (o.avg / 3) * 100)}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </CardBody>
          </Card>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-700">Profile correlation</h2>
        <Card>
          <CardBody className="space-y-3 text-sm text-slate-600 leading-relaxed">
            <p>
              CBTA results are <strong className="text-slate-800">matched for discussion only</strong> with high-level
              profile themes: tenure segment, vigilance/attention style, communication habits under workload, and prior HF
              workshop topics.
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                <span className="text-green-700 font-medium">Finding:</span> simulator and line checks show a stable SAW/FPA
                trend, consistent with a high-monitoring profile.
              </li>
              <li>
                <span className="text-amber-700 font-medium">Hypothesis:</span> COM fluctuates between HIGH and SATISFACTORY
                in dense ATC segments, matching the training theme of verbosity under pressure.
              </li>
              <li>
                <span className="text-slate-700 font-medium">Tenure hypothesis:</span> for 7+ years as long-haul FO, stronger
                micro-learning on structured readback and FMA verbalization is beneficial before the next mixed-fleet event.
              </li>
            </ul>
            <div className="border-t border-slate-100 pt-3 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Session-level hypotheses</p>
              <ul className="space-y-2 text-xs leading-relaxed">
                <li>
                  <span className="font-mono text-slate-500">p1-s1</span> - Hydraulic + RNAV: vigilance aligns with SAW; COM
                  remains a training focus under peak workload.
                </li>
                <li>
                  <span className="font-mono text-slate-500">p1-s2</span> - Dense airspace: CRM briefing strengths (LTW)
                  match the profile theme of crew coordination.
                </li>
                <li>
                  <span className="font-mono text-slate-500">p1-s3</span> - Contaminated runway: balance between KNO/PRO
                  knowledge execution and FPM/FPA path control in winter operations.
                </li>
                <li>
                  <span className="font-mono text-slate-500">p1-s4</span> - Oceanic: communication behavior in abnormal
                  situations may be linked to PSD planning style.
                </li>
                <li>
                  <span className="font-mono text-slate-500">p1-s5</span> - Missed approach: FPA/SAW cross-check after mode
                  changes is critical (aligned with micro-lesson #2).
                </li>
                <li>
                  <span className="font-mono text-slate-500">p1-s6</span> - Steep programme: more precise FPM energy cues are
                  needed while preserving stable manual flying.
                </li>
              </ul>
            </div>
            <Link href="/copilot/profile" className="text-[var(--accent)] font-medium hover:underline text-sm">
              Open full profile →
            </Link>
          </CardBody>
        </Card>
      </section>

      <Card className="border-slate-200">
        <CardBody className="p-0">
          <details className="group rounded-lg">
            <summary className="cursor-pointer list-none flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-left [&::-webkit-details-marker]:hidden">
              <div className="min-w-0">
                <span className="font-semibold text-slate-800">Completed sessions — history & notes</span>
                <span className="font-normal text-slate-500 text-sm ml-1">({completedSessions.length})</span>
              </div>
              <DetailsExpandChevron />
            </summary>
            <div className="border-t border-slate-100 px-4 py-3 space-y-4">
          {completedSessions.map((s) => {
            const rep = reportBySessionId(s.id);
            const n = workspace[s.id] || {};
            return (
              <Card key={s.id}>
                <CardBody className="p-0">
                  <details className="group rounded-lg">
                    <summary className="cursor-pointer list-none flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-left [&::-webkit-details-marker]:hidden">
                      <div className="min-w-0">
                        <div className="font-medium text-slate-800 leading-snug">{s.scenarioLabel}</div>
                        <div className="text-xs text-slate-500 font-mono mt-0.5">{s.id}</div>
                        <div className="text-xs text-slate-500 mt-1 leading-relaxed">
                          {s.type.replace("_", " ")} · {new Date(s.scheduledStart).toLocaleDateString()} · Instructor:{" "}
                          {instructorName(s.instructorUserId)}
                        </div>
                      </div>
                      <DetailsExpandChevron />
                    </summary>
                    <div className="border-t border-slate-100 px-4 pb-4 space-y-4">
                      {rep && (
                        <div className="rounded-lg border border-slate-100 bg-slate-50/80 p-3 text-sm text-slate-700 leading-relaxed">
                          <div className="text-xs font-semibold text-slate-500 uppercase mb-1">Instructor feedback (summary)</div>
                          {rep.overallSummary}
                        </div>
                      )}
                      <PilotSessionFieldsPanel
                        mode="completed"
                        sessionId={s.id}
                        values={n}
                        onChange={(patch) => updateWorkspaceEntry(s.id, patch)}
                      />
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-xs font-medium text-slate-600">Pre-session note</label>
                          <div className="w-full border border-slate-200 bg-slate-50/60 rounded-lg px-3 py-2 text-sm text-slate-800 leading-relaxed min-h-[5.5rem]">
                            {n.pre || "—"}
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            Include pre-session note in analytics: {n.preInclude !== false ? "Yes" : "No"}
                          </p>
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-medium text-slate-600">Post-session note</label>
                          <div className="w-full border border-slate-200 bg-slate-50/60 rounded-lg px-3 py-2 text-sm text-slate-800 leading-relaxed min-h-[5.5rem]">
                            {n.post || "—"}
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            Include post-session note in analytics: {n.postInclude !== false ? "Yes" : "No"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </details>
                </CardBody>
              </Card>
            );
          })}
            </div>
          </details>
        </CardBody>
      </Card>
    </div>
  );
}
