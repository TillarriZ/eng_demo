"use client";

import { useState, useEffect } from "react";

//Color by score (I×L)
const RISK_MATRIX_COLORS: Record<number, string> = {
  1: "#b5d1ad", 2: "#b5d1ad", 3: "#8db881", 4: "#8db881", 5: "#79A471", 6: "#79A471",
  7: "#638e59", 8: "#638e59", 9: "#3b692f", 10: "#3b692f", 11: "#95c740", 12: "#95c740",
  13: "#E4BA6A", 14: "#E4BA6A", 15: "#E4BA6A",
  16: "#cc0000", 17: "#cc0000", 18: "#cc0000", 19: "#cc0000", 20: "#cc0000",
  21: "#990000", 22: "#990000", 23: "#990000", 24: "#990000", 25: "#990000",
};

//Displayed values: bottom left 25,20,20,16; top right 1,2,2,4; exchange 15↔3 and 12↔6. Color by score.
const RISK_MATRIX_DISPLAY: Record<string, number> = {
  "5,1": 5, "5,2": 10, "5,3": 3, "5,4": 2, "5,5": 1,
  "4,1": 4, "4,2": 8, "4,3": 6, "4,4": 4, "4,5": 2,
  "3,1": 15, "3,2": 12, "3,3": 9, "3,4": 6, "3,5": 3,
  "2,1": 20, "2,2": 16, "2,3": 12, "2,4": 8, "2,5": 10,
  "1,1": 25, "1,2": 20, "1,3": 15, "1,4": 4, "1,5": 5,
};

//Realized risks by matrix cell (I × L) for display in a modal window.
const RISK_CELL_INFO: Record<string, { title: string; risks: string[] }> = {
  "1,1": { title: "Cell 25 (I=1, L=1)", risks: ["R-001 Personnel fatigue (critical)", "P-011 Dispatcher/ATC error", "P-016 Violation of work and rest regime", "R-017 Non-compliance with safety requirements"] },
  "1,2": { title: "Cell 20 (I=1, L=2)", risks: ["P-002 Operator error", "P-008 Communication failure", "R-010 Stress and deadline pressure"] },
  "1,3": { title: "Cell 15 (I=1, L=3)", risks: ["R-003 Violation of procedures (SOP)", "P-013 Incorrect application of instructions"] },
  "1,4": { title: "Cell 4 (I=1, L=4)", risks: ["R-007 Non-compliance with documentation", "R-014 Delay due to staff fault"] },
  "1,5": { title: "Cell 5 (I=1, L=5). Risks realized: 4", risks: ["P-009 Attention deficit/distraction", "R-007 Non-compliance with documentation", "R-014 Delay due to staff fault", "Errors when entering data in planning systems"] },
  "2,1": { title: "Cell 20 (I=2, L=1)", risks: ["R-004 Lack of competencies", "R-012 Violation of maintenance regulations"] },
  "2,2": { title: "Cell 16 (I=2, L=2)", risks: ["R-005 Resource overload/shortage", "P-018 Error during reception/control"] },
  "2,3": { title: "Cell 12 (I=2, L=3)", risks: ["R-006 Conflict in a team"] },
  "2,4": { title: "Cell 8 (I=2, L=4). Risks realized: 5", risks: ["P-015 Injuries during work", "R-012 Violation of maintenance regulations", "R-017 Non-compliance with safety requirements", "Violation of procedures during ground processing", "Flight delay due to staff fault"] },
  "2,5": { title: "Cell 10 (I=2, L=5). Risks realized: 6", risks: ["Single deviations in the office block", "R-008 Failure in information transmission", "P-013 Incorrect application of instructions", "P-009 Attention deficit during control", "Wrong routing or documentation", "Interference with other operations"] },
  "3,1": { title: "Cell 15 (I=3, L=1)", risks: ["P-008 Communication failure between services", "Errors when entering data in planning systems"] },
  "3,2": { title: "Cell 12 (I=3, L=2)", risks: ["Fatigue and lack of staff in dispatch services"] },
  "3,3": { title: "Cell 9 (I=3, L=3). Risks realized: 7", risks: ["Ground handling risks: qualification, shift handover", "Pressure to reduce maintenance time", "R-005 Resource overload/shortage", "P-018 Error during reception/control", "Missing a defect during inspection", "Use of inappropriate materials/tools", "Wrong decision in an unusual situation"] },
  "3,4": { title: "Cell 6 (I=3, L=4). Risks realized: 3", risks: ["Pressure to reduce maintenance time", "Violation of procedures during refueling", "P-016 Violation of work and rest regime"] },
  "3,5": { title: "Cell 3 (I=3, L=5). Risks realized: 2", risks: ["Routine failures, isolated deviations", "P-009 Attention deficit/distraction"] },
  "4,1": { title: "Cell 4 (I=4, L=1)", risks: ["P-013 Incorrect application of instructions"] },
  "4,2": { title: "Cell 8 (I=4, L=2). Risks realized: 5", risks: ["P-018 Error during reception/control", "R-012 Violation of maintenance regulations", "Quality control error", "Missing a defect during inspection", "P-015 Injuries during work"] },
  "4,3": { title: "Cell 6 (I=4, L=3). Risks realized: 3", risks: ["Violation of procedures during refueling", "R-003 Violation of procedures (SOP)", "P-013 Incorrect application of instructions"] },
  "4,4": { title: "Cell 4 (I=4, L=4)", risks: ["Wrong decisions in unusual situations"] },
  "4,5": { title: "Cell 2 (I=4, L=5)", risks: ["Minimal risk"] },
  "5,1": { title: "Cell 5 (I=5, L=1). Risks realized: 4", risks: ["P-001 Personnel fatigue (low probability)", "R-010 Stress and deadline pressure", "P-016 Violation of work and rest regime", "R-017 Non-compliance with safety requirements"] },
  "5,2": { title: "Cell 10 (I=5, L=2). Risks realized: 6", risks: ["Shortage of ATC personnel", "P-011 Dispatcher/ATC error", "Fatigue and lack of staff in dispatch services", "Failure to transfer information between services", "Errors when entering data in planning systems", "R-001 Personnel fatigue"] },
  "5,3": { title: "Cell 3 (I=5, L=3). Risks realized: 2", risks: ["Fatigue of the crew and dispatchers", "R-001 Personnel fatigue"] },
  "5,4": { title: "Cell 2 (I=5, L=4)", risks: ["Critical combinations (rare)"] },
  "5,5": { title: "Cell 1 (I=5, L=5)", risks: ["Minimum severity and likelihood"] },
};

type RiskMatrixProps = {
  className?: string;
  maxWidth?: string;
};

export default function RiskMatrix({ className = "", maxWidth = "320px" }: RiskMatrixProps) {
  const [modal, setModal] = useState<{ imp: number; lik: number; score: number; displayVal: number } | null>(null);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModal(null);
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, []);

  return (
    <>
      <div className={`flex flex-col gap-1 w-full ${className}`} style={{ maxWidth }}>
        <div className="flex gap-1">
          <span className="w-6 shrink-0 text-[10px] font-medium text-slate-400 flex items-center justify-center">L</span>
          <div className="grid grid-cols-5 gap-1 flex-1 min-w-0">
            {[1, 2, 3, 4, 5].map((n) => (
              <span key={n} className="flex items-center justify-center text-[10px] font-medium text-slate-600 aspect-square min-w-0">
                {n}
              </span>
            ))}
          </div>
        </div>
        <div className="flex gap-1">
          <span className="w-6 shrink-0 text-[10px] font-medium text-slate-500 flex items-center justify-center">I</span>
          <div className="grid grid-cols-5 gap-1 flex-1 min-w-0">
            {[5, 4, 3, 2, 1].map((imp) =>
              [1, 2, 3, 4, 5].map((lik) => {
                const score = imp * lik;
                const displayVal = RISK_MATRIX_DISPLAY[`${imp},${lik}`] ?? score;
                const cellKey = `${imp},${lik}`;
                const riskCount = RISK_CELL_INFO[cellKey]?.risks?.length ?? 0;
                const bg = RISK_MATRIX_COLORS[score] ?? "#e6e6e6";
                const isRed = score >= 16;
                return (
                  <button
                    key={`${imp}-${lik}`}
                    type="button"
                    onClick={() => setModal({ imp, lik, score, displayVal })}
                    className={`aspect-square min-w-[36px] min-h-[36px] rounded flex items-center justify-center text-[11px] font-semibold cursor-pointer hover:ring-2 hover:ring-offset-0.5 hover:ring-slate-400 active:scale-95 transition-transform ${isRed ? "text-white" : "text-slate-800"}`}
                    style={{ backgroundColor: bg }}
                    title={`Cell (I=${imp}, L=${lik}). Implemented risks: ${riskCount}. Click for details.`}
                  >
                    {riskCount}
                  </button>
                );
              })
            )}
          </div>
        </div>
        <p className="text-[10px] text-slate-400 pl-8">L →</p>
      </div>

      {modal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setModal(null)} aria-hidden />
          <div
            className="relative bg-white rounded-xl shadow-xl border border-[var(--border)] w-full max-w-md max-h-[85vh] overflow-y-auto"
            role="dialog"
            aria-labelledby="risk-cell-title"
          >
            <div className="sticky top-0 bg-white border-b border-[var(--border)] px-4 py-3 flex items-center justify-between">
              <h2 id="risk-cell-title" className="text-base font-semibold text-slate-800">
                {RISK_CELL_INFO[`${modal.imp},${modal.lik}`]?.title ?? `Cell ${modal.displayVal} (I=${modal.imp}, L=${modal.lik})`}
              </h2>
              <button
                type="button"
                onClick={() => setModal(null)}
                className="p-2 rounded hover:bg-slate-100 text-slate-600"
                aria-label="Close"
              >
                ×
              </button>
            </div>
            <div className="p-4">
              <p className="text-xs text-slate-500 mb-3">
                Implemented risks, attributed To given cell matrices (heaviness I × probability L = {modal.displayVal}).
              </p>
              <ul className="space-y-2 text-sm text-slate-700">
                {(RISK_CELL_INFO[`${modal.imp},${modal.lik}`]?.risks ?? ["There are no recorded sales for this cell."]).map((r, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-[var(--accent)] mt-0.5">•</span>
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
