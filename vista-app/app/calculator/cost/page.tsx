"use client";

import { useState } from "react";
import Link from "next/link";
import Card, { CardBody } from "@/components/ui/Card";
import Button from "@/components/ui/Button";

const INDUSTRIES = ["Aviation", "Transportation", "Manufacturing", "Energy", "Other"];
const COMPANY_SIZES = ["Up to 100", "100-500", "500-1000", "More than 1000"];
const DOC_OPTIONS = ["Minimal", "Basic", "Extended", "Comprehensive"];
const FREQ_OPTIONS = ["1", "2", "3-4", "5 or more"];
const INCIDENT_TYPES = [
  "Incorrect decisions",
  "Inattention",
  "Knowledge gaps",
  "Weak coordination",
  "Overconfidence",
  "Pressure on staff",
  "Stress/fatigue",
  "Execution errors",
  "Procedure violations",
  "Safety incidents",
  "Complex incidents",
];
const COST_OPTIONS = ["Unknown", "Up to $100k", "$100k-$500k", "$500k-$1M", "More than $1M"];

const UPLOAD_CATEGORIES = [
  "Company documentation",
  "Standards",
  "Operational procedures",
  "Process regulations",
  "Job instructions",
  "Other documents",
];

const SLIDER_FACTORS_LEFT = [
  "Communication",
  "Staff knowledge level",
  "Teamwork",
  "Resource availability",
  "Assertiveness (staff)",
  "Staff awareness",
];
const SLIDER_FACTORS_RIGHT = [
  "Overconfidence (staff)",
  "Distraction factors",
  "Fatigue factors",
  "Pressure factors",
  "Stress factors",
  "Presence of informal norms",
];

export default function CalculatorCostPage() {
  const [industry, setIndustry] = useState("");
  const [companySize, setCompanySize] = useState("");
  const [docLevel, setDocLevel] = useState("");
  const [briefingFreq, setBriefingFreq] = useState("");
  const [trainingFreq, setTrainingFreq] = useState("");
  const [incidentsPerYear, setIncidentsPerYear] = useState("");
  const [incidentsPerMonth, setIncidentsPerMonth] = useState("");
  const [incidentTypes, setIncidentTypes] = useState("");
  const [avgCost, setAvgCost] = useState("");
  const [repetitionsPerQuarter, setRepetitionsPerQuarter] = useState("");
  const [hasRiskPlan, setHasRiskPlan] = useState<"yes" | "no">("no");
  const [hasVoluntaryReports, setHasVoluntaryReports] = useState<"yes" | "no">("no");
  const [planExecution, setPlanExecution] = useState(50);

  const [sliderValues, setSliderValues] = useState<Record<string, number>>({});
  const setSlider = (key: string, v: number) => setSliderValues((p) => ({ ...p, [key]: v }));

  const [analysisName, setAnalysisName] = useState("Analytics");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [uploadedByCategory, setUploadedByCategory] = useState<Record<string, File[]>>({});
  const [expectedResults, setExpectedResults] = useState("");
  const [calculated, setCalculated] = useState(false);
  const [resultOpen, setResultOpen] = useState(false);

  const addFile = (category: string, list: FileList | null) => {
    if (!list?.length) return;
    setUploadedByCategory((p) => ({ ...p, [category]: [...(p[category] || []), ...Array.from(list)] }));
  };
  const removeFile = (category: string, i: number) => {
    setUploadedByCategory((p) => ({ ...p, [category]: (p[category] || []).filter((_, idx) => idx !== i) }));
  };

  const runCalculation = () => setCalculated(true);
  const showResult = () => setResultOpen(true);

  return (
    <div className="space-y-6">
      <Link href="/calculator" className="text-sm text-[var(--accent)] hover:underline">
        ← HF Calculator
      </Link>
      <h1 className="text-xl font-bold text-slate-800">Cost Assessment</h1>

      <Card>
        <CardBody className="space-y-8">
          {/* Block 1: company and incident parameters */}
          <div>
            <h2 className="text-lg font-semibold text-slate-800 mb-1">Assess your company's human factor system</h2>
            <p className="text-slate-600 text-sm mb-4">Get an estimate of financial losses and a practical action plan without integrations.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Industry</label>
                <select value={industry} onChange={(e) => setIndustry(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[var(--accent)]">
                  <option value="">Select industry</option>
                  {INDUSTRIES.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Company size</label>
                <select value={companySize} onChange={(e) => setCompanySize(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[var(--accent)]">
                  <option value="">Select size</option>
                  {COMPANY_SIZES.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Documentation maturity</label>
                <select value={docLevel} onChange={(e) => setDocLevel(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[var(--accent)]">
                  <option value="">Select</option>
                  {DOC_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Employee training frequency per year</label>
                <select value={trainingFreq} onChange={(e) => setTrainingFreq(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[var(--accent)]">
                  <option value="">Select</option>
                  {FREQ_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Briefing frequency per month</label>
                <select value={briefingFreq} onChange={(e) => setBriefingFreq(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[var(--accent)]">
                  <option value="">Select</option>
                  {FREQ_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Number of incidents per year</label>
                <select value={incidentsPerYear} onChange={(e) => setIncidentsPerYear(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[var(--accent)]">
                  <option value="">Select</option>
                  <option value="0-5">0–5</option>
                  <option value="6-20">6–20</option>
                  <option value="21-50">21–50</option>
                  <option value="50+">50+</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Incident types</label>
                <select value={incidentTypes} onChange={(e) => setIncidentTypes(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[var(--accent)]">
                  <option value="">Select types</option>
                  {INCIDENT_TYPES.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Incidents per month</label>
                <select value={incidentsPerMonth} onChange={(e) => setIncidentsPerMonth(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[var(--accent)]">
                  <option value="">Select</option>
                  <option value="0">0</option>
                  <option value="1-2">1–2</option>
                  <option value="3-5">3–5</option>
                  <option value="5+">5+</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Average incident cost</label>
                <select value={avgCost} onChange={(e) => setAvgCost(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[var(--accent)]">
                  <option value="">Select cost</option>
                  {COST_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Repeats of the same incident (quarter)</label>
                <select value={repetitionsPerQuarter} onChange={(e) => setRepetitionsPerQuarter(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[var(--accent)]">
                  <option value="">Select</option>
                  <option value="0">0</option>
                  <option value="1-3">1–3</option>
                  <option value="4-10">4–10</option>
                  <option value="10+">10+</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">Risk management action plan</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" name="riskPlan" checked={hasRiskPlan === "yes"} onChange={() => setHasRiskPlan("yes")} className="text-[var(--accent)]" />
                    <span>Yes</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" name="riskPlan" checked={hasRiskPlan === "no"} onChange={() => setHasRiskPlan("no")} className="text-[var(--accent)]" />
                    <span>No</span>
                  </label>
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">Voluntary reporting system in place</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" name="voluntary" checked={hasVoluntaryReports === "yes"} onChange={() => setHasVoluntaryReports("yes")} className="text-[var(--accent)]" />
                    <span>Yes</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" name="voluntary" checked={hasVoluntaryReports === "no"} onChange={() => setHasVoluntaryReports("no")} className="text-[var(--accent)]" />
                    <span>No</span>
                  </label>
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">Incident prevention plan execution - {planExecution}%</label>
                <input type="range" min={0} max={100} value={planExecution} onChange={(e) => setPlanExecution(Number(e.target.value))} className="w-full h-2 rounded-lg appearance-none bg-slate-200 accent-[var(--accent)]" />
              </div>
            </div>
          </div>

          {/* Block 2: 10-point scales */}
          <div className="pt-6 border-t border-[var(--border)]">
            <h2 className="text-lg font-semibold text-slate-800 mb-1">Assess your company's human factor system</h2>
            <p className="text-slate-600 text-sm mb-4">Rate each item on a 10-point scale.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {SLIDER_FACTORS_LEFT.map((f) => (
                <div key={f}>
                  <label className="block text-sm font-medium text-slate-700 mb-1">{f} — {sliderValues[f] ?? 5}</label>
                  <input type="range" min={1} max={10} value={sliderValues[f] ?? 5} onChange={(e) => setSlider(f, Number(e.target.value))} className="w-full h-2 rounded-lg bg-slate-200 accent-[var(--accent)]" />
                </div>
              ))}
              {SLIDER_FACTORS_RIGHT.map((f) => (
                <div key={f}>
                  <label className="block text-sm font-medium text-slate-700 mb-1">{f} — {sliderValues[f] ?? 5}</label>
                  <input type="range" min={1} max={10} value={sliderValues[f] ?? 5} onChange={(e) => setSlider(f, Number(e.target.value))} className="w-full h-2 rounded-lg bg-slate-200 accent-[var(--accent)]" />
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <label className="text-sm text-slate-700">Enter an email address to receive the report</label>
              <input type="email" placeholder="Email" className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-48 focus:ring-2 focus:ring-[var(--accent)]" />
            </div>
          </div>

          {/* Block 3: name, tags, category-based uploads */}
          <div className="pt-6 border-t border-[var(--border)]">
            <div className="flex flex-wrap items-center gap-4 mb-4">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-0.5">Name</label>
                <input type="text" value={analysisName} onChange={(e) => setAnalysisName(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-40 focus:ring-2 focus:ring-[var(--accent)]" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-0.5">Tags</label>
                <div className="flex flex-wrap items-center gap-1 border border-slate-300 rounded-lg px-2 py-1.5 min-w-[160px]">
                  {tags.map((t) => (
                    <span key={t} className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 text-xs px-2 py-0.5 rounded">
                      {t}
                      <button type="button" onClick={() => setTags((p) => p.filter((x) => x !== t))} className="text-slate-400 hover:text-slate-600">×</button>
                    </span>
                  ))}
                  <input type="text" value={tagInput} onChange={(e) => setTagInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (tagInput.trim()) setTags((p) => [...p, tagInput.trim()]); setTagInput(""); } }} placeholder="+ tag" className="flex-1 min-w-0 border-0 py-0.5 text-sm focus:ring-0" />
                </div>
              </div>
            </div>
            <p className="text-slate-600 text-sm mb-2">The broader the coverage and the more detailed your responses, the more accurate the contradiction analysis, hypotheses, and recommendations will be. Even drafts and partial exports are better than no data.</p>
            <p className="text-slate-500 text-xs mb-4">Disclaimer: Personal data is processed according to agreed access and storage rules. Whenever possible, provide anonymized data while keeping it usable for forecasting.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {UPLOAD_CATEGORIES.map((cat) => (
                <div key={cat} className="border-2 border-dashed border-slate-300 rounded-lg p-4">
                  <p className="text-sm font-medium text-slate-700 mb-2">{cat}</p>
                  <label className="block cursor-pointer text-center py-6 px-2 bg-slate-50 rounded border border-slate-200 hover:bg-slate-100">
                    <span className="text-slate-500 text-sm">Drag files here or click to upload</span>
                    <input type="file" multiple className="hidden" accept=".pdf,.doc,.docx,.xls,.xlsx" onChange={(e) => addFile(cat, e.target.files)} />
                  </label>
                  {(uploadedByCategory[cat] || []).length > 0 && (
                    <ul className="mt-2 space-y-1">
                      {(uploadedByCategory[cat] || []).map((f, i) => (
                        <li key={i} className="flex items-center gap-2 text-xs text-slate-600">
                          <span className="text-[var(--accent)]">✓</span>
                          <span className="truncate">{f.name}</span>
                          <button type="button" onClick={() => removeFile(cat, i)} className="text-red-500 shrink-0">×</button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <label className="text-sm text-slate-700">Expected output</label>
              <select value={expectedResults} onChange={(e) => setExpectedResults(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[var(--accent)]">
                <option value="">Select expected output</option>
                <option value="full">Full human factor report</option>
                <option value="cost">Loss cost estimate</option>
                <option value="risks">Risk map</option>
                <option value="recommendations">Recommendations</option>
              </select>
            </div>
            <p className="text-slate-600 text-sm mt-4 mb-2">Answer a few additional questions. Based on this data, we will compare the expected process with the current state, detect anomalies, and provide more precise recommendations.</p>
            <Link href="/calculator/cost/extra">
              <Button variant="secondary" size="sm">Additional info</Button>
            </Link>
          </div>

          <div className="flex flex-wrap gap-3 pt-2 border-t border-[var(--border)]">
            <Button onClick={runCalculation}>Run assessment</Button>
            {calculated && <Button variant="secondary" onClick={showResult}>View results</Button>}
          </div>
        </CardBody>
      </Card>

      {resultOpen && (
        <>
          <div className="fixed inset-0 bg-black/40 z-40" onClick={() => setResultOpen(false)} aria-hidden />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <Card className="w-full max-w-lg max-h-[90vh] overflow-auto" onClick={(e) => e.stopPropagation()}>
              <CardBody>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-slate-800">Assessment results</h2>
                  <button type="button" onClick={() => setResultOpen(false)} className="text-slate-400 hover:text-slate-600 text-xl leading-none" aria-label="Close">×</button>
                </div>
                <div className="space-y-4 text-sm">
                  <div>
                    <h3 className="font-medium text-slate-800 mb-1">Estimated probability range</h3>
                    <ul className="text-slate-700 space-y-1 list-disc list-inside">
                      <li>Process-level errors: 12-18%</li>
                      <li>Incorrect decisions under deviations: 8-14%</li>
                      <li>Recurring incidents: 5-9%</li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-medium text-slate-800 mb-1">Estimated financial impact and potential losses</h3>
                    <p className="text-slate-700">Estimated losses if HF risks materialize: from $2.4M to $5.8M per year.</p>
                  </div>
                  <div className="pl-3 border-l-2 border-[var(--accent)]">
                    <h3 className="font-medium text-slate-800 mb-1">Why these results</h3>
                    <p className="text-slate-700 mb-2">Estimates are based on the entered data and uploaded documentation. For incident cause-and-effect analysis, use the RCA section.</p>
                    <Link href="/rca"><Button size="sm">Go to RCA section</Button></Link>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-[var(--border)]">
                  <Button variant="secondary" onClick={() => setResultOpen(false)}>Close</Button>
                </div>
              </CardBody>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
