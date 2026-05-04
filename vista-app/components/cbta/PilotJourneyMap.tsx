"use client";

import Card, { CardBody } from "@/components/ui/Card";
import { DetailsExpandChevron } from "@/components/ui/ExpandChevron";

type PhaseBlock = {
  phase: string;
  goal: string;
  actions: string;
  pain: string;
};

type Section = { title: string; phases: PhaseBlock[] };

const SECTIONS: Section[] = [
  {
    title: "Training goals",
    phases: [
      {
        phase: "Before session",
        goal: "Clarify what will be trained and which criteria define success.",
        actions: "Review scenario objectives, competencies, standards, and expected threats.",
        pain: "Without clear OB anchors, assessment can feel subjective.",
      },
      {
        phase: "During session",
        goal: "Keep objectives visible while managing threats and ATC/simulator workload.",
        actions: "Brief PF/PM roles, verbalize FMA/mode changes, and link actions to target OBs.",
        pain: "Under high workload, it is easy to lose focus on planned objectives.",
      },
      {
        phase: "After session",
        goal: "Confirm whether goals were reached and based on which evidence.",
        actions: "Match debrief outcomes to pre-session goals and capture one measurable takeaway.",
        pain: "Feedback may arrive late or fragmented across tools.",
      },
    ],
  },
  {
    title: "What is assessed",
    phases: [
      {
        phase: "Before session",
        goal: "Know which competencies and OBs are assessed and how they map to the scenario.",
        actions: "Review target OBs and indicators from the active matrix version (IATA CBTA Manual 2025, Appendix A).",
        pain: "Large matrices make it hard to predict instructor focus OBs.",
      },
      {
        phase: "During session",
        goal: "Notice observable events that matter for evaluation.",
        actions: "Use OB labels actively and request PM cross-check for target behaviors.",
        pain: "Self-evaluation in real time is difficult during active flying.",
      },
      {
        phase: "After session",
        goal: "Align instructor assessment with self-assessment.",
        actions: "Review competency ratings and N/O flags, then resolve disagreements in debrief.",
        pain: "High N/O density leaves gaps in the final performance picture.",
      },
    ],
  },
  {
    title: "Safety and limitations",
    phases: [
      {
        phase: "Before session",
        goal: "Understand environment and equipment limits for this session.",
        actions: "Review weather/NOTAM or simulator briefing package and confirm SOP limits.",
        pain: "Conditions may change last minute and diverge from initial briefing.",
      },
      {
        phase: "During session",
        goal: "Maintain TEM cycle with threats/errors/undesired states in control.",
        actions: "Apply stabilized-approach and go-around criteria, escalate when margins reduce.",
        pain: "Operational pressure can conflict with training safety margins.",
      },
      {
        phase: "After session",
        goal: "Capture TEM outcome and constraints that influenced results.",
        actions: "Log TEM conclusion in session card and link to corrective actions when needed.",
        pain: "Weak TEM documentation reduces trend-analysis quality.",
      },
    ],
  },
  {
    title: "Self-assessment",
    phases: [
      {
        phase: "Before session",
        goal: "Set a realistic baseline self-assessment for target competencies.",
        actions: "Write short pre-session notes: strengths, risks, and one behavior to monitor.",
        pain: "Over- or under-estimation versus real session complexity.",
      },
      {
        phase: "During session",
        goal: "Continuously align mental model with reality (altitude, path, energy).",
        actions: "Use structured callouts and short reset pauses when behind the aircraft.",
        pain: "Cognitive tunneling can hide errors until debrief.",
      },
      {
        phase: "After session",
        goal: "Build short reflection using OB-based evidence.",
        actions: "Complete self-assessment in session card and control analytics inclusion if needed.",
        pain: "Mismatch between self-perception and instructor-recorded facts.",
      },
    ],
  },
  {
    title: "Debrief",
    phases: [
      {
        phase: "Before session",
        goal: "Understand debrief structure and where notes are stored.",
        actions: "Confirm debrief owner, timebox, and confidentiality level.",
        pain: "After long duty periods, debrief is often shortened or skipped.",
      },
      {
        phase: "During session",
        goal: "Capture key learning moments without full transcript overhead.",
        actions: "Tag trigger events: unexpected modes, dense ATC phases, PM interventions.",
        pain: "Fatigue causes details to fade quickly.",
      },
      {
        phase: "After session",
        goal: "Convert instructor feedback into specific actions and timelines.",
        actions: "Complete debrief notes, corrective steps, and link to CoPilot micro-learning.",
        pain: "Feedback that is too generic and not tied to specific OBs.",
      },
    ],
  },
  {
    title: "My competency trends",
    phases: [
      {
        phase: "Before session",
        goal: "Track trend for the same competencies against prior sessions.",
        actions: "Open radar analytics and previous session cards to review trend fields.",
        pain: "Data may be sparse after long breaks or instructor changes.",
      },
      {
        phase: "During session",
        goal: "Stabilize communication accuracy and behavior resilience under workload.",
        actions: "Use one agreed focus cue per sector with PM/instructor.",
        pain: "Trying to fix everything at once lowers improvement efficiency.",
      },
      {
        phase: "After session",
        goal: "Refresh picture of strengths and persistent development zones.",
        actions: "Compare new ratings with history and schedule focused practice.",
        pain: "Single-session ratings can be condition-specific rather than true trends.",
      },
    ],
  },
  {
    title: "Next actions",
    phases: [
      {
        phase: "Before session",
        goal: "Carry corrective actions and micro-learning into next preparation cycle.",
        actions: "Create action list with owner and due date; open CBTA context in CoPilot.",
        pain: "Actions get lost in chat instead of being tracked in session card.",
      },
      {
        phase: "During session",
        goal: "Practice one or two behaviors selected as this session focus.",
        actions: "Treat the session as deliberate practice for those specific behaviors.",
        pain: "Under workload growth, behavior reverts to old habits quickly.",
      },
      {
        phase: "After session",
        goal: "Close the loop: define what must change before next event.",
        actions: "Update corrective/additional actions, assign sim/line follow-up if needed, and track completion.",
        pain: "Lack of clear accountability for follow-up support.",
      },
    ],
  },
];

function PhaseDetails({ block }: { block: PhaseBlock }) {
  return (
    <details className="group rounded-lg border border-slate-100 bg-slate-50/60">
      <summary className="cursor-pointer list-none px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-slate-600 [&::-webkit-details-marker]:hidden flex justify-between items-center gap-2">
        <span className="leading-snug">{block.phase}</span>
        <DetailsExpandChevron className="text-[11px] text-slate-400" />
      </summary>
      <div className="border-t border-slate-100 px-3 pb-3 pt-2 space-y-2 text-sm text-slate-600 leading-relaxed">
        <p>
          <span className="font-medium text-slate-800">Goal: </span>
          {block.goal}
        </p>
        <p>
          <span className="font-medium text-slate-800">Pilot actions: </span>
          {block.actions}
        </p>
        <p>
          <span className="font-medium text-slate-800">Challenge: </span>
          {block.pain}
        </p>
      </div>
    </details>
  );
}

function ThemeCard({ sec }: { sec: Section }) {
  return (
    <Card className="border-slate-200">
      <CardBody className="p-0">
        <details className="group rounded-lg">
          <summary className="cursor-pointer list-none flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-left [&::-webkit-details-marker]:hidden">
            <h3 className="text-sm font-semibold text-slate-800 leading-snug">{sec.title}</h3>
            <DetailsExpandChevron />
          </summary>
          <div className="border-t border-slate-100 px-4 pb-3 space-y-2">
            {sec.phases.map((p) => (
              <PhaseDetails key={`${sec.title}-${p.phase}`} block={p} />
            ))}
          </div>
        </details>
      </CardBody>
    </Card>
  );
}

export default function PilotJourneyMap() {
  return (
    <Card className="border-slate-200">
      <CardBody className="p-0">
        <details className="group rounded-lg">
          <summary className="cursor-pointer list-none flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-left [&::-webkit-details-marker]:hidden">
            <div className="min-w-0">
              <span className="font-semibold text-slate-800">Pilot Journey Map</span>
              <span className="font-normal text-slate-500 text-sm ml-1">({SECTIONS.length} topics)</span>
            </div>
            <DetailsExpandChevron />
          </summary>
          <div className="border-t border-slate-100 px-4 py-3 space-y-3">
            <p className="text-xs text-slate-500 max-w-3xl leading-relaxed">
              Each topic is structured by phases: before / during / after session. Each phase includes goal, pilot actions,
              and challenge areas (demo content).
            </p>
            <div className="grid gap-4 lg:grid-cols-2">
              {SECTIONS.map((sec) => (
                <ThemeCard key={sec.title} sec={sec} />
              ))}
            </div>
          </div>
        </details>
      </CardBody>
    </Card>
  );
}
