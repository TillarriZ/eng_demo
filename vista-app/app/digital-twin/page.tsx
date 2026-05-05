"use client";

import { useState } from "react";
import Link from "next/link";
import Card, { CardBody, CardHeader } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import ReliabilityTrendsChart from "@/app/copilot/trends/ReliabilityTrendsChart";
import AnomaliesSignalsSankey from "./AnomaliesSignalsSankey";
import RiskMatrix from "@/components/RiskMatrix";

type Panel = "hf" | "simulator" | "monitor" | null;

// Human Factor optimization parameters (aligned with aviation RMS practices)
const HF_PARAM_OPTIONS = {
  distance: [
    { value: "min", label: "Minimal" },
    { value: "low", label: "Low" },
    { value: "medium", label: "Medium" },
    { value: "high", label: "High" },
  ],
  timeBetweenTasks: [
    { value: "0-5", label: "0–5 min" },
    { value: "5-15", label: "5–15 min" },
    { value: "15-30", label: "15–30 min" },
    { value: "30+", label: "30+ min" },
  ],
  workloadLevel: [
    { value: "low", label: "Low" },
    { value: "medium", label: "Medium" },
    { value: "high", label: "High" },
    { value: "peak", label: "Peak" },
  ],
  crewIntersection: [
    { value: "none", label: "No overlaps" },
    { value: "minimal", label: "Minimal" },
    { value: "moderate", label: "Moderate" },
    { value: "high", label: "Frequent" },
  ],
  compatibility: [
    { value: "strict", label: "Strict (qualification-based)" },
    { value: "preferred", label: "Preferred pairings" },
    { value: "flexible", label: "Flexible" },
    { value: "any", label: "Any" },
  ],
  executionTime: [
    { value: "tight", label: "Tight windows" },
    { value: "normal", label: "Standard" },
    { value: "buffer", label: "With buffer" },
    { value: "flex", label: "Flexible windows" },
  ],
  delays: [
    { value: "none", label: "Ignore" },
    { value: "low", label: "Low risk" },
    { value: "medium", label: "Medium risk" },
    { value: "high", label: "High risk" },
  ],
  resourceAvailability: [
    { value: "current", label: "Current staffing" },
    { value: "with_reserve", label: "Including reserve" },
    { value: "planned", label: "Planned leave/sick days" },
    { value: "min_staff", label: "Minimum staffing" },
  ],
} as const;

const PRIMARY_CRITERIA = [
  { id: "distance", label: "Distance" },
  { id: "timeBetweenTasks", label: "Time Between Tasks" },
  { id: "workloadLevel", label: "Workload Level" },
  { id: "crewIntersection", label: "Crew Overlap" },
  { id: "compatibility", label: "Compatibility" },
  { id: "executionTime", label: "Execution Time" },
  { id: "delays", label: "Delays" },
  { id: "resourceAvailability", label: "Resource Availability" },
] as const;

const SCHEDULE_STATS = [
  { label: "Aircraft Availability", value: "270" },
  { label: "Flights per Day", value: "255" },
  { label: "Terminals", value: "3" },
  { label: "Parking Stands", value: "108" },
  { label: "Coverage", value: "98%" },
] as const;

type GanttTask = {
  startMinute: number;
  durationMinute: number;
  colorClass: string;
  flightNumber: string;
  title: string;
  position: string;
  aircraftService: string;
  abCheck: string;
  flightAssignment: string;
};

const GANTT_WORKER_IDS = ["5001001", "5001002", "88112233", "363893", "4832412", "01099028"] as const;
const GANTT_START_MIN = 0;
const GANTT_END_MIN = 1440;

const GANTT_TASKS_BY_WORKER: Record<string, GanttTask[]> = {
  "5001001": [
    {
      startMinute: 360,
      durationMinute: 240,
      colorClass: "bg-[var(--accent)]",
      flightNumber: "SY-2407",
      title: "4-hour flight duty",
      position: "First Officer",
      aircraftService: "Aircraft prep and route support",
      abCheck: "Briefing-based checks before departure and landing",
      flightAssignment: "Flight assignment: SY-2407, 06:00-10:00",
    },
    {
      startMinute: 840,
      durationMinute: 180,
      colorClass: "bg-red-600",
      flightNumber: "SY-2416",
      title: "3-hour flight duty",
      position: "First Officer",
      aircraftService: "Flight segment and post-flight debrief",
      abCheck: "Security checks before pushback and after arrival",
      flightAssignment: "Flight assignment: SY-2416, 14:00-17:00",
    },
  ],
  "5001002": [
    {
      startMinute: 420,
      durationMinute: 300,
      colorClass: "bg-orange-700",
      flightNumber: "SY-2409",
      title: "5-hour flight duty",
      position: "First Officer",
      aircraftService: "Flight segment with document package control",
      abCheck: "Pre-taxi and in-flight checklist compliance",
      flightAssignment: "Flight assignment: SY-2409, 07:00-12:00",
    },
  ],
  "88112233": [
    {
      startMinute: 390,
      durationMinute: 180,
      colorClass: "bg-[var(--accent)]",
      flightNumber: "SY-2407",
      title: "Cabin service segment",
      position: "Cabin Crew",
      aircraftService: "Passenger service and cabin preparation",
      abCheck: "Cabin safety demonstration and checks",
      flightAssignment: "Flight assignment: SY-2407, 06:30-09:30",
    },
    {
      startMinute: 960,
      durationMinute: 240,
      colorClass: "bg-red-600",
      flightNumber: "SY-2419",
      title: "Evening cabin service segment",
      position: "Cabin Crew",
      aircraftService: "Passenger support on evening departure wave",
      abCheck: "Door and evacuation-procedure checks",
      flightAssignment: "Flight assignment: SY-2419, 16:00-20:00",
    },
  ],
  "363893": [
    {
      startMinute: 360,
      durationMinute: 30,
      colorClass: "bg-slate-900",
      flightNumber: "SY-2405",
      title: "Line maintenance inspection",
      position: "Aircraft Technician",
      aircraftService: "Gear, hatch and external condition check",
      abCheck: "Maintenance zone access and perimeter control",
      flightAssignment: "Task: technical preparation SY-2405",
    },
    {
      startMinute: 555,
      durationMinute: 30,
      colorClass: "bg-orange-700",
      flightNumber: "SY-2411",
      title: "Hydraulic systems inspection",
      position: "Aircraft Technician",
      aircraftService: "Pressure loop and leakage control",
      abCheck: "Procedure registration and safety confirmation",
      flightAssignment: "Task: preparation SY-2411",
    },
    {
      startMinute: 805,
      durationMinute: 25,
      colorClass: "bg-red-600",
      flightNumber: "SY-2419",
      title: "Final technical check",
      position: "Aircraft Technician",
      aircraftService: "Final readiness verification",
      abCheck: "No critical findings confirmation",
      flightAssignment: "Task: close preparation SY-2419",
    },
  ],
  "4832412": [
    {
      startMinute: 360,
      durationMinute: 18,
      colorClass: "bg-red-600",
      flightNumber: "SY-2408",
      title: "Apron perimeter check",
      position: "Aviation Security",
      aircraftService: "Stand and access corridor control",
      abCheck: "Perimeter inspection and clearance validation",
      flightAssignment: "Task: security clearance SY-2408",
    },
    {
      startMinute: 486,
      durationMinute: 18,
      colorClass: "bg-[var(--accent)]",
      flightNumber: "SY-2414",
      title: "Boarding gate check",
      position: "Aviation Security",
      aircraftService: "Boarding process control",
      abCheck: "Document verification and selective screening",
      flightAssignment: "Task: boarding SY-2414",
    },
    {
      startMinute: 747,
      durationMinute: 18,
      colorClass: "bg-[var(--accent)]",
      flightNumber: "SY-2423",
      title: "Final pushback security check",
      position: "Aviation Security",
      aircraftService: "Area control around aircraft before pushback",
      abCheck: "Final security verification",
      flightAssignment: "Task: release SY-2423",
    },
  ],
  "01099028": [
    {
      startMinute: 360,
      durationMinute: 30,
      colorClass: "bg-slate-900",
      flightNumber: "SY-2405",
      title: "Apron preparation for servicing",
      position: "Ground Service Worker",
      aircraftService: "Ground equipment and service zone prep",
      abCheck: "Safe corridor control for vehicles and staff",
      flightAssignment: "Task: ground handling SY-2405",
    },
    {
      startMinute: 525,
      durationMinute: 25,
      colorClass: "bg-[var(--accent)]",
      flightNumber: "SY-2410",
      title: "Tow and stand preparation",
      position: "Ground Service Worker",
      aircraftService: "Tow prep and parking support",
      abCheck: "Apron security and route control",
      flightAssignment: "Task: servicing SY-2410",
    },
    {
      startMinute: 770,
      durationMinute: 30,
      colorClass: "bg-orange-700",
      flightNumber: "SY-2420",
      title: "Evening peak turnaround support",
      position: "Ground Service Worker",
      aircraftService: "Coordination of multiple ground operations",
      abCheck: "Cross-team safe-operation control",
      flightAssignment: "Task: servicing SY-2420",
    },
  ],
};

const IATA_DELAY_CODE_SECTIONS = [
  {
    id: "others",
    title: "Others",
    options: [
      { value: "00_05_OA_INTERNAL", label: "00-05 Airline internal codes" },
      { value: "06_OA", label: "06 (OA) No gate/stand availability due to own airline activity" },
      { value: "09_SG", label: "09 (SG) Scheduled ground time below minimum" },
    ],
  },
  {
    id: "passenger_baggage",
    title: "Passenger and Baggage",
    options: [
      { value: "11_PD", label: "11 (PD) Late check-in after deadline" },
      { value: "12_PL", label: "12 (PL) Congestion in check-in area" },
      { value: "13_PE", label: "13 (PE) Check-in error (PAX/BAG)" },
      { value: "14_PO", label: "14 (PO) Oversales / booking errors" },
      { value: "15_PH", label: "15 (PH) Boarding discrepancies / missing pax" },
      { value: "16_PS", label: "16 (PS) Passenger convenience / VIP / missing personal items" },
      { value: "17_PC", label: "17 (PC) Catering order late/incorrect" },
      { value: "18_PB", label: "18 (PB) Baggage processing" },
      { value: "19_PW", label: "19 (PW) Reduced mobility boarding/deboarding" },
    ],
  },
  {
    id: "cargo_mail",
    title: "Cargo and Mail",
    options: [
      { value: "21_CD", label: "21 (CD) Documentation errors" },
      { value: "22_CP", label: "22 (CP) Late positioning" },
      { value: "23_CC", label: "23 (CC) Late acceptance" },
      { value: "24_CI", label: "24 (CI) Inadequate packing" },
      { value: "25_CO", label: "25 (CO) Oversales / booking errors" },
      { value: "26_CU", label: "26 (CU) Late warehouse preparation" },
      { value: "27_CE", label: "27 (CE) Mail documentation/packing" },
      { value: "28_CL", label: "28 (CL) Mail late positioning" },
      { value: "29_CA", label: "29 (CA) Mail late acceptance" },
    ],
  },
  {
    id: "aircraft_ramp",
    title: "Aircraft and Ramp Handling",
    options: [
      { value: "31_GD", label: "31 (GD) Aircraft documentation late/inaccurate" },
      { value: "32_GL", label: "32 (GL) Loading/unloading staff shortage" },
      { value: "33_GE", label: "33 (GE) Loading equipment lack/breakdown" },
      { value: "34_GS", label: "34 (GS) Servicing equipment breakdown" },
      { value: "35_GC", label: "35 (GC) Aircraft cleaning" },
      { value: "36_GF", label: "36 (GF) Fuelling/defuelling" },
      { value: "37_GB", label: "37 (GB) Catering delivery/loading" },
      { value: "38_GU", label: "38 (GU) ULD lack/serviceability" },
      { value: "39_GT", label: "39 (GT) Technical equipment / pushback" },
    ],
  },
  {
    id: "technical_aircraft",
    title: "Technical and Aircraft Equipment",
    options: [
      { value: "41_TD", label: "41 (TD) Aircraft defects" },
      { value: "42_TM", label: "42 (TM) Scheduled maintenance late release" },
      { value: "43_TN", label: "43 (TN) Non-scheduled maintenance" },
      { value: "44_TS", label: "44 (TS) Spares and maintenance equipment" },
      { value: "45_TA", label: "45 (TA) AOG spares" },
      { value: "46_TC", label: "46 (TC) Aircraft change (technical)" },
      { value: "47_TL", label: "47 (TL) Stand-by aircraft unavailable" },
      { value: "48_TV", label: "48 (TV) Cabin configuration/version adjustments" },
    ],
  },
  {
    id: "damage_edp",
    title: "Damage to Aircraft & EDP/Automated Equipment Failure",
    options: [
      { value: "51_DF", label: "51 (DF) Damage during flight operations" },
      { value: "52_DG", label: "52 (DG) Damage during ground operations" },
      { value: "55_ED", label: "55 (ED) Departure control" },
      { value: "56_EC", label: "56 (EC) Cargo preparation/documentation" },
      { value: "57_EF", label: "57 (EF) Flight plans" },
      { value: "58_EO", label: "58 (EO) Other automated system" },
    ],
  },
  {
    id: "flight_ops_crewing",
    title: "Flight Operations and Crewing",
    options: [
      { value: "61_FP", label: "61 (FP) Flight plan late completion/change" },
      { value: "62_FF", label: "62 (FF) Operational requirements (fuel/load alteration)" },
      { value: "63_FT", label: "63 (FT) Late crew boarding/procedures" },
      { value: "64_FS", label: "64 (FS) Flight deck crew shortage" },
      { value: "65_FR", label: "65 (FR) Flight deck crew special request" },
      { value: "66_FL", label: "66 (FL) Late cabin crew boarding/procedures" },
      { value: "67_FC", label: "67 (FC) Cabin crew shortage" },
      { value: "68_FA", label: "68 (FA) Cabin crew error/special request" },
      { value: "69_FB", label: "69 (FB) Captain security check request" },
    ],
  },
  {
    id: "weather",
    title: "Weather",
    options: [
      { value: "71_WO", label: "71 (WO) Weather at departure station" },
      { value: "72_WT", label: "72 (WT) Weather at destination station" },
      { value: "73_WR", label: "73 (WR) En-route or alternate weather" },
      { value: "75_WI", label: "75 (WI) De-icing" },
      { value: "76_WS", label: "76 (WS) Removal of snow/ice/water/sand" },
      { value: "77_WG", label: "77 (WG) Ground handling impaired by weather" },
    ],
  },
  {
    id: "atfm_airport_government",
    title: "ATFM + Airport + Governmental Authorities",
    options: [
      { value: "81_AT", label: "81 (AT) ATFM demand/capacity restriction" },
      { value: "82_AX", label: "82 (AX) ATFM staff/equipment restriction" },
      { value: "83_AE", label: "83 (AE) Restriction at destination airport" },
      { value: "84_AW", label: "84 (AW) ATFM due to weather at destination" },
      { value: "85_AS", label: "85 (AS) Mandatory security" },
      { value: "86_AG", label: "86 (AG) Immigration/customs/health" },
      { value: "87_AF", label: "87 (AF) Airport facilities limitations" },
      { value: "88_AD", label: "88 (AD) Restrictions at destination airport" },
      { value: "89_AM", label: "89 (AM) Restriction at departure airport" },
    ],
  },
  {
    id: "reactionary",
    title: "Reactionary",
    options: [
      { value: "91_RL", label: "91 (RL) Load connection from another flight" },
      { value: "92_RT", label: "92 (RT) Through check-in error" },
      { value: "93_RA", label: "93 (RA) Aircraft rotation (late inbound)" },
      { value: "94_RS", label: "94 (RS) Cabin crew rotation (late inbound)" },
      { value: "95_RC", label: "95 (RC) Crew rotation (late inbound)" },
      { value: "96_RO", label: "96 (RO) Operations control / rerouting / diversion" },
    ],
  },
  {
    id: "miscellaneous",
    title: "Miscellaneous",
    options: [
      { value: "97_MI", label: "97 (MI) Industrial action with own airline" },
      { value: "98_MO", label: "98 (MO) Industrial action outside own airline" },
      { value: "99_MX", label: "99 (MX) Other reason" },
    ],
  },
] as const;

const DATA_COLLECTION_OPTIONS = [
  "Reserve volume",
  "Alternate airport resources (Eurocontrol)",
  "Airport Corner",
  "Crew duty time",
  "Base airport resource pool",
  "Passenger-specific constraints",
  "Fuel remaining",
  "Possible aircraft defects",
  "Remaining resource before maintenance check",
  "Remaining work-time envelope (flight, pre-flight, post-flight)",
  "Airport slots",
  "Weather at alternates",
  "Management direct instruction",
  "Departure shift/re-timing",
] as const;

type ScenarioResult = {
  id: number;
  name: string;
  coveragePercent: number;
  scheduleCompliancePercent: number;
  cost: number;
  budgetStatus: "within" | "under" | "over";
  additionalResourcesNeeded: boolean;
  additionalResourcesCost: number;
  delayPropagationRisk: string;
  regulatoryCompliance: string;
  reserveCoverage: string;
  /** Implementation steps for the scenario */
  implementationSteps: string[];
};

// Team member with location and readiness state
type AssignedStaff = { name: string; location: string; readiness: "Ready" | "En route" | "Busy" | "Unavailable" | "—" };

// Task details with assigned and alternative staff
type TaskDetail = {
  id: string;
  name: string;
  resource: string;
  status: string;
  slot: string;
  assigned: AssignedStaff[];
  alternatives: AssignedStaff[];
};

const SAMPLE_TASKS: TaskDetail[] = [
  {
    id: "T1",
    name: "Crew Briefing SY-2407",
    resource: "Crew 12",
    status: "Assigned",
    slot: "06:00–06:30",
    assigned: [
      { name: "Ivanov A.P. (Captain)", location: "Briefing Room 2", readiness: "Ready" },
      { name: "Petrova E.S. (First Officer)", location: "Briefing Room 2", readiness: "Ready" },
      { name: "Sidorov M.I. (Navigator)", location: "Briefing Room 2", readiness: "En route" },
    ],
    alternatives: [
      { name: "Kozlov V.N. (Captain)", location: "Apron 3", readiness: "Ready" },
      { name: "Novikova O.L. (First Officer)", location: "Crew Office", readiness: "Ready" },
    ],
  },
  {
    id: "T2",
    name: "B-777 Aircraft Turnaround",
    resource: "Ground Team A",
    status: "In Progress",
    slot: "06:15–07:00",
    assigned: [
      { name: "Gruzdev D.V.", location: "Apron 1, Stand 12", readiness: "Ready" },
      { name: "Volkova T.A.", location: "Apron 1, Stand 12", readiness: "Ready" },
      { name: "Morozov K.S.", location: "Spare Parts Warehouse", readiness: "En route" },
    ],
    alternatives: [
      { name: "Belov A.I.", location: "Apron 2", readiness: "Ready" },
      { name: "Sokolova N.P.", location: "Ground Base", readiness: "Busy" },
    ],
  },
  {
    id: "T3",
    name: "Refueling",
    resource: "—",
    status: "Waiting",
    slot: "06:45–07:15",
    assigned: [{ name: "—", location: "—", readiness: "—" }],
    alternatives: [
      { name: "Fuel Team 1 (Fedorov, Kuznetsov)", location: "Fuel Base", readiness: "Busy" },
      { name: "Fuel Team 2 (Orlova, Lebedev)", location: "Apron 5", readiness: "Ready" },
    ],
  },
  {
    id: "T4",
    name: "Baggage Loading",
    resource: "Ground Team B",
    status: "Assigned",
    slot: "06:30–07:00",
    assigned: [
      { name: "Kiselev R.O.", location: "Baggage Belt, Zone B", readiness: "Ready" },
      { name: "Pavlova I.G.", location: "Baggage Belt, Zone B", readiness: "En route" },
    ],
    alternatives: [
      { name: "Andreev S.M.", location: "Baggage Claim Area", readiness: "Ready" },
      { name: "Mikhailova L.K.", location: "Carry-on Storage", readiness: "Ready" },
    ],
  },
  {
    id: "T5",
    name: "ATC Departure Slot",
    resource: "ATC Shift 1",
    status: "Assigned",
    slot: "07:00–07:30",
    assigned: [
      { name: "Departure Controller: Smirnov P.A.", location: "ATC Tower, Departures Sector", readiness: "Ready" },
      { name: "Slot Coordinator: Egorova V.D.", location: "ATC Tower, Console 4", readiness: "Ready" },
    ],
    alternatives: [
      { name: "Controller: Romanov I.S.", location: "ATC Tower, Departures Sector", readiness: "Ready" },
      { name: "Coordinator: Kalinina M.V.", location: "Reserve Shift", readiness: "En route" },
    ],
  },
  {
    id: "T6",
    name: "Flight SY-2408 Ground Handling",
    resource: "—",
    status: "Unassigned",
    slot: "08:00–09:00",
    assigned: [{ name: "—", location: "—", readiness: "—" }],
    alternatives: [
      { name: "Ground Team A (after T2)", location: "Apron 1", readiness: "Ready" },
      { name: "Ground Team C", location: "Apron 4", readiness: "Ready" },
      { name: "Reserve Team", location: "Base", readiness: "Unavailable" },
    ],
  },
];

export default function DigitalTwinPage() {
  const formatUsd = (amount: number) => `$${amount.toLocaleString("en-US")}`;
  const [panel, setPanel] = useState<Panel>(null);
  const [simInput, setSimInput] = useState({ process: "", change: "", budget: "" });
  const [simResult, setSimResult] = useState<{ risk: string; cost: string; corrections: string[] } | null>(null);
  const [rmsScenarios, setRmsScenarios] = useState<string[]>([]);

  // Human Factor optimization: settings and generated scenarios
  const [hfSettingsOpen, setHfSettingsOpen] = useState(false);
  const [hfParams, setHfParams] = useState({
    distance: "medium",
    timeBetweenTasks: "15-30",
    workloadLevel: "medium",
    crewIntersection: "moderate",
    compatibility: "preferred",
    executionTime: "normal",
    delays: "medium",
    resourceAvailability: "current",
  });
  const [primaryCriterion, setPrimaryCriterion] = useState<string>("resourceAvailability");
  const [scenariosLoading, setScenariosLoading] = useState(false);
  const [scenarios, setScenarios] = useState<ScenarioResult[] | null>(null);
  const [selectedScenario, setSelectedScenario] = useState<ScenarioResult | null>(null);
  const [personnelBudget, setPersonnelBudget] = useState(280000);
  const [selectedTask, setSelectedTask] = useState<TaskDetail | null>(null);
  const [selectedWorkerId, setSelectedWorkerId] = useState<string>("all");
  const [isGanttOpen, setIsGanttOpen] = useState(false);
  const [expandedGanttTaskKey, setExpandedGanttTaskKey] = useState<string | null>(null);
  const [iataDelaySelection, setIataDelaySelection] = useState<Record<string, string[]>>(
    IATA_DELAY_CODE_SECTIONS.reduce<Record<string, string[]>>((acc, section) => {
      acc[section.id] = [];
      return acc;
    }, {})
  );
  const [iataDelaySearch, setIataDelaySearch] = useState("");
  const [openIataSectionIds, setOpenIataSectionIds] = useState<string[]>([]);
  const [dataCollectionSources, setDataCollectionSources] = useState<string[]>([""]);

  const ganttWorkerRows =
    selectedWorkerId === "all" ? [...GANTT_WORKER_IDS] : GANTT_WORKER_IDS.filter((workerId) => workerId === selectedWorkerId);

  const formatMinuteLabel = (minute: number) => {
    const normalized = ((minute % 1440) + 1440) % 1440;
    const hh = String(Math.floor(normalized / 60)).padStart(2, "0");
    const mm = String(normalized % 60).padStart(2, "0");
    return `${hh}:${mm}`;
  };

  const handleIataSectionChange = (sectionId: string, selectedOptions: HTMLOptionsCollection) => {
    const values = Array.from(selectedOptions)
      .filter((option) => option.selected)
      .map((option) => option.value);
    setIataDelaySelection((prev) => ({ ...prev, [sectionId]: values }));
  };

  const updateDataCollectionSource = (index: number, value: string) => {
    setDataCollectionSources((prev) => prev.map((entry, i) => (i === index ? value : entry)));
  };

  const addDataCollectionSource = () => {
    setDataCollectionSources((prev) => [...prev, ""]);
  };

  const removeDataCollectionSource = (index: number) => {
    setDataCollectionSources((prev) => {
      if (prev.length === 1) {
        return [""];
      }
      return prev.filter((_, i) => i !== index);
    });
  };

  const normalizedIataSearch = iataDelaySearch.trim().toLowerCase();
  const iataSearchMatches = IATA_DELAY_CODE_SECTIONS.flatMap((section) =>
    section.options
      .filter((code) =>
        normalizedIataSearch
          ? code.label.toLowerCase().includes(normalizedIataSearch) ||
            code.value.toLowerCase().includes(normalizedIataSearch) ||
            section.title.toLowerCase().includes(normalizedIataSearch)
          : false
      )
      .map((code) => ({
        sectionId: section.id,
        sectionTitle: section.title,
        value: code.value,
        label: code.label,
      }))
  );

  const handleIataSearchResultSelect = (raw: string) => {
    if (!raw) return;
    const [sectionId, codeValue] = raw.split("::");
    if (!sectionId || !codeValue) return;
    setIataDelaySelection((prev) => {
      const current = prev[sectionId] ?? [];
      if (current.includes(codeValue)) return prev;
      return { ...prev, [sectionId]: [...current, codeValue] };
    });
    setOpenIataSectionIds((prev) => (prev.includes(sectionId) ? prev : [...prev, sectionId]));
  };

  const toggleIataSection = (sectionId: string) => {
    setOpenIataSectionIds((prev) => (prev.includes(sectionId) ? prev.filter((id) => id !== sectionId) : [...prev, sectionId]));
  };

  const expandAllIataSections = () => {
    setOpenIataSectionIds(IATA_DELAY_CODE_SECTIONS.map((section) => section.id));
  };

  const collapseAllIataSections = () => {
    setOpenIataSectionIds([]);
  };

  const clearAllIataSelections = () => {
    setIataDelaySearch("");
    setIataDelaySelection(
      IATA_DELAY_CODE_SECTIONS.reduce<Record<string, string[]>>((acc, section) => {
        acc[section.id] = [];
        return acc;
      }, {})
    );
  };

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-slate-800">Digital Twin and Strategy Simulator</h1>
      <p className="text-slate-600 text-sm">
        Select a section to work with human factor optimization, the strategy simulator, or the executive monitor.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => setPanel(panel === "hf" ? null : "hf")}
          className={`text-left rounded-xl border-2 px-5 py-4 transition-colors ${
            panel === "hf" ? "border-[var(--accent)] bg-[var(--accent-light)]" : "border-slate-200 hover:border-slate-300 bg-white"
          }`}
        >
          <span className="font-semibold text-slate-800">HF Resource Optimization</span>
        </button>
        <button
          type="button"
          onClick={() => setPanel(panel === "simulator" ? null : "simulator")}
          className={`text-left rounded-xl border-2 px-5 py-4 transition-colors ${
            panel === "simulator" ? "border-amber-500 bg-amber-50" : "border-slate-200 hover:border-slate-300 bg-white"
          }`}
        >
          <span className="font-semibold text-slate-800">Strategy Simulator</span>
        </button>
        <button
          type="button"
          onClick={() => setPanel(panel === "monitor" ? null : "monitor")}
          className={`text-left rounded-xl border-2 px-5 py-4 transition-colors ${
            panel === "monitor" ? "border-slate-500 bg-slate-50" : "border-slate-200 hover:border-slate-300 bg-white"
          }`}
        >
          <span className="font-semibold text-slate-800">Monitor</span>
        </button>
      </div>

      {panel === "hf" && (
        <Card className="border-l-4 border-l-[var(--accent)]">
          <CardHeader className="flex flex-row items-center justify-between">
            <h2 className="font-semibold text-slate-800">HF Resource Optimization</h2>
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" onClick={() => setHfSettingsOpen(true)}>
                Module Settings
              </Button>
              <button type="button" onClick={() => setPanel(null)} className="text-slate-400 hover:text-slate-600 text-sm">Collapse</button>
            </div>
          </CardHeader>
          <CardBody className="pt-0 space-y-6">
            <p className="text-sm text-slate-600">
              The AI module generates RMS (resource allocation) scenarios based on human factor data. Below is the baseline task allocation view aligned with aviation RMS best practices.
            </p>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-800">Schedule Statistics</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {SCHEDULE_STATS.map((metric) => (
                  <div key={metric.label} className="rounded-xl border border-slate-200 bg-white p-3">
                    <p className="text-xs text-slate-500">{metric.label}</p>
                    <p className="text-2xl font-semibold text-[var(--accent)] mt-1">{metric.value}</p>
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                <button
                  type="button"
                  onClick={() => setIsGanttOpen((prev) => !prev)}
                  className="w-full px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-left hover:bg-slate-100 transition-colors"
                >
                  <h4 className="text-base font-semibold text-slate-800">Diagramm Gant</h4>
                  <span className="text-sm text-slate-500">{isGanttOpen ? "Collapse ▴" : "Expand ▾"}</span>
                </button>

                {isGanttOpen && (
                  <div className="p-4 space-y-4">
                    <div className="flex flex-wrap items-end gap-3">
                      <label className="block">
                        <span className="text-xs font-medium text-slate-500">Worker (ID)</span>
                        <select
                          value={selectedWorkerId}
                          onChange={(e) => setSelectedWorkerId(e.target.value)}
                          className="mt-1 w-56 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800"
                        >
                          <option value="all">Show all</option>
                          {GANTT_WORKER_IDS.map((workerId) => (
                            <option key={workerId} value={workerId}>
                              {workerId}
                            </option>
                          ))}
                        </select>
                      </label>
                      <Button variant="secondary" size="sm" onClick={() => setSelectedWorkerId("all")}>
                        Show all
                      </Button>
                      <span className="text-xs text-slate-500">Timeline: 00:00-24:00</span>
                    </div>

                    <div className="rounded-lg border border-slate-200 overflow-hidden">
                      <div className="grid grid-cols-[120px_1fr] bg-slate-50 border-b border-slate-200 text-xs text-slate-500 font-medium">
                        <div className="px-3 py-2">Worker ID</div>
                        <div className="px-3 py-2">Timeline</div>
                      </div>
                      {ganttWorkerRows.map((workerId) => (
                        <div key={workerId} className="grid grid-cols-[120px_1fr] border-b border-slate-100 last:border-0">
                          <div className="px-3 py-2 text-sm text-slate-700 font-medium">{workerId}</div>
                          <div className="px-3 py-2 space-y-2">
                            <div className="relative h-8 rounded bg-slate-50 border border-slate-100">
                              {(GANTT_TASKS_BY_WORKER[workerId] ?? []).map((task) => {
                                const leftPercent = ((task.startMinute - GANTT_START_MIN) / (GANTT_END_MIN - GANTT_START_MIN)) * 100;
                                const widthPercent = (task.durationMinute / (GANTT_END_MIN - GANTT_START_MIN)) * 100;
                                const taskKey = `${workerId}-${task.startMinute}-${task.flightNumber}`;
                                return (
                                  <button
                                    type="button"
                                    key={taskKey}
                                    title={`${task.flightNumber}: ${formatMinuteLabel(task.startMinute)}-${formatMinuteLabel(task.startMinute + task.durationMinute)}`}
                                    onClick={() => setExpandedGanttTaskKey((prev) => (prev === taskKey ? null : taskKey))}
                                    className={`absolute top-1 h-6 rounded ${task.colorClass} border border-white/40`}
                                    style={{ left: `${leftPercent}%`, width: `${Math.max(widthPercent, 1.1)}%` }}
                                  />
                                );
                              })}
                            </div>
                            {(GANTT_TASKS_BY_WORKER[workerId] ?? []).map((task) => {
                              const taskKey = `${workerId}-${task.startMinute}-${task.flightNumber}`;
                              if (expandedGanttTaskKey !== taskKey) return null;
                              return (
                                <div key={`${taskKey}-detail`} className="rounded-lg border border-slate-200 bg-white p-2 text-xs text-slate-700">
                                  <p className="font-semibold text-slate-800">{task.title}</p>
                                  <p className="text-slate-500 mt-1">
                                    Position: {task.position} | Flight: {task.flightNumber} | Time: {formatMinuteLabel(task.startMinute)}-{formatMinuteLabel(task.startMinute + task.durationMinute)}
                                  </p>
                                  <p className="mt-1"><span className="font-medium">Aircraft service:</span> {task.aircraftService}</p>
                                  <p className="mt-1"><span className="font-medium">Security checks:</span> {task.abCheck}</p>
                                  <p className="mt-1"><span className="font-medium">Flight assignment:</span> {task.flightAssignment}</p>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Baseline allocation table (RMS-style) */}
            <div className="rounded-xl border border-slate-200 overflow-hidden bg-white">
              <div className="px-4 py-2 bg-slate-100 border-b border-slate-200 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-800">Task Allocation - Current State</h3>
                <span className="text-xs text-slate-500">Source: RMS / Flight Info integration</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="text-left py-2.5 px-3 font-medium text-slate-600">Task</th>
                      <th className="text-left py-2.5 px-3 font-medium text-slate-600">Time Slot</th>
                      <th className="text-left py-2.5 px-3 font-medium text-slate-600">Assigned Resource</th>
                      <th className="text-left py-2.5 px-3 font-medium text-slate-600">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SAMPLE_TASKS.map((t) => (
                      <tr
                        key={t.id}
                        onClick={() => setSelectedTask(t)}
                        className="border-b border-slate-100 hover:bg-slate-50/50 cursor-pointer transition-colors"
                      >
                        <td className="py-2 px-3 text-slate-800">{t.name}</td>
                        <td className="py-2 px-3 text-slate-600">{t.slot}</td>
                        <td className="py-2 px-3 text-slate-700">{t.resource}</td>
                        <td className="py-2 px-3">
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${
                              t.status === "Assigned" ? "bg-emerald-100 text-emerald-800" :
                              t.status === "In Progress" ? "bg-amber-100 text-amber-800" :
                              t.status === "Waiting" ? "bg-slate-100 text-slate-700" :
                              "bg-red-50 text-red-700"
                            }`}
                          >
                            {t.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-4 py-2 bg-slate-50 border-t border-slate-200 text-xs text-slate-500 space-y-1">
                <p>Resource coverage: 4 of 6 tasks (67%). The scenario goal is to improve coverage and schedule adherence within current constraints.</p>
                <p className="text-slate-400">Click a task row to view assigned staff, location, readiness status, and alternatives.</p>
              </div>
            </div>

            {/* Modal: task details, locations, readiness, and alternatives */}
            {selectedTask && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40" onClick={() => setSelectedTask(null)}>
                <div
                  className="bg-white rounded-2xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto border border-slate-200"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between rounded-t-2xl">
                    <h3 className="text-lg font-semibold text-slate-800">{selectedTask.name}</h3>
                    <button type="button" onClick={() => setSelectedTask(null)} className="p-1 rounded hover:bg-slate-100 text-slate-500" aria-label="Close">✕</button>
                  </div>
                  <div className="p-6 space-y-5">
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="flex justify-between py-1 border-b border-slate-100">
                        <span className="text-slate-500">Time Slot</span>
                        <span className="font-medium text-slate-800">{selectedTask.slot}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-slate-100">
                        <span className="text-slate-500">Status</span>
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${
                            selectedTask.status === "Assigned" ? "bg-emerald-100 text-emerald-800" :
                            selectedTask.status === "In Progress" ? "bg-amber-100 text-amber-800" :
                            selectedTask.status === "Waiting" ? "bg-slate-100 text-slate-700" :
                            "bg-red-50 text-red-700"
                          }`}
                        >
                          {selectedTask.status}
                        </span>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-semibold text-slate-800 mb-2">Assigned Staff</h4>
                      <div className="rounded-lg border border-slate-200 overflow-hidden">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="bg-slate-50 border-b border-slate-200">
                              <th className="text-left py-2 px-3 font-medium text-slate-600">Staff Member</th>
                              <th className="text-left py-2 px-3 font-medium text-slate-600">Location</th>
                              <th className="text-left py-2 px-3 font-medium text-slate-600">Readiness</th>
                            </tr>
                          </thead>
                          <tbody>
                            {selectedTask.assigned.map((s, i) => (
                              <tr key={i} className="border-b border-slate-100 last:border-0">
                                <td className="py-2 px-3 text-slate-800">{s.name}</td>
                                <td className="py-2 px-3 text-slate-600">{s.location}</td>
                                <td className="py-2 px-3">
                                  <span
                                    className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${
                                      s.readiness === "Ready" ? "bg-emerald-100 text-emerald-800" :
                                      s.readiness === "En route" ? "bg-amber-100 text-amber-800" :
                                      s.readiness === "Busy" ? "bg-slate-100 text-slate-700" :
                                      s.readiness === "Unavailable" ? "bg-red-50 text-red-700" :
                                      "text-slate-400"
                                    }`}
                                  >
                                    {s.readiness}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-semibold text-slate-800 mb-2">Alternative Staffing Options</h4>
                      <p className="text-xs text-slate-500 mb-2">Potential replacements if reallocation is required</p>
                      <div className="rounded-lg border border-slate-200 overflow-hidden">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="bg-slate-50 border-b border-slate-200">
                              <th className="text-left py-2 px-3 font-medium text-slate-600">Staff / Team</th>
                              <th className="text-left py-2 px-3 font-medium text-slate-600">Location</th>
                              <th className="text-left py-2 px-3 font-medium text-slate-600">Readiness</th>
                            </tr>
                          </thead>
                          <tbody>
                            {selectedTask.alternatives.map((s, i) => (
                              <tr key={i} className="border-b border-slate-100 last:border-0">
                                <td className="py-2 px-3 text-slate-800">{s.name}</td>
                                <td className="py-2 px-3 text-slate-600">{s.location}</td>
                                <td className="py-2 px-3">
                                  <span
                                    className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${
                                      s.readiness === "Ready" ? "bg-emerald-100 text-emerald-800" :
                                      s.readiness === "En route" ? "bg-amber-100 text-amber-800" :
                                      s.readiness === "Busy" ? "bg-slate-100 text-slate-700" :
                                      s.readiness === "Unavailable" ? "bg-red-50 text-red-700" :
                                      "text-slate-400"
                                    }`}
                                  >
                                    {s.readiness}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                  <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 rounded-b-2xl">
                    <Button variant="secondary" onClick={() => setSelectedTask(null)}>Close</Button>
                  </div>
                </div>
              </div>
            )}

            {/* Scenario generation trigger */}
            <div className="flex flex-wrap items-center gap-3">
              <Button
                disabled={scenariosLoading}
                onClick={async () => {
                  setScenariosLoading(true);
                  setScenarios(null);
                  await new Promise((r) => setTimeout(r, 1800));
                  setScenarios([
                    {
                      id: 1,
                      name: "Distance Minimization",
                      coveragePercent: 92,
                      scheduleCompliancePercent: 88,
                      cost: 265000,
                      budgetStatus: "within",
                      additionalResourcesNeeded: false,
                      additionalResourcesCost: 0,
                      delayPropagationRisk: "Low",
                      regulatoryCompliance: "100%",
                      reserveCoverage: "Adequate",
                      implementationSteps: [
                        "Reallocate ground teams by zone to minimize movement between locations.",
                        "Assign Team A to Sector 1 (Aprons 1-3) and Team B to Sector 2 (Aprons 4-6).",
                        "Update RMS with revised service zones and distance-based assignment priorities.",
                        "Brief shift supervisors on the new responsibility zones.",
                      ],
                    },
                    {
                      id: 2,
                      name: "Workload and Compatibility Balance",
                      coveragePercent: 95,
                      scheduleCompliancePercent: 91,
                      cost: 278000,
                      budgetStatus: "within",
                      additionalResourcesNeeded: false,
                      additionalResourcesCost: 0,
                      delayPropagationRisk: "Low",
                      regulatoryCompliance: "100%",
                      reserveCoverage: "Adequate",
                      implementationSteps: [
                        "Load the HF module with the crew compatibility matrix (preferred pairings and constraints).",
                        "Tune RMS allocation weights for workload and compatibility.",
                        "Set continuous duty limits without breaks (max 4 hours during peak load).",
                        "Run the schedule recalculation for next week and align with HR/union representatives.",
                      ],
                    },
                    {
                      id: 3,
                      name: "Maximum Schedule Coverage",
                      coveragePercent: 98,
                      scheduleCompliancePercent: 96,
                      cost: 312000,
                      budgetStatus: "over",
                      additionalResourcesNeeded: true,
                      additionalResourcesCost: 32000,
                      delayPropagationRisk: "Medium",
                      regulatoryCompliance: "100%",
                      reserveCoverage: "Extended",
                      implementationSteps: [
                        "Approve additional resources: +2 ATC controllers for 06:00-10:00 and +1 ground team for 11:00-14:00.",
                        "Arrange shift swaps or external staffing and allocate an additional $32,000 in the current period.",
                        "Update slots in the Flight Information System and sync with RMS.",
                        "Assign an owner for execution monitoring and flight-coverage reporting.",
                      ],
                    },
                    {
                      id: 4,
                      name: "Budget Savings",
                      coveragePercent: 85,
                      scheduleCompliancePercent: 82,
                      cost: 242000,
                      budgetStatus: "under",
                      additionalResourcesNeeded: false,
                      additionalResourcesCost: 0,
                      delayPropagationRisk: "Medium",
                      regulatoryCompliance: "100%",
                      reserveCoverage: "Minimal",
                      implementationSteps: [
                        "Reduce reserve slots in windows with low disruption probability (based on the last 3 months).",
                        "Merge compatible ground-handling tasks into combined shifts while preserving labor and rest compliance.",
                        "Set cost minimization as the RMS priority and recalculate monthly allocation.",
                        "Strengthen schedule compliance control and escalation readiness for disruptions (duty manager).",
                      ],
                    },
                    {
                      id: 5,
                      name: "Crew Overlap Minimization",
                      coveragePercent: 90,
                      scheduleCompliancePercent: 87,
                      cost: 271000,
                      budgetStatus: "within",
                      additionalResourcesNeeded: false,
                      additionalResourcesCost: 0,
                      delayPropagationRisk: "Low",
                      regulatoryCompliance: "100%",
                      reserveCoverage: "Adequate",
                      implementationSteps: [
                        "Enable an RMS rule that limits frequent crew reshuffling within a single shift.",
                        "Create stable mini-crews (unit crewing) for SY-24xx flights for at least 2 weeks.",
                        "Add crew composition preferences where approved pairings exist.",
                        "Assess delay-propagation risk after rollout and adjust reserve capacity if needed.",
                      ],
                    },
                  ]);
                  setScenariosLoading(false);
                }}
              >
                {scenariosLoading ? "Generating scenarios..." : "Generate Scenarios"}
              </Button>
              {scenarios && (
                <span className="text-sm text-slate-500">Scenarios generated: {scenarios.length}</span>
              )}
            </div>

            {/* Results: 5 scenarios */}
            {scenarios && scenarios.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-slate-800">Resource Allocation Scenarios</h3>
                <p className="text-xs text-slate-500">Click a scenario card to open details and implementation steps.</p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {scenarios.slice(0, 5).map((s) => (
                    <button
                      type="button"
                      key={s.id}
                      onClick={() => setSelectedScenario(s)}
                      className="p-4 rounded-xl border border-slate-200 bg-white shadow-sm hover:shadow-md hover:border-[var(--accent)] transition-all text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:ring-offset-2"
                    >
                      <h4 className="font-medium text-slate-800 mb-3">{s.name}</h4>
                      <dl className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <dt className="text-slate-500">Resource Coverage</dt>
                          <dd className="font-semibold text-slate-800">{s.coveragePercent}%</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-slate-500">Schedule Compliance</dt>
                          <dd className="font-semibold text-slate-800">{s.scheduleCompliancePercent}%</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-slate-500">Cost</dt>
                          <dd className="font-semibold">
                            {formatUsd(s.cost)}{" "}
                            <span
                              className={
                                s.cost <= personnelBudget && s.cost >= personnelBudget * 0.9
                                  ? "text-emerald-600"
                                  : s.cost > personnelBudget
                                    ? "text-amber-600"
                                    : "text-slate-600"
                              }
                            >
                              ({s.cost > personnelBudget ? "over budget" : s.cost < personnelBudget * 0.9 ? "under budget" : "within budget"})
                            </span>
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-slate-500">Additional Resources</dt>
                          <dd className="font-medium">
                            {s.additionalResourcesNeeded ? `Yes, ${formatUsd(s.additionalResourcesCost)}` : "Not required"}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-slate-500">Delay Propagation Risk</dt>
                          <dd className="text-slate-700">{s.delayPropagationRisk}</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-slate-500">Regulatory Compliance</dt>
                          <dd className="text-slate-700">{s.regulatoryCompliance}</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-slate-500">Crew/Staff Reserve</dt>
                          <dd className="text-slate-700">{s.reserveCoverage}</dd>
                        </div>
                      </dl>
                      <p className="mt-3 text-xs text-[var(--accent)] font-medium">View details →</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Scenario details modal */}
            {selectedScenario && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40" onClick={() => setSelectedScenario(null)}>
                <div
                  className="bg-white rounded-2xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto border border-slate-200"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between rounded-t-2xl">
                    <h3 className="text-lg font-semibold text-slate-800">{selectedScenario.name}</h3>
                    <button type="button" onClick={() => setSelectedScenario(null)} className="p-1 rounded hover:bg-slate-100 text-slate-500" aria-label="Close">✕</button>
                  </div>
                  <div className="p-6 space-y-5">
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="flex justify-between py-1 border-b border-slate-100">
                        <span className="text-slate-500">Task Coverage</span>
                        <span className="font-semibold text-slate-800">{selectedScenario.coveragePercent}%</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-slate-100">
                        <span className="text-slate-500">Schedule Compliance</span>
                        <span className="font-semibold text-slate-800">{selectedScenario.scheduleCompliancePercent}%</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-slate-100">
                        <span className="text-slate-500">Cost</span>
                        <span className="font-semibold">{formatUsd(selectedScenario.cost)}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-slate-100">
                        <span className="text-slate-500">Additional Resources</span>
                        <span className="font-medium">{selectedScenario.additionalResourcesNeeded ? `Yes, ${formatUsd(selectedScenario.additionalResourcesCost)}` : "Not required"}</span>
                      </div>
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-slate-800 mb-3">Implementation Steps</h4>
                      <ol className="space-y-2 list-decimal list-inside text-sm text-slate-700">
                        {selectedScenario.implementationSteps.map((step, i) => (
                          <li key={i} className="pl-1">{step}</li>
                        ))}
                      </ol>
                    </div>
                  </div>
                  <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 rounded-b-2xl">
                    <Button variant="secondary" onClick={() => setSelectedScenario(null)}>Close</Button>
                  </div>
                </div>
              </div>
            )}
          </CardBody>
        </Card>
      )}

      {/* Human Factor optimization settings modal */}
      {hfSettingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40" onClick={() => setHfSettingsOpen(false)}>
          <div
            className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-800">HF Resource Optimization Settings</h3>
              <button type="button" onClick={() => setHfSettingsOpen(false)} className="p-1 rounded hover:bg-slate-100 text-slate-500">✕</button>
            </div>
            <div className="p-6 space-y-6">
              <p className="text-sm text-slate-600">
                Set parameters and choose the primary criterion for generating resource allocation scenarios (aligned with aviation RMS best practices).
              </p>

              {/* Parameter dropdowns */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="text-xs font-medium text-slate-500">Distance</span>
                  <select
                    value={hfParams.distance}
                    onChange={(e) => setHfParams((p) => ({ ...p, distance: e.target.value }))}
                    className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800"
                  >
                    {HF_PARAM_OPTIONS.distance.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-500">Time Between Tasks</span>
                  <select
                    value={hfParams.timeBetweenTasks}
                    onChange={(e) => setHfParams((p) => ({ ...p, timeBetweenTasks: e.target.value }))}
                    className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800"
                  >
                    {HF_PARAM_OPTIONS.timeBetweenTasks.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-500">Workload Level</span>
                  <select
                    value={hfParams.workloadLevel}
                    onChange={(e) => setHfParams((p) => ({ ...p, workloadLevel: e.target.value }))}
                    className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800"
                  >
                    {HF_PARAM_OPTIONS.workloadLevel.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-500">Crew Overlap</span>
                  <select
                    value={hfParams.crewIntersection}
                    onChange={(e) => setHfParams((p) => ({ ...p, crewIntersection: e.target.value }))}
                    className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800"
                  >
                    {HF_PARAM_OPTIONS.crewIntersection.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-500">Compatibility</span>
                  <select
                    value={hfParams.compatibility}
                    onChange={(e) => setHfParams((p) => ({ ...p, compatibility: e.target.value }))}
                    className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800"
                  >
                    {HF_PARAM_OPTIONS.compatibility.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-500">Execution Time</span>
                  <select
                    value={hfParams.executionTime}
                    onChange={(e) => setHfParams((p) => ({ ...p, executionTime: e.target.value }))}
                    className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800"
                  >
                    {HF_PARAM_OPTIONS.executionTime.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-500">Delays</span>
                  <select
                    value={hfParams.delays}
                    onChange={(e) => setHfParams((p) => ({ ...p, delays: e.target.value }))}
                    className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800"
                  >
                    {HF_PARAM_OPTIONS.delays.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-500">Resource Availability</span>
                  <select
                    value={hfParams.resourceAvailability}
                    onChange={(e) => setHfParams((p) => ({ ...p, resourceAvailability: e.target.value }))}
                    className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800"
                  >
                    {HF_PARAM_OPTIONS.resourceAvailability.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </label>
              </div>

              {/* Personnel budget slider/input */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <label className="block">
                  <span className="text-xs font-medium text-slate-500">Personnel Budget (for scenario comparison)</span>
                  <div className="mt-1 flex items-center gap-2">
                    <input
                      type="number"
                      min={100000}
                      max={500000}
                      step={10000}
                      value={personnelBudget}
                      onChange={(e) => setPersonnelBudget(Number(e.target.value) || 280000)}
                      className="w-32 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <span className="text-slate-500 text-sm">$</span>
                    <input
                      type="range"
                      min={100000}
                      max={500000}
                      step={10000}
                      value={personnelBudget}
                      onChange={(e) => setPersonnelBudget(Number(e.target.value))}
                      className="flex-1 max-w-[200px] h-2 rounded-lg appearance-none bg-slate-200 accent-[var(--accent)]"
                    />
                  </div>
                </label>
              </div>

              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-semibold text-slate-800">IATA Delay Codes by Category</h4>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        openIataSectionIds.length === IATA_DELAY_CODE_SECTIONS.length ? collapseAllIataSections() : expandAllIataSections()
                      }
                    >
                      {openIataSectionIds.length === IATA_DELAY_CODE_SECTIONS.length ? "Collapse all" : "Expand all"}
                    </Button>
                    <Button variant="secondary" size="sm" onClick={clearAllIataSelections}>
                      Clear all
                    </Button>
                  </div>
                </div>
                <p className="text-xs text-slate-500">
                  Filter codes by number, abbreviation, or description before selecting.
                </p>
                <label className="block">
                  <span className="text-xs font-medium text-slate-500">Delay search</span>
                  <input
                    type="text"
                    value={iataDelaySearch}
                    onChange={(e) => setIataDelaySearch(e.target.value)}
                    placeholder="Example: 93, rotation, crew, weather..."
                    className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800"
                  />
                </label>
                {normalizedIataSearch && (
                  <label className="block">
                    <span className="text-xs font-medium text-slate-500">Search results ({iataSearchMatches.length})</span>
                    <select
                      defaultValue=""
                      onChange={(e) => {
                        handleIataSearchResultSelect(e.target.value);
                        e.currentTarget.value = "";
                      }}
                      className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800"
                    >
                      <option value="">Select matched code</option>
                      {iataSearchMatches.map((match) => (
                        <option key={`${match.sectionId}-${match.value}`} value={`${match.sectionId}::${match.value}`}>
                          {match.label} - {match.sectionTitle}
                        </option>
                      ))}
                      {iataSearchMatches.length === 0 && <option value="" disabled>No matches found</option>}
                    </select>
                  </label>
                )}
                <div className="grid grid-cols-1 gap-3">
                  {IATA_DELAY_CODE_SECTIONS.map((section) => {
                    const filteredOptions = section.options.filter((code) =>
                      normalizedIataSearch
                        ? code.label.toLowerCase().includes(normalizedIataSearch) ||
                          code.value.toLowerCase().includes(normalizedIataSearch)
                        : true
                    );
                    const isOpen = openIataSectionIds.includes(section.id);
                    const selectedCodes = iataDelaySelection[section.id] ?? [];

                    return (
                      <div key={section.id} className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                        <button
                          type="button"
                          onClick={() => toggleIataSection(section.id)}
                          className="w-full px-3 py-2.5 flex items-center justify-between text-left hover:bg-slate-50 transition-colors"
                        >
                          <span className="text-sm font-medium text-slate-700">{section.title}</span>
                          <span className="text-xs text-slate-500 truncate ml-3">
                            {selectedCodes.length > 0 ? `Selected: ${selectedCodes.length}` : "No codes selected"} {isOpen ? "▴" : "▾"}
                          </span>
                        </button>
                        {isOpen && (
                          <div className="px-3 pb-3 border-t border-slate-100">
                            <label className="block pt-3">
                              <span className="text-xs font-medium text-slate-500">Code selection (multi-select)</span>
                              <select
                                multiple
                                value={selectedCodes}
                                onChange={(e) => handleIataSectionChange(section.id, e.target.options)}
                                className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800 min-h-[120px]"
                              >
                                {filteredOptions.map((code) => (
                                  <option key={code.value} value={code.value}>
                                    {code.label}
                                  </option>
                                ))}
                                {filteredOptions.length === 0 && <option value="" disabled>Nothing found</option>}
                              </select>
                            </label>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Primary scenario criterion */}
              <div>
                <span className="text-xs font-medium text-slate-500 block mb-2">Primary criterion for scenario generation</span>
                <div className="flex flex-wrap gap-2">
                  {PRIMARY_CRITERIA.map((c) => (
                    <label
                      key={c.id}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border cursor-pointer text-sm transition-colors ${
                        primaryCriterion === c.id
                          ? "border-[var(--accent)] bg-[var(--accent-light)] text-slate-800"
                          : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                      }`}
                    >
                      <input
                        type="radio"
                        name="primaryCriterion"
                        value={c.id}
                        checked={primaryCriterion === c.id}
                        onChange={() => setPrimaryCriterion(c.id)}
                        className="sr-only"
                      />
                      {c.label}
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-slate-800">Data Collection</h4>
                  <Button variant="secondary" size="sm" onClick={addDataCollectionSource}>
                    + Add
                  </Button>
                </div>
                <div className="space-y-2">
                  {dataCollectionSources.map((source, index) => (
                    <div key={`${index}-${source}`} className="flex items-center gap-2">
                      <select
                        value={source}
                        onChange={(e) => updateDataCollectionSource(index, e.target.value)}
                        className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800"
                      >
                        <option value="">Select data source</option>
                        {DATA_COLLECTION_OPTIONS.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => removeDataCollectionSource(index)}
                        className="px-3 py-2 rounded-lg border border-slate-300 text-red-600 hover:bg-red-50 text-base font-medium leading-none"
                        aria-label="Remove source"
                      >
                        -
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button variant="secondary" onClick={() => setHfSettingsOpen(false)}>Close</Button>
                <Button onClick={() => { setHfSettingsOpen(false); }}>Apply and Close</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {panel === "simulator" && (
        <Card className="border-l-4 border-l-amber-500">
          <CardHeader className="flex flex-row items-center justify-between">
            <h2 className="font-semibold text-slate-800">Strategy Simulator</h2>
            <button type="button" onClick={() => setPanel(null)} className="text-slate-400 hover:text-slate-600 text-sm">Collapse</button>
          </CardHeader>
          <CardBody className="pt-0">
            <p className="text-sm text-slate-600 mb-4">Enter process-change inputs in the digital twin and get risk, cost, and correction recommendations.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <label className="block">
                  <span className="text-xs font-medium text-slate-500">Business Process</span>
                  <select
                    value={simInput.process}
                    onChange={(e) => setSimInput((s) => ({ ...s, process: e.target.value }))}
                    className="mt-0.5 w-full border border-slate-300 rounded px-3 py-2 text-sm text-slate-800"
                  >
                    <option value="">Select a process</option>
                    <option value="Ground Handling">Ground Handling</option>
                    <option value="Air Traffic Management">Air Traffic Management</option>
                    <option value="Flight Operations Control">Flight Operations Control</option>
                    <option value="Crew Planning">Crew Planning</option>
                    <option value="Aircraft Maintenance">Aircraft Maintenance</option>
                    <option value="Passenger Service">Passenger Service</option>
                    <option value="Baggage Handling">Baggage Handling</option>
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-500">Proposed Change</span>
                  <textarea
                    placeholder="Describe the proposed process changes (goals, steps, stakeholders)..."
                    value={simInput.change}
                    onChange={(e) => setSimInput((s) => ({ ...s, change: e.target.value }))}
                    rows={5}
                    className="mt-0.5 w-full border border-slate-300 rounded px-3 py-2 text-sm text-slate-800 resize-y min-h-[100px]"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-500">Budget</span>
                  <select
                    value={simInput.budget}
                    onChange={(e) => setSimInput((s) => ({ ...s, budget: e.target.value }))}
                    className="mt-0.5 w-full border border-slate-300 rounded px-3 py-2 text-sm text-slate-800"
                  >
                    <option value="">Select a range</option>
                    <option value="up to $25,000">up to $25,000</option>
                    <option value="$25,000 – $50,000">$25,000 – $50,000</option>
                    <option value="$50,000 – $100,000">$50,000 – $100,000</option>
                    <option value="$100,000 – $250,000">$100,000 – $250,000</option>
                    <option value="$250,000 – $500,000">$250,000 – $500,000</option>
                    <option value="over $500,000">over $500,000</option>
                  </select>
                </label>
                <Button
                  onClick={() =>
                    setSimResult({
                      risk: "Moderate (residual risk 28%)",
                      cost: "$47,000 (within selected budget)",
                      corrections: [
                        "Add a 5-minute buffer between loading completion and refueling",
                        "Add 1 FTE during peak windows to reduce overload",
                      ],
                    })
                  }
                >
                  Calculate Risk and Cost
                </Button>
              </div>
              {simResult && (
                <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 text-sm space-y-2">
                  <p><span className="font-medium text-slate-700">Risk assessment:</span> {simResult.risk}</p>
                  <p><span className="font-medium text-slate-700">Estimated cost:</span> {simResult.cost}</p>
                  <p className="font-medium text-slate-700 mt-2">Recommended adjustments:</p>
                  <ul className="list-disc list-inside text-slate-600">
                    {simResult.corrections.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </CardBody>
        </Card>
      )}

      {panel === "monitor" && (
        <Card className="border-l-4 border-l-slate-500">
          <CardHeader className="flex flex-row items-center justify-between">
            <h2 className="font-semibold text-slate-800">Executive Monitor</h2>
            <button type="button" onClick={() => setPanel(null)} className="text-slate-400 hover:text-slate-600 text-sm">Collapse</button>
          </CardHeader>
          <CardBody className="pt-0 space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <h3 className="text-sm font-semibold text-slate-700 mb-2">Risk Matrix</h3>
                <RiskMatrix maxWidth="280px" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-700 mb-2">Human Factor Metrics (%)</h3>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {[
                    { label: "External Factors", val: 34 },
                    { label: "Situational Awareness", val: 72 },
                    { label: "External Pressure", val: 58 },
                    { label: "Teamwork", val: 81 },
                    { label: "Overconfidence", val: 29 },
                    { label: "Knowledge Gaps", val: 41 },
                    { label: "Information Deficit", val: 38 },
                    { label: "Poor Decisions", val: 22 },
                    { label: "Cultural Blind Spots", val: 45 },
                    { label: "Voluntary Reports", val: 67 },
                    { label: "Stress", val: 78 },
                    { label: "Fatigue", val: 65 },
                    { label: "Communication", val: 43 },
                    { label: "Procedure Compliance", val: 82 },
                  ].map((item, i) => (
                    <div key={i} className="p-2 rounded bg-[#f6f6f6] flex justify-between border border-[#e6e6e6]">
                      <span className="text-slate-600 truncate mr-1">{item.label}</span>
                      <span className="font-semibold text-slate-800 shrink-0">{item.val}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-700 mb-2">Professional Reliability Trends</h3>
              <p className="text-xs text-slate-600 mb-3">Company-wide: +2% · Dispatch: -1% · Ground Handling: stable · Flight Ops: +1%</p>
              <ReliabilityTrendsChart fullWidth />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-700 mb-2">Anomalies and Signals</h3>
              <p className="text-xs text-slate-600 mb-3">Relationship between signals/anomalies and human factor components</p>
              <AnomaliesSignalsSankey />
            </div>
            <div className="p-4 rounded-lg bg-[#f6f6f6] border border-[#e6e6e6]">
              <h3 className="text-sm font-semibold text-slate-800 mb-2">HF Financial Metrics</h3>
              <ul className="text-xs text-slate-700 space-y-1">
                <li>• Recurring incident cost: $127,000</li>
                <li>• Errors and poor decisions: $89,000</li>
                <li>• Delays: $340,000</li>
                <li>• Repairs and losses: $56,000</li>
              </ul>
            </div>
            <Link href="/analytics">
              <Button variant="secondary">Open Full Dashboard</Button>
            </Link>
          </CardBody>
        </Card>
      )}
    </div>
  );
}
