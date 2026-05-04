import { DetailsExpandChevron } from "@/components/ui/ExpandChevron";
import { DEMO_MATRIX, IATA_CBTA_2025_INSTRUCTOR_ADDITIONAL_COMPETENCIES } from "@/lib/cbta/data";
import {
  CAE_GM_2025_APPENDIX_B_BY_CODE,
  CAE_GM_2025_APPENDIX_B_SOURCE,
} from "@/lib/cbta/caeGmAppendixBInstructor2025";
import { WHITE_PAPER_APPENDIX_A_BY_CODE } from "@/lib/cbta/whitePaperAppendixA";

const outerSummaryClass =
  "cursor-pointer list-none flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 text-left rounded-t-lg [&::-webkit-details-marker]:hidden hover:bg-slate-50/90";

const innerSummaryClass =
  "cursor-pointer list-none flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-left text-xs [&::-webkit-details-marker]:hidden hover:bg-slate-50/60";

const obIdClass = "font-mono text-[11px] font-semibold text-slate-800 shrink-0 min-w-[6rem]";

/**
 * Collapsible pilot + instructor competency reference on CBTA hub.
 * Pilot: IATA Flight Path Management white paper, Appendix A (print pp. 40–42).
 * Instructor: IATA CAE GM, Appendix B (print pp. 32–33).
 */
export default function CbtaManual2025CompetencyReference() {
  return (
    <details className="group/manual rounded-lg border border-slate-200 bg-slate-50/40 open:bg-white">
      <summary className={outerSummaryClass}>
        <span className="text-sm font-semibold text-slate-800">IATA CBTA - competencies</span>
        <DetailsExpandChevron namedGroup="manual" />
      </summary>
      <div className="border-t border-slate-100 px-3 py-3 space-y-4 text-sm text-slate-700">
        <p className="text-xs text-slate-500 leading-relaxed">
          Codes on the left are interface abbreviations. Pilot descriptions and OB lists follow IATA white paper references;
          instructor/evaluator descriptions follow Guidance Material. Use official publications for the full OB catalog and
          rating criteria.
        </p>
        <div className="grid gap-4 lg:grid-cols-2 lg:gap-8">
          <div>
            <h3 className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-2">Pilot</h3>
            <div className="space-y-2">
              {DEMO_MATRIX.competencies.map((c) => {
                const block = WHITE_PAPER_APPENDIX_A_BY_CODE[c.code];
                if (!block) return null;
                return (
                  <details key={c.code} className="group/pc rounded-md border border-slate-200 bg-white open:shadow-sm">
                    <summary className={innerSummaryClass}>
                      <span>
                        <span className="font-mono font-semibold text-slate-900">{c.code}</span>
                        <span className="text-slate-400 mx-1">—</span>
                        <span className="text-slate-800">{c.label}</span>
                      </span>
                      <DetailsExpandChevron namedGroup="pc" className="text-[10px]" />
                    </summary>
                    <div className="border-t border-slate-100 px-3 py-2.5 space-y-2 text-xs text-slate-700 leading-snug">
                      <p className="text-slate-600">{block.description}</p>
                      <p className="text-[11px] font-semibold text-slate-700 uppercase tracking-wide">Observable behaviours</p>
                      <ul className="space-y-2 pl-0 list-none">
                        {block.observableBehaviors.map((ob) => (
                          <li key={ob.id} className="flex gap-2">
                            <span className={obIdClass}>{ob.id}</span>
                            <span>{ob.text}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </details>
                );
              })}
            </div>
          </div>
          <div>
            <h3 className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-2">
              Instructor / evaluator (additional)
            </h3>
            <div className="space-y-2">
              {IATA_CBTA_2025_INSTRUCTOR_ADDITIONAL_COMPETENCIES.map((c) => {
                const block = CAE_GM_2025_APPENDIX_B_BY_CODE[c.code];
                if (!block) return null;
                return (
                  <details key={c.code} className="group/ie rounded-md border border-slate-200 bg-white open:shadow-sm">
                    <summary className={innerSummaryClass}>
                      <span>
                        <span className="font-mono font-semibold text-slate-900">{c.code}</span>
                        <span className="text-slate-400 mx-1">—</span>
                        <span className="text-slate-800">{c.label}</span>
                      </span>
                      <DetailsExpandChevron namedGroup="ie" className="text-[10px]" />
                    </summary>
                    <div className="border-t border-slate-100 px-3 py-2.5 space-y-2 text-xs text-slate-700 leading-snug">
                      {block.inlineBody ? (
                        <>
                          <p className="text-slate-700">{block.inlineBody}</p>
                          {c.noteRu ? <p className="text-slate-500 text-[11px]">{c.noteRu}</p> : null}
                        </>
                      ) : (
                        <>
                          {block.description ? <p className="text-slate-600">{block.description}</p> : null}
                          {c.noteRu ? <p className="text-slate-500 text-[11px]">{c.noteRu}</p> : null}
                          <p className="text-[11px] font-semibold text-slate-700 uppercase tracking-wide">Observable behaviours</p>
                          <ul className="space-y-2 pl-0 list-none">
                            {block.observableBehaviors.map((ob) => (
                              <li key={`${c.code}-${ob.id}`} className="flex gap-2">
                                <span className={obIdClass}>{ob.id}</span>
                                <span>{ob.text}</span>
                              </li>
                            ))}
                          </ul>
                        </>
                      )}
                    </div>
                  </details>
                );
              })}
            </div>
            <p className="text-[10px] text-slate-500 mt-3 leading-snug">{CAE_GM_2025_APPENDIX_B_SOURCE}</p>
          </div>
        </div>
      </div>
    </details>
  );
}
