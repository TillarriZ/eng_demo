"use client";

import { useState } from "react";
import Link from "next/link";
import Card, { CardBody } from "@/components/ui/Card";
import Button from "@/components/ui/Button";

const selectClass =
  "w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[var(--accent)] focus:border-[var(--accent)] outline-none bg-white";

export default function CalculatorCostExtraPage() {
  const [q1, setQ1] = useState("");
  const [q2, setQ2] = useState("");
  const [q3, setQ3] = useState("");
  const [q4, setQ4] = useState("");
  const [q5, setQ5] = useState("");
  const [comments, setComments] = useState("");

  return (
    <div className="space-y-6">
      <Link href="/calculator/cost" className="text-sm text-[var(--accent)] hover:underline">
        ← Cost Assessment
      </Link>
      <h1 className="text-xl font-bold text-slate-800">Additional Information</h1>
      <p className="text-slate-600 text-sm">
        Answer a few extra questions to refine context. The more complete your data, the more accurate the analysis and recommendations.
      </p>

      <Card>
        <CardBody className="space-y-6">
          <h2 className="text-sm font-semibold text-slate-700">Questionnaire 1: Process context</h2>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              How often are regulations and instructions reviewed?
            </label>
            <select className={selectClass} value={q1} onChange={(e) => setQ1(e.target.value)}>
              <option value="">Select</option>
              <option value="yearly">Once a year</option>
              <option value="halfyear">Twice a year</option>
              <option value="quarterly">Quarterly</option>
              <option value="on_change">Whenever changes occur</option>
              <option value="rarely">Rarely</option>
              <option value="never">Never reviewed</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Do you conduct incident debriefs (flight or shift debriefs)?
            </label>
            <select className={selectClass} value={q2} onChange={(e) => setQ2(e.target.value)}>
              <option value="">Select</option>
              <option value="yes">Yes</option>
              <option value="no">No</option>
              <option value="partial">Partially</option>
            </select>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardBody className="space-y-6">
          <h2 className="text-sm font-semibold text-slate-700">Questionnaire 2: Resources and workload</h2>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Average staff workload during peak periods
            </label>
            <select className={selectClass} value={q3} onChange={(e) => setQ3(e.target.value)}>
              <option value="">Select</option>
              <option value="0-50">0–50%</option>
              <option value="51-70">51–70%</option>
              <option value="71-90">71–90%</option>
              <option value="91-100">91–100%</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Reserve staffing in critical areas</label>
            <select className={selectClass} value={q4} onChange={(e) => setQ4(e.target.value)}>
              <option value="">Select</option>
              <option value="yes">Yes</option>
              <option value="no">No</option>
              <option value="partial">Partially</option>
            </select>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardBody className="space-y-6">
          <h2 className="text-sm font-semibold text-slate-700">Questionnaire 3: Human factors</h2>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Do you run stress/fatigue assessments?
            </label>
            <select className={selectClass} value={q5} onChange={(e) => setQ5(e.target.value)}>
              <option value="">Select</option>
              <option value="regular">Regularly</option>
              <option value="sometimes">Occasionally</option>
              <option value="no">No</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Additional comments (risks, bottlenecks)
            </label>
            <select className={selectClass} value={comments} onChange={(e) => setComments(e.target.value)}>
              <option value="">Select or leave blank</option>
              <option value="high_risk">High risks in key areas</option>
              <option value="bottlenecks">Staffing bottlenecks exist</option>
              <option value="training_gaps">Training and briefing gaps</option>
              <option value="none">No significant remarks</option>
              <option value="other">Other (will specify separately)</option>
            </select>
          </div>
        </CardBody>
      </Card>

      <div className="flex flex-wrap gap-3">
        <Link href="/calculator/cost">
          <Button variant="secondary">Back to Cost Assessment</Button>
        </Link>
        <Button>Save responses</Button>
      </div>
    </div>
  );
}
