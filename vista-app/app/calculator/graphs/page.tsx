"use client";

import { useState, useRef, useCallback } from "react";
import Link from "next/link";
import Card, { CardBody } from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { AnimatedGraphViewsSection } from "./AnimatedGraphs";

const MAIN_PROCESSES = [
  "Preflight preparation",
  "Before engine start checklist",
  "Engine start and taxi",
  "Before takeoff check",
  "Takeoff",
  "Climb",
  "Cruise",
  "Descent",
  "Approach",
  "Landing",
  "Landing rollout and taxi-in",
  "Post-flight check",
  "Abnormal procedures (QRH)",
  "Emergency procedures (memory items)",
  "Crew resource management (CRM)",
  "Other",
];

const RESPONSIBLE_SERVICES = [
  "Flight operations service",
  "Flight crew service",
  "Flight operations department",
  "Ground handling service",
  "ATC / dispatch service",
  "Technical maintenance service",
  "Flight safety service",
  "Flight crew training service",
  "Quality assurance service",
  "Risk management service",
  "Other",
];

export default function CalculatorGraphsPage() {
  const viewSectionRef = useRef<HTMLDivElement>(null);
  const [openBuild, setOpenBuild] = useState(false);
  const [openView, setOpenView] = useState(false);
  const [normProcess, setNormProcess] = useState(MAIN_PROCESSES[0]);
  const [normService, setNormService] = useState(RESPONSIBLE_SERVICES[0]);
  const [normServicesCount, setNormServicesCount] = useState("3");

  const goToResult = useCallback(() => {
    setOpenBuild(false);
    setOpenView(true);
    setTimeout(() => viewSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
  }, []);

  return (
    <div className="space-y-6">
      <Link href="/calculator" className="text-sm text-[var(--accent)] hover:underline">
        ← HF Calculator
      </Link>
      <h1 className="text-xl font-bold text-slate-800">Graphs</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card
          className="cursor-pointer hover:border-[var(--accent)] transition-colors"
          onClick={() => setOpenBuild((v) => !v)}
        >
          <CardBody className="flex items-center justify-between">
            <span className="font-medium text-slate-800">Build graphs</span>
            <span className={`text-slate-500 transition-transform ${openBuild ? "rotate-180" : ""}`}>▼</span>
          </CardBody>
        </Card>
        <Card
          className="cursor-pointer hover:border-[var(--accent)] transition-colors"
          onClick={() => setOpenView((v) => !v)}
        >
          <CardBody className="flex items-center justify-between">
            <span className="font-medium text-slate-800">View graphs</span>
            <span className={`text-slate-500 transition-transform ${openView ? "rotate-180" : ""}`}>▼</span>
          </CardBody>
        </Card>
      </div>

      {openBuild && (
        <Card>
          <CardBody>
            <h2 className="text-sm font-semibold text-slate-700 mb-4">Build graph</h2>

            <div className="mb-8 pb-6 border-b border-[var(--border)]">
              <h3 className="font-medium text-slate-800 mb-3">Normative graph</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Main process</label>
                  <select
                    value={normProcess}
                    onChange={(e) => setNormProcess(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                  >
                    {MAIN_PROCESSES.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Responsible service</label>
                  <select
                    value={normService}
                    onChange={(e) => setNormService(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                  >
                    {RESPONSIBLE_SERVICES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <Input
                    label="Number of involved services"
                    type="number"
                    min={1}
                    value={normServicesCount}
                    onChange={(e) => setNormServicesCount(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Upload documentation</label>
                  <div className="flex items-center gap-2 flex-wrap">
                    <label htmlFor="norm-doc-file" className="cursor-pointer">
                      <span className="inline-block px-3 py-1.5 rounded text-sm bg-slate-100 text-slate-700 hover:bg-slate-200">Choose file</span>
                    </label>
                    <input id="norm-doc-file" type="file" multiple accept=".pdf,.doc,.docx" className="hidden" />
                    <Button type="button" variant="secondary" size="sm">Integration</Button>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">No files selected</p>
                </div>
              </div>
            </div>

            <div className="mb-8 pb-6 border-b border-[var(--border)]">
              <h3 className="font-medium text-slate-800 mb-3">Event graph</h3>
              <p className="text-slate-600 text-sm mb-2">Upload data from actual execution (task logs) or connect via integration.</p>
              <div className="flex items-center gap-2 flex-wrap">
                <label htmlFor="event-graph-file" className="cursor-pointer">
                  <span className="inline-block px-3 py-1.5 rounded text-sm bg-slate-100 text-slate-700 hover:bg-slate-200">Choose file</span>
                </label>
                <input id="event-graph-file" type="file" multiple accept=".csv,.xlsx,.json,.xml" className="hidden" />
                <Button type="button" variant="secondary" size="sm">Integration</Button>
              </div>
              <p className="text-xs text-slate-500 mt-1">No files selected</p>
            </div>

            <div className="mb-8 pb-6 border-b border-[var(--border)]">
              <h3 className="font-medium text-slate-800 mb-3">Interaction graph</h3>
              <p className="text-slate-600 text-sm mb-2">Upload data from actual execution (task logs) or connect via integration.</p>
              <div className="flex items-center gap-2 flex-wrap">
                <label htmlFor="interaction-graph-file" className="cursor-pointer">
                  <span className="inline-block px-3 py-1.5 rounded text-sm bg-slate-100 text-slate-700 hover:bg-slate-200">Choose file</span>
                </label>
                <input id="interaction-graph-file" type="file" multiple accept=".csv,.xlsx,.json,.xml" className="hidden" />
                <Button type="button" variant="secondary" size="sm">Integration</Button>
              </div>
              <p className="text-xs text-slate-500 mt-1">No files selected</p>
            </div>

            <div>
              <h3 className="font-medium text-slate-800 mb-3">Human factor components graph</h3>
              <p className="text-slate-600 text-sm mb-2">Upload data from actual execution (task logs) or connect via integration.</p>
              <div className="flex items-center gap-2 flex-wrap">
                <label htmlFor="hf-graph-file" className="cursor-pointer">
                  <span className="inline-block px-3 py-1.5 rounded text-sm bg-slate-100 text-slate-700 hover:bg-slate-200">Choose file</span>
                </label>
                <input id="hf-graph-file" type="file" multiple accept=".csv,.xlsx,.json,.xml" className="hidden" />
                <Button type="button" variant="secondary" size="sm">Integration</Button>
              </div>
              <p className="text-xs text-slate-500 mt-1">No files selected</p>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Button onClick={goToResult}>Build selected graphs</Button>
            </div>
          </CardBody>
        </Card>
      )}

      {openView && (
        <div ref={viewSectionRef}>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <h2 className="text-sm font-semibold text-slate-700">View graphs</h2>
            <Link href="/calculator/graphs/result">
              <Button variant="secondary" size="sm">Go to results and dashboard</Button>
            </Link>
          </div>
          <AnimatedGraphViewsSection />
        </div>
      )}
    </div>
  );
}
