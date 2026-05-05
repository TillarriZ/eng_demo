import type { CbtaSession, PilotProgramKind } from "./types";

export function sessionPilotProgramKind(s: CbtaSession): PilotProgramKind {
  return s.pilotProgramKind ?? "planned";
}

export function sessionIsSimulatorVenue(s: CbtaSession): boolean {
  return s.type === "SIMULATOR";
}

export const PILOT_PROGRAM_KIND_LABELS: Record<PilotProgramKind, string> = {
  introduction: "Introduction",
  upgrade: "Upgrade",
  planned: "Planned",
  additional: "Additional",
};
