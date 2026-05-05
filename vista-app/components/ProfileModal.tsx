"use client";

import { useState, useCallback, useEffect } from "react";
import Link from "next/link";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

//Business processes: transport, industry (large companies)
const BUSINESS_PROCESSES = [
  "Mission Control",
  "Aircraft ground handling",
  "Maintenance and repair",
  "Freight management",
  "Flight safety",
  "Quality management",
  "Personnel management",
  "Purchasing and Supply",
  "Manufacturing Operations",
  "Logistics and warehousing",
  "Risk management",
  "Operation of rolling stock",
  "Passenger transportation management",
  "Occupational health and safety",
  "Environmental management",
  "Project management",
  "Service",
  "Customs clearance",
  "Planning and dispatching",
];

//Owner - division or business function (who owns the risk)
const OWNER_UNITS = [
  "Flight Safety Service",
  "Technical service",
  "Ground Handling Service",
  "Commercial service",
  "Quality Service",
  "Production and technical department",
  "Logistics department",
  "HR service",
  "Purchasing Service",
  "Risk Office",
  "Operations department",
  "Maintenance service",
  "Dispatch service",
  "Transportation service",
  "Repair department",
];

//Risk management - risk register (transport, industry, RCA)
const RISKS_MANAGEMENT = [
  "R-001 Personnel fatigue",
  "P-002 Operator error",
  "R-003 Violation of procedures (SOP)",
  "R-004 Lack of competencies",
  "R-005 Resource overload/shortage",
  "R-006 Conflict in a team",
  "R-007 Non-compliance with documentation",
  "P-008 Communication failure",
  "P-009 Attention deficit/distraction",
  "R-010 Stress and deadline pressure",
  "P-011 Dispatcher/ATC error",
  "R-012 Violation of maintenance regulations",
  "P-013 Incorrect application of instructions",
  "R-014 Delay due to staff fault",
  "P-015 Injuries during work",
  "P-016 Violation of work and rest regime",
  "R-017 Non-compliance with safety requirements",
  "P-018 Error during reception/control",
];

//Risk bearer - what risks an employee can provoke due to his position
const RISKS_CARRIER = [
  "Maintenance error",
  "Violation of regulations during ground processing",
  "Air traffic controller/operator error",
  "Incorrect application of instructions",
  "Flight/operation delay due to staff fault",
  "Injury while performing work",
  "Wrong routing or documentation",
  "Failure to transmit information",
  "Violation of work and rest schedule",
  "Failure to comply with safety requirements",
  "Quality control error",
  "Missing a defect during inspection",
  "Wrong decision in an unusual situation",
  "Interference with other operations",
  "Use of inappropriate materials/tools",
];

//Departments for the "Division" field
const DEPARTMENTS = [
  "Flight Safety Service",
  "Flight Operations Service",
  "Technical service",
  "Ground Handling Service",
  "Commercial service",
  "Quality Service",
  "Production and technical department",
  "Logistics department",
  "HR service",
  "Risk Management Division",
  "Operations department",
  "Maintenance service",
  "Dispatch service",
  "Transportation service",
  "Repair department",
];

//Position options for the “Subordination” field (manager position)
const REPORTS_TO_POSITIONS = [
  "Head of Service",
  "Department Director",
  "Head of Department",
  "Team Leader",
  "Deputy Director",
  "Head of department",
  "General manager",
  "Chief specialist",
];

type MultiSelectProps = {
  label: string;
  options: string[];
  value: string[];
  onChange: (v: string[]) => void;
  /** “Add” button and plus sign to select more*/
  withAddButton?: boolean;
};

function MultiSelect({ label, options, value, onChange, withAddButton }: MultiSelectProps) {
  const [open, setOpen] = useState(false);
  const add = (opt: string) => {
    if (!value.includes(opt)) onChange([...value, opt]);
    setOpen(false);
  };
  const remove = (opt: string) => onChange(value.filter((x) => x !== opt));
  const available = options.filter((o) => !value.includes(o));

  return (
    <div className="space-y-1">
      <span className="block text-sm font-medium text-slate-700">{label}</span>
      <div className="flex flex-wrap gap-2 mb-1">
        {value.map((v) => (
          <span
            key={v}
            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[var(--green-pale)] text-slate-800 text-sm"
          >
            {v}
            <button type="button" onClick={() => remove(v)} className="text-slate-500 hover:text-slate-800" aria-label="Delete">
              ×
            </button>
          </span>
        ))}
      </div>
      <div className="flex gap-1">
        <div className="relative flex-1">
          <button
            type="button"
            onClick={() => setOpen(!open)}
            className="w-full border border-[var(--border)] rounded-lg px-3 py-2 text-sm text-left bg-white hover:border-[var(--accent)] flex items-center justify-between"
          >
            <span className="truncate">
              {available.length ? "Select from list" : "All added"}
            </span>
            <span className="shrink-0 ml-2 text-slate-400">▼</span>
          </button>
          {open && (
            <>
              <div className="absolute z-20 mt-1 w-full bg-white border border-[var(--border)] rounded-lg shadow-lg py-1 max-h-48 overflow-y-auto">
                {available.length > 0 ? (
                  available.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => add(opt)}
                      className="block w-full px-3 py-2 text-sm text-left hover:bg-[var(--green-pale)]"
                    >
                      {opt}
                    </button>
                  ))
                ) : (
                  <div className="px-3 py-2 text-sm text-slate-500">All points already added</div>
                )}
              </div>
              <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} aria-hidden />
            </>
          )}
        </div>
        {withAddButton && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="shrink-0 w-10 h-[42px] flex items-center justify-center border border-[var(--border)] rounded-lg bg-white hover:border-[var(--accent)] hover:bg-[var(--green-pale)] text-slate-600"
            title="Add more"
            aria-label="Add more"
          >
            +
          </button>
        )}
      </div>
    </div>
  );
}

function SelectField({
  label,
  options,
  value,
  onChange,
  placeholder = "Select...",
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="space-y-1">
      <span className="block text-sm font-medium text-slate-700">{label}</span>
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="w-full border border-[var(--border)] rounded-lg px-3 py-2 text-sm text-left bg-white hover:border-[var(--accent)] flex items-center justify-between"
        >
          <span className={value ? "text-slate-800" : "text-slate-400"}>{value || placeholder}</span>
          <span className="shrink-0 ml-2 text-slate-400">▼</span>
        </button>
        {open && (
          <>
            <div className="absolute z-20 mt-1 w-full bg-white border border-[var(--border)] rounded-lg shadow-lg py-1 max-h-48 overflow-y-auto">
              {options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => { onChange(opt); setOpen(false); }}
                  className="block w-full px-3 py-2 text-sm text-left hover:bg-[var(--green-pale)]"
                >
                  {opt}
                </button>
              ))}
            </div>
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} aria-hidden />
          </>
        )}
      </div>
    </div>
  );
}

const defaultProfile = {
  fio: "Ivanov Ivan Ivanovich",
  id: "ID-7842",
  position: "B-777 squad co-pilot",
  department: "Flight Operations Service",
  reportsTo: "",
  businessProcesses: [] as string[],
  riskOwner: [] as string[],
  riskManagement: [] as string[],
  riskCarrier: [] as string[],
};

const defaultStats = {
  riskOwnerCount: 3,
  managesRisksCount: 7,
  riskCarrierCount: 8,
  riskRequests: 5,
  trendReliability: -2,
  historyCount: 12,
};

export default function ProfileModal({ onClose }: { onClose: () => void }) {
  const [profile, setProfile] = useState(defaultProfile);
  const stats = defaultStats;

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  const set = useCallback(<K extends keyof typeof profile>(key: K, value: typeof profile[K]) => {
    setProfile((p) => ({ ...p, [key]: value }));
  }, []);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} aria-hidden />
      <div
        className="relative bg-white rounded-xl shadow-xl border border-[var(--border)] w-full max-w-2xl max-h-[90vh] overflow-y-auto"
        role="dialog"
        aria-labelledby="profile-title"
      >
        <div className="sticky top-0 bg-white border-b border-[var(--border)] px-6 py-4 flex items-center justify-between">
          <h2 id="profile-title" className="text-lg font-semibold text-slate-800">
            Profile user
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded hover:bg-slate-100 text-slate-600"
            aria-label="Close"
          >
            ×
          </button>
        </div>
        <div className="p-6 space-y-6">
          <Link
            href="/copilot/profile"
            onClick={onClose}
            className="block p-3 rounded-lg bg-[var(--accent-light)] border border-[var(--accent)] text-[var(--accent)] font-medium text-sm text-center hover:bg-[var(--green-pale)]"
          >
            Open full profile: personal data, tolerances, history — CoPilot (assistant) employee →
          </Link>
          <Input
            label="Full name"
            value={profile.fio}
            onChange={(e) => set("fio", e.target.value)}
          />
          <Input
            label="Number ID"
            value={profile.id}
            onChange={(e) => set("id", e.target.value)}
          />
          <Input
            label="Position in the company"
            value={profile.position}
            onChange={(e) => set("position", e.target.value)}
          />
          <SelectField
            label="Subdivision"
            options={DEPARTMENTS}
            value={profile.department}
            onChange={(v) => set("department", v)}
            placeholder="Select department"
          />
          <SelectField
            label="Subordination (managerial position)"
            options={REPORTS_TO_POSITIONS}
            value={profile.reportsTo}
            onChange={(v) => set("reportsTo", v)}
            placeholder="Select a leadership position"
          />
          <MultiSelect
            label="Responsibility for business processes"
            options={BUSINESS_PROCESSES}
            value={profile.businessProcesses}
            onChange={(v) => set("businessProcesses", v)}
          />
          <MultiSelect
            label="Owner"
            options={OWNER_UNITS}
            value={profile.riskOwner}
            onChange={(v) => set("riskOwner", v)}
          />
          <MultiSelect
            label="Risk management"
            options={RISKS_MANAGEMENT}
            value={profile.riskManagement}
            onChange={(v) => set("riskManagement", v)}
            withAddButton
          />
          <MultiSelect
            label="Risk bearer (risks that an employee can provoke due to his position)"
            options={RISKS_CARRIER}
            value={profile.riskCarrier}
            onChange={(v) => set("riskCarrier", v)}
          />

          <div className="pt-4 border-t border-[var(--border)]">
            <h3 className="text-sm font-semibold text-slate-700 mb-3">Indicators</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="bg-[var(--bg-white)] rounded-lg p-3 border border-[var(--border)]">
                <div className="text-2xl font-bold text-[var(--accent)]">{stats.riskOwnerCount}</div>
                <div className="text-xs text-slate-500">Owner risks</div>
              </div>
              <div className="bg-[var(--bg-white)] rounded-lg p-3 border border-[var(--border)]">
                <div className="text-2xl font-bold text-[var(--accent)]">{stats.managesRisksCount}</div>
                <div className="text-xs text-slate-500">Manages risks</div>
              </div>
              <div className="bg-[var(--bg-white)] rounded-lg p-3 border border-[var(--border)]">
                <div className="text-2xl font-bold text-[var(--accent)]">{stats.riskCarrierCount}</div>
                <div className="text-xs text-slate-500">Carrier risks</div>
              </div>
              <div className="bg-[var(--bg-white)] rounded-lg p-3 border border-[var(--border)]">
                <div className="text-2xl font-bold text-[var(--accent)]">{stats.riskRequests}</div>
                <div className="text-xs text-slate-500">Requests by risks</div>
              </div>
              <div className="bg-[var(--bg-white)] rounded-lg p-3 border border-[var(--border)]">
                <div className="text-2xl font-bold text-[var(--risk-orange)]">−{Math.abs(stats.trendReliability)}%</div>
                <div className="text-xs text-slate-500">Trend prof. reliability</div>
              </div>
              <div className="bg-[var(--bg-white)] rounded-lg p-3 border border-[var(--border)]">
                <div className="text-2xl font-bold text-[var(--accent)]">{stats.historyCount}</div>
                <div className="text-xs text-slate-500">Stories by requests</div>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={onClose}>Close</Button>
            <Button>Save</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
