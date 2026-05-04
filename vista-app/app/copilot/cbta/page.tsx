import Link from "next/link";
import Card, { CardBody } from "@/components/ui/Card";
import { DetailsExpandChevron } from "@/components/ui/ExpandChevron";
import CbtaManual2025CompetencyReference from "@/components/cbta/CbtaManual2025CompetencyReference";
import {
  CBTA_ICAO_CBTA_URL,
  CBTA_IATA_LIBRARY_CATALOG_URL,
  CBTA_IATA_PILOT_MAINTENANCE_TRAINING_URL,
  CBTA_LIBRARY_LINKS,
  CBTA_LIBRARY_LINKS_VERIFIED_ISO,
  CBTA_LIBRARY_LINKS_VERIFIED_LABEL,
  CBTA_LIBRARY_PDF_GROUP_LABELS,
} from "@/lib/cbta/data";
import type { CbtaLibraryPdfCategory } from "@/lib/cbta/types";

const PDF_CATEGORY_ORDER: CbtaLibraryPdfCategory[] = [
  "flight_path_energy",
  "assessment_instructor",
  "ebt_program_data",
  "system_qualification",
  "easa_research_digital",
];

function ExternalLinkIcon({ className, size = 14 }: { className?: string; size?: number }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      focusable="false"
    >
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  );
}

const workspaces = [
  {
    href: "/copilot/cbta/pilot",
    title: "Pilot",
    description: "Personal workspace with session analytics and competency development support from CoPilot AI.",
  },
  {
    href: "/copilot/cbta/instructor",
    title: "Instructor",
    description: "Assigned and completed sessions, observation-based reports, and semantic OB-to-competency mapping.",
  },
  {
    href: "/copilot/cbta/director",
    title: "Director",
    description: "Flight operations oversight: pilot-instructor pairs, fleet trends, and key statistical deviations.",
  },
  {
    href: "/copilot/cbta/safety",
    title: "Flight Safety",
    description: "Aggregated CBTA themes for SMS review without default access to individual narratives.",
  },
];

export default function CbtaHubPage() {
  return (
    <div className="space-y-8">
      <div>
        <Link href="/copilot" className="text-sm text-[var(--accent)] hover:underline">
          ← Employee CoPilot Assistant
        </Link>
        <h1 className="text-xl font-bold text-slate-800 mt-2">CBTA</h1>
        <p className="text-slate-600 text-sm mt-1 max-w-3xl">
          Competency-Based Training & Assessment workspace. Includes reference PDFs, competency terminology (IATA CBTA
          Manual 2025), and OB content aligned with the operator matrix and IATA/ICAO materials. The full competency list
          is available inside the CBTA Library section.
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">Reference Library</h2>
        <Card className="border-slate-200 w-full">
          <CardBody className="p-0">
            <details className="group">
              <summary className="cursor-pointer list-none flex items-center justify-between gap-3 px-4 py-4 text-left font-semibold text-slate-800 hover:bg-slate-50/90 rounded-lg transition-colors [&::-webkit-details-marker]:hidden">
                <span className="text-[15px] leading-none">CBTA Library</span>
                <DetailsExpandChevron />
              </summary>
              <div className="grid transition-all duration-300 ease-out grid-rows-[0fr] group-open:grid-rows-[1fr]">
                <div className="overflow-hidden">
                  <div className="border-t border-slate-100 px-4 py-4 space-y-4">
                    <CbtaManual2025CompetencyReference />
                    <div className="grid gap-4 lg:grid-cols-2 lg:gap-5 lg:items-stretch">
                      <div className="space-y-4 rounded-lg border border-transparent lg:flex lg:flex-col lg:h-full">
                    <div className="rounded-lg border border-slate-100 bg-slate-50/70 px-3.5 py-3 space-y-2 text-xs text-slate-600 leading-relaxed">
                      <p>
                        This list is informational and does not replace official documentation or regulatory requirements.
                      </p>
                      <p className="text-slate-500">
                        Links verified on{" "}
                        <time dateTime={CBTA_LIBRARY_LINKS_VERIFIED_ISO}>{CBTA_LIBRARY_LINKS_VERIFIED_LABEL}</time>. External
                        links open in a new tab.
                      </p>
                    </div>

                      <div className="space-y-2 lg:flex-1 lg:flex lg:flex-col">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Catalog & regulatory</p>
                        <ul className="space-y-2 text-sm rounded-lg border border-slate-100 p-3 lg:flex-1">
                          <li>
                            <a
                              href={CBTA_IATA_LIBRARY_CATALOG_URL}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-start gap-1.5 text-[var(--accent)] hover:underline font-medium leading-snug rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                              aria-label="IATA CBTA Library catalog (website), opens in a new tab"
                            >
                              <ExternalLinkIcon className="mt-0.5 shrink-0 text-slate-500" />
                              <span>
                                IATA CBTA Library <span className="text-slate-600 font-normal">(catalog - website)</span>
                              </span>
                            </a>
                          </li>
                          <li>
                            <a
                              href={CBTA_IATA_PILOT_MAINTENANCE_TRAINING_URL}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-start gap-1.5 text-[var(--accent)] hover:underline font-medium leading-snug rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                              aria-label={`Pilot and Maintenance Personnel Training & Licensing (CBTA - Pilot Training), opens in a new tab`}
                            >
                              <ExternalLinkIcon className="mt-0.5 shrink-0 text-slate-500" />
                              <span>
                                Pilot and Maintenance Personnel Training & Licensing{" "}
                                <span className="text-slate-600 font-normal">(CBTA - Pilot Training)</span>
                              </span>
                            </a>
                          </li>
                          <li>
                            <a
                              href={CBTA_ICAO_CBTA_URL}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-start gap-1.5 text-[var(--accent)] hover:underline font-medium leading-snug rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                              aria-label="ICAO Competency-Based Training, opens in a new tab"
                            >
                              <ExternalLinkIcon className="mt-0.5 shrink-0 text-slate-500" />
                              <span>
                                ICAO - Competency-Based Training{" "}
                                <span className="text-slate-600 font-normal">(regulatory hub)</span>
                              </span>
                            </a>
                          </li>
                        </ul>
                      </div>
                    </div>

                    <div className="space-y-4 rounded-lg border border-transparent lg:flex lg:flex-col lg:h-full">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                        Direct PDFs (IATA) - grouped
                      </p>
                      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 lg:flex-1">
                        {PDF_CATEGORY_ORDER.map((cat) => {
                          const items = CBTA_LIBRARY_LINKS.filter((item) => item.category === cat);
                          if (items.length === 0) return null;
                          return (
                            <div key={cat} className="rounded-lg border border-slate-100 p-3">
                              <p className="text-xs font-semibold text-slate-700 mb-2 leading-snug">
                                {CBTA_LIBRARY_PDF_GROUP_LABELS[cat]}
                              </p>
                              <ul className="space-y-2.5 text-sm">
                                {items.map((item) => (
                                  <li key={item.url}>
                                    <a
                                      href={item.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-start gap-1.5 text-[var(--accent)] hover:underline leading-snug rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                                      aria-label={`${item.label} (PDF), opens in a new tab`}
                                    >
                                      <ExternalLinkIcon className="mt-0.5 shrink-0 text-slate-500" />
                                      <span className="font-medium">
                                        {item.label}
                                        <span className="text-slate-600 font-normal"> (PDF)</span>
                                      </span>
                                    </a>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              </div>
            </details>
          </CardBody>
        </Card>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">Workspaces</h2>
        <p className="text-xs text-slate-500">Select a role. Use the back link on each page to return.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {workspaces.map((w) => (
            <Link key={w.href} href={w.href}>
              <Card className="h-full hover:border-[var(--accent)] transition-colors">
                <CardBody>
                  <h3 className="font-semibold text-slate-800 mb-2">{w.title}</h3>
                  <p className="text-sm text-slate-600">{w.description}</p>
                </CardBody>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
