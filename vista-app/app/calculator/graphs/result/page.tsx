"use client";

import React from "react";
import Link from "next/link";
import Card, { CardBody, CardHeader } from "@/components/ui/Card";

const EVENTS_BY_YEAR = [391, 415, 252, 236];
const FATALITIES_BY_YEAR = [391, 415, 252, 236];
const GROUND_FATALITIES_BY_YEAR = [13, 2, 2, 18];
const YEARS = ["2018", "2020", "2021", "2022"];

const BY_COUNTRY = [
  { name: "USA", count: 2095 },
  { name: "Brazil", count: 274 },
  { name: "Canada", count: 226 },
  { name: "Mexico", count: 128 },
  { name: "Russia", count: 98 },
  { name: "France", count: 85 },
];
const BY_CONTINENT = [
  { name: "North America", count: 2949 },
  { name: "Europe", count: 525 },
  { name: "South America", count: 525 },
  { name: "Asia", count: 183 },
  { name: "Africa", count: 168 },
];

const BY_PHASE = [
  { phase: "Ground", count: 67 },
  { phase: "Takeoff", count: 446 },
  { phase: "Climb", count: 242 },
  { phase: "En-route", count: 966 },
  { phase: "Approach", count: 380 },
  { phase: "Landing", count: 13 },
  { phase: "Other", count: 124 },
];

const BY_CATEGORY = [
  { name: "Private", count: 368 },
  { name: "Unknown", count: 368 },
  { name: "Training", count: 347 },
  { name: "Non-scheduled", count: 309 },
  { name: "Corporate", count: 185 },
  { name: "Agricultural", count: 170 },
];

const BY_ICAO = [
  { cat: "UNK", count: 502 },
  { cat: "LOC-I", count: 459 },
  { cat: "SCF-PP", count: 421 },
  { cat: "ARC", count: 408 },
  { cat: "RE", count: 343 },
  { cat: "SCF-NP", count: 174 },
  { cat: "OTHR", count: 164 },
  { cat: "FUEL", count: 140 },
];

const INCIDENT_ROWS = [
  { date: "15.10.2023", type: "Cessna 208", country: "France", fatalities: 1, cat: "AC", icao: "UNK" },
  { date: "12.10.2023", type: "Piper PA-46", country: "USA", fatalities: 2, cat: "AC", icao: "LOC-I" },
  { date: "08.10.2023", type: "Boeing 737", country: "Russia", fatalities: 0, cat: "AC", icao: "RE" },
  { date: "01.10.2023", type: "A320", country: "Germany", fatalities: 0, cat: "AC", icao: "SCF-PP" },
];

const IMPACT_LABELS = ["Negligible (1)", "Minor (2)", "Moderate (3)", "Major (4)", "Catastrophic (5)"];
const LIKELIHOOD_LABELS = ["Rare (1)", "Unlikely (2)", "Possible (3)", "Likely (4)", "Frequent (5)"];

function BarMini({ values, maxVal }: { values: number[]; maxVal: number }) {
  return (
    <div className="flex items-end gap-0.5 h-8">
      {values.map((v, i) => (
        <div
          key={i}
          className="flex-1 min-w-[4px] rounded-t bg-[var(--accent)]"
          style={{ height: `${Math.max(4, (v / maxVal) * 100)}%` }}
          title={`${YEARS[i]}: ${v}`}
        />
      ))}
    </div>
  );
}

export default function CalculatorGraphsResultPage() {
  const maxEvents = Math.max(...EVENTS_BY_YEAR);
  const maxPhase = Math.max(...BY_PHASE.map((p) => p.count));

  return (
    <div className="space-y-6">
      <Link href="/calculator/graphs" className="text-sm text-[var(--accent)] hover:underline">
        ← Graphs
      </Link>
      <h1 className="text-xl font-bold text-slate-800">Assessment results and HF dashboard</h1>
      <p className="text-slate-600 text-sm">
        Summary by events, flight phases, categories, and risk map (aligned with HF analytics).
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="bg-emerald-50 border-emerald-200">
          <CardBody>
            <p className="text-2xl font-bold text-slate-800">4123</p>
            <p className="text-sm text-slate-600">Events</p>
            <BarMini values={EVENTS_BY_YEAR} maxVal={maxEvents} />
            <p className="text-xs text-slate-500 mt-1">{YEARS.join(" ")}</p>
          </CardBody>
        </Card>
        <Card className="bg-emerald-100 border-emerald-300">
          <CardBody>
            <p className="text-2xl font-bold text-slate-800">2317</p>
            <p className="text-sm text-slate-600">Fatalities</p>
            <BarMini values={FATALITIES_BY_YEAR} maxVal={maxEvents} />
            <p className="text-xs text-slate-500 mt-1">{YEARS.join(" ")}</p>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <p className="text-2xl font-bold text-slate-800">56</p>
            <p className="text-sm text-slate-600">Ground fatalities</p>
            <BarMini values={GROUND_FATALITIES_BY_YEAR} maxVal={20} />
            <p className="text-xs text-slate-500 mt-1">{YEARS.join(" ")}</p>
          </CardBody>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <h2 className="font-semibold text-slate-800 text-sm">By country of origin</h2>
          </CardHeader>
          <CardBody className="pt-0">
            <ul className="space-y-1 text-sm">
              {BY_COUNTRY.map((c, i) => (
                <li key={i} className="flex justify-between">
                  <span className="text-slate-700">{c.name}</span>
                  <span className="font-medium text-slate-800">{c.count}</span>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
        <Card>
          <CardHeader>
            <h2 className="font-semibold text-slate-800 text-sm">By continent</h2>
          </CardHeader>
          <CardBody className="pt-0">
            <ul className="space-y-1 text-sm">
              {BY_CONTINENT.map((c, i) => (
                <li key={i} className="flex justify-between">
                  <span className="text-slate-700">{c.name}</span>
                  <span className="font-medium text-slate-800">{c.count}</span>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <h2 className="font-semibold text-slate-800 text-sm">Events by flight phase</h2>
        </CardHeader>
        <CardBody className="pt-0">
          <div className="flex flex-wrap items-end gap-2">
            {BY_PHASE.map((p, i) => (
              <div key={i} className="flex flex-col items-center gap-1">
                <span className="text-xs font-medium text-slate-600">{p.count}</span>
                <div
                  className="w-12 rounded-t bg-[var(--accent)]"
                  style={{ height: `${Math.max(8, (p.count / maxPhase) * 120)}px` }}
                />
                <span className="text-xs text-slate-500 max-w-[60px] text-center">{p.phase}</span>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <h2 className="font-semibold text-slate-800 text-sm">By category</h2>
          </CardHeader>
          <CardBody className="pt-0">
            <ul className="space-y-2 text-sm">
              {BY_CATEGORY.map((c, i) => (
                <li key={i} className="flex justify-between items-center gap-2">
                  <span className="text-slate-700">{c.name}</span>
                  <span className="font-medium text-slate-800">{c.count}</span>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
        <Card>
          <CardHeader>
            <h2 className="font-semibold text-slate-800 text-sm">By ICAO category</h2>
          </CardHeader>
          <CardBody className="pt-0">
            <ul className="space-y-2 text-sm">
              {BY_ICAO.map((c, i) => (
                <li key={i} className="flex justify-between items-center gap-2">
                  <span className="text-slate-700">{c.cat}</span>
                  <span className="font-medium text-slate-800">{c.count}</span>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <h2 className="font-semibold text-slate-800 text-sm">Risk map (Impact x Likelihood)</h2>
        </CardHeader>
        <CardBody className="pt-0 overflow-x-auto">
          <div className="inline-grid grid-cols-6 gap-0.5 text-center text-xs">
            <div className="p-1 text-slate-500" />
            {LIKELIHOOD_LABELS.map((l, i) => (
              <div key={i} className="p-1 text-slate-500 font-medium">{l}</div>
            ))}
            {[1, 2, 3, 4, 5].map((imp) => (
              <React.Fragment key={imp}>
                <div className="p-1 text-slate-500 font-medium">{IMPACT_LABELS[imp - 1]}</div>
                {[1, 2, 3, 4, 5].map((lik) => {
                  const score = imp * lik;
                  const green = Math.max(0, 255 - score * 25);
                  const red = Math.min(255, score * 25);
                  return (
                    <div
                      key={`${imp}-${lik}`}
                      className="w-10 h-8 rounded flex items-center justify-center text-white font-medium"
                      style={{ backgroundColor: `rgb(${red},${green},100)` }}
                    >
                      {score}
                    </div>
                  );
                })}
              </React.Fragment>
            ))}
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="font-semibold text-slate-800 text-sm">Incident list</h2>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="text-left p-2 font-medium text-slate-700">Date</th>
                <th className="text-left p-2 font-medium text-slate-700">Aircraft type</th>
                <th className="text-left p-2 font-medium text-slate-700">Country</th>
                <th className="text-left p-2 font-medium text-slate-700">Fatalities</th>
                <th className="text-left p-2 font-medium text-slate-700">Cat.</th>
                <th className="text-left p-2 font-medium text-slate-700">ICAO</th>
              </tr>
            </thead>
            <tbody>
              {INCIDENT_ROWS.map((r, i) => (
                <tr key={i} className="border-b border-slate-100">
                  <td className="p-2 text-slate-700">{r.date}</td>
                  <td className="p-2 text-slate-700">{r.type}</td>
                  <td className="p-2 text-slate-700">{r.country}</td>
                  <td className="p-2 text-slate-700">{r.fatalities}</td>
                  <td className="p-2 text-slate-700">{r.cat}</td>
                  <td className="p-2 text-slate-700">{r.icao}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <CardBody className="border-t border-slate-200 pt-2">
          <p className="text-xs text-slate-500">Total fatalities in table: 2317 (summary)</p>
        </CardBody>
      </Card>
    </div>
  );
}
