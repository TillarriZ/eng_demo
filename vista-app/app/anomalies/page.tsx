"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
import Card, { CardBody, CardHeader } from "@/components/ui/Card";

type LogKind = "risk" | "attention" | "error" | "conflict" | "violation" | "norm" | "buffer" | "nuance" | "pressure" | "tech" | "software" | "late";

const SHIFT_DATES_2026 = ["01.01.2026", "02.01.2026", "03.01.2026", "04.01.2026", "05.01.2026", "06.01.2026", "07.01.2026", "08.01.2026", "09.01.2026", "10.01.2026", "11.01.2026", "12.01.2026", "13.01.2026", "14.01.2026", "15.01.2026", "16.01.2026", "17.01.2026", "18.01.2026", "19.01.2026", "20.01.2026"];

const STREAM_ROWS_RAW: {
  id: string;
  date: string;
  start: string;
  break: string;
  log: string;
  logKind: LogKind;
  info: string;
  employeeId: string;
  name: string;
}[] = [
  { id: "5001001", date: SHIFT_DATES_2026[15], start: "06:15:00", break: "1 long 2 short", log: "Late", logKind: "late", info: "Arr. attention", employeeId: "5001001", name: "Volkov A.S." },
  { id: "5001002", date: SHIFT_DATES_2026[16], start: "06:22:00", break: "0 long 1 short", log: "1 Normal", logKind: "norm", info: "Prof. forecast", employeeId: "5001002", name: "Morozov D.V." },
  { id: "88112233", date: SHIFT_DATES_2026[18], start: "08:00:00", break: "1 long 3 short", log: "1 Normal", logKind: "norm", info: "—", employeeId: "5001001", name: "Volkov A.S." },
  { id: "88112234", date: SHIFT_DATES_2026[19], start: "07:55:00", break: "0 long 2 short", log: "1 Attention", logKind: "attention", info: "Add. analysis", employeeId: "5001002", name: "Morozov D.V." },
  { id: "01927453", date: SHIFT_DATES_2026[0], start: "12:02:53", break: "1 long 5 short", log: "3 risk zones", logKind: "risk", info: "Add. analysis", employeeId: "363893", name: "Ivanov I.I." },
  { id: "4632412", date: SHIFT_DATES_2026[1], start: "14:33:16", break: "1 long 4 short", log: "1 reduction", logKind: "risk", info: "Arr. attention", employeeId: "363893", name: "Ivanov I.I." },
  { id: "26575234", date: SHIFT_DATES_2026[2], start: "12:02:53", break: "0 long 8 short", log: "3 times 1 error", logKind: "error", info: "Need a vacation", employeeId: "4832412", name: "Petrov P.P." },
  { id: "05308972", date: SHIFT_DATES_2026[3], start: "12:02:53", break: "1 long 5 short", log: "1 Normal", logKind: "norm", info: "Prof. forecast", employeeId: "363893", name: "Ivanov I.I." },
  { id: "0146745", date: SHIFT_DATES_2026[4], start: "12:02:53", break: "1 long 3 short", log: "1 Normal", logKind: "norm", info: "Prof. forecast", employeeId: "24965494", name: "Sidorov S." },
  { id: "01235346", date: SHIFT_DATES_2026[5], start: "12:02:53", break: "0 long 10 short", log: "1 Attention", logKind: "attention", info: "Team", employeeId: "363893", name: "Ivanov I.I." },
  { id: "01097852", date: SHIFT_DATES_2026[6], start: "12:02:53", break: "0 long 12 short", log: "1 Software", logKind: "software", info: "Arr. attention", employeeId: "10483409", name: "Kozlov K.K." },
  { id: "0235433", date: SHIFT_DATES_2026[7], start: "12:02:53", break: "1 long 2 short", log: "1 Technique", logKind: "tech", info: "Team", employeeId: "363893", name: "Ivanov I.I." },
  { id: "56753896", date: SHIFT_DATES_2026[8], start: "12:02:53", break: "1 long 6 short", log: "1 Normal", logKind: "norm", info: "Prof. forecast", employeeId: "3465434", name: "Novikov N.N." },
  { id: "0203424", date: SHIFT_DATES_2026[9], start: "12:02:53", break: "1 long 5 short", log: "1 Conflict", logKind: "conflict", info: "Team", employeeId: "363893", name: "Ivanov I.I." },
  { id: "01099028", date: SHIFT_DATES_2026[10], start: "12:02:53", break: "0 long 0 short", log: "1 Violation", logKind: "violation", info: "Prof. forecast", employeeId: "4832412", name: "Petrov P.P." },
  { id: "363893", date: SHIFT_DATES_2026[11], start: "12:02:53", break: "0 long 3 short", log: "1 Normal", logKind: "norm", info: "RCA - summary", employeeId: "363893", name: "Ivanov I.I." },
  { id: "24965494", date: SHIFT_DATES_2026[12], start: "12:02:53", break: "2 long 2 short", log: "1 Pressure", logKind: "pressure", info: "Prof. forecast", employeeId: "24965494", name: "Sidorov S." },
  { id: "10483409", date: SHIFT_DATES_2026[13], start: "12:02:53", break: "1 long 0 short", log: "1 Normal", logKind: "norm", info: "Honey. inspection", employeeId: "10483409", name: "Kozlov K.K." },
  { id: "3465434", date: SHIFT_DATES_2026[14], start: "12:02:53", break: "1 long 2 short", log: "1 Buffer", logKind: "buffer", info: "Team", employeeId: "3465434", name: "Novikov N.N." },
  { id: "5001003", date: SHIFT_DATES_2026[17], start: "14:08:00", break: "1 long 4 short", log: "Late", logKind: "late", info: "Team", employeeId: "5001002", name: "Morozov D.V." },
];
const STREAM_ROWS = STREAM_ROWS_RAW;

type EmployeeProfile = {
  name: string;
  position: string;
  department: string;
  manager: string;
  permits: string[];
  certificates: string[];
  achievementsLastYear: string[];
  errorsLastYear: string[];
  workloadLast3Days: { date: string; task: string; hours: number; status: string }[];
};

const EMPLOYEE_PROFILES: Record<string, EmployeeProfile> = {
  "363893": {
    name: "Ivanov Ivan",
    position: "Senior manager",
    department: "Department X",
    manager: "Petrov P.",
    permits: ["Admission A - until 12/31/2025", "Admission B - until 30.06.2025", "SOUT — until 01.01.2026"],
    certificates: ["Certificate N-12345 - until 08/15/2025", "ATT — until 9/20/2025", "Retraining - until 10/10/2025"],
    achievementsLastYear: ["Team management (Q2)", "Crisis situations (Q3)", "Teamwork (Q4)", "Implementation of procedures (Q1)"],
    errorsLastYear: ["10.05.2024 — deviation from SOP", "07/24/2024 - conflict with the contractor", "08/15/2024 – violation of report deadlines"],
    workloadLast3Days: [
      { date: "Day 1", task: "Problem 1.1", hours: 6, status: "Completed" },
      { date: "Day 1", task: "Problem 2.1", hours: 2, status: "In progress" },
      { date: "Day 2", task: "Problem 1.1", hours: 4, status: "Completed" },
      { date: "Day 2", task: "Problem 3.1", hours: 5, status: "Waiting" },
      { date: "Day 3", task: "Problem 2.1", hours: 3, status: "In progress" },
    ],
  },
  "4832412": {
    name: "Petrov Pyotr",
    position: "Planner",
    department: "Department Y",
    manager: "Sidorov S.",
    permits: ["Admission B - until 30.09.2025", "SOUT — until 01.01.2026"],
    certificates: ["Certificate N-22334 - until 01.11.2025"],
    achievementsLastYear: ["Process optimization (Q2)", "Trainee training (Q4)"],
    errorsLastYear: ["06/12/2024 - late for the briefing", "09/01/2024 - error in the report"],
    workloadLast3Days: [
      { date: "Day 1", task: "Shift planning", hours: 8, status: "Completed" },
      { date: "Day 2", task: "Reporting", hours: 4, status: "Completed" },
      { date: "Day 3", task: "Approvals", hours: 5, status: "In progress" },
    ],
  },
  "24965494": {
    name: "Sydorov Sydor",
    position: "Head of department",
    department: "Department X",
    manager: "Ivanov I.",
    permits: ["Admission A - until 12/31/2025", "Admission B - until 30.06.2025"],
    certificates: ["Certificate N-33445 - until 12/20/2025", "ATT — until 15.10.2025"],
    achievementsLastYear: ["Project launch (Q1)", "Risk management (Q3)"],
    errorsLastYear: ["04/05/2024 - delivery delay"],
    workloadLast3Days: [
      { date: "Day 1", task: "Meetings", hours: 3, status: "Completed" },
      { date: "Day 2", task: "Task control", hours: 6, status: "Completed" },
      { date: "Day 3", task: "Planning", hours: 4, status: "In progress" },
    ],
  },
  "10483409": {
    name: "Kozlov Konstantin",
    position: "Technician",
    department: "IT / Technical support",
    manager: "Novikov N.",
    permits: ["Electrical safety approval - until 08/01/2025"],
    certificates: ["IT certificate - until 12/01/2025"],
    achievementsLastYear: ["System implementation (Q2)", "User training (Q4)"],
    errorsLastYear: ["08/20/2024 - report failure"],
    workloadLast3Days: [
      { date: "Day 1", task: "Support", hours: 7, status: "Completed" },
      { date: "Day 2", task: "Improvements", hours: 6, status: "Completed" },
      { date: "Day 3", task: "Testing", hours: 4, status: "In progress" },
    ],
  },
  "3465434": {
    name: "Novikov Nikolay",
    position: "Head of IT",
    department: "IT / Technical support",
    manager: "Ivanov I.",
    permits: ["Admission A - until 12/31/2025", "SOUT — until 01.01.2026"],
    certificates: ["Certificate N-44556 - until 11/10/2025", "ATT — until 05.09.2025"],
    achievementsLastYear: ["Platform launch (Q1)", "Scaling (Q3)", "Team training (Q4)"],
    errorsLastYear: [],
    workloadLast3Days: [
      { date: "Day 1", task: "Management", hours: 8, status: "Completed" },
      { date: "Day 2", task: "Strategy", hours: 5, status: "Completed" },
      { date: "Day 3", task: "Approvals", hours: 6, status: "In progress" },
    ],
  },
  "5001001": {
    name: "Volkov Alexey",
    position: "Captain",
    department: "Flight service",
    manager: "Sidorov S.",
    permits: ["Admission to aircraft type A320 - until 12/31/2025", "SOUT — until 01.01.2026", "Medical examination - until June 15, 2025"],
    certificates: ["PIC Certificate N-55001 - until 10/20/2025", "ATT A320 — until September 1, 2025", "CRM — until 12.11.2025"],
    achievementsLastYear: ["Safe flights (Q1–Q4)", "First pilot mentoring (Q3)"],
    errorsLastYear: ["02/11/2024 - late for pre-flight briefing"],
    workloadLast3Days: [
      { date: "Day 1", task: "Flight VRZ–SSK", hours: 4, status: "Completed" },
      { date: "Day 1", task: "Preparation", hours: 2, status: "Completed" },
      { date: "Day 2", task: "Flight SSK–VRZ", hours: 4, status: "Completed" },
      { date: "Day 3", task: "Simulator", hours: 3, status: "In progress" },
    ],
  },
  "5001002": {
    name: "Morozov Dmitry",
    position: "First pilot",
    department: "Flight service",
    manager: "Volkov A.",
    permits: ["Admission to aircraft type A320 - until 06/30/2025", "SOUT — until 01.01.2026"],
    certificates: ["Commercial pilot license N-55002 - until 08/05/2025", "CRM — until 12.11.2025"],
    achievementsLastYear: ["Flight according to the program (Q2)", "Passing the type exam (Q1)"],
    errorsLastYear: ["03/14/2024 - late for shift", "07/08/2024 — report delay"],
    workloadLast3Days: [
      { date: "Day 1", task: "Flight VRZ–SSK", hours: 4, status: "Completed" },
      { date: "Day 2", task: "Flight SSK–VRZ", hours: 4, status: "Completed" },
      { date: "Day 3", task: "Theory", hours: 2, status: "In progress" },
    ],
  },
};

const EARLY_WARNING_ITEMS: { id: string; label: string; date: string; time: string; desc: string }[] = [
  { id: "delay", label: "Delay", date: "10.02.2025", time: "14:33", desc: "Flight SY-2407 was delayed due to a shortage of air traffic controllers during the peak window." },
  { id: "exec", label: "Execution error", date: "10.02.2025", time: "11:02", desc: "Error during baggage check-in procedure (system failure)." },
  { id: "conflict", label: "Conflict", date: "09.02.2025", time: "16:45", desc: "Conflict when agreeing on a slot between the flight service and ATC." },
  { id: "deadline", label: "Missing the deadline", date: "09.02.2025", time: "09:00", desc: "The deadline for filing incident report #BBB has passed." },
  { id: "sop", label: "Violation of SOP", date: "08.02.2025", time: "07:22", desc: "Deviation from SOP when changing dispatcher (transfer without a checklist)." },
  { id: "overload", label: "Overload", date: "10.02.2025", time: "06:00–10:00", desc: "Overload of the ATC sector in the morning peak, reaction time +45%." },
];

const AI_BOT_INITIAL = 'New signals “Late”, “Conflict”, “Violation” were recorded. Send additional information?';
const BOT_MESSAGE_DELAY_MS = 1500;
const AI_BOT_REPORT_ITEMS = [
  { signal: "Late", employeeId: "5001001", name: "Volkov Alexey", department: "Flight service", position: "Captain", criticality: "Average", measures: "Arr. attention, prof. forecast" },
  { signal: "Conflict", employeeId: "363893", name: "Ivanov I.I.", department: "Department X", position: "Senior manager", criticality: "Average", measures: "Team, mediation" },
  { signal: "Violation", employeeId: "4832412", name: "Petrov P.P.", department: "Department Y", position: "Planner", criticality: "High", measures: "Prof. forecast, incident analysis" },
];
const AI_ANALYTICS_REDIRECT_TEXT = "Additional information has been forwarded to Analytics.";

function logCellClass(logKind: LogKind): string {
  switch (logKind) {
    case "risk":
    case "attention":
    case "error":
    case "late":
      return "bg-amber-100 text-amber-900";
    case "conflict":
    case "violation":
      return "bg-red-100 text-red-900";
    default:
      return "bg-white text-slate-700";
  }
}

export default function AnomaliesPage() {
  const isAffirmativeCommand = (value: string) => {
    const normalized = value.trim().toLowerCase().replace(/\s+/g, " ");
    return ["yes", "ok", "okay", "let's go", "lets go", "go ahead"].includes(normalized);
  };

  const sendAiBotMessage = () => {
    const raw = aiChatInput.trim();
    if (!raw) return;
    const isYes = isAffirmativeCommand(raw);
    setAiChatMessages((prev) => [...prev, { role: "user", text: raw }]);
    setAiPendingBotMessage(
      isYes
        ? { text: "Brief report on signals:", reportId: "report1" }
        : { text: "Accepted. You can request a report by answering: Yes / Ok / Let's go." }
    );
    setAiChatInput("");
  };

  const renderBotMessageText = (text: string) => {
    if (text !== AI_ANALYTICS_REDIRECT_TEXT) return text;
    return (
      <>
        Additional information has been forwarded to{" "}
        <Link
          href="#analytics-block"
          className="text-[var(--accent)] font-medium hover:underline"
          onClick={() => setAiBotOpen(false)}
        >
          Analytics
        </Link>
        .
      </>
    );
  };

  const [search, setSearch] = useState("");
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(null);
  const [selectedRowId, setSelectedRowId] = useState<string | null>(null);
  const [earlyWarningOpen, setEarlyWarningOpen] = useState<string | null>(null);
  const [aiBotOpen, setAiBotOpen] = useState(false);
  const [aiChatMessages, setAiChatMessages] = useState<{ role: "user" | "bot"; text: string; reportId?: string }[]>([]);
  const [aiChatInput, setAiChatInput] = useState("");
  const [aiReportOpenIndex, setAiReportOpenIndex] = useState<number | null>(null);
  const [aiRedirectSent, setAiRedirectSent] = useState(false);
  const [aiPendingBotMessage, setAiPendingBotMessage] = useState<{ text: string; reportId?: string } | null>(null);
  const aiBotTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (aiPendingBotMessage === null) return;
    aiBotTimeoutRef.current = setTimeout(() => {
      setAiChatMessages((prev) => [...prev, { role: "bot", ...aiPendingBotMessage }]);
      setAiPendingBotMessage(null);
    }, BOT_MESSAGE_DELAY_MS);
    return () => {
      if (aiBotTimeoutRef.current) clearTimeout(aiBotTimeoutRef.current);
    };
  }, [aiPendingBotMessage]);

  const filteredRows = useMemo(() => {
    if (!search.trim()) return STREAM_ROWS;
    const q = search.toLowerCase();
    return STREAM_ROWS.filter(
      (r) =>
        r.id.toLowerCase().includes(q) ||
        r.date.toLowerCase().includes(q) ||
        r.employeeId.toLowerCase().includes(q) ||
        r.log.toLowerCase().includes(q) ||
        r.info.toLowerCase().includes(q) ||
        r.name.toLowerCase().includes(q)
    );
  }, [search]);

  const profile = selectedEmployeeId ? EMPLOYEE_PROFILES[selectedEmployeeId] ?? null : null;

  return (
    <div className="space-y-6">
      {/*CTO/CPO: Early Warning and AI-bot moved to the left above Analytics; Data Stream and profiles expanded; the profile window is always active with an empty state; added pilots, “Late” log, tooltip and update time for user-friendly view*/}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/*Left column: Early Warning → AI-bot → Analytics → Root-Cause*/}
        <div className="lg:col-span-3 flex flex-col gap-4">
          <Card accent className="overflow-visible">
            <CardHeader>
              <h2 className="font-semibold text-slate-800 text-sm flex items-center gap-2">
                <svg className="w-5 h-5 text-amber-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                Early warning
              </h2>
            </CardHeader>
            <CardBody>
              <ul className="space-y-1">
                {EARLY_WARNING_ITEMS.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => setEarlyWarningOpen(earlyWarningOpen === item.id ? null : item.id)}
                      className="flex items-center gap-2 text-xs text-slate-700 py-1.5 px-2 rounded hover:bg-slate-100 w-full text-left"
                    >
                      <svg className="w-4 h-4 text-amber-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                      <span>{item.label}</span>
                    </button>
                  </li>
                ))}
              </ul>
              {earlyWarningOpen && (() => {
                const item = EARLY_WARNING_ITEMS.find((i) => i.id === earlyWarningOpen);
                if (!item) return null;
                return (
                  <div className="mt-3 p-3 rounded-lg bg-slate-50 border border-slate-200 text-left">
                    <p className="text-[10px] text-slate-500">Date: {item.date} · Time: {item.time}</p>
                    <p className="text-xs text-slate-700 mt-1">{item.desc}</p>
                    <button type="button" onClick={() => setEarlyWarningOpen(null)} className="mt-2 text-[10px] text-[var(--accent)] hover:underline">Close</button>
                  </div>
                );
              })()}
            </CardBody>
          </Card>
          <Card id="analytics-block">
            <CardHeader>
              <h2 className="font-semibold text-slate-800 text-sm flex items-center gap-2">
                <svg className="w-5 h-5 text-slate-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                AI-bot
              </h2>
            </CardHeader>
            <CardBody>
              <button
                type="button"
                onClick={() => {
                  setAiChatMessages([{ role: "bot", text: AI_BOT_INITIAL }]);
                  setAiReportOpenIndex(null);
                  setAiRedirectSent(false);
                  setAiPendingBotMessage(null);
                  setAiBotOpen(true);
                }}
                className="w-full p-3 rounded-lg bg-slate-100 border border-slate-200 text-left text-xs text-slate-700 hover:bg-slate-200 transition-colors flex items-center gap-2"
              >
                <span className="font-medium text-slate-500 text-[10px]">AI-bot</span>
                <span>Chat with bot</span>
              </button>
            </CardBody>
          </Card>
          <Card>
            <CardHeader>
              <h2 className="font-semibold text-slate-800 text-sm">Analytics</h2>
            </CardHeader>
            <CardBody className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Shift</span>
                <span className="font-medium text-slate-800">4730</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Office</span>
                <span className="font-medium text-slate-800">372</span>
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-slate-500">Staffing</span>
                  <span className="font-medium text-slate-800">85%</span>
                </div>
                <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                  <div className="h-full w-[85%] bg-[var(--accent)] rounded-full" />
                </div>
              </div>
              <div className="pt-2">
                <p className="text-slate-500 text-xs mb-2">GROUP-3 zones A risk</p>
                <div className="flex flex-wrap gap-2">
                  <Link href="/analytics" className="px-2 py-1 rounded bg-amber-50 text-amber-800 text-xs font-medium hover:bg-amber-100">
                    1 TO4G4
                  </Link>
                  <Link href="/analytics" className="px-2 py-1 rounded bg-amber-50 text-amber-800 text-xs font-medium hover:bg-amber-100">
                    2 TO3G5
                  </Link>
                  <Link href="/analytics" className="px-2 py-1 rounded bg-amber-50 text-amber-800 text-xs font-medium hover:bg-amber-100">
                    3 TO4G2
                  </Link>
                </div>
              </div>
            </CardBody>
          </Card>
          <Card>
            <CardHeader>
              <h2 className="font-semibold text-slate-800 text-sm flex items-center gap-2">
                <svg className="w-5 h-5 text-slate-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>
                Assistant by search reasons
              </h2>
            </CardHeader>
            <CardBody className="space-y-2">
              {[1, 2].map((i) => (
                <Link
                  key={i}
                  href="/rca#results"
                  className="block p-2 rounded-lg bg-slate-100 border border-slate-200 text-xs text-slate-700 hover:bg-slate-200 transition-colors"
                >
                  <span className="font-medium text-slate-600">Analysis</span> «cause → consequence» by violation SOP NXXX ready
                </Link>
              ))}
              <Link href="/digital-twin" className="block mt-2 text-[var(--accent)] text-xs font-medium hover:underline">
                Digital double And strategic simulator
              </Link>
            </CardBody>
          </Card>
        </div>

        {/*Expanded main zone: Data Stream + profile window (bottom on the same level with Root-Cause Assistant)*/}
        <div className="lg:col-span-9 flex flex-col gap-4 min-h-0">
          <Card className="overflow-hidden flex-shrink-0 border-2 border-slate-200">
            <CardHeader className="flex flex-row items-center justify-between gap-4 flex-wrap">
              <h2 className="font-semibold text-slate-800">Stream data</h2>
              <div className="flex items-center gap-3 flex-wrap">
                <input
                  type="search"
                  placeholder="Search by ID, date, logs, etc. info..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm w-56 focus:ring-2 focus:ring-[var(--accent)]"
                />
                <span className="text-slate-400 text-xs">Updated: only What</span>
              </div>
            </CardHeader>
            <div className="overflow-x-auto max-h-[420px] overflow-y-auto border-t border-slate-200">
              <table className="w-full text-xs table-fixed">
                <colgroup>
                  <col style={{ width: "12%" }} />
                  <col style={{ width: "14%" }} />
                  <col style={{ width: "14%" }} />
                  <col style={{ width: "18%" }} />
                  <col style={{ width: "26%" }} />
                  <col style={{ width: "16%" }} />
                </colgroup>
                <thead className="bg-slate-50 border-b border-slate-200 sticky top-0">
                  <tr>
                    <th className="text-left py-1.5 pl-4 pr-2 font-medium text-slate-700">ID</th>
                    <th className="text-left py-1.5 px-2 font-medium text-slate-700">Date</th>
                    <th className="text-left py-1.5 px-2 font-medium text-slate-700">Start</th>
                    <th className="text-left py-1.5 px-2 font-medium text-slate-700">Break</th>
                    <th className="text-left py-1.5 px-2 font-medium text-slate-700">Logs</th>
                    <th className="text-left py-1.5 pl-2 pr-4 font-medium text-slate-700">Ball. info</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRows.map((r) => (
                    <tr
                      key={r.id}
                      onClick={() => { setSelectedRowId(r.id); setSelectedEmployeeId(r.employeeId); }}
                      className={`border-b border-slate-100 hover:bg-slate-50 cursor-pointer transition-colors ${selectedRowId === r.id ? "bg-[var(--accent-light)]" : ""}`}
                    >
                      <td className="py-1.5 pl-4 pr-2">
                        <span className="font-mono text-[var(--accent)] text-slate-700">{r.id}</span>
                      </td>
                      <td className="py-1.5 px-2 text-slate-600">{r.date}</td>
                      <td className="py-1.5 px-2 text-slate-600">{r.start}</td>
                      <td className="py-1.5 px-2 text-slate-600">{r.break}</td>
                      <td className="py-1.5 px-2">
                        <span className={`px-1.5 py-0.5 rounded text-[11px] ${logCellClass(r.logKind)}`}>{r.log}</span>
                      </td>
                      <td className="py-1.5 pl-2 pr-4 text-slate-600">{r.info}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/*Profile: bottom flush with Root-Cause Assistant block*/}
          <Card className={`flex-1 min-h-[200px] flex flex-col overflow-hidden ${profile ? "border-l-4 border-l-[var(--accent)]" : ""}`}>
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
              <h2 className="font-semibold text-slate-800">Profile employee</h2>
              {profile && (
                <button
                  type="button"
                  onClick={() => { setSelectedRowId(null); setSelectedEmployeeId(null); }}
                  className="text-slate-400 hover:text-slate-600 text-sm"
                  aria-label="Reset selection"
                >
                  ✕ Reset
                </button>
              )}
            </CardHeader>
            <CardBody className="pt-0 min-h-0 overflow-y-auto">
              {profile ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-1 text-sm border-b border-slate-200 pb-3">
                    <span className="text-slate-500">Full name</span>
                    <span className="col-span-2 sm:col-span-3 font-medium text-slate-800">{profile.name}</span>
                    <span className="text-slate-500">Job title</span>
                    <span className="col-span-2 sm:col-span-3 text-slate-700">{profile.position}</span>
                    <span className="text-slate-500">Subdivision</span>
                    <span className="col-span-2 sm:col-span-3 text-slate-700">{profile.department}</span>
                    <span className="text-slate-500">Supervisor</span>
                    <span className="col-span-2 sm:col-span-3 text-slate-700">{profile.manager}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <section>
                      <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Tolerances</h3>
                      <ul className="text-slate-700 text-sm space-y-1">
                        {profile.permits.map((p, i) => (
                          <li key={i}>{p}</li>
                        ))}
                      </ul>
                    </section>
                    <section>
                      <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Certificates</h3>
                      <ul className="text-slate-700 text-sm space-y-1">
                        {profile.certificates.map((c, i) => (
                          <li key={i}>{c}</li>
                        ))}
                      </ul>
                    </section>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <section>
                      <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Achievements for last year</h3>
                      <ul className="text-slate-700 text-sm space-y-1">
                        {profile.achievementsLastYear.length ? profile.achievementsLastYear.map((a, i) => (
                          <li key={i}>{a}</li>
                        )) : <li className="text-slate-400">—</li>}
                      </ul>
                    </section>
                    <section>
                      <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Errors for last year</h3>
                      <ul className="text-slate-700 text-sm space-y-1">
                        {profile.errorsLastYear.length ? profile.errorsLastYear.map((e, i) => (
                          <li key={i} className="text-red-700/90">{e}</li>
                        )) : <li className="text-slate-400">—</li>}
                      </ul>
                    </section>
                  </div>
                  <section>
                    <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Load by tasks for latest three days</h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-slate-200 text-slate-500">
                            <th className="text-left py-1.5 font-medium">Period</th>
                            <th className="text-left py-1.5 font-medium">Task</th>
                            <th className="text-left py-1.5 font-medium">Times</th>
                            <th className="text-left py-1.5 font-medium">Status</th>
                          </tr>
                        </thead>
                        <tbody className="text-slate-700">
                          {profile.workloadLast3Days.map((w, i) => (
                            <tr key={i} className="border-b border-slate-100">
                              <td className="py-1.5">{w.date}</td>
                              <td className="py-1.5">{w.task}</td>
                              <td className="py-1.5">{w.hours} h</td>
                              <td className="py-1.5">{w.status}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center text-slate-400">
                  <p className="text-sm mb-1">Select record V table «Stream data»</p>
                  <p className="text-xs">Click by line or ID will open profile employee</p>
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      </div>

      {/*Modal window for correspondence with AI-bot*/}
      {aiBotOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40"
          onClick={() => {
            setAiBotOpen(false);
            setAiReportOpenIndex(null);
            setAiPendingBotMessage(null);
            if (aiBotTimeoutRef.current) { clearTimeout(aiBotTimeoutRef.current); aiBotTimeoutRef.current = null; }
          }}
        >
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[85vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-3 border-b border-slate-200">
              <h3 className="font-semibold text-slate-800 text-sm">Correspondence with AI-bot</h3>
              <button
                type="button"
                onClick={() => {
                  setAiBotOpen(false);
                  setAiReportOpenIndex(null);
                  setAiPendingBotMessage(null);
                  if (aiBotTimeoutRef.current) { clearTimeout(aiBotTimeoutRef.current); aiBotTimeoutRef.current = null; }
                }}
                className="text-slate-400 hover:text-slate-600 text-lg"
              >
                ×
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-2 min-h-[200px]">
              {aiChatMessages.length === 0 && !aiPendingBotMessage && (
                <p className="text-xs text-slate-500">Open chat with bot — it will suggest sending additional signal information.</p>
              )}
              {aiPendingBotMessage && (
                <div className="flex items-center gap-2 text-xs p-2 rounded-lg bg-slate-100 mr-4 w-fit">
                  <span className="flex gap-0.5" aria-hidden>
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-pulse" />
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-pulse" style={{ animationDelay: "0.15s" }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-pulse" style={{ animationDelay: "0.3s" }} />
                  </span>
                  <span className="font-medium text-slate-500">AI-bot is typing...</span>
                </div>
              )}
              {aiChatMessages.map((m, i) => (
                <div key={i} className="space-y-1">
                  <div className={`text-xs p-2 rounded-lg ${m.role === "user" ? "bg-[var(--accent-light)] ml-4" : "bg-slate-100 mr-4"}`}>
                    {m.role === "bot" && <span className="font-medium text-slate-500">AI-bot: </span>}
                    {m.role === "bot" ? renderBotMessageText(m.text) : m.text}
                    {m.role === "bot" && m.reportId && (
                      <div className="mt-2">
                        <button
                          type="button"
                          onClick={() => setAiReportOpenIndex(aiReportOpenIndex === i ? null : i)}
                          className="text-[var(--accent)] font-medium hover:underline text-[11px]"
                        >
                          {aiReportOpenIndex === i ? "Collapse report ▲" : "Brief report (click to view) ▼"}
                        </button>
                      </div>
                    )}
                  </div>
                  {m.reportId && aiReportOpenIndex === i && (
                    <div className="ml-4 mr-4 p-3 rounded-lg border border-slate-200 bg-slate-50 text-[11px] text-slate-700 space-y-3">
                      {AI_BOT_REPORT_ITEMS.map((row, ri) => (
                        <div key={ri} className="border-b border-slate-100 pb-2 last:border-0 last:pb-0">
                          <span className="font-medium text-slate-800">{row.signal}</span> — ID {row.employeeId}, {row.name}, {row.department}, {row.position}. Criticality: {row.criticality}. Measures: {row.measures}.
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => {
                          setAiReportOpenIndex(null);
                          if (!aiRedirectSent) {
                            setAiRedirectSent(true);
                            setAiPendingBotMessage({ text: AI_ANALYTICS_REDIRECT_TEXT });
                          }
                        }}
                        className="mt-2 px-3 py-1.5 rounded bg-slate-200 text-slate-700 hover:bg-slate-300 text-[11px] font-medium"
                      >
                        Close
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
            <div className="p-3 border-t border-slate-200 flex gap-2">
              <input
                type="text"
                value={aiChatInput}
                onChange={(e) => setAiChatInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    sendAiBotMessage();
                  }
                }}
                placeholder="Enter a message (eg Yes / Ok / Let's go)..."
                className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={() => {
                  sendAiBotMessage();
                }}
                className="px-3 py-2 rounded-lg bg-[var(--accent)] text-white text-sm font-medium"
              >
                Send
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
