 "use client";

import { useState } from "react";
import Card, { CardBody } from "@/components/ui/Card";
import { DetailsExpandChevron } from "@/components/ui/ExpandChevron";
import type { FpmAppendixHTableRow } from "@/lib/cbta/fpmAppendixHMappingData";
import {
  FPM_APPENDIX_H_COMPETENCIES,
  FPM_APPENDIX_H_PHASES,
  FPM_APPENDIX_H_THREAT_GROUPS,
} from "@/lib/cbta/fpmAppendixHMappingData";

const summaryRowClass =
  "cursor-pointer list-none flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-left [&::-webkit-details-marker]:hidden hover:bg-slate-50/80";

function MappingCell({ value }: { value: string }) {
  const hasStar = value.endsWith("*");
  const base = hasStar ? value.slice(0, -1) : value;
  const chip =
    "inline-flex min-w-[2rem] items-center justify-center rounded px-1.5 py-0.5 text-[10px] font-bold tabular-nums border";
  if (base === "—" || base === "–" || base === "-") {
    return (
      <span className={`${chip} border-orange-200 bg-orange-50 text-orange-800`} title="Not applicable (N/A in source column)">
        —{hasStar ? "*" : ""}
      </span>
    );
  }
  if (base === "R") {
    return (
      <span className={`${chip} border-emerald-200 bg-emerald-50 text-emerald-800`} title="Relevant - OB demonstration required">
        R{hasStar ? "*" : ""}
      </span>
    );
  }
  if (base === "C") {
    return (
      <span className={`${chip} border-amber-200 bg-amber-50 text-amber-900`} title="Conditional - context dependent">
        C{hasStar ? "*" : ""}
      </span>
    );
  }
  if (base === "I") {
    return (
      <span className={`${chip} border-slate-200 bg-slate-100 text-slate-600`} title="Irrelevant - demonstration not expected">
        I{hasStar ? "*" : ""}
      </span>
    );
  }
  return (
    <span className={`${chip} border-slate-200 bg-white text-slate-700`} title={value}>
      {value}
    </span>
  );
}

function MappingTable({ rows }: { rows: FpmAppendixHTableRow[] }) {
  return (
    <div className="overflow-x-auto border-t border-slate-100">
      <table className="min-w-full text-left text-xs">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50/90 text-[10px] uppercase tracking-wide text-slate-600">
            <th className="sticky left-0 z-[1] bg-slate-50/90 py-2 pl-4 pr-3 font-semibold">Task / threat</th>
            {FPM_APPENDIX_H_COMPETENCIES.map((c) => (
              <th key={c} className="px-1.5 py-2 text-center font-semibold whitespace-nowrap">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={`${row.rowKey}-${row.label}`} className="border-b border-slate-100 last:border-0">
              <td className="sticky left-0 z-[1] bg-white py-2 pl-4 pr-3 align-top text-slate-800">
                <span className="font-mono text-[10px] text-slate-500">{row.rowKey}</span>
                <span className="mt-0.5 block font-medium text-slate-800 leading-snug">{row.label}</span>
              </td>
              {row.cells.map((cell, i) => (
                <td key={`${row.rowKey}-${i}`} className="px-1.5 py-2 text-center align-middle">
                  <MappingCell value={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function DirectorFpmAppendixHMapping() {
  const [expandAll, setExpandAll] = useState(false);

  return (
    <Card>
      <CardBody className="space-y-4">
        <div>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-slate-800">Task/Threat to OB mapping</h2>
            <button
              type="button"
              onClick={() => setExpandAll((v) => !v)}
              className="text-xs px-2.5 py-1 rounded border border-slate-300 text-slate-700 hover:bg-slate-50"
            >
              {expandAll ? "Collapse all" : "Expand all"}
            </button>
          </div>
          <p className="text-xs text-slate-600 mt-1 max-w-3xl leading-relaxed">
            Mapping of competencies to sub-tasks by flight phase and to representative threat categories.
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 divide-y divide-slate-200 overflow-hidden">
          {FPM_APPENDIX_H_PHASES.map((phase) => (
            <details key={phase.taskNumber} className="group bg-white" open={expandAll}>
              <summary className={`${summaryRowClass}`}>
                <span className="font-semibold text-slate-800 text-sm pr-2">
                  Phase / Task {phase.taskNumber}
                  <span className="mt-0.5 block text-xs font-normal text-slate-600 max-w-2xl">{phase.title}</span>
                </span>
                <DetailsExpandChevron className="shrink-0" />
              </summary>
              <MappingTable rows={phase.rows} />
            </details>
          ))}
        </div>

        <details className="group rounded-lg border border-slate-200 bg-white overflow-hidden" open={expandAll}>
          <summary className={`${summaryRowClass} rounded-t-lg`}>
            <span className="font-semibold text-slate-800 text-sm">
              Threats
              <span className="mt-0.5 block text-xs font-normal text-slate-600">
                Grouped by category (Meteorology, Terrain, Airline, Airport, Traffic)
              </span>
            </span>
            <DetailsExpandChevron className="shrink-0" />
          </summary>
          <div className="border-t border-slate-200 divide-y divide-slate-100 bg-slate-50/40">
            {FPM_APPENDIX_H_THREAT_GROUPS.map((g) => (
              <details key={g.groupKey} className="group/manual bg-white" open={expandAll}>
                <summary className={`${summaryRowClass} px-4 py-2.5 bg-slate-50/60`}>
                  <span className="text-sm font-medium text-slate-800">{g.groupTitle}</span>
                  <span className="flex items-center gap-2">
                    <span className="text-[10px] text-slate-500 tabular-nums">{g.rows.length} rows</span>
                    <DetailsExpandChevron namedGroup="manual" className="shrink-0" />
                  </span>
                </summary>
                <MappingTable rows={g.rows} />
              </details>
            ))}
          </div>
        </details>

        <div className="flex flex-wrap gap-3 text-[10px] text-slate-600">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-1">
            <span className="font-bold text-emerald-800">R</span> relevant
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2 py-1">
            <span className="font-bold text-amber-900">C</span> conditional
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-2 py-1">
            <span className="font-bold text-orange-800">—</span> N/A column
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-2 py-1">
            <span className="font-bold text-slate-600">I</span> irrelevant
          </span>
        </div>
      </CardBody>
    </Card>
  );
}
