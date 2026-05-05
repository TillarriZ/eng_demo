"use client";

import Link from "next/link";
import Card, { CardBody } from "@/components/ui/Card";
import ReliabilityTrendsChart from "./ReliabilityTrendsChart";

export default function CoPilotTrendsPage() {
  return (
    <div className="space-y-6">
      <Link href="/copilot" className="text-sm text-[var(--accent)] hover:underline">
        ← Employee CoPilot Assistant
      </Link>
      <h1 className="text-xl font-bold text-slate-800">Company Trends</h1>
      <p className="text-slate-600 text-sm">
        Professional reliability trends across the company and peer groups, compared with your trend.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <Card accent className="order-2 lg:order-1">
          <CardBody>
            <h2 className="text-sm font-semibold text-slate-700 mb-3">Insights for You</h2>
            <ul className="space-y-3 text-sm text-slate-700">
              <li className="pl-3 border-l-2 border-[var(--accent)]">
                <span className="font-medium text-slate-800">Where you stand:</span>
                {" "}
                From 2021 to 2024, your trend stayed above the average for first officers, B-777 first officers, and the B-777 fleet group overall. In the latest period (2024-2025), your score declined and moved below the average in those groups. Your current personal human-factor level of 7.2/10 is still within the optimal range, but the downward trend needs attention.
              </li>
              <li className="pl-3 border-l-2 border-slate-300">
                <span className="font-medium text-slate-800">Strengths:</span>
                {" "}
                Consistently strong simulator results (94%), low stress level (32%), prior captain experience on B-737, and a successful transition to B-777. Psychological profile is in Prognostic Group 1. You also have documented achievements for safety and quality performance.
              </li>
              <li className="pl-3 border-l-2 border-slate-300">
                <span className="font-medium text-slate-800">How to improve the trend:</span>
                {" "}
                Focus on the factors connected to the latest decline: fatigue management and pre-night-flight rest discipline (radar data shows elevated "Fatigue" and "Physiological factors" in night sessions). Renew approvals expiring in 2026 on time. Follow the Profile section's "Development Opportunities" recommendations and, if needed, review audio anomaly cases with a psychologist or supervisor.
              </li>
              <li className="pl-3 border-l-2 border-slate-300">
                <span className="font-medium text-slate-800">Watch-outs:</span>
                {" "}
                Avoid further decline below peer averages for first officers, B-777 first officers, and the B-777 fleet group. In 2025, the B-777 first-officer benchmark is above your trend, so restoring your level above that benchmark is a practical target. Regularly review assigned risks (5 active), execute mitigation actions, and keep CRM and human-factor practices consistent in both briefings and flight operations.
              </li>
            </ul>
          </CardBody>
        </Card>
        <Card className="order-1 lg:order-2">
          <CardBody>
            <h2 className="text-sm font-semibold text-slate-700 mb-4">Professional Reliability: Trends</h2>
            <ReliabilityTrendsChart variant="copilot" />
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
