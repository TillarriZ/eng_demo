import Link from "next/link";
import Card, { CardBody } from "@/components/ui/Card";
import CbtaBackLink from "@/components/cbta/CbtaBackLink";
import FlightSafetyDashboard from "@/components/cbta/FlightSafetyDashboard";
import { DEMO_MATRIX, FLIGHT_SAFETY_JUST_CULTURE_BRIDGE } from "@/lib/cbta/data";

export default function CbtaSafetyPage() {
  return (
    <div className="space-y-8">
      <div>
        <CbtaBackLink />
        <h1 className="text-xl font-bold text-slate-800 mt-2">Flight safety</h1>
        <p className="text-sm text-slate-600 max-w-3xl mt-1">
          This view contains aggregated CBTA signals for SMS review. Individual free-text comments are hidden here; only
          fleet-level summaries and topic distribution (shares/percentages) are shown.
        </p>
        <p className="text-xs text-slate-500 max-w-3xl mt-1">
          CBTA training ratings <strong className="text-slate-700">are not</strong> voluntary safety reports and do not
          replace investigation outcomes; compare themes only at fleet level.
        </p>
      </div>

      <FlightSafetyDashboard />

      <Card>
        <CardBody className="text-sm text-slate-600 space-y-3">
          <h2 className="text-sm font-semibold text-slate-800">Related (Just Culture)</h2>
          <p>
            Voluntary safety reports are tracked separately from CBTA ratings. For organizational learning, align voluntary
            themes with training trends only at aggregated fleet level, without linking to individual narratives in this view.
          </p>
          <div className="rounded-md border border-[var(--border)] bg-slate-50/80 px-3 py-2.5 text-xs text-slate-600 space-y-2">
            <p className="font-semibold text-slate-700">{FLIGHT_SAFETY_JUST_CULTURE_BRIDGE.windowLabel}</p>
            <ul className="list-disc pl-4 space-y-1">
              <li>
                Reports received (included in SMS review):{" "}
                <span className="font-semibold tabular-nums text-slate-800">
                  {FLIGHT_SAFETY_JUST_CULTURE_BRIDGE.messagesReceived}
                </span>
              </li>
              <li>
                Themes mapped to observable behavior (OB) codes in the demo matrix:{" "}
                <span className="font-semibold tabular-nums text-slate-800">
                  {FLIGHT_SAFETY_JUST_CULTURE_BRIDGE.themesMappedToOb}
                </span>
              </li>
              <li>
                CBTA matrix competency axes (IATA Manual 2025 / operator) with recorded correlation to report themes:{" "}
                <span className="font-semibold tabular-nums text-slate-800">
                  {FLIGHT_SAFETY_JUST_CULTURE_BRIDGE.matrixCompetencyAxesWithSignal}
                </span>{" "}
                of {DEMO_MATRIX.competencies.length}
              </li>
            </ul>
            <p className="text-slate-500 leading-snug pt-1 border-t border-[var(--border)]">
              Correlations are built between <strong className="text-slate-600">aggregated themes</strong> from voluntary
              reporting and the OB catalog, plus competency axes in the evaluation matrix (IATA CBTA Manual 2025 / operator
              CBTA structure). These are SMS review cues: overlap with a hot OB or competency axis does not imply causality
              and does not replace investigation or crew assessment from a single report.
            </p>
          </div>
          <Link href="/copilot/voluntary" className="text-[var(--accent)] font-medium hover:underline inline-block">
            Voluntary reports →
          </Link>
        </CardBody>
      </Card>
    </div>
  );
}
