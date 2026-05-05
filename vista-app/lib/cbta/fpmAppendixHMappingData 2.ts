/**
 * Appendix H — Task/Threat to OB Mapping (IATA Flight Path Management Recommendations White Paper).
 * Таблица соответствует печатным стр. 75–79 PDF (раздел Appendix H; колонки KNO…WLM).
 */

export const FPM_APPENDIX_H_COMPETENCIES = [
  "KNO",
  "PRO",
  "COM",
  "FPA",
  "FPM",
  "LTW",
  "PSD",
  "SAW",
  "WLM",
] as const;

export type FpmAppendixHCell = string;

export type FpmAppendixHTableRow = {
  rowKey: string;
  label: string;
  cells: FpmAppendixHCell[];
};

export type FpmAppendixHPhase = {
  taskNumber: number;
  title: string;
  rows: FpmAppendixHTableRow[];
};

export type FpmAppendixHThreatGroup = {
  groupKey: string;
  groupTitle: string;
  rows: FpmAppendixHTableRow[];
};

function cells(s: string): FpmAppendixHCell[] {
  return s.split(/\s+/).filter(Boolean);
}

export const FPM_APPENDIX_H_PHASES: FpmAppendixHPhase[] = [
  {
    taskNumber: 2,
    title: "PERFORM AEROPLANE GROUND AND PRE-FLIGHT OPERATIONS",
    rows: [
      { rowKey: "2.1", label: "Perform dispatch duties", cells: cells("C R C I I C C C C") },
      { rowKey: "2.2", label: "Provide flight crew and cabin crew briefings", cells: cells("C C R I I C C C C") },
      { rowKey: "2.3", label: "Perform pre-flight checks and cockpit preparation", cells: cells("C R C I I C C R R") },
      { rowKey: "2.4", label: "Perform engine start", cells: cells("C R C I I C C I R") },
      { rowKey: "2.5", label: "Perform taxi", cells: cells("C C C I R C C C R") },
      { rowKey: "2.6", label: "Manage abnormal and emergency situations", cells: cells("C C R I I C R C R") },
      { rowKey: "2.7", label: "Communicate with cabin crew, passengers and company", cells: cells("C R C I I C C I C") },
    ],
  },
  {
    taskNumber: 3,
    title: "PERFORM TAKE-OFF",
    rows: [
      { rowKey: "3.1", label: "Perform pre-take-off and pre-departure preparation", cells: cells("C I C I R C C C C") },
      { rowKey: "3.2", label: "Perform take-off roll", cells: cells("C I I I R I C R R") },
      { rowKey: "3.3", label: "Perform transition to instrument flight rules", cells: cells("C I I I R I C C R") },
      { rowKey: "3.4", label: "Perform initial climb to flap retraction altitude", cells: cells("C C C R R C C C C") },
      { rowKey: "3.5", label: "Perform rejected take-off", cells: cells("C R R R R I I R R") },
      { rowKey: "3.6", label: "Perform navigation", cells: cells("C I C R R C C C C") },
      { rowKey: "3.7", label: "Manage abnormal and emergency situations", cells: cells("C I C R R C R C R") },
    ],
  },
  {
    taskNumber: 4,
    title: "PERFORM CLIMB",
    rows: [
      { rowKey: "4.1", label: "Perform standard instrument departure/en-route navigation", cells: cells("C C C R R C C C C") },
      { rowKey: "4.2", label: "Complete climb procedures and checklists", cells: cells("C R R R R C I C R") },
      { rowKey: "4.3", label: "Modify climb speeds, rate of climb and cruise altitude", cells: cells("C C C R R C C C C") },
      { rowKey: "4.4", label: "Perform systems operations and procedures", cells: cells("C R C R R C C C C*") },
      { rowKey: "4.5", label: "Manage abnormal and emergency situations", cells: cells("C C R R R C R C R") },
      { rowKey: "4.6", label: "Communicate with cabin crew, passengers and company", cells: cells("C C C R R C C I C") },
    ],
  },
  {
    taskNumber: 5,
    title: "PERFORM CRUISE",
    rows: [
      { rowKey: "5.1", label: "Monitor navigation accuracy", cells: cells("C R C R R C C C R") },
      { rowKey: "5.2", label: "Monitor flight progress", cells: cells("C R C R R C C C R") },
      { rowKey: "5.3", label: "Perform descent and approach planning", cells: cells("C C C R R C C C R") },
      { rowKey: "5.4", label: "Perform systems operations and procedures", cells: cells("C R C R R C C C C*") },
      { rowKey: "5.5", label: "Manage abnormal and emergency situations", cells: cells("C C C R R C R C R") },
      { rowKey: "5.6", label: "Communicate with cabin crew, passengers and company", cells: cells("C R C R R C C I C") },
    ],
  },
  {
    taskNumber: 6,
    title: "PERFORM DESCENT",
    rows: [
      { rowKey: "6.1", label: "Initiate and manage descent", cells: cells("C C C R R C C C C") },
      { rowKey: "6.2", label: "Monitor and perform en-route and descent navigation", cells: cells("C C C R R C C C C") },
      { rowKey: "6.3", label: "Replanning and update of approach briefing", cells: cells("C C C R R C C C R") },
      { rowKey: "6.4", label: "Perform holding", cells: cells("C R C R R C C C R") },
      { rowKey: "6.5", label: "Perform systems operations and procedures", cells: cells("C R C R R C C C C*") },
      { rowKey: "6.6", label: "Manage abnormal and emergency situations", cells: cells("C C C R R C R C R") },
      { rowKey: "6.7", label: "Communicate with cabin crew, passengers and company", cells: cells("C C C R R C R I C") },
    ],
  },
  {
    taskNumber: 7,
    title: "PERFORM APPROACH",
    rows: [
      { rowKey: "7.1", label: "Perform approach in general", cells: cells("C R C R R C C C R") },
      { rowKey: "7.2", label: "Perform precision approach", cells: cells("C C R R R C C R C") },
      { rowKey: "7.3", label: "Perform non-precision approach", cells: cells("C C R R R C C R R") },
      { rowKey: "7.4", label: "Perform approach with visual reference to ground", cells: cells("C R R R R C C R R") },
      { rowKey: "7.5", label: "Monitor the flight progress", cells: cells("C R C R R C C C R") },
      { rowKey: "7.6", label: "Perform systems operations and procedures", cells: cells("C R C R R C C C C") },
      { rowKey: "7.7", label: "Manage abnormal and emergency situations", cells: cells("C C C R R C R C R") },
      { rowKey: "7.8", label: "Perform go-around/missed approach", cells: cells("C R R R R C C C R") },
      { rowKey: "7.9", label: "Communicate with cabin crew, passengers and company", cells: cells("C C C R R I C I C") },
    ],
  },
  {
    taskNumber: 8,
    title: "PERFORM LANDING",
    rows: [
      { rowKey: "8.1", label: "Land the aeroplane", cells: cells("C I C R R I C R R") },
      { rowKey: "8.2", label: "Perform systems operations and procedures", cells: cells("C R C R R C C C C") },
      { rowKey: "8.3", label: "Manage abnormal and emergency situations", cells: cells("C I C C C C R C R") },
    ],
  },
  {
    taskNumber: 9,
    title: "PERFORM AFTER-LANDING AND POST-FLIGHT OPERATIONS",
    rows: [
      { rowKey: "9.1", label: "Perform taxi-in and parking", cells: cells("C R C I R C C C R") },
      { rowKey: "9.2", label: "Perform aeroplane post-flight operations", cells: cells("C C C I I C C C C") },
      { rowKey: "9.3", label: "Perform systems operations and procedures", cells: cells("C R C I I C C C C*") },
      { rowKey: "9.4", label: "Manage abnormal and emergency situations", cells: cells("C C C I I C R C R") },
      { rowKey: "9.5", label: "Communicate with cabin crew, passengers and company", cells: cells("C C C I I C C I C") },
    ],
  },
];

export const FPM_APPENDIX_H_THREAT_GROUPS: FpmAppendixHThreatGroup[] = [
  {
    groupKey: "E01",
    groupTitle: "E01 — Meteorology",
    rows: [
      { rowKey: "E01.01", label: "Thunderstorm — Low", cells: cells("R R R — — C R R C") },
      { rowKey: "E01.01", label: "Thunderstorm — Very High", cells: cells("R R R — — R R R R") },
      { rowKey: "E01.03", label: "Wind — Low", cells: cells("C C C — — C C C C") },
      { rowKey: "E01.03", label: "Wind — Med", cells: cells("C R C — — C C C C") },
      { rowKey: "E01.03", label: "Wind — High", cells: cells("R R R — — C C R C") },
      { rowKey: "E01.03", label: "Wind — Very High", cells: cells("R R R — — C C R C") },
      { rowKey: "E01.03", label: "Wake turbulence — Med", cells: cells("I I I — — I I R R") },
      { rowKey: "E01.03", label: "Wake turbulence — High", cells: cells("I I I — — I I R R") },
      { rowKey: "E01.03", label: "Windshear — Low", cells: cells("R C R — — C R R C") },
      { rowKey: "E01.03", label: "Windshear — Med", cells: cells("C C R — — C I R R") },
      { rowKey: "E01.03", label: "Windshear — High", cells: cells("C C R — — C I R R") },
      { rowKey: "E01.03", label: "Windshear — Very High", cells: cells("C C R — — C I R R") },
      { rowKey: "E01.04", label: "Icing conditions — Low", cells: cells("R R C — — C C R R") },
      { rowKey: "E01.04", label: "Icing conditions — Med", cells: cells("R R R — — C C R R") },
      { rowKey: "E01.04", label: "Icing conditions — High", cells: cells("R R R — — C R R R") },
      { rowKey: "E01.02", label: "Poor visibility / IMC — Low", cells: cells("R R C* — — C C R R") },
      { rowKey: "E01.02", label: "Poor visibility / IMC — Med", cells: cells("R R C* — — C C R R") },
      { rowKey: "E01.02", label: "Poor visibility / IMC — High", cells: cells("R R R — — C R R R") },
      { rowKey: "E01.02", label: "Poor visibility / IMC — Very High", cells: cells("R R R — — C R R R") },
    ],
  },
  {
    groupKey: "E07",
    groupTitle: "E07 — Terrain",
    rows: [
      { rowKey: "E07", label: "Terrain — Low", cells: cells("R R C — — C C R C") },
      { rowKey: "E07", label: "Terrain — Very High", cells: cells("R R C — — C C R C") },
    ],
  },
  {
    groupKey: "A",
    groupTitle: "A — Airline threats",
    rows: [
      { rowKey: "A01", label: "Aircraft malfunction — Low", cells: cells("R R R — — R R R R") },
      { rowKey: "A01", label: "Aircraft malfunction — High", cells: cells("R R R — — R R R R") },
      { rowKey: "A04", label: "Cabin event — Low", cells: cells("C C C — — C C C C") },
      { rowKey: "A04", label: "Cabin event — Med", cells: cells("C C R — — C C C R") },
      { rowKey: "A04", label: "Cabin event — High", cells: cells("C C R — — R R C R") },
      { rowKey: "A04", label: "Cabin event — Very High", cells: cells("C C R — — R R R R") },
    ],
  },
  {
    groupKey: "E05",
    groupTitle: "E05 — Airport facilities",
    rows: [
      { rowKey: "E04.01", label: "Birds — Low", cells: cells("R I R — — C R C C") },
      { rowKey: "E05.01", label: "Poor signage, lighting, markings, rwy/txy closures — Low", cells: cells("I I I — — C I I I") },
      { rowKey: "E05.01", label: "Poor signage, lighting, markings, rwy/txy closures — Med", cells: cells("I I I — — I I R* I") },
      {
        rowKey: "E05.02",
        label: "Contaminated runways, taxiways, poor braking action — Low",
        cells: cells("R R C* — — C C C R"),
      },
      {
        rowKey: "E05.02",
        label: "Contaminated runways, taxiways, poor braking action — Med",
        cells: cells("R R C* — — C C C R"),
      },
      {
        rowKey: "E05.02",
        label: "Contaminated runways, taxiways, poor braking action — High",
        cells: cells("R R R — — C R C R"),
      },
      {
        rowKey: "E05.02",
        label: "Contaminated runways, taxiways, poor braking action — Very High",
        cells: cells("R R R — — C R C R"),
      },
    ],
  },
  {
    groupKey: "E09",
    groupTitle: "E09 — Traffic (E08.01)",
    rows: [
      { rowKey: "E08.01", label: "Aircraft (traffic) — Low", cells: cells("C C C — — C C C C") },
      { rowKey: "E08.01", label: "Aircraft (traffic) — Med", cells: cells("C R C — — C C R C") },
      { rowKey: "E08.01", label: "Aircraft (traffic) — High", cells: cells("C R R — — C I R R") },
      { rowKey: "E08.01", label: "Aircraft (traffic) — Very High", cells: cells("C R R — — C I R R") },
    ],
  },
];
