"use client";

import { useState } from "react";
import Link from "next/link";
import Card, { CardBody } from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

const DEFAULT_QUERY = "Medical incident: passenger feeling unwell onboard";
export const SEARCH_HISTORY_KEY = "copilot-search-history";

export type SearchResultRef = { title: string; point: string; href: string };
export type SearchResult = { summary: string; references: SearchResultRef[] };
export type SearchHistoryItem = { id: string; query: string; result: SearchResult; date: string };

// Simulated result for a passenger medical query
const MOCK_SEARCH_RESULT: SearchResult = {
  summary:
    "Provide fresh airflow and administer oxygen if needed. Identify whether a medical professional is onboard; if the condition worsens, declare a medical emergency and contact dispatch. Follow the onboard first-aid procedure and keep the captain informed.",
  references: [
    { title: "Cabin Crew Procedure for Passenger Illness Onboard", point: "Sec. 4.2 - actions if the condition deteriorates", href: "#" },
    { title: "Flight Operations Manual (FOM)", point: "Medical Assistance section, para. 12.3", href: "#" },
    { title: "Onboard First-Aid Procedure", point: "Sec. 2.1 - response algorithm for health complaints", href: "#" },
  ],
};

function saveToHistory(query: string, result: SearchResult) {
  try {
    const raw = typeof window !== "undefined" ? localStorage.getItem(SEARCH_HISTORY_KEY) : null;
    let list: SearchHistoryItem[] = raw ? JSON.parse(raw) : [];
    const queryNorm = query.trim();
    list = list.filter((it) => it.query.trim() !== queryNorm);
    const item: SearchHistoryItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      query,
      result,
      date: new Date().toISOString(),
    };
    list.unshift(item);
    if (typeof window !== "undefined") localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

export default function CoPilotSearchPage() {
  const [query, setQuery] = useState(DEFAULT_QUERY);
  const [result, setResult] = useState<SearchResult | null>(null);

  const handleSearch = () => {
    setResult(MOCK_SEARCH_RESULT);
    saveToHistory(query, MOCK_SEARCH_RESULT);
  };

  return (
    <div className="space-y-6">
      <Link href="/copilot" className="text-sm text-[var(--accent)] hover:underline">
        ← Employee CoPilot Assistant
      </Link>
      <h1 className="text-xl font-bold text-slate-800">Search for Information</h1>

      <Card>
        <CardBody>
          <p className="text-slate-600 text-sm mb-4">
            "What should I do right now?", "Where can I find the rule, instruction, or procedure?",
            and "How should I act during a disruption, conflict, or emergency?"
          </p>
          <Input
            label="Query"
            placeholder="Enter a question or keywords..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="max-w-md"
          />
          <Button className="mt-3" onClick={handleSearch}>
            Search
          </Button>
        </CardBody>
      </Card>

      {result && (
        <Card accent>
          <CardBody>
            <div className="flex items-center justify-between gap-2 mb-2">
              <h2 className="text-sm font-semibold text-slate-700">Search Result</h2>
              <Button variant="ghost" size="sm" onClick={() => setResult(null)}>
                Collapse
              </Button>
            </div>
            <p className="text-slate-700 text-sm mb-4">{result.summary}</p>
            <p className="text-xs font-medium text-slate-600 mb-2">Relevant Instructions and Sections:</p>
            <ul className="space-y-2">
              {result.references.map((ref, i) => (
                <li key={i}>
                  <Link
                    href={ref.href}
                    className="text-sm text-[var(--accent)] hover:underline flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-2"
                  >
                    <span className="font-medium">{ref.title}</span>
                    <span className="text-slate-500 text-xs sm:text-sm">— {ref.point}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
      )}

      <div className="space-y-4">
        <h2 className="text-sm font-semibold text-slate-700">Documentation</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardBody>
              <span className="font-medium text-slate-800">Instructions</span>
              <p className="text-sm text-slate-600 mt-1">
                Step-by-step guidance for operational processes.
              </p>
            </CardBody>
          </Card>
          <Card>
            <CardBody>
              <span className="font-medium text-slate-800">Rules and Regulations</span>
              <p className="text-sm text-slate-600 mt-1">
                Internal rules and compliance standards.
              </p>
            </CardBody>
          </Card>
          <Card>
            <CardBody>
              <span className="font-medium text-slate-800">Operating Procedures</span>
              <p className="text-sm text-slate-600 mt-1">
                Procedure and workflow descriptions.
              </p>
            </CardBody>
          </Card>
        </div>
        <Link href="/copilot/search/history">
          <Card className="hover:border-[var(--accent)] transition-colors cursor-pointer">
            <CardBody>
              <span className="font-medium text-slate-800">Query History</span>
              <p className="text-sm text-slate-600 mt-1">
                Previous searches and saved responses.
              </p>
            </CardBody>
          </Card>
        </Link>
      </div>
    </div>
  );
}
