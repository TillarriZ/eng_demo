"use client";

import type { PilotSessionWorkspaceEntry } from "@/lib/cbta/types";
import { PILOT_CARD_FIELD_ROWS, type PilotSessionCardFieldKey } from "@/lib/cbta/pilotCardBaseline";
import { UPCOMING_FIELD_PRESETS, UPCOMING_SELECT_OTHER } from "@/lib/cbta/pilotSessionSelectOptions";

const controlClass =
  "w-full border border-slate-300 rounded-lg px-3 py-2 text-sm leading-relaxed placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent";

type Props = {
  sessionId: string;
  values: PilotSessionWorkspaceEntry;
  onChange: (patch: Partial<PilotSessionWorkspaceEntry>) => void;
  mode?: "upcoming" | "completed";
};

function presetsForKey(key: PilotSessionCardFieldKey): string[] {
  return UPCOMING_FIELD_PRESETS[key] ?? [];
}

export default function PilotSessionFieldsPanel({ sessionId, values, onChange, mode = "completed" }: Props) {
  return (
    <div className="space-y-3 border-t border-slate-100 pt-3 mt-1">
      <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Session ID</div>
      <div className="font-mono text-sm text-slate-800 leading-normal">{sessionId}</div>
      <div className="grid gap-3">
        {PILOT_CARD_FIELD_ROWS.map(({ key, label }) => {
          const raw = values[key] ?? "";
          if (mode === "completed") {
            return (
              <div key={key} className="space-y-1">
                <label className="text-xs font-medium text-slate-600">{label}</label>
                <div className="rounded-lg border border-slate-200 bg-slate-50/60 px-3 py-2 text-sm text-slate-800 leading-relaxed min-h-[2.5rem]">
                  {raw || "—"}
                </div>
              </div>
            );
          }

          const presets = presetsForKey(key);
          const inPresetList = presets.includes(raw);
          const selectValue = raw === "" ? "" : inPresetList ? raw : UPCOMING_SELECT_OTHER;

          return (
            <div key={key} className="space-y-1">
              <label className="text-xs font-medium text-slate-600">{label}</label>
              <select
                value={selectValue}
                onChange={(e) => {
                  const nv = e.target.value;
                  if (nv === UPCOMING_SELECT_OTHER) {
                    onChange({ [key]: raw && !inPresetList ? raw : "" });
                  } else {
                    onChange({ [key]: nv });
                  }
                }}
                className={`${controlClass} bg-white`}
              >
                <option value="">— Select a preset —</option>
                {presets.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt.length > 96 ? `${opt.slice(0, 94)}…` : opt}
                  </option>
                ))}
                <option value={UPCOMING_SELECT_OTHER}>Other (custom)…</option>
              </select>
              <textarea
                value={raw}
                onChange={(e) => onChange({ [key]: e.target.value })}
                rows={key === "role" ? 2 : 3}
                placeholder="Type a custom value…"
                className={`${controlClass} ${
                  selectValue === UPCOMING_SELECT_OTHER || (!inPresetList && raw !== "") ? "" : "hidden"
                }`}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
