"use client";

import { useState } from "react";
import Link from "next/link";
import Card, { CardBody } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { RadarChart, TrendChart, TrainingBarChart, AudioStateChart, TrajectoryConclusion } from "./ReliabilityCharts";

const profileData = {
  fio: "Ivan Ivanov",
  position: "First Officer, B-777 Fleet",
  department: "Flight Operations",
  tenure: "7 years 4 months",
};

const profileMetrics = {
  simulatorSuccess: { value: 94, unit: "%", detail: "17 out of 18 sessions" },
  stressLevel: { value: 32, unit: "%", detail: "low" },
  risksCount: { value: 5, unit: "", detail: "active" },
  humanFactorLevel: { value: 7.2, unit: "/10", detail: "72%" },
};

const achievements = [
  "Top Performance - 2024",
  "Honor Certificate - 2023",
  "Best Safety Score - 2025",
  "High Quality of Work - 2024",
  "Formal Appreciation - 2021",
];

// Approvals: 15 valid through 2028, 3 expiring in 2026
const allowancesValid = [
  { name: "Airline Transport Pilot License (ATPL)", until: "valid until 12.2028" },
  { name: "Boeing 777 Type Rating", until: "valid until 06.2028" },
  { name: "Boeing 737 Type Rating", until: "valid until 06.2028" },
  { name: "CRM (Crew Resource Management)", until: "valid until 03.2028" },
  { name: "MCC (Multi-Crew Cooperation)", until: "valid until 03.2028" },
  { name: "ICAO English Level 4", until: "valid until 09.2028" },
  { name: "Class 1 Medical Certificate", until: "valid until 02.2028" },
  { name: "Instrument Flight Approval", until: "valid until 06.2028" },
  { name: "Emergency and Rescue Training", until: "valid until 08.2028" },
  { name: "Dangerous Goods (Category 1)", until: "valid until 11.2028" },
  { name: "B-777 Crew Training", until: "valid until 05.2028" },
  { name: "B-777 Simulator Training", until: "valid until 05.2028" },
  { name: "B-777 Line Training", until: "valid until 07.2028" },
  { name: "Unlawful Interference Response", until: "valid until 01.2028" },
  { name: "Aircraft Occupational Safety", until: "valid until 04.2028" },
];

const allowancesExpiring = [
  { name: "Annual B-777 Type Check", until: "valid until 06.2026" },
  { name: "B-777 Flight Technique Check", until: "valid until 07.2026" },
  { name: "Periodic Medical Examination", until: "valid until 08.2026" },
];

// Career history: training squad, B-737 FO, B-737 Captain, B-777 FO
const careerHistory = [
  { period: "March 2018 - August 2018", role: "Airline Training Squadron", duration: "6 months" },
  { period: "September 2018 - August 2021", role: "First Officer, B-737 Fleet", duration: "3 years" },
  { period: "September 2021 - April 2024", role: "Captain, B-737 Fleet", duration: "2 years 8 months" },
  { period: "May 2024 - present", role: "First Officer, B-777 Fleet", duration: "1 year 2 months" },
];

// Psychological profile results (shown after "Request results")
const psychologicalResults = {
  cognitive: {
    title: "Cognitive capabilities",
    level: "overall level - high",
    zones: [
      {
        name: "Attention and attentional control",
        items: [
          { name: "Selective attention", value: "85%" },
          { name: "Sustained attention", value: "88%" },
          { name: "Attention switching", value: "90%" },
          { name: "Interference control/noise resilience", value: "92%" },
          { name: "Vigilance for rare signals", value: "97%" },
        ],
      },
      {
        name: "Information processing speed",
        items: [
          { name: "Psychomotor speed", value: "96%" },
          { name: "Perceptual discrimination speed", value: "85%" },
          { name: "Simple decision speed", value: "95%" },
          { name: "Work pace with maintained accuracy", value: "88%" },
        ],
      },
      {
        name: "Memory",
        items: [
          { name: "Short-term memory", value: "83%" },
          { name: "Working memory: retention + processing", value: "86%" },
          { name: "Verbal/spatial working memory", value: "91%" },
          { name: "Semantic memory (knowledge)", value: "89%" },
          { name: "Procedural memory (skills)", value: "85%" },
          { name: "Episodic memory (events)", value: "87%" },
          { name: "Learning speed", value: "97%" },
          { name: "Prospective memory (remembering to act)", value: "—" },
        ],
      },
      {
        name: "Executive functions",
        items: [
          { name: "Self-control/inhibition", value: "82%" },
          { name: "Cognitive flexibility (task switching)", value: "85%" },
          { name: "Error monitoring", value: "87%" },
          { name: "Frustration tolerance in tasks", value: "82%" },
          { name: "Goal-setting and goal retention under load", value: "92%" },
        ],
      },
      {
        name: "Reasoning and intelligence",
        items: [
          { name: "Logical reasoning", value: "92%" },
          { name: "Abstract thinking", value: "84%" },
          { name: "Analytical thinking", value: "86%" },
          { name: "Induction/deduction", value: "81%" },
          { name: "Numerical, verbal, and spatial reasoning", value: "97%" },
          { name: "Systems thinking (structures/interdependencies)", value: "94%" },
          { name: "Critical thinking (argument evaluation)", value: "95%" },
        ],
      },
      {
        name: "Problem solving and decision-making",
        items: [
          { name: "Risk/probability assessment", value: "90%" },
          { name: "Confidence calibration", value: "81%" },
          { name: "Decisions under uncertainty", value: "87%" },
          { name: "Prioritization (cost/time/safety)", value: "82%" },
          { name: "Alternative search/option generation", value: "79%" },
          { name: "Strategies (heuristics vs sequential analysis)", value: "85%" },
        ],
      },
      {
        name: "Perception and perceptual skills",
        items: [
          { name: "Spatial orientation/mental rotation", value: "86%" },
          { name: "Time and pace perception", value: "90%" },
          { name: "Threshold/sensorimotor reactions", value: "84%" },
        ],
      },
      {
        name: "Language and communication",
        items: [
          { name: "Instruction/text comprehension", value: "87%" },
          { name: "Verbal fluency", value: "83%" },
        ],
      },
      {
        name: "Metacognition",
        items: [
          { name: "Awareness of own errors/limitations", value: "92%" },
          { name: "Self-checking ability", value: "91%" },
          { name: "Strategy regulation (notice and adapt)", value: "85%" },
        ],
      },
    ],
  },
  personal: {
    title: "Personality and behavioral capabilities",
    level: "overall high level",
    zones: [
      {
        name: "Core personality traits",
        items: [
          { name: "Extraversion", value: "80%" },
          { name: "Agreeableness", value: "79%" },
          { name: "Conscientiousness", value: "87%" },
          { name: "Neuroticism/emotional stability", value: "83%" },
          { name: "Openness", value: "75%" },
          { name: "Self-confidence", value: "81%" },
        ],
      },
      {
        name: "Self-regulation",
        items: [
          { name: "Self-discipline", value: "88%" },
          { name: "Responsibility/execution", value: "93%" },
          { name: "Planning/organization", value: "85%" },
          { name: "Accuracy/attention to detail", value: "83%" },
          { name: "Adherence to rules/procedures", value: "79%" },
          { name: "Reliability under routine", value: "75%" },
          { name: "Reliability under pressure", value: "87%" },
        ],
      },
      {
        name: "Stress resilience and adaptation",
        items: [
          { name: "Stress tolerance", value: "93%" },
          { name: "Tolerance for uncertainty", value: "89%" },
          { name: "Recovery capability", value: "91%" },
          { name: "Emotion regulation", value: "94%" },
        ],
      },
      {
        name: "Motivation and work drivers",
        items: [
          { name: "Achievement motivation", value: "77%" },
          { name: "Quality/safety/outcome orientation", value: "82%" },
          { name: "Need for control/power/recognition", value: "72%" },
          { name: "Locus of control (internal/external)", value: "95%" },
        ],
      },
      {
        name: "Risk behavior and safety",
        items: [
          { name: "Risk seeking / risk avoidance", value: "71%" },
          { name: "Impulsivity vs caution", value: "73%" },
          { name: "Safe behavior compliance", value: "79%" },
          { name: "Tolerance to deviations", value: "85%" },
          { name: "Rule-breaking tendency for speed/gain", value: "65%" },
        ],
      },
      {
        name: "Social and team capabilities",
        items: [
          { name: "Cooperativeness", value: "87%" },
          { name: "Conflict proneness", value: "65%" },
          { name: "Assertiveness (ability to say stop)", value: "95%" },
          { name: "Trust", value: "76%" },
          { name: "Suspiciousness", value: "67%" },
        ],
      },
      {
        name: "Leadership and management style",
        items: [
          { name: "Decision-making style", value: "authoritative-to-collaborative ratio 6:4" },
          { name: "Delegation/control", value: "55%" },
          { name: "Influence/persuasion", value: "86%" },
          { name: "Conflict management", value: "90%" },
          { name: "Change management", value: "89%" },
        ],
      },
      {
        name: "Ethics, reliability, and integrity",
        items: [
          { name: "Honesty (validation scales)", value: "82%" },
          { name: "Violation tendency", value: "55%" },
          { name: "Response truthfulness/social desirability (control scales)", value: "35%" },
        ],
      },
    ],
  },
};

const expandableSections = [
  {
    id: "development",
    title: "Development Opportunities",
  },
];

// Recommendations based on profile data (approvals, trend, audio, metrics, radar)
const developmentRecommendations = [
  {
    source: "Approvals",
    text: "Three approvals expire in 2026 (annual B-777 type check, flight technique check, medical exam). Schedule renewals before expiry.",
  },
  {
    source: "Professional reliability trend",
    text: "The latest period shows a decline. A detailed review of causes (workload, rotation, personal factors) is recommended, with corrective actions or manager consultation if needed.",
  },
  {
    source: "Audio analysis",
    text: "Some recordings include deviations from normal patterns. Reviewing these episodes with a psychologist or supervisor is advisable to reduce risk.",
  },
  {
    source: "Simulator performance (94%)",
    text: "Strong result. Maintain the current training level; if interested in career progression, consider a B-777 captain upgrade path leveraging prior B-737 captain experience.",
  },
  {
    source: "Stress level (32%)",
    text: "Low stress level is a positive baseline. Keep current work-rest discipline and recovery practices.",
  },
  {
    source: "Risk count (5)",
    text: "Review assigned risks regularly, execute mitigation actions, and track due dates.",
  },
  {
    source: "Personal human-factor level (72%)",
    text: "The indicator remains in the optimal range. Continue reliability practices (CRM, briefings, fatigue awareness) and complete routine monitoring.",
  },
  {
    source: "Psychological profile (Prognostic Group 1)",
    text: "Routine evaluation should be performed at least annually; additional checks are advised if workload or operating conditions change.",
  },
  {
    source: "Incident and cause radar",
    text: "Night-session values are higher in the Fatigue and Physiological Factors dimensions. Strengthen rest control before night flights and during schedule transitions.",
  },
];

function Chevron({ open }: { open: boolean }) {
  return (
    <span className={`shrink-0 text-xs text-slate-500 transition-transform ${open ? "rotate-180" : ""}`}>
      ▼
    </span>
  );
}

export default function CoPilotProfilePage() {
  const [openId, setOpenId] = useState<string | null>(null);
  const [psychOpen, setPsychOpen] = useState(false);
  const [psychResultsShown, setPsychResultsShown] = useState(false);
  const [psychResultPanel, setPsychResultPanel] = useState<"cognitive" | "personal" | null>(null);
  const [allowancesOpen, setAllowancesOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);

  return (
    <div className="space-y-6">
      <Link href="/copilot" className="text-sm text-[var(--accent)] hover:underline">
        ← Employee CoPilot Assistant
      </Link>
      <h1 className="text-xl font-bold text-slate-800">Profile</h1>

      {/* Fields: name, position, department, tenure */}
      <Card>
        <CardBody>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-slate-500 font-medium">Full name</dt>
              <dd className="text-slate-800 mt-0.5">{profileData.fio}</dd>
            </div>
            <div>
              <dt className="text-slate-500 font-medium">Position</dt>
              <dd className="text-slate-800 mt-0.5">{profileData.position}</dd>
            </div>
            <div>
              <dt className="text-slate-500 font-medium">Department</dt>
              <dd className="text-slate-800 mt-0.5">{profileData.department}</dd>
            </div>
            <div>
              <dt className="text-slate-500 font-medium">Tenure</dt>
              <dd className="text-slate-800 mt-0.5">{profileData.tenure}</dd>
            </div>
          </dl>
        </CardBody>
      </Card>

      {/* Metrics in numeric format */}
      <div>
        <h2 className="text-sm font-semibold text-slate-700 mb-3">Key Metrics</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardBody className="p-4">
              <div className="text-2xl font-bold text-[var(--accent)]">
                {profileMetrics.simulatorSuccess.value}{profileMetrics.simulatorSuccess.unit}
              </div>
              <div className="text-xs text-slate-500 mt-1">Simulator pass rate</div>
              <div className="text-xs text-slate-600 mt-0.5">{profileMetrics.simulatorSuccess.detail}</div>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="p-4">
              <div className="text-2xl font-bold text-[var(--accent)]">
                {profileMetrics.stressLevel.value}{profileMetrics.stressLevel.unit}
              </div>
              <div className="text-xs text-slate-500 mt-1">Stress level</div>
              <div className="text-xs text-slate-600 mt-0.5">{profileMetrics.stressLevel.detail}</div>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="p-4">
              <div className="text-2xl font-bold text-[var(--accent)]">
                {profileMetrics.risksCount.value}{profileMetrics.risksCount.unit}
              </div>
              <div className="text-xs text-slate-500 mt-1">Number of risks</div>
              <div className="text-xs text-slate-600 mt-0.5">{profileMetrics.risksCount.detail}</div>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="p-4">
              <div className="text-2xl font-bold text-[var(--accent)]">
                {profileMetrics.humanFactorLevel.value}{profileMetrics.humanFactorLevel.unit}
              </div>
              <div className="text-xs text-slate-500 mt-1">Personal human-factor score</div>
              <div className="text-xs text-slate-600 mt-0.5">{profileMetrics.humanFactorLevel.detail}</div>
            </CardBody>
          </Card>
        </div>
      </div>

      {/* Achievement badges */}
      <div>
        <h2 className="text-sm font-semibold text-slate-700 mb-3">Achievements</h2>
        <div className="flex flex-wrap gap-3">
          {achievements.map((a) => (
            <span
              key={a}
              className="inline-flex px-4 py-2 rounded-lg border-2 border-[var(--border)] bg-[var(--bg-white)] text-slate-800 text-sm font-medium"
            >
              {a}
            </span>
          ))}
        </div>
      </div>

      {/* Personal Data section with nested content */}
      <div>
        <h2 className="text-sm font-semibold text-slate-700 mb-3">Sections</h2>
        <Card>
          <button
            type="button"
            onClick={() => setOpenId(openId === "personal" ? null : "personal")}
            className="w-full text-left px-6 py-4 flex items-center justify-between gap-2 hover:bg-slate-50/50 transition-colors rounded-t-xl"
          >
            <span className="font-semibold text-slate-800">Personal Data</span>
            <Chevron open={openId === "personal"} />
          </button>
          {openId === "personal" && (
            <CardBody className="pt-0 border-t border-[var(--border)] space-y-4">
              {/* Psychological profile */}
              <div>
                <button
                  type="button"
                  onClick={() => setPsychOpen(!psychOpen)}
                  className="w-full text-left flex items-center justify-between gap-2 py-2 px-3 rounded-lg bg-[var(--bg-white)] border border-[var(--border)] hover:border-[var(--accent)]"
                >
                  <span className="font-medium text-slate-800">Psychological Profile</span>
                  <span className="text-sm text-slate-600">Prognostic Group 1</span>
                  <Chevron open={psychOpen} />
                </button>
                {psychOpen && (
                  <div className="mt-2 pl-3 border-l-2 border-[var(--accent)] text-sm text-slate-600 space-y-4">
                    <p className="mb-2">
                      <strong>Prognostic Group 1</strong> indicates a strong predisposition for reliable professional performance.
                      The assessment includes stability, stress resilience, and crew coordination factors. Routine monitoring at least once per year is recommended.
                    </p>
                    <Button size="sm" onClick={() => setPsychResultsShown(true)}>
                      Request Results
                    </Button>
                    {psychResultsShown && (
                      <div className="space-y-2 mt-4">
                        {/* Panel: Cognitive capabilities */}
                        <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-white)] overflow-hidden">
                          <button
                            type="button"
                            onClick={() => setPsychResultPanel(psychResultPanel === "cognitive" ? null : "cognitive")}
                            className="w-full text-left px-4 py-3 flex items-center justify-between gap-2 hover:bg-slate-50/80 transition-colors"
                          >
                            <span className="font-semibold text-slate-800">
                              {psychologicalResults.cognitive.title} — {psychologicalResults.cognitive.level}
                            </span>
                            <Chevron open={psychResultPanel === "cognitive"} />
                          </button>
                          {psychResultPanel === "cognitive" && (
                            <div className="px-4 pb-4 pt-0 border-t border-[var(--border)] space-y-4">
                              {psychologicalResults.cognitive.zones.map((zone) => (
                                <div key={zone.name}>
                                  <div className="font-medium text-slate-700 text-sm mb-2">{zone.name}</div>
                                  <ul className="space-y-1 text-sm">
                                    {zone.items.map((item) => (
                                      <li key={item.name} className="flex justify-between gap-4 text-slate-600">
                                        <span>{item.name}</span>
                                        <span className="shrink-0 font-medium text-slate-800">{item.value}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                        {/* Panel: Personality and behavioral capabilities */}
                        <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-white)] overflow-hidden">
                          <button
                            type="button"
                            onClick={() => setPsychResultPanel(psychResultPanel === "personal" ? null : "personal")}
                            className="w-full text-left px-4 py-3 flex items-center justify-between gap-2 hover:bg-slate-50/80 transition-colors"
                          >
                            <span className="font-semibold text-slate-800">
                              {psychologicalResults.personal.title} — {psychologicalResults.personal.level}
                            </span>
                            <Chevron open={psychResultPanel === "personal"} />
                          </button>
                          {psychResultPanel === "personal" && (
                            <div className="px-4 pb-4 pt-0 border-t border-[var(--border)] space-y-4">
                              {psychologicalResults.personal.zones.map((zone) => (
                                <div key={zone.name}>
                                  <div className="font-medium text-slate-700 text-sm mb-2">{zone.name}</div>
                                  <ul className="space-y-1 text-sm">
                                    {zone.items.map((item) => (
                                      <li key={item.name} className="flex justify-between gap-4 text-slate-600">
                                        <span>{item.name}</span>
                                        <span className="shrink-0 font-medium text-slate-800">{item.value}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Approvals: 15 valid, 3 expiring */}
              <div>
                <button
                  type="button"
                  onClick={() => setAllowancesOpen(!allowancesOpen)}
                  className="w-full text-left flex items-center justify-between gap-2 py-2 px-3 rounded-lg bg-[var(--bg-white)] border border-[var(--border)] hover:border-[var(--accent)]"
                >
                  <span className="font-medium text-slate-800">Approvals</span>
                  <span className="flex items-center gap-2">
                    <span className="text-[var(--accent)] font-semibold">15</span>
                    <span className="text-slate-400">/</span>
                    <span className="text-[var(--risk-orange)] font-semibold">3</span>
                  </span>
                  <Chevron open={allowancesOpen} />
                </button>
                {allowancesOpen && (
                  <div className="mt-2 space-y-3 text-sm">
                    <div>
                      <p className="text-slate-500 font-medium mb-1">
                        Valid for more than 1 year - <span className="text-[var(--accent)]">15</span>
                      </p>
                      <ul className="space-y-1 pl-2">
                        {allowancesValid.map((a) => (
                          <li key={a.name} className="text-slate-700 flex justify-between gap-2">
                            <span>{a.name}</span>
                            <span className="text-[var(--accent)] shrink-0">{a.until}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="text-slate-500 font-medium mb-1">
                        Expiring within next 12 months - <span className="text-[var(--risk-orange)]">3</span>
                      </p>
                      <ul className="space-y-1 pl-2">
                        {allowancesExpiring.map((a) => (
                          <li key={a.name} className="text-slate-700 flex justify-between gap-2">
                            <span>{a.name}</span>
                            <span className="text-[var(--risk-orange)] shrink-0">{a.until}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>

              {/* History */}
              <div>
                <button
                  type="button"
                  onClick={() => setHistoryOpen(!historyOpen)}
                  className="w-full text-left flex items-center justify-between gap-2 py-2 px-3 rounded-lg bg-[var(--bg-white)] border border-[var(--border)] hover:border-[var(--accent)]"
                >
                  <span className="font-medium text-slate-800">History</span>
                  <span className="text-slate-600 font-medium">7,4</span>
                  <Chevron open={historyOpen} />
                </button>
                {historyOpen && (
                  <ul className="mt-2 space-y-2 text-sm">
                    {careerHistory.map((h) => (
                      <li key={h.role} className="flex flex-wrap items-baseline gap-2 pl-2 border-l-2 border-[var(--border)]">
                        <span className="text-slate-500">{h.period}</span>
                        <span className="font-medium text-slate-800">{h.role}</span>
                        <span className="text-slate-500">({h.duration})</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </CardBody>
          )}
        </Card>

        {/* Professional reliability trajectory with charts */}
        <Card className="mt-2">
          <button
            type="button"
            onClick={() => setOpenId(openId === "trajectory" ? null : "trajectory")}
            className="w-full text-left px-6 py-4 flex items-center justify-between gap-2 hover:bg-slate-50/50 transition-colors rounded-t-xl"
          >
            <span className="font-semibold text-slate-800">Professional Reliability Trajectory</span>
            <Chevron open={openId === "trajectory"} />
          </button>
          {openId === "trajectory" && (
            <CardBody className="pt-0 border-t border-[var(--border)] space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-sm font-semibold text-slate-700 mb-2">Radar: Incidents and Root Causes</h3>
                  <RadarChart />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-700 mb-2">Training Analytics: Success Rate % (programs, certification, approvals)</h3>
                  <TrainingBarChart />
                </div>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-sm font-semibold text-slate-700 mb-2">Professional Reliability Trend (7 years 4 months)</h3>
                  <TrendChart />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-700 mb-2">Audio: Recording Health Status</h3>
                  <AudioStateChart />
                </div>
              </div>
              <TrajectoryConclusion />
            </CardBody>
          )}
        </Card>

        {/* Development opportunities */}
        <div className="space-y-2 mt-2">
          {expandableSections.map((s) => {
            const isOpen = openId === s.id;
            return (
              <Card key={s.id}>
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : s.id)}
                  className="w-full text-left px-6 py-4 flex items-center justify-between gap-2 hover:bg-slate-50/50 transition-colors rounded-xl"
                >
                  <span className="font-semibold text-slate-800">{s.title}</span>
                  <Chevron open={isOpen} />
                </button>
                {isOpen && (
                  <CardBody className="pt-0 border-t border-[var(--border)]">
                    {s.id === "development" ? (
                      <ul className="text-sm text-slate-600 space-y-4">
                        {developmentRecommendations.map((rec, i) => (
                          <li key={i} className="flex flex-col gap-1 pl-3 border-l-2 border-[var(--accent)]">
                            <span className="font-medium text-slate-700">{rec.source}</span>
                            <span>{rec.text}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      "content" in s && s.content != null ? (
                        <p className="text-sm text-slate-600">{String(s.content)}</p>
                      ) : null
                    )}
                  </CardBody>
                )}
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
