"use client";

import { Fragment, useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Button, Card, CardBody, Input, Badge } from "@/components/ui";

const INCIDENT_TYPES = ["Downtime", "Delay", "Accident", "Damage", "Conflict", "Wrong Decision", "Error", "Other"];
const DEPARTMENTS = [
  "Production", "Quality Control", "Maintenance", "Logistics", "IT Department", "HR", "Finance", "Safety", "Administration", "Sales", "Marketing", "R&D",
  "Flight Operations", "Ground Handling", "Air Traffic Control", "Aircraft Maintenance", "Cargo Operations", "Passenger Services", "Aviation Security", "Flight Dispatch Operations", "Meteorological Service", "Fueling Service", "Dispatch Service", "Transport Planning", "Fleet Management", "Route Planning", "Cargo Handling", "Customs Clearance", "Warehouse Operations", "Driver Operations", "Vehicle Repair and Maintenance", "Fuel Management", "Other",
];
const SYSTEMS = [
  "Air Traffic Control System", "Flight Planning System", "Aircraft Tracking System", "Radio Navigation Aids", "Radar System", "Weather System", "Airport Management System", "Baggage Handling System", "Aviation Fuel Management System", "Flight Operations Control System", "Crew Planning System", "Aircraft Maintenance Planning System", "Departure Control System (DCS)", "Air Cargo Management System", "Ground Handling System", "Transportation Management System (TMS)", "Dispatching System", "Cargo Tracking System", "DMS", "WMS", "TMS", "CRM", "OCC", "Other",
];
const CRITICALITY_LEVELS = [
  "1 - Critical (Complete operational shutdown)", "2 - High (Significant operational impact)", "3 - Medium (Moderate impact)", "4 - Low (Minimal impact)", "5 - Negligible (Cosmetic issues)",
];
const METRICS = [
  "On-time performance (%)", "Flight cancellations (%)", "Flight delays (min)", "Aircraft utilization (%)", "Response time", "Incident frequency", "Procedure compliance", "Crew performance", "Number of aviation incidents", "Ground turnaround time", "Other",
];
const BUSINESS_PROCESSES = [
  "Flight Planning", "Flight Execution", "Crew Planning", "Aircraft Maintenance", "Ground Handling", "Passenger Services", "Baggage Handling", "Air Cargo Handling", "Aviation Fuel Management", "Airport Operations", "Air Traffic Control", "Slot Coordination", "Weather Monitoring", "Flight Safety Management", "Flight Dispatch Operations", "Flight Control", "Technical Maintenance", "Other",
];
const PROGRAMS = [
  "Amadeus (RMS)", "Sabre (RMS)", "Galileo (RMS)", "Worldspan (RMS)", "Altea (Amadeus)", "Navitaire (NCR)", "AIMS (aviation ERP)", "FlightPath (flight operations)", "Skywise (Airbus)", "Boeing Analytics", "CoPilot (employee assistant)", "Wiki", "RCA", "Other",
];
const SHIFTS = [
  "Morning (08:00-16:00)", "Evening (16:00-00:00)", "Night (00:00-08:00)", "Day (09:00-18:00)", "Split Shift", "Flexible Schedule", "Morning", "Day", "Evening", "Night",
];
const AREAS = [
  "Airfield", "Terminal", "Baggage Hall", "Cargo Terminal", "Maintenance Hangar", "Control Tower", "Ground Equipment", "Fuel Facilities", "Catering", "Security Service", "Customs", "Weather Service", "Dispatch Center", "Warehouse", "Office", "Zone 1", "Zone 2", "Other",
];
const OPERATIONS = [
  "Aircraft Arrival", "Aircraft Departure", "Pre-flight Check", "Post-flight Check", "Refueling", "Baggage Loading", "Baggage Unloading", "Passenger Boarding", "Passenger Deplaning", "Operational Flight Planning", "Route Planning", "Pre-flight Preparation", "Landing", "Other",
];
const POSITIONS = [
  "Captain", "First Officer", "Instructor Pilot", "Navigator", "Flight Engineer", "Dispatcher", "Technician", "Lead Flight Attendant", "Flight Attendant", "Ground Operations Specialist", "Refueling Specialist", "Baggage Specialist", "Other",
];
const ROLES = ["Performer", "Controller", "Coordinator", "Other"];
const EMPLOYEES = ["Ivan Ivanov", "Petr Petrov", "Sidor Sidorov", "Aleksey Kozlov", "Dmitry Smirnov", "Vladimir Kuznetsov", "Andrey Popov", "Maksim Sokolov", "Roman Lebedev", "Artem Novikov", "Other"];
const EMPLOYEE_IDS = ["EMP001", "EMP002", "EMP003", "EMP004", "EMP005", "EMP006", "EMP007", "EMP008", "EMP009", "EMP010", "EMP011", "EMP012", "EMP013", "EMP014", "EMP015", "EMP016", "EMP017", "EMP018", "EMP019", "EMP020"];
const POSSIBLE_CAUSES = [
  "Weather Conditions", "Airspace Congestion", "Aircraft Technical Failure", "Crew Error", "Ground Equipment Failure", "Fuel System Issues", "Navigation System Failure", "Communication Failure", "Airport Infrastructure Issues", "Crew Fatigue", "Safety Procedure Violations", "Dispatcher Error", "Insufficient Training", "Lack of Experience", "Fatigue", "Stress", "Distraction", "Poor Communication", "Procedure Violation", "Time Pressure", "Organizational Issues", "Other",
];

type HistoryDetail = {
  providedInfo: { label: string; value: string }[];
  causalRelationships: string[];
  hfComponents: string[];
  costEstimate: { incident: string; annual: string };
  recurrence: { probability: string; deteriorations: string[] };
  riskModels: string[];
  hypotheses: string[];
  measures: string[];
  achievedChanges: string | null;
};

const HISTORY_ROWS: Array<{
  date: string;
  name: string;
  result: string;
  status: string;
  detail: HistoryDetail;
}> = [
  {
    date: "29.02.2024",
    name: "Checklist Sequence Violation",
    result: "Analysis Result",
    status: "Completed",
    detail: {
      providedInfo: [
        { label: "Incident Type", value: "Error" },
        { label: "Date/Time", value: "29.02.2024, 14:30" },
        { label: "Department", value: "Flight Operations" },
        { label: "Description", value: "Checklist items skipped during pre-flight preparation" },
        { label: "Affected Systems", value: "Flight planning system, SOP/checklists" },
        { label: "Metrics", value: "Procedure compliance" },
        { label: "Criticality", value: "2 - High" },
        { label: "Shift", value: "Morning (08:00-16:00)" },
        { label: "Operation", value: "Pre-flight Check" },
        { label: "Related Incidents", value: "INC-2024-012, INC-2024-008" },
      ],
      causalRelationships: [
        "Skipped checklist items -> Incomplete verification -> Airworthiness risk",
        "Distraction during checklist execution -> Reduced focus on critical items",
        "Latent factor: rushing due to aircraft turnaround pressure",
      ],
      hfComponents: ["SOP/checklists and procedural compliance", "Communication: briefings/debriefings", "Competency and training"],
      costEstimate: { incident: "~$45,000 (delay, recheck)", annual: "~$2.1M with 47 recurrences per year" },
      recurrence: {
        probability: "62% under current conditions",
        deteriorations: ["Increase in skipped steps as workload intensifies", "Risk of a severe consequence incident"],
      },
      riskModels: ["Bow-Tie", "Fishbone (Ishikawa)", "FRAM (Functional Resonance Analysis)"],
      hypotheses: [
        "Insufficient checklist training under time pressure",
        "No spotter role during pre-flight check",
      ],
      measures: [
        "Introduce an electronic checklist with critical-item reminders",
        "Implement a mandatory role pair (read/check) during verification",
        "Train teams on time management and prioritization under pressure",
      ],
      achievedChanges: "Electronic checklist launched on 15.03.2024. Skipped items decreased by 34% in the first month.",
    },
  },
  {
    date: "28.02.2024",
    name: "Deviation from Established Procedures",
    result: "Analysis Result",
    status: "Completed",
    detail: {
      providedInfo: [
        { label: "Incident Type", value: "Procedure Violation" },
        { label: "Date/Time", value: "28.02.2024, 11:15" },
        { label: "Department", value: "Ground Handling" },
        { label: "Description", value: "Ramp work performed without an assigned spotter" },
        { label: "Area", value: "Airfield" },
        { label: "Operation", value: "Refueling" },
        { label: "Criticality", value: "3 - Medium" },
        { label: "Related Incidents", value: "INC-2024-015" },
      ],
      causalRelationships: [
        "No spotter -> Reduced hazard awareness -> Near-collision",
        "Latent factor: staff shortage on evening shift",
      ],
      hfComponents: ["Work planning, JSA/TRA, and Permit-to-Work", "Leadership and safety culture", "Contractor management"],
      costEstimate: { incident: "~$12,000", annual: "~$580,000 across 48 similar deviations" },
      recurrence: {
        probability: "48%",
        deteriorations: ["Severity increases when combined with other factors (weather, fatigue)"],
      },
      riskModels: ["Bow-Tie", "5 Whys"],
      hypotheses: [
        "Staff shortages drive procedural shortcuts",
        "Low awareness of risks from reducing the spotter role",
      ],
      measures: [
        "Strengthen Permit-to-Work compliance control",
        "Run briefings on the 'never work without a spotter' safety culture",
      ],
      achievedChanges: null,
    },
  },
  {
    date: "27.02.2024",
    name: "Incorrect Crew Actions",
    result: "Analysis Result",
    status: "Completed",
    detail: {
      providedInfo: [
        { label: "Incident Type", value: "Crew Error" },
        { label: "Date/Time", value: "27.02.2024, 06:45" },
        { label: "Department", value: "Flight Operations" },
        { label: "Description", value: "Weight entry error in FMS" },
        { label: "Shift", value: "Night (00:00-08:00)" },
        { label: "Positions", value: "Captain, First Officer" },
        { label: "Criticality", value: "2 - High" },
        { label: "Business Process", value: "Pre-flight Preparation" },
      ],
      causalRelationships: [
        "Night-shift fatigue -> Reduced attention -> Input error",
        "Insufficient cross-check -> Wrong value not detected",
        "Latent factor: high crew workload in prior days",
      ],
      hfComponents: ["Fatigue and roster management (FRMS)", "Communication: briefings/debriefings", "SOP/checklists"],
      costEstimate: { incident: "~$85,000 (recalculation, departure delay)", annual: "~$1.5M" },
      recurrence: {
        probability: "55%",
        deteriorations: ["Risk of exceeding center-of-gravity limits on recurrence", "Unacceptable structural load"],
      },
      riskModels: ["HFACS", "FRAM", "Bow-Tie"],
      hypotheses: [
        "FRMS limit violations increase error risk on night shifts",
        "Cross-check procedure is not consistently followed under time pressure",
      ],
      measures: [
        "Audit FRMS compliance and fatigue limits",
        "Strengthen weight-and-balance verification (dual entry)",
      ],
      achievedChanges: "No information about implemented changes.",
    },
  },
  {
    date: "26.02.2024",
    name: "Flight SY-2407 Delay",
    result: "Analysis Result",
    status: "Completed",
    detail: {
      providedInfo: [
        { label: "Incident Type", value: "Delay" },
        { label: "Date/Time", value: "26.02.2024, 09:07" },
        { label: "Department", value: "Flight Dispatch Operations" },
        { label: "Description", value: "3h 15m delay, Varyazisk -> Solnechsk" },
        { label: "Metrics", value: "Flight delays (min)" },
        { label: "Criticality", value: "2 - High" },
        { label: "Shift", value: "Morning" },
        { label: "Related Incidents", value: "INC-2024-003, INC-2024-009, INC-2024-011" },
      ],
      causalRelationships: [
        "ATC staffing shortage <-> Communication delays (r=0.84)",
        "Crew fatigue <-> Procedural errors (r=0.76)",
        "Latent factor: weather conditions and de-icing slot scarcity",
      ],
      hfComponents: ["Fatigue management (FRMS)", "Communications", "Work Planning", "Ground services SLA"],
      costEstimate: { incident: "~$320,000 (compensation, fuel, slots)", annual: "~$8.5M with 27 similar delays" },
      recurrence: {
        probability: "72% during de-icing season",
        deteriorations: ["Crew overtime risk", "Slot loss", "NPS decline"],
      },
      riskModels: ["Bow-Tie", "Fishbone", "Correlation Analysis"],
      hypotheses: [
        "Combined effect: ATC + weather + de-icing creates a delay cascade",
        "Insufficient advance planning for adverse weather",
      ],
      measures: [
        "Increase ATC staffing during peak periods",
        "Implement staff stress monitoring",
        "Optimize de-icing queue and slot-swap handling",
      ],
      achievedChanges: "Approved: +2 ATC staff per shift from 01.04.2024. Pilot stress monitoring has started.",
    },
  },
  {
    date: "25.02.2024",
    name: "Check-in and Loading Desynchronization",
    result: "Analysis Result",
    status: "Completed",
    detail: {
      providedInfo: [
        { label: "Incident Type", value: "Downtime" },
        { label: "Date/Time", value: "25.02.2024, 16:22" },
        { label: "Department", value: "Baggage Handling" },
        { label: "Description", value: "Mismatch between DCS and baggage loading system data" },
        { label: "Affected Systems", value: "DCS, Baggage Handling System, Altea" },
        { label: "Business Process", value: "Baggage Handling" },
        { label: "Criticality", value: "3 - Medium" },
        { label: "Area", value: "Baggage Hall" },
      ],
      causalRelationships: [
        "Delayed DCS updates -> Incorrect loading data -> Duplicate checks",
        "Latent factor: low reliability of system integrations",
      ],
      hfComponents: ["Data quality", "Cross-team communication", "Change management (integrations)"],
      costEstimate: { incident: "~$18,000", annual: "~$720,000" },
      recurrence: {
        probability: "40%",
        deteriorations: ["Risk of baggage being sent to the wrong flight as failures scale"],
      },
      riskModels: ["STPA", "Fishbone"],
      hypotheses: [
        "DCS interface: baggage sync fails under high load",
        "Insufficient training for manual input during outages",
      ],
      measures: [
        "Audit DCS and baggage system integration",
        "Manual reconciliation process for mismatches",
      ],
      achievedChanges: "No information about implemented changes.",
    },
  },
];

const ASSESSMENT_CATEGORIES = [
  "Maintenance and inspections",
  "Workstation ergonomics",
  "Signal monitoring and management",
  "Emergency preparedness and drills",
  "Audits/inspections and ISO/SMS compliance",
  "Data quality",
  "Change management",
  "Competencies, training, and simulators",
  "SOP/checklists and procedural compliance",
  "Leadership, safety rituals, and learning culture",
  "Communication: briefings/debriefings",
  "Work planning, JSA/TRA, and Permit-to-Work",
  "Shift handovers and transitions",
  "RCA/CAPA workflow",
  "Event reporting and Just Culture",
  "Fatigue and roster management (FRMS)",
  "Contractor and permit management",
];
const ASSESSMENT_DATA = [
  { reform: 3, significant: 21, minor: 52, none: 22 },
  { reform: 8, significant: 28, minor: 45, none: 17 },
  { reform: 5, significant: 25, minor: 50, none: 18 },
  { reform: 12, significant: 35, minor: 40, none: 11 },
  { reform: 7, significant: 30, minor: 48, none: 13 },
  { reform: 15, significant: 40, minor: 35, none: 8 },
  { reform: 10, significant: 32, minor: 42, none: 14 },
  { reform: 18, significant: 38, minor: 32, none: 10 },
  { reform: 14, significant: 42, minor: 35, none: 7 },
  { reform: 9, significant: 33, minor: 45, none: 11 },
  { reform: 11, significant: 36, minor: 40, none: 12 },
  { reform: 6, significant: 28, minor: 52, none: 12 },
  { reform: 16, significant: 40, minor: 32, none: 10 },
  { reform: 20, significant: 45, minor: 25, none: 8 },
  { reform: 22, significant: 38, minor: 28, none: 10 },
  { reform: 54, significant: 32, minor: 11, none: 2 },
  { reform: 30, significant: 40, minor: 20, none: 10 },
];

export default function RCAPage() {
  const [openSearch, setOpenSearch] = useState(false);
  const [openResults, setOpenResults] = useState(false);
  const [openHistory, setOpenHistory] = useState(false);
  const [expandedHistoryId, setExpandedHistoryId] = useState<number | null>(null);
  const [tags, setTags] = useState<string[]>([]);
  const [personnelRows, setPersonnelRows] = useState([{ position: "", role: "" }]);
  const [relatedRows, setRelatedRows] = useState([{ number: "", date: "" }]);
  const [files, setFiles] = useState<File[]>([]);
  const [analysisRun, setAnalysisRun] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (analysisRun && resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [analysisRun]);

  const removeTag = (t: string) => setTags((p) => p.filter((x) => x !== t));
  const addPersonnel = () => setPersonnelRows((p) => [...p, { position: "", role: "" }]);
  const addRelated = () => setRelatedRows((p) => [...p, { number: "", date: "" }]);
  const runAnalysis = () => {
    setAnalysisRun(true);
  };

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-slate-800">RCA - Root Cause Analysis</h1>

      {/* Panel: Causal relationship discovery */}
      <Card>
        <button
          type="button"
          onClick={() => setOpenSearch((v) => !v)}
          className="w-full text-left px-6 py-4 flex items-center justify-between gap-2 hover:bg-slate-50/50 transition-colors rounded-t-xl"
        >
          <span className="font-semibold text-slate-800">Causal Relationship Discovery</span>
          <span className={`shrink-0 text-slate-500 transition-transform ${openSearch ? "rotate-180" : ""}`}>▼</span>
        </button>
        {openSearch && (
          <CardBody className="pt-0 border-t border-[var(--border)]">
            <p className="text-slate-600 text-sm mb-4">
              Provide the details below to run analysis and build causal links. Helpful inputs include shifts, workload, instruction availability, escalation patterns, employee profiles, and historical task data.
            </p>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Incident description */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-slate-700">Incident Description</h3>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Incident Type</label>
                  <select className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[var(--accent)]">
                    <option value="">Select a type</option>
                    {INCIDENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
                    <input type="date" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[var(--accent)]" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Time</label>
                    <input type="time" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[var(--accent)]" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Department</label>
                  <select className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[var(--accent)]">
                    <option value="">Select a department</option>
                    {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Problem Description</label>
                  <textarea placeholder="Detailed incident description..." rows={3} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[var(--accent)] resize-y" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Affected Systems</label>
                  <div className="flex flex-wrap items-center gap-1 border border-slate-300 rounded-lg px-2 py-1.5 min-h-[40px]">
                    {tags.map((t) => (
                      <span key={t} className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 text-xs px-2 py-0.5 rounded">
                        {t}
                        <button type="button" onClick={() => removeTag(t)} className="text-slate-400 hover:text-slate-600">×</button>
                      </span>
                    ))}
                    <select value="" onChange={(e) => { const v = e.target.value; if (v) setTags((p) => [...p, v]); }} className="border-0 py-1 text-sm focus:ring-0 flex-1 min-w-[80px]">
                      <option value="">Add...</option>
                      {SYSTEMS.filter((s) => !tags.includes(s)).map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Metrics</label>
                    <select className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[var(--accent)]">
                      <option value="">Select a metric</option>
                      {METRICS.map((m) => <option key={m} value={m}>{m}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Criticality</label>
                    <select className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[var(--accent)]">
                      <option value="">Select a criticality level</option>
                      {CRITICALITY_LEVELS.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Incident File</label>
                  <label htmlFor="rca-incident-file" className="block cursor-pointer">
                    <span className="inline-block px-3 py-2 rounded-lg text-sm font-medium bg-[var(--accent)] text-white hover:opacity-90">Choose file</span>
                  </label>
                  <input id="rca-incident-file" type="file" multiple accept=".pdf,.doc,.docx,.csv,.json,.xml,.txt,.jpg,.png" onChange={(e) => e.target.files?.length && setFiles((p) => [...p, ...Array.from(e.target.files!)])} className="hidden" />
                  {files.length === 0 ? <p className="mt-1 text-xs text-slate-500">No files selected</p> : <ul className="mt-1 text-xs text-slate-500">{files.map((f, i) => <li key={i}>{f.name}</li>)}</ul>}
                </div>
              </div>

              {/* Detailed information, operational indicators, personnel, related incidents */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-slate-700">Detailed Information</h3>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Business Processes</label>
                  <select className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[var(--accent)]">
                    <option value="">Select business processes</option>
                    {BUSINESS_PROCESSES.map((b) => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Information Lookup</label>
                  <select className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[var(--accent)]">
                    <option value="">Select a program</option>
                    {PROGRAMS.map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>

                <h3 className="text-sm font-semibold text-slate-700 pt-2">Operational Indicators</h3>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-0.5">Department</label>
                    <select className="w-full border border-slate-300 rounded-lg px-2 py-1.5 text-sm">
                      <option value="">Select</option>
                      {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-0.5">Shift</label>
                    <select className="w-full border border-slate-300 rounded-lg px-2 py-1.5 text-sm">
                      <option value="">Select a shift</option>
                      {SHIFTS.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-0.5">Operational Area</label>
                    <select className="w-full border border-slate-300 rounded-lg px-2 py-1.5 text-sm">
                      <option value="">Select an area</option>
                      {AREAS.map((a) => <option key={a} value={a}>{a}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-0.5">Operation</label>
                    <select className="w-full border border-slate-300 rounded-lg px-2 py-1.5 text-sm">
                      <option value="">Select an operation</option>
                      {OPERATIONS.map((o) => <option key={o} value={o}>{o}</option>)}
                    </select>
                  </div>
                </div>

                <h3 className="text-sm font-semibold text-slate-700 pt-2">Personnel Data</h3>
                <div className="grid grid-cols-1 gap-2 mb-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-0.5">Full Name</label>
                    <select className="w-full border border-slate-300 rounded-lg px-2 py-1.5 text-sm">
                      <option value="">Select an employee</option>
                      {EMPLOYEES.map((e) => <option key={e} value={e}>{e}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-0.5">ID Number</label>
                    <select className="w-full border border-slate-300 rounded-lg px-2 py-1.5 text-sm">
                      <option value="">Select an ID</option>
                      {EMPLOYEE_IDS.map((id) => <option key={id} value={id}>{id}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-0.5">Possible Causes</label>
                    <select className="w-full border border-slate-300 rounded-lg px-2 py-1.5 text-sm">
                      <option value="">Select a cause</option>
                      {POSSIBLE_CAUSES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
                {personnelRows.map((row, i) => (
                  <div key={i} className="flex gap-2 items-end">
                    <div className="flex-1">
                      <label className="block text-xs font-medium text-slate-600 mb-0.5">Position</label>
                      <select className="w-full border border-slate-300 rounded-lg px-2 py-1.5 text-sm">
                        <option value="">Select</option>
                        {POSITIONS.map((pos) => <option key={pos} value={pos}>{pos}</option>)}
                      </select>
                    </div>
                    <div className="flex-1">
                      <label className="block text-xs font-medium text-slate-600 mb-0.5">Role in Process</label>
                      <select className="w-full border border-slate-300 rounded-lg px-2 py-1.5 text-sm">
                        <option value="">Select</option>
                        {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                      </select>
                    </div>
                    {i === personnelRows.length - 1 && (
                      <button type="button" onClick={addPersonnel} className="shrink-0 w-8 h-8 rounded-full bg-[var(--accent)] text-white flex items-center justify-center text-lg leading-none" aria-label="Add">+</button>
                    )}
                  </div>
                ))}

                <h3 className="text-sm font-semibold text-slate-700 pt-2">Related Incidents</h3>
                {relatedRows.map((row, i) => (
                  <div key={i} className="flex gap-2 items-end">
                    <div className="flex-1">
                      <label className="block text-xs font-medium text-slate-600 mb-0.5">Number</label>
                      <input type="text" placeholder="Enter" className="w-full border border-slate-300 rounded-lg px-2 py-1.5 text-sm" />
                    </div>
                    <div className="flex-1">
                      <label className="block text-xs font-medium text-slate-600 mb-0.5">Date</label>
                      <input type="date" className="w-full border border-slate-300 rounded-lg px-2 py-1.5 text-sm" />
                    </div>
                    {i === relatedRows.length - 1 && (
                      <button type="button" onClick={addRelated} className="shrink-0 w-8 h-8 rounded-full bg-[var(--accent)] text-white flex items-center justify-center text-lg leading-none" aria-label="Add">+</button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6">
              <label className="block text-sm font-medium text-slate-700 mb-2">Data Upload</label>
              <label className="flex flex-col items-center justify-center w-full min-h-[120px] border-2 border-dashed border-slate-300 rounded-lg cursor-pointer hover:bg-slate-50 transition-colors py-6 px-4">
                <span className="text-slate-500 text-sm text-center">Drag files here or click to select</span>
                <span className="text-slate-400 text-xs mt-1">Supported: jpg, csv, json, xml, txt, log</span>
                <input type="file" multiple accept=".jpg,.jpeg,.csv,.json,.xml,.txt,.log" className="hidden" onChange={(e) => e.target.files?.length && setFiles((p) => [...p, ...Array.from(e.target.files!)])} />
              </label>
            </div>

            {/* Result appears after clicking "Run Analysis" and scrolls into view */}
            {analysisRun && (
              <div ref={resultRef} className="mt-6 pt-6 border-t border-[var(--border)] space-y-4">
                <h3 className="text-base font-semibold text-slate-800">Result</h3>
                <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 space-y-4 text-sm">
                  <div>
                    <p className="font-medium text-slate-700 mb-1">AI Real-time Analysis</p>
                    <p className="text-slate-600">Detected correlation: ATC staffing shortage ↔ communication delays (r = 0.84) | crew fatigue ↔ procedural errors (r = 0.76)</p>
                  </div>
                  <div>
                    <p className="font-medium text-slate-700 mb-1">Log Anomaly</p>
                    <p className="text-slate-600">Critical dispatcher shortage (-30%), increased crew response time (+65%), and service coordination failures</p>
                  </div>
                  <div>
                    <p className="font-medium text-slate-700 mb-1">Similar Incidents</p>
                    <p className="text-slate-600">Found 12 similar human-factor cases at Varyazisk and Solnechsk airports over 6 months</p>
                  </div>
                  <div>
                    <p className="font-medium text-slate-700 mb-1">Human Factor Analysis</p>
                    <p className="text-slate-600">Staff stress level: HIGH | Communication effectiveness: REDUCED | Procedure compliance: 78% (target 95%)</p>
                  </div>
                  <div>
                    <p className="font-medium text-slate-700 mb-1">Key Findings</p>
                    <ul className="list-disc list-inside text-slate-600 space-y-0.5">
                      <li>Human factors are dominant in 78% of critical delay cases</li>
                      <li>Staff stress level significantly impacts cross-team coordination quality</li>
                      <li>Crew fatigue directly correlates with procedural errors during operations</li>
                      <li>ATC staffing shortages are a critical driver of communication delays</li>
                    </ul>
                  </div>
                  <div>
                    <p className="font-medium text-slate-700 mb-1">Monitoring Recommendations</p>
                    <ul className="list-disc list-inside text-slate-600 space-y-0.5">
                      <li>Build a system to assess communication quality across teams</li>
                      <li>Implement crew response-time tracking for critical situations</li>
                      <li>Set up automatic alerts when ATC staffing shortage exceeds 20%</li>
                      <li>Introduce a real-time staff stress monitoring system</li>
                    </ul>
                  </div>
                  <div className="pt-2 border-t border-slate-200">
                    <p className="font-medium text-slate-700 mb-1">Delay Report (Simulation)</p>
                    <p className="text-slate-600">Flight SY-2407, Varyazisk to Solnechsk, 09.07.2025. Delay: 3h 15m. Root cause: combined factors (ATC staffing shortage, crew fatigue, communication failures). Recommendations: increase ATC staffing, deploy stress monitoring, optimize shifts.</p>
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-3 mt-6 pt-4 border-t border-[var(--border)]">
              <Button onClick={runAnalysis}>Run Analysis</Button>
              <Button variant="secondary" onClick={() => { setFiles([]); setTags([]); setAnalysisRun(false); }}>Clear</Button>
            </div>
          </CardBody>
        )}
      </Card>

      {/* Panel: Results - analytics, Bow-Tie, change assessment, Fishbone */}
      <Card id="results">
        <button
          type="button"
          onClick={() => setOpenResults((v) => !v)}
          className="w-full text-left px-6 py-4 flex items-center justify-between gap-2 hover:bg-slate-50/50 transition-colors rounded-t-xl"
        >
          <span className="font-semibold text-slate-800">Results</span>
          <span className={`shrink-0 text-slate-500 transition-transform ${openResults ? "rotate-180" : ""}`}>▼</span>
        </button>
        {openResults && (
          <CardBody className="pt-0 border-t border-[var(--border)] space-y-6">
            <h3 className="text-base font-semibold text-slate-800">Incident Report #BBB</h3>
            <p className="text-sm text-slate-600">Human Factor · Root Cause · Recommendations</p>

            {/* Bow-Tie: Acceptable/Controlled on left, central event, Controlled/Unacceptable on right */}
            <div className="rounded-lg border-2 border-slate-200 bg-slate-50/50 p-4 overflow-x-auto">
              <h4 className="text-sm font-semibold text-slate-700 mb-3">Bow-Tie Diagram</h4>
              <div className="flex items-stretch gap-2 min-w-[800px]">
                <div className="flex-1 flex flex-col gap-2">
                  <div className="flex gap-2 text-xs font-medium text-slate-600">
                    <span>Acceptable</span>
                    <span>Controlled</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <span className="px-2 py-1 rounded bg-emerald-700 text-white text-xs">Reserve slot or "ready-for-release" start in weather windows</span>
                    <span className="px-2 py-1 rounded bg-emerald-600 text-white text-xs">Sufficient de-icing fluid reserves</span>
                    <span className="px-2 py-1 rounded bg-emerald-600 text-white text-xs">De-icing queue</span>
                    <span className="px-2 py-1 rounded bg-emerald-600 text-white text-xs">Checklist cross-check</span>
                    <span className="px-2 py-1 rounded bg-emerald-600 text-white text-xs">Late arrival of stairs/technicians</span>
                    <span className="px-2 py-1 rounded bg-emerald-600 text-white text-xs">Ground services SLA</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    <span className="px-2 py-1 rounded bg-amber-200 text-amber-900 text-xs">Adverse weather / de-icing on apron and aircraft</span>
                    <span className="px-2 py-1 rounded bg-amber-200 text-amber-900 text-xs">Ground services SLA</span>
                  </div>
                </div>
                <div className="shrink-0 flex items-center">
                  <div className="px-4 py-3 rounded-lg border-2 border-emerald-500 bg-amber-200 text-amber-900 font-semibold text-sm text-center whitespace-nowrap">
                    Departure delay &gt;30 min
                  </div>
                </div>
                <div className="flex-1 flex flex-col gap-2 text-right">
                  <div className="flex gap-2 text-xs font-medium text-slate-600 justify-end">
                    <span>Controlled</span>
                    <span>Unacceptable</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 justify-end">
                    <span className="px-2 py-1 rounded bg-amber-200 text-amber-900 text-xs">Taxi prioritization / slot-swap</span>
                    <span className="px-2 py-1 rounded bg-amber-200 text-amber-900 text-xs">Passenger/crew communication</span>
                    <span className="px-2 py-1 rounded bg-amber-200 text-amber-900 text-xs">Update teams and rebalance shifts</span>
                    <span className="px-2 py-1 rounded bg-amber-200 text-amber-900 text-xs">Reset roster plan, rebalance shifts</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 justify-end mt-1">
                    <span className="px-2 py-1 rounded bg-red-600 text-white text-xs">Penalties or slot-loss risk</span>
                    <span className="px-2 py-1 rounded bg-red-600 text-white text-xs">Missed connections</span>
                    <span className="px-2 py-1 rounded bg-red-600 text-white text-xs">Crew overtime beyond limits. Reserve crew required</span>
                    <span className="px-2 py-1 rounded bg-red-600 text-white text-xs">Passenger NPS decline</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Change necessity assessment - full category set + legend */}
            <div className="rounded-lg border border-slate-200 p-4 overflow-x-auto">
              <h4 className="text-sm font-semibold text-slate-700 mb-3">Change Necessity Assessment</h4>
              <div className="flex gap-3 mb-3 flex-wrap text-xs">
                <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-slate-600 shrink-0" /> Needs reform</span>
                <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-slate-400 shrink-0" /> Major changes needed</span>
                <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-emerald-300 shrink-0" /> Minor adjustment needed</span>
                <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-emerald-600 shrink-0" /> No changes needed</span>
              </div>
              <div className="space-y-2 min-w-[600px]">
                {ASSESSMENT_CATEGORIES.map((cat, i) => {
                  const d = ASSESSMENT_DATA[i];
                  const total = d.reform + d.significant + d.minor + d.none;
                  return (
                    <div key={i} className="flex items-center gap-3">
                      <span className="w-56 text-xs text-slate-700 shrink-0 truncate" title={cat}>{cat}</span>
                      <div className="flex-1 h-6 flex rounded overflow-hidden bg-slate-100 min-w-[200px]">
                        {d.reform > 0 && <div className="bg-slate-600 flex items-center justify-center text-[10px] text-white font-medium" style={{ width: `${(d.reform / total) * 100}%`, minWidth: d.reform > 0 ? "18px" : 0 }} title={`Reform ${d.reform}%`}>{d.reform}</div>}
                        {d.significant > 0 && <div className="bg-slate-400 flex items-center justify-center text-[10px] text-white" style={{ width: `${(d.significant / total) * 100}%`, minWidth: d.significant > 0 ? "18px" : 0 }}>{d.significant}</div>}
                        {d.minor > 0 && <div className="bg-emerald-300 flex items-center justify-center text-[10px] text-slate-800" style={{ width: `${(d.minor / total) * 100}%`, minWidth: d.minor > 0 ? "18px" : 0 }}>{d.minor}</div>}
                        {d.none > 0 && <div className="bg-emerald-600 flex items-center justify-center text-[10px] text-white" style={{ width: `${(d.none / total) * 100}%`, minWidth: d.none > 0 ? "18px" : 0 }}>{d.none}</div>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Fishbone (Ishikawa): spine + 6 branches with sub-causes */}
            <div className="rounded-lg border border-slate-200 p-4 overflow-x-auto">
              <h4 className="text-sm font-semibold text-slate-700 mb-3">Incident Causal Chain (Fishbone)</h4>
              <div className="relative min-w-[920px] flex flex-col gap-0" style={{ height: 320 }}>
                {/* Top row: 3 branches */}
                <div className="flex justify-between gap-2 px-2" style={{ height: 120 }}>
                  {[
                    { label: "Environment", items: ["poor lighting", "adverse weather conditions", "slippery surface"] },
                    { label: "Materials", items: ["insufficient cones", "missing barriers"] },
                    { label: "Process", items: ["no designated pedestrian windows", "no spotter roles", "operations during peak windows"] },
                  ].map((b, i) => (
                    <div key={i} className="flex flex-col items-center flex-1 max-w-[220px]">
                      <div className="rounded border border-slate-300 bg-white px-2 py-1.5 shadow-sm w-full">
                        <p className="font-semibold text-slate-700 text-xs text-center">{b.label}</p>
                        <ul className="text-[10px] text-slate-600 mt-0.5 space-y-0.5 list-disc list-inside">
                          {b.items.map((item, j) => (
                            <li key={j}>{item}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="w-0.5 flex-1 bg-slate-500 min-h-[20px]" style={{ transform: "rotate(-20deg)", transformOrigin: "top center" }} />
                    </div>
                  ))}
                </div>
                {/* Spine + Causes label + Effect */}
                <div className="flex items-center gap-2 px-0 flex-shrink-0 h-8">
                  <span className="text-[10px] text-slate-500 w-12 shrink-0">Causes</span>
                  <div className="flex-1 h-0.5 bg-slate-500" />
                  <div className="px-3 py-1.5 rounded bg-slate-700 text-white text-xs font-semibold shrink-0">Near-collision / strike</div>
                </div>
                {/* Bottom row: 3 branches */}
                <div className="flex justify-between gap-2 px-2 flex-1 min-h-[120px]">
                  {[
                    { label: "People", items: ["rushing due to SLA pressure", "language/communication in mixed crews"] },
                    { label: "Software", items: ["no geo-alerts on warehouse map"] },
                    { label: "Machines", items: ["non-functional audible alarms", "worn brakes"] },
                  ].map((b, i) => (
                    <div key={i} className="flex flex-col items-center flex-1 max-w-[220px]">
                      <div className="w-0.5 flex-1 bg-slate-500 min-h-[20px] shrink-0" style={{ transform: "rotate(20deg)", transformOrigin: "bottom center" }} />
                      <div className="rounded border border-slate-300 bg-white px-2 py-1.5 shadow-sm w-full mt-1">
                        <p className="font-semibold text-slate-700 text-xs text-center">{b.label}</p>
                        <ul className="text-[10px] text-slate-600 mt-0.5 space-y-0.5 list-disc list-inside">
                          {b.items.map((item, j) => (
                            <li key={j}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-500">
              For a full report, run analysis in the "Causal Relationship Discovery" block and generate a report from incident data.
            </p>
          </CardBody>
        )}
      </Card>

      {/* Panel: History */}
      <Card>
        <button
          type="button"
          onClick={() => setOpenHistory((v) => !v)}
          className="w-full text-left px-6 py-4 flex items-center justify-between gap-2 hover:bg-slate-50/50 transition-colors rounded-t-xl"
        >
          <span className="font-semibold text-slate-800">History</span>
          <span className={`shrink-0 text-slate-500 transition-transform ${openHistory ? "rotate-180" : ""}`}>▼</span>
        </button>
        {openHistory && (
          <CardBody className="pt-0 border-t border-[var(--border)]">
            <h3 className="text-sm font-semibold text-slate-700 mb-3">Request History</h3>
            <p className="text-xs text-slate-500 mb-3">Click a row to view analysis details</p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    <th className="text-left p-3 font-medium text-slate-700 w-8" />
                    <th className="text-left p-3 font-medium text-slate-700">Request Date</th>
                    <th className="text-left p-3 font-medium text-slate-700">Incident Name</th>
                    <th className="text-left p-3 font-medium text-slate-700">Result</th>
                    <th className="text-left p-3 font-medium text-slate-700">Status</th>
                    <th className="w-20 p-3" />
                  </tr>
                </thead>
                <tbody>
                  {HISTORY_ROWS.map((row, i) => {
                    const isExpanded = expandedHistoryId === i;
                    return (
                      <Fragment key={i}>
                        <tr
                          key={i}
                          onClick={() => setExpandedHistoryId(isExpanded ? null : i)}
                          className={`border-b border-slate-100 cursor-pointer transition-colors ${isExpanded ? "bg-slate-100" : "hover:bg-slate-50/50"}`}
                        >
                          <td className="p-2">
                            <span className={`inline-block transition-transform ${isExpanded ? "rotate-90" : ""}`}>▶</span>
                          </td>
                          <td className="p-3 text-slate-700">{row.date}</td>
                          <td className="p-3 text-slate-700 font-medium">{row.name}</td>
                          <td className="p-3 text-slate-600">{row.result}</td>
                          <td className="p-3">
                            <Badge variant="default">{row.status}</Badge>
                          </td>
                          <td className="p-2 flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                            <button type="button" className="p-1.5 rounded text-slate-500 hover:bg-slate-200 hover:text-slate-700" title="View">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                            </button>
                            <button type="button" className="p-1.5 rounded text-slate-500 hover:bg-slate-200 hover:text-slate-700" title="Download">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                            </button>
                          </td>
                        </tr>
                        {isExpanded && (
                          <tr key={`${i}-detail`}>
                            <td colSpan={6} className="p-0 bg-slate-50">
                              <div className="p-6 space-y-6 text-sm">
                                <h4 className="font-semibold text-slate-800 text-base">{row.name} — analysis details</h4>

                                <div>
                                  <h5 className="font-medium text-slate-700 mb-2">Provided Information</h5>
                                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-600">
                                    {row.detail.providedInfo.map((item, j) => (
                                      <div key={j} className="flex gap-2">
                                        <dt className="font-medium text-slate-600 shrink-0">{item.label}:</dt>
                                        <dd>{item.value}</dd>
                                      </div>
                                    ))}
                                  </dl>
                                </div>

                                <div>
                                  <h5 className="font-medium text-slate-700 mb-2">Causal Relationships and Latent Factors</h5>
                                  <ul className="list-disc list-inside text-slate-600 space-y-1">
                                    {row.detail.causalRelationships.map((c, j) => (
                                      <li key={j}>{c}</li>
                                    ))}
                                  </ul>
                                </div>

                                <div>
                                  <h5 className="font-medium text-slate-700 mb-2">HF Components Involved in the Incident</h5>
                                  <div className="flex flex-wrap gap-1.5">
                                    {row.detail.hfComponents.map((c, j) => (
                                      <Badge key={j} variant="risk-low">{c}</Badge>
                                    ))}
                                  </div>
                                </div>

                                <div>
                                  <h5 className="font-medium text-slate-700 mb-2">Cost Estimate</h5>
                                  <div className="text-slate-600 space-y-1">
                                    <p><strong>Incident:</strong> {row.detail.costEstimate.incident}</p>
                                    <p><strong>Annual estimate</strong> (if repeated): {row.detail.costEstimate.annual}</p>
                                  </div>
                                </div>

                                <div>
                                  <h5 className="font-medium text-slate-700 mb-2">Recurrence Probability Without Mitigation and Potential Deterioration</h5>
                                  <p className="text-slate-600 mb-1"><strong>Probability:</strong> {row.detail.recurrence.probability}</p>
                                  <ul className="list-disc list-inside text-slate-600">
                                    {row.detail.recurrence.deteriorations.map((d, j) => (
                                      <li key={j}>{d}</li>
                                    ))}
                                  </ul>
                                </div>

                                <div>
                                  <h5 className="font-medium text-slate-700 mb-2">Applied Risk Models</h5>
                                  <div className="flex flex-wrap gap-1.5">
                                    {row.detail.riskModels.map((m, j) => (
                                      <span key={j} className="px-2 py-0.5 rounded bg-slate-200 text-slate-700 text-xs">{m}</span>
                                    ))}
                                  </div>
                                </div>

                                <div>
                                  <h5 className="font-medium text-slate-700 mb-2">Hypotheses for Validation</h5>
                                  <ul className="list-disc list-inside text-slate-600 space-y-1">
                                    {row.detail.hypotheses.map((h, j) => (
                                      <li key={j}>{h}</li>
                                    ))}
                                  </ul>
                                </div>

                                <div>
                                  <h5 className="font-medium text-slate-700 mb-2">Actions to Prevent Recurrence</h5>
                                  <ul className="list-disc list-inside text-slate-600 space-y-1">
                                    {row.detail.measures.map((m, j) => (
                                      <li key={j}>{m}</li>
                                    ))}
                                  </ul>
                                </div>

                                <div>
                                  <h5 className="font-medium text-slate-700 mb-2">Implemented Changes</h5>
                                  <p className={`text-slate-600 ${row.detail.achievedChanges ? "" : "italic text-slate-500"}`}>
                                    {row.detail.achievedChanges ?? "No information about implemented changes."}
                                  </p>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="flex justify-center gap-1 p-2 mt-2">
              {[1, 2].map((n) => (
                <button key={n} type="button" className={`w-8 h-8 rounded text-sm ${n === 1 ? "bg-[var(--accent)] text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>{n}</button>
              ))}
            </div>
          </CardBody>
        )}
      </Card>
    </div>
  );
}
