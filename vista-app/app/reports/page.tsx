"use client";

import { useState } from "react";
import Card, { CardBody, CardHeader } from "@/components/ui/Card";

type Report = {
  id: string;
  title: string;
  date: string;
  situationSummary: string;
  processes: string[];
  risks: string[];
  processGaps: string[];
  hazardousFactors: string[];
  anomalies: string[];
  recurringEvents: string[];
  estimatedHFCost: string;
  hypotheses: string[];
  recommendations: string[];
};

const MOCK_REPORTS: Report[] = [
  {
    id: "1",
    title: "Human Factors",
    date: "10.02.2025",
    situationSummary: "Flight delays and communication breakdowns between OCC and ground services have increased. ATC understaffing during peak windows and crew fatigue are driving repeated incidents and higher operational losses.",
    processes: ["Air Traffic Control", "Ground Handling", "Flight Operations Control", "Crew Scheduling"],
    risks: ["ATC staffing shortage (probability 4/5)", "Crew fatigue during night slots", "Communication failures between OCC and operational teams"],
    processGaps: ["No unified status board for fueling and boarding", "Manual shift handovers without a checklist", "No automatic tracking of dispatcher response times"],
    hazardousFactors: ["Peak workload between 06:00-10:00 and 15:00-18:00", "Mixed teams with language barriers", "SLA pressure to shorten turnaround time"],
    anomalies: ["Sharp increase in OCC response time on days with delays over 30 minutes", "Cluster of crew late arrivals on Mondays after overnight flights"],
    recurringEvents: ["Flight SY-2407 delay (3h 15m) - pattern repeated in 12 cases over 6 months", "SOP violations during dispatcher handover - 4 cases in one quarter"],
    estimatedHFCost: "612,000 (recurring incidents 127k, errors/decisions 89k, delays 340k, repairs/losses 56k)",
    hypotheses: ["Adding 2 ATC specialists during peak windows will reduce delays by more than 20%", "AI-assisted communication workflows will cut response times below 2 minutes", "Rotation planning and FRMS controls will reduce Monday delay clusters"],
    recommendations: ["Deploy real-time stress and fatigue monitoring", "Add 2 ATC specialists for 06:00-10:00 and 15:00-18:00 slots", "Implement a single status channel for fueling and boarding with alerts", "Run communication training for mixed operational teams"],
  },
  {
    id: "2",
    title: "Human Factors",
    date: "28.01.2025",
    situationSummary: "Near-collisions and one vehicle strike were recorded in the warehouse unloading area. There are no clear pedestrian/vehicle movement rules, and spotter responsibilities are not formally assigned, which increases loading-zone risk.",
    processes: ["Aircraft Maintenance", "Quality Control", "Maintenance Planning"],
    risks: ["Checklist steps skipped during compressed turnaround windows", "Insufficient qualification coverage during contractor transitions"],
    processGaps: ["No designated pedestrian lanes or controlled movement windows in the warehouse; spotter roles are not formalized", "Risk map for the loading zone is updated too infrequently"],
    hazardousFactors: ["Poor lighting on night shifts", "Slippery surfaces during winter operations", "Time pressure caused by SLA targets"],
    anomalies: ["Increase in deviations reported in maintenance logs during December", "Correlation between technician late arrivals and departure delays"],
    recurringEvents: ["Warehouse near-collision - 2 cases this year", "Vehicle strike during unloading - 1 case"],
    estimatedHFCost: "185,000 (repairs, downtime, penalties, reputational impact)",
    hypotheses: ["Geo-alerts on the warehouse map will reduce vehicle strike risk", "Formal spotter assignments plus designated pedestrian lanes and movement rules will reduce near-collisions"],
    recommendations: ["Implement geo-alerts on the warehouse map", "Formalize spotter duties and designated pedestrian lanes in SOPs", "Improve lighting and floor markings in the loading zone", "Provide contractor retraining on procedures during team transitions"],
  },
  {
    id: "3",
    title: "Human Factors",
    date: "15.01.2025",
    situationSummary: "When flight delays exceed one hour, baggage complaints and late baggage delivery increase significantly. Check-in timing is not synchronized with real passenger arrival patterns, causing baggage flow disruptions.",
    processes: ["Passenger Services", "Baggage Handling", "Check-in Operations"],
    risks: ["Mismatch between check-in flow and baggage dispatch timing", "Complaint volume spikes when delays exceed 1 hour"],
    processGaps: ["Check-in planning does not account for actual passenger arrival distribution", "No predictive model for baggage release timing"],
    hazardousFactors: ["Departure peak-hour congestion", "Insufficient cart availability in the terminal"],
    anomalies: ["Strong correlation between late check-in closure and delayed baggage delivery (r=0.78)"],
    recurringEvents: ["Lost/delayed baggage complaints - 8 cases per month during delayed-flight periods"],
    estimatedHFCost: "94,000 (compensation, reputational impact, additional handling)",
    hypotheses: ["A predictive passenger-arrival model will align baggage operations and reduce delivery delays"],
    recommendations: ["Deploy a predictive passenger-arrival model", "Synchronize baggage logistics with check-in windows", "Increase terminal cart buffer capacity during peak periods"],
  },
];

export default function ReportsPage() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = MOCK_REPORTS.find((r) => r.id === selectedId);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-slate-800">Reports</h1>
      <p className="text-slate-600 text-sm">
        Create and review reports on risks, incidents, and reliability metrics. Click any card to open the full details.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {MOCK_REPORTS.map((r) => (
          <button
            key={r.id}
            type="button"
            onClick={() => setSelectedId(selectedId === r.id ? null : r.id)}
            className={`text-left rounded-xl border-2 p-4 transition-colors ${
              selectedId === r.id ? "border-[var(--accent)] bg-[var(--accent-light)]" : "border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50"
            }`}
          >
            <p className="font-semibold text-slate-800">{r.title}</p>
            <p className="text-sm text-slate-500 mt-1">{r.date}</p>
          </button>
        ))}
      </div>

      {selected && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <h2 className="font-semibold text-slate-800">Human Factors Report - {selected.date}</h2>
            <button type="button" onClick={() => setSelectedId(null)} className="text-slate-400 hover:text-slate-600 text-sm">Collapse</button>
          </CardHeader>
          <CardBody className="pt-0 space-y-6">
            <section className="pb-4 border-b border-slate-200">
              <h3 className="text-sm font-semibold text-slate-700 mb-2">Situation Overview</h3>
              <p className="text-slate-600 text-sm">{selected.situationSummary}</p>
            </section>
            <section>
              <h3 className="text-sm font-semibold text-slate-700 mb-2">Affected Processes</h3>
              <ul className="list-disc list-inside text-slate-600 text-sm space-y-1">
                {selected.processes.map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ul>
            </section>
            <section>
              <h3 className="text-sm font-semibold text-slate-700 mb-2">Likely Risks</h3>
              <ul className="list-disc list-inside text-slate-600 text-sm space-y-1">
                {selected.risks.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </section>
            <section>
              <h3 className="text-sm font-semibold text-slate-700 mb-2">Process Gaps</h3>
              <ul className="list-disc list-inside text-slate-600 text-sm space-y-1">
                {selected.processGaps.map((g, i) => (
                  <li key={i}>{g}</li>
                ))}
              </ul>
            </section>
            <section>
              <h3 className="text-sm font-semibold text-slate-700 mb-2">Hazardous Factors</h3>
              <ul className="list-disc list-inside text-slate-600 text-sm space-y-1">
                {selected.hazardousFactors.map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
            </section>
            <section>
              <h3 className="text-sm font-semibold text-slate-700 mb-2">Anomalies</h3>
              <ul className="list-disc list-inside text-slate-600 text-sm space-y-1">
                {selected.anomalies.map((a, i) => (
                  <li key={i}>{a}</li>
                ))}
              </ul>
            </section>
            <section>
              <h3 className="text-sm font-semibold text-slate-700 mb-2">Recurring Events</h3>
              <ul className="list-disc list-inside text-slate-600 text-sm space-y-1">
                {selected.recurringEvents.map((e, i) => (
                  <li key={i}>{e}</li>
                ))}
              </ul>
            </section>
            <section>
              <h3 className="text-sm font-semibold text-slate-700 mb-2">Estimated Human-Factors Losses</h3>
              <p className="text-slate-700 text-sm">{selected.estimatedHFCost}</p>
            </section>
            <section>
              <h3 className="text-sm font-semibold text-slate-700 mb-2">Testable Hypotheses</h3>
              <ul className="list-disc list-inside text-slate-600 text-sm space-y-1">
                {selected.hypotheses.map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
              </ul>
            </section>
            <section>
              <h3 className="text-sm font-semibold text-slate-700 mb-2">Recommendations</h3>
              <ul className="list-disc list-inside text-slate-600 text-sm space-y-1">
                {selected.recommendations.map((rec, i) => (
                  <li key={i}>{rec}</li>
                ))}
              </ul>
            </section>
          </CardBody>
        </Card>
      )}
    </div>
  );
}
