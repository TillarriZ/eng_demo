"use client";

import Link from "next/link";
import Card, { CardBody } from "@/components/ui/Card";

export default function CalculatorAnalyticsPage() {
  return (
    <div className="space-y-6">
      <Link href="/calculator" className="text-sm text-[var(--accent)] hover:underline">
        ← HF Calculator
      </Link>
      <h1 className="text-xl font-bold text-slate-800">Analytics</h1>
      <p className="text-slate-600 text-sm">
        Dashboard based on analyzed documentation and process flows: estimated loss exposure, contradictions, gaps, and deviations.
      </p>

      {/* Estimated loss exposure */}
      <Card accent>
        <CardBody>
          <h2 className="text-sm font-semibold text-slate-700 mb-3">Estimated loss exposure</h2>
          <p className="text-slate-600 text-sm mb-4">
            The estimate is based on uploaded documentation and process data, including identified contradictions, gaps, deviations, and poorly defined workflows.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-slate-50 rounded-lg p-4">
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Total estimated losses (annual)</p>
              <p className="text-xl font-bold text-slate-800 mt-1">$4.2M - $7.1M</p>
              <p className="text-xs text-slate-500 mt-1">under current HF risk levels</p>
            </div>
            <div className="bg-slate-50 rounded-lg p-4">
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Cost per error</p>
              <p className="text-xl font-bold text-slate-800 mt-1">$180k - $420k</p>
              <p className="text-xs text-slate-500 mt-1">average across processes</p>
            </div>
            <div className="bg-slate-50 rounded-lg p-4">
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Cost per incorrect decision</p>
              <p className="text-xl font-bold text-slate-800 mt-1">$320k - $580k</p>
              <p className="text-xs text-slate-500 mt-1">per process when deviations occur</p>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Contradictions, gaps, deviations */}
      <Card>
        <CardBody>
          <h2 className="text-sm font-semibold text-slate-700 mb-3">Detected contradictions, gaps, and deviations</h2>
          <p className="text-slate-600 text-sm mb-4">
            Documentation and process analysis identified the following.
          </p>
          <div className="space-y-3">
            <div className="flex gap-3 p-3 bg-amber-50 rounded-lg border border-amber-200">
              <span className="text-amber-600 font-medium shrink-0">Contradictions:</span>
              <span className="text-slate-700 text-sm">A mismatch between preflight instruction section 4.1 and service regulation 32: system checks appear in different sequences. This creates a risk of skipped steps when teams switch documents.</span>
            </div>
            <div className="flex gap-3 p-3 bg-amber-50 rounded-lg border border-amber-200">
              <span className="text-amber-600 font-medium shrink-0">Gaps:</span>
              <span className="text-slate-700 text-sm">Document 31 does not describe actions for tower communication loss during taxi. No fallback channel or escalation path is provided.</span>
            </div>
            <div className="flex gap-3 p-3 bg-slate-50 rounded-lg border border-slate-200">
              <span className="text-slate-600 font-medium shrink-0">Deviations:</span>
              <span className="text-slate-700 text-sm">Actual time spent on the "Before Takeoff" checklist is on average 15% below the standard in logs; in 22% of cases, the "Flaps check" step occurs after roll initiation.</span>
            </div>
            <div className="flex gap-3 p-3 bg-slate-50 rounded-lg border border-slate-200">
              <span className="text-slate-600 font-medium shrink-0">Incorrectly structured processes:</span>
              <span className="text-slate-700 text-sm">In one regulation, the "ATC coordination" step appears after "Taxi to runway," which does not match the real sequence and increases the risk of ground conflicts.</span>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Summary: potential cost per error / decision */}
      <Card>
        <CardBody>
          <h2 className="text-sm font-semibold text-slate-700 mb-3">Summary: cost per error and per incorrect decision by process</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-2 font-medium text-slate-700">Process / area</th>
                  <th className="text-right py-2 font-medium text-slate-700">One error (USD thousands)</th>
                  <th className="text-right py-2 font-medium text-slate-700">One incorrect decision (USD thousands)</th>
                </tr>
              </thead>
              <tbody className="text-slate-600">
                <tr className="border-b border-slate-100">
                  <td className="py-2">Preflight preparation</td>
                  <td className="text-right py-2">120 – 280</td>
                  <td className="text-right py-2">250 – 450</td>
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="py-2">Taxi / ground movement</td>
                  <td className="text-right py-2">200 – 500</td>
                  <td className="text-right py-2">400 – 700</td>
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="py-2">Approach / landing</td>
                  <td className="text-right py-2">350 – 800</td>
                  <td className="text-right py-2">500 – 1 200</td>
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="py-2">Abnormal / emergency procedures</td>
                  <td className="text-right py-2">400 – 1 000+</td>
                  <td className="text-right py-2">600 – 1 500+</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-xs text-slate-500 mt-3">
            These values are approximate and depend on event frequency, consequence severity, and the selected calculation method. For detailed analysis, use the Cost Assessment and RCA sections.
          </p>
        </CardBody>
      </Card>
    </div>
  );
}
