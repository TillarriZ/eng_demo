"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";

type RiskRow = {
  id: string;
  num: number;
  name: string;
  riskNumber: string;
  status: string;
  businessProcess: string;
  processGoal: string;
  riskFactor: string;
  impact: string;
  likelihood: string;
  consequences: string;
  costImpact: string;
  owner: string;
  relations: string;
  measures: string;
  initialRisk: number;
  residualRisk: number;
  dateModified: string;
  dateCreated: string;
};

const MOCK_RISKS: RiskRow[] = [
  {
    id: "1",
    num: 1,
    name: "Shortage of ATC personnel",
    riskNumber: "R-HF-001",
    status: "Active",
    businessProcess: "Air traffic control",
    processGoal: "Safety and regularity of flights",
    riskFactor: "Human factor, staffing",
    impact: "High",
    likelihood: "Probably",
    consequences: "Delays, increased load on dispatchers",
    costImpact: "85 000",
    owner: "Head of Dispatch Service",
    relations: "R-HF-002, R-HF-005",
    measures: "Rotation, fatigue monitoring, reserve",
    initialRisk: 72,
    residualRisk: 35,
    dateModified: "10.02.2025",
    dateCreated: "15.01.2024",
  },
  {
    id: "2",
    num: 2,
    name: "Crew fatigue",
    riskNumber: "R-HF-002",
    status: "Active",
    businessProcess: "Flight operations",
    processGoal: "Flight safety",
    riskFactor: "FRMS, shift schedules",
    impact: "Critical",
    likelihood: "Rarely",
    consequences: "Errors, procedural violations",
    costImpact: "120 000",
    owner: "Chief of Flight Operations",
    relations: "R-HF-001, R-HF-003",
    measures: "FRMS, flight limits, simulators",
    initialRisk: 65,
    residualRisk: 28,
    dateModified: "08.02.2025",
    dateCreated: "20.02.2024",
  },
  {
    id: "3",
    num: 3,
    name: "Communication failures between services",
    riskNumber: "R-HF-003",
    status: "In monitoring",
    businessProcess: "Operational flight control",
    processGoal: "Timeliness of departures",
    riskFactor: "Coordination, tools",
    impact: "Average",
    likelihood: "Sometimes",
    consequences: "Delays, duplicate requests",
    costImpact: "45 000",
    owner: "OCC",
    relations: "R-HF-001",
    measures: "Single channel, AI assistant",
    initialRisk: 48,
    residualRisk: 22,
    dateModified: "05.02.2025",
    dateCreated: "10.03.2024",
  },
  {
    id: "4",
    num: 4,
    name: "Insufficient qualifications of ground personnel",
    riskNumber: "R-HF-004",
    status: "Active",
    businessProcess: "Aircraft ground handling",
    processGoal: "Timeliness and quality of service",
    riskFactor: "Training, rotation",
    impact: "Average",
    likelihood: "Sometimes",
    consequences: "Errors during refueling, loading, delays",
    costImpact: "62 000",
    owner: "Head of ground service",
    relations: "R-HF-003, R-HF-007",
    measures: "ATT, simulators, mentoring",
    initialRisk: 42,
    residualRisk: 20,
    dateModified: "01.02.2025",
    dateCreated: "05.04.2024",
  },
  {
    id: "5",
    num: 5,
    name: "Violation of safety procedures during refueling",
    riskNumber: "R-HF-005",
    status: "Active",
    businessProcess: "Aviation fuel management",
    processGoal: "Safety and fuel accounting",
    riskFactor: "Human factor, control",
    impact: "High",
    likelihood: "Rarely",
    consequences: "Spill, fire, injuries",
    costImpact: "180 000",
    owner: "Responsible for fuel",
    relations: "R-HF-001, R-HF-004",
    measures: "Checklists, access control, training",
    initialRisk: 56,
    residualRisk: 28,
    dateModified: "09.02.2025",
    dateCreated: "12.04.2024",
  },
  {
    id: "6",
    num: 6,
    name: "Errors when entering data into planning systems",
    riskNumber: "R-HF-006",
    status: "In monitoring",
    businessProcess: "Operational flight control",
    processGoal: "Correct schedule and slots",
    riskFactor: "Mindfulness, interfaces",
    impact: "Average",
    likelihood: "Sometimes",
    consequences: "Delays, duplicate flights, incorrect slots",
    costImpact: "38 000",
    owner: "OCC",
    relations: "R-HF-003",
    measures: "Validation, training, double entry",
    initialRisk: 35,
    residualRisk: 18,
    dateModified: "07.02.2025",
    dateCreated: "18.05.2024",
  },
  {
    id: "7",
    num: 7,
    name: "Fatigue of dispatchers on the night shift",
    riskNumber: "R-HF-007",
    status: "Active",
    businessProcess: "Air traffic control",
    processGoal: "Safety and regularity",
    riskFactor: "FRMS, graphics",
    impact: "Critical",
    likelihood: "Rarely",
    consequences: "Management errors, echelon conflicts",
    costImpact: "250 000",
    owner: "Head of Dispatch Service",
    relations: "R-HF-001, R-HF-004",
    measures: "Shift limits, monitoring, rotation",
    initialRisk: 70,
    residualRisk: 32,
    dateModified: "11.02.2025",
    dateCreated: "22.05.2024",
  },
  {
    id: "8",
    num: 8,
    name: "Late transfer of shifts by crews",
    riskNumber: "R-HF-008",
    status: "Active",
    businessProcess: "Flight operations",
    processGoal: "Flight safety",
    riskFactor: "Communication, checklists",
    impact: "High",
    likelihood: "Sometimes",
    consequences: "Missing data, in-flight errors",
    costImpact: "95 000",
    owner: "Chief of Flight Operations",
    relations: "R-HF-002",
    measures: "Standardization of briefings, checklists",
    initialRisk: 50,
    residualRisk: 24,
    dateModified: "04.02.2025",
    dateCreated: "01.06.2024",
  },
  {
    id: "9",
    num: 9,
    name: "Lack of information when making decisions by the dispatcher",
    riskNumber: "R-HF-009",
    status: "In monitoring",
    businessProcess: "Air traffic control",
    processGoal: "Traffic safety",
    riskFactor: "Information systems, training",
    impact: "Average",
    likelihood: "Sometimes",
    consequences: "Delays, suboptimal routes",
    costImpact: "52 000",
    owner: "Head of Dispatch Service",
    relations: "R-HF-001, R-HF-003",
    measures: "Training, interface improvement",
    initialRisk: 40,
    residualRisk: 22,
    dateModified: "06.02.2025",
    dateCreated: "10.06.2024",
  },
  {
    id: "10",
    num: 10,
    name: "Overconfidence in performing routine tasks",
    riskNumber: "R-HF-010",
    status: "Active",
    businessProcess: "Aircraft maintenance",
    processGoal: "Reliability and maintenance schedules",
    riskFactor: "Safety culture",
    impact: "High",
    likelihood: "Sometimes",
    consequences: "Skipped steps, defects",
    costImpact: "78 000",
    owner: "Head of Maintenance",
    relations: "R-HF-004",
    measures: "Checklists, audits, Just Culture",
    initialRisk: 48,
    residualRisk: 26,
    dateModified: "08.02.2025",
    dateCreated: "15.07.2024",
  },
  {
    id: "11",
    num: 11,
    name: "Pressure from management to reduce service time",
    riskNumber: "R-HF-011",
    status: "Active",
    businessProcess: "Aircraft ground handling",
    processGoal: "Departure frequency",
    riskFactor: "Organizational culture",
    impact: "High",
    likelihood: "Probably",
    consequences: "Violations of procedures, errors",
    costImpact: "88 000",
    owner: "Head of ground service",
    relations: "R-HF-004, R-HF-005",
    measures: "Security KPIs, reporting",
    initialRisk: 55,
    residualRisk: 30,
    dateModified: "12.02.2025",
    dateCreated: "20.08.2024",
  },
  {
    id: "12",
    num: 12,
    name: "Gaps in knowledge when working with new equipment",
    riskNumber: "R-HF-012",
    status: "In monitoring",
    businessProcess: "Aircraft ground handling",
    processGoal: "Quality of service",
    riskFactor: "Training, changes",
    impact: "Average",
    likelihood: "Sometimes",
    consequences: "Breakdowns, delays, injuries",
    costImpact: "44 000",
    owner: "Head of ground service",
    relations: "R-HF-004",
    measures: "Training, instructions, simulators",
    initialRisk: 36,
    residualRisk: 19,
    dateModified: "03.02.2025",
    dateCreated: "01.09.2024",
  },
  {
    id: "13",
    num: 13,
    name: "Cultural Blind Spots in Incident Investigations",
    riskNumber: "R-HF-013",
    status: "Active",
    businessProcess: "Aviation security",
    processGoal: "Reducing reps",
    riskFactor: "Just Culture, accountability",
    impact: "Average",
    likelihood: "Probably",
    consequences: "Concealment, incomplete reports",
    costImpact: "58 000",
    owner: "Head of Security",
    relations: "R-HF-010",
    measures: "Anonymous channels, training",
    initialRisk: 45,
    residualRisk: 24,
    dateModified: "05.02.2025",
    dateCreated: "10.10.2024",
  },
  {
    id: "14",
    num: 14,
    name: "Wrong decisions in unusual situations",
    riskNumber: "R-HF-014",
    status: "Active",
    businessProcess: "Flight operations",
    processGoal: "Flight safety",
    riskFactor: "Experience, simulators, procedures",
    impact: "Critical",
    likelihood: "Rarely",
    consequences: "Incidents, accidents",
    costImpact: "320 000",
    owner: "Chief of Flight Operations",
    relations: "R-HF-002, R-HF-008",
    measures: "CRM, simulators, scenarios",
    initialRisk: 68,
    residualRisk: 35,
    dateModified: "09.02.2025",
    dateCreated: "15.11.2024",
  },
  {
    id: "15",
    num: 15,
    name: "Low proportion of voluntary bug reports",
    riskNumber: "R-HF-015",
    status: "In monitoring",
    businessProcess: "Aviation security",
    processGoal: "Early identification of risks",
    riskFactor: "Just Culture, Trust",
    impact: "Average",
    likelihood: "Probably",
    consequences: "Late detection, recurrences",
    costImpact: "41 000",
    owner: "Head of Security",
    relations: "R-HF-013",
    measures: "Campaigns, anonymity, analysis without punishment",
    initialRisk: 42,
    residualRisk: 22,
    dateModified: "11.02.2025",
    dateCreated: "01.12.2024",
  },
];

export default function RiskManagementPage() {
  const [selected, setSelected] = useState<RiskRow | null>(null);
  const [showModal, setShowModal] = useState(false);

  const openDetail = (row: RiskRow) => {
    setSelected(row);
    setShowModal(true);
  };

  return (
    <div className="space-y-4 w-full max-w-[100%]">
      <h1 className="text-lg font-bold text-slate-800">Registry risks</h1>

      <div className="overflow-x-auto w-full border border-slate-200 rounded-lg bg-white">
        <table className="w-full text-xs" style={{ minWidth: "960px" }}>
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              <th className="text-left py-2 px-1.5 font-semibold text-slate-700 text-[10px] leading-tight break-words whitespace-normal align-top w-8 min-w-[32px]">№</th>
              <th className="text-left py-2 px-1.5 font-semibold text-slate-700 text-[10px] leading-tight break-words whitespace-normal align-top min-w-[100px]">Name the risk</th>
              <th className="text-left py-2 px-1.5 font-semibold text-slate-700 text-[10px] leading-tight break-words whitespace-normal align-top min-w-[72px]">Number the risk</th>
              <th className="text-left py-2 px-1.5 font-semibold text-slate-700 text-[10px] leading-tight break-words whitespace-normal align-top min-w-[52px]">Status</th>
              <th className="text-left py-2 px-1.5 font-semibold text-slate-700 text-[10px] leading-tight break-words whitespace-normal align-top min-w-[90px]">Business-process</th>
              <th className="text-left py-2 px-1.5 font-semibold text-slate-700 text-[10px] leading-tight break-words whitespace-normal align-top min-w-[90px]">Target business-process</th>
              <th className="text-left py-2 px-1.5 font-semibold text-slate-700 text-[10px] leading-tight break-words whitespace-normal align-top min-w-[70px]">Risk-factor</th>
              <th className="text-left py-2 px-1.5 font-semibold text-slate-700 text-[10px] leading-tight break-words whitespace-normal align-top min-w-[56px]">Influence</th>
              <th className="text-left py-2 px-1.5 font-semibold text-slate-700 text-[10px] leading-tight break-words whitespace-normal align-top min-w-[68px]">Probability</th>
              <th className="text-left py-2 px-1.5 font-semibold text-slate-700 text-[10px] leading-tight break-words whitespace-normal align-top min-w-[80px]">Consequences</th>
              <th className="text-left py-2 px-1.5 font-semibold text-slate-700 text-[10px] leading-tight break-words whitespace-normal align-top min-w-[72px]">Price the risk ($)</th>
              <th className="text-left py-2 px-1.5 font-semibold text-slate-700 text-[10px] leading-tight break-words whitespace-normal align-top min-w-[80px]">Owner the risk</th>
              <th className="text-left py-2 px-1.5 font-semibold text-slate-700 text-[10px] leading-tight break-words whitespace-normal align-top min-w-[72px]">Events</th>
              <th className="text-left py-2 px-1.5 font-semibold text-slate-700 text-[10px] leading-tight break-words whitespace-normal align-top min-w-[72px]">Original. risk %</th>
              <th className="text-left py-2 px-1.5 font-semibold text-slate-700 text-[10px] leading-tight break-words whitespace-normal align-top min-w-[72px]">Remainder. risk %</th>
              <th className="text-left py-2 px-1.5 font-semibold text-slate-700 text-[10px] leading-tight break-words whitespace-normal align-top min-w-[64px]">Date sod.</th>
            </tr>
          </thead>
          <tbody>
            {MOCK_RISKS.map((row) => (
              <tr
                key={row.id}
                className="border-b border-slate-100 hover:bg-slate-50/80 cursor-pointer"
                onClick={() => openDetail(row)}
              >
                <td className="py-1.5 px-1.5 text-slate-700 text-[11px] align-top">{row.num}</td>
                <td className="py-1.5 px-1.5 text-slate-700 font-medium text-[11px] leading-tight break-words whitespace-normal align-top" title={row.name}>{row.name}</td>
                <td className="py-1.5 px-1.5 text-slate-600 text-[11px] break-words align-top">{row.riskNumber}</td>
                <td className="py-1.5 px-1.5 align-top">
                  <span className={`px-1.5 py-0.5 rounded text-[10px] ${row.status === "Active" ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-700"}`}>
                    {row.status}
                  </span>
                </td>
                <td className="py-1.5 px-1.5 text-slate-600 text-[11px] leading-tight break-words whitespace-normal align-top" title={row.businessProcess}>{row.businessProcess}</td>
                <td className="py-1.5 px-1.5 text-slate-600 text-[11px] leading-tight break-words whitespace-normal align-top" title={row.processGoal}>{row.processGoal}</td>
                <td className="py-1.5 px-1.5 text-slate-600 text-[11px] leading-tight break-words whitespace-normal align-top" title={row.riskFactor}>{row.riskFactor}</td>
                <td className="py-1.5 px-1.5 text-slate-700 text-[11px] align-top">{row.impact}</td>
                <td className="py-1.5 px-1.5 text-slate-700 text-[11px] align-top">{row.likelihood}</td>
                <td className="py-1.5 px-1.5 text-slate-600 text-[11px] leading-tight break-words whitespace-normal align-top" title={row.consequences}>{row.consequences}</td>
                <td className="py-1.5 px-1.5 text-slate-700 text-[11px] align-top">{row.costImpact}</td>
                <td className="py-1.5 px-1.5 text-slate-600 text-[11px] leading-tight break-words whitespace-normal align-top" title={row.owner}>{row.owner}</td>
                <td className="py-1.5 px-1.5 text-slate-600 text-[11px] leading-tight break-words whitespace-normal align-top" title={row.measures}>{row.measures}</td>
                <td className="py-1.5 px-1.5 text-slate-700 text-[11px] align-top">{row.initialRisk}</td>
                <td className="py-1.5 px-1.5 text-slate-700 text-[11px] align-top">{row.residualRisk}</td>
                <td className="py-1.5 px-1.5 text-slate-500 text-[11px] align-top">{row.dateCreated}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-[10px] text-slate-500">For viewing details click on term.</p>

      {/*Detailed risk information (modal window)*/}
      {showModal && selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40" onClick={() => setShowModal(false)}>
          <div
            className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-5 text-sm"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-start mb-3">
              <h3 className="text-base font-semibold text-slate-800">Detailed information o risk</h3>
              <button
                type="button"
                className="text-slate-400 hover:text-slate-600 text-xl leading-none"
                onClick={() => setShowModal(false)}
              >
                ×
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-slate-500 text-xs mb-0.5">Name</p>
                <p className="font-medium text-slate-800">{selected.name}</p>
              </div>
              <div>
                <p className="text-slate-500 text-xs mb-0.5">Number the risk</p>
                <p className="text-slate-700">{selected.riskNumber}</p>
              </div>
              <div>
                <p className="text-slate-500 text-xs mb-0.5">Date creation</p>
                <p className="text-slate-700">{selected.dateCreated}</p>
              </div>
              <div>
                <p className="text-slate-500 text-xs mb-0.5">Date changes</p>
                <p className="text-slate-700">{selected.dateModified}</p>
              </div>
            </div>
            <h4 className="text-sm font-semibold text-slate-700 mt-4 mb-2">Assessment the risk</h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
              <div><p className="text-slate-500 text-xs">Status</p><p className="text-slate-700">{selected.status}</p></div>
              <div><p className="text-slate-500 text-xs">Criticality</p><p className="text-slate-700">{selected.impact}</p></div>
              <div><p className="text-slate-500 text-xs">Influence</p><p className="text-slate-700">{selected.impact}</p></div>
              <div><p className="text-slate-500 text-xs">Probability</p><p className="text-slate-700">{selected.likelihood}</p></div>
              <div><p className="text-slate-500 text-xs">Initial risk %</p><p className="text-slate-700">{selected.initialRisk}</p></div>
              <div><p className="text-slate-500 text-xs">Residual risk %</p><p className="text-slate-700">{selected.residualRisk}</p></div>
            </div>
            <h4 className="text-sm font-semibold text-slate-700 mt-4 mb-2">Financial information</h4>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><p className="text-slate-500 text-xs">Price the risk ($)</p><p className="text-slate-700">{selected.costImpact}</p></div>
            </div>
            <h4 className="text-sm font-semibold text-slate-700 mt-4 mb-2">Responsibility</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div><p className="text-slate-500 text-xs">Owner the risk</p><p className="text-slate-700">{selected.owner}</p></div>
              <div><p className="text-slate-500 text-xs">Business-process</p><p className="text-slate-700">{selected.businessProcess}</p></div>
              <div className="sm:col-span-2"><p className="text-slate-500 text-xs">Target business-process</p><p className="text-slate-700">{selected.processGoal}</p></div>
            </div>
            <h4 className="text-sm font-semibold text-slate-700 mt-4 mb-2">Details the risk</h4>
            <div className="space-y-2 text-sm">
              <div><p className="text-slate-500 text-xs">Risk-factor</p><p className="text-slate-700">{selected.riskFactor}</p></div>
              <div><p className="text-slate-500 text-xs">Consequences</p><p className="text-slate-700">{selected.consequences}</p></div>
            </div>
            <h4 className="text-sm font-semibold text-slate-700 mt-4 mb-2">Relationships</h4>
            <p className="text-slate-700 text-sm">Related elements: {selected.relations}</p>
            <h4 className="text-sm font-semibold text-slate-700 mt-4 mb-2">Events by risk</h4>
            <p className="text-slate-700 text-sm">Applicable measure: {selected.measures}</p>
            <h4 className="text-sm font-semibold text-slate-700 mt-4 mb-2">Implementation the risk</h4>
            <p className="text-slate-700 text-sm">Was whether realization: No</p>
            <div className="mt-5 flex gap-2">
              <Button variant="secondary" onClick={() => setShowModal(false)}>Close</Button>
              <Button>Edit</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
