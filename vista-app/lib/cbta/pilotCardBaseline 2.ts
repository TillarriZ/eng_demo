import { DEMO_MATRIX, DEMO_PEOPLE } from "./data";
import type { CbtaSession, ObservationRating, PilotSessionWorkspaceEntry, SessionReport, SessionType } from "./types";

/** Russian descriptors inside (…) for pilot card — matrix keeps EN for matching/keywords elsewhere. */
const COMP_LABEL_RU: Record<string, string> = {
  KNO: "Применение знаний",
  PRO: "Применение процедур и соблюдение требований нормативных актов",
  COM: "Коммуникация",
  FPA: "Управление траекторией полёта ВС, автоматизация",
  FPM: "Управление траекторией полёта ВС, ручное управление",
  LTW: "Лидерство и командная работа",
  PSD: "Решение проблем и принятие решений",
  SAW: "Осведомлённость о ситуации и управление информацией",
  WLM: "Управление рабочей нагрузкой",
};

const OB_LABEL_RU: Record<string, string> = {
  "COM-01": "Ясная и лаконичная коммуникация",
  "COM-02": "Уместная настойчивость (assertiveness)",
  "LTW-01": "Поощряет и участвует в CRM",
  "LTW-02": "Координирует задачи и роли экипажа",
  "PSD-01": "Выявляет и проверяет эффективное решение",
  "PSD-02": "Пересматривает и адаптирует план при изменении условий",
  "SAW-01": "Поддерживает адекватную ментальную модель",
  "SAW-02": "Мониторит автоматизацию и траекторию полёта",
  "WLM-01": "Расставляет приоритеты и эффективно делегирует",
  "KNO-01": "Демонстрирует соответствующие и точные знания",
  "PRO-01": "Своевременно применяет эксплуатационные инструкции, процедуры и приёмы",
  "FPA-01": "Управляет траекторией полёта с использованием автоматики в соответствии с условиями",
  "FPM-01": "Управляет ВС вручную с точностью, соответствующей ситуации",
};

/** Russian scenario line for demo pilot sessions (fallback when extras absent). */
const PILOT_SESSION_SCENARIO_RU: Record<string, string> = {
  "p1-s1": "ECAM — отказ гидравлики + заход RNAV",
  "p1-s2": "Международный сектор — загруженное воздушное пространство",
  "p1-s3": "Зимние операции — загрязнённая ВПП + низкая видимость",
  "p1-s4": "Океанический трек — CPDLC + contingency",
  "p1-s5": "RNAV GNSS — уход на второй круг + выдерживание",
  "p1-s6": "Программа steep approach — сектор рельефа",
  "p1-s7": "Windshear на заходе — GA + повторный заход",
};

function sessionVenueRu(type: SessionType): string {
  switch (type) {
    case "SIMULATOR":
      return "Тренажёр";
    case "LINE_CHECK":
      return "Контрольный рейс";
    case "LINE_TRAINING":
      return "Линия (training)";
    default:
      return type;
  }
}

function conditionsFallback(session: CbtaSession): string {
  const scenario = PILOT_SESSION_SCENARIO_RU[session.id] ?? session.scenarioLabel;
  return `${sessionVenueRu(session.type)} · ${scenario}`;
}

/** CBTA card body fields (excludes pre/post note toggles). */
export type PilotSessionCardFieldKey = Exclude<
  keyof PilotSessionWorkspaceEntry,
  "pre" | "post" | "preInclude" | "postInclude"
>;

function ratingWord(r: ObservationRating): string {
  return r.replaceAll("_", " ");
}

function competencyLabelRu(code: string): string {
  return COMP_LABEL_RU[code] ?? DEMO_MATRIX.competencies.find((c) => c.code === code)?.label ?? code;
}

function obLabelRu(code: string): string {
  return OB_LABEL_RU[code] ?? DEMO_MATRIX.observableBehaviors.find((o) => o.code === code)?.label ?? code;
}

function formatGradeByCompetency(rep: SessionReport | undefined): string {
  if (!rep?.competencyRatings.length) return "—";
  return rep.competencyRatings
    .map((row) => {
      const label = competencyLabelRu(row.competencyCode);
      const tail = row.comment ? ` — ${row.comment}` : "";
      return `${row.competencyCode} (${label}): ${ratingWord(row.rating)}${tail}`;
    })
    .join("\n");
}

function formatObservedBehaviors(rep: SessionReport | undefined): string {
  if (!rep?.obRatings.length) return "—";
  return rep.obRatings
    .map((row) => {
      const label = obLabelRu(row.obCode);
      return `${row.obCode} (${label}): ${ratingWord(row.rating)}`;
    })
    .join("\n");
}

function formatNoFlags(rep: SessionReport | undefined): string {
  if (!rep) return "—";
  const parts: string[] = [];
  for (const row of rep.competencyRatings) {
    if (row.rating === "NOT_OBSERVED") parts.push(`Компетенция ${row.competencyCode}: N/O`);
  }
  for (const row of rep.obRatings) {
    if (row.rating === "NOT_OBSERVED") parts.push(`OB ${row.obCode}: N/O`);
  }
  return parts.length ? parts.join("; ") : "В этом снимке отчёта отметок N/O нет.";
}

function aircraftFleetSimLine(session: CbtaSession): string {
  return `${session.aircraftType} · Fleet (demo) · ${sessionVenueRu(session.type)}`;
}

function targetCompetenciesFromReport(rep: SessionReport | undefined): string {
  if (!rep?.competencyRatings.length) return "—";
  return rep.competencyRatings.map((r) => r.competencyCode).join(", ");
}

function targetObsFromReport(rep: SessionReport | undefined): string {
  if (!rep?.obRatings.length) return "—";
  return rep.obRatings.map((r) => r.obCode).join(", ");
}

/** Demo narrative lines — keyed by session id for pilot1 completed set. */
const DEMO_EXTRAS: Record<
  string,
  Pick<
    PilotSessionWorkspaceEntry,
    | "conditions"
    | "howMany"
    | "howOften"
    | "temOutcome"
    | "debriefNotes"
    | "remedialAdditionalActions"
    | "trendVsPriorSessions"
    | "lessonPlanTrainingObjective"
    | "selfAssessment"
  >
> = {
  "p1-s1": {
    lessonPlanTrainingObjective: "Hydraulic failure + RNAV approach — PM/PF roles, ECAM then navigation.",
    conditions:
      "Тренажёр — дневные IMC, сценарий двойного отказа гидравлики, заход RNAV (GNSS).",
    howMany: "1 approach segment; 2 go-around rehearsals (cold).",
    howOften: "Recurrent window: once per training cycle (demo).",
    temOutcome:
      "Угрозы: фиксация на задаче / перегрузка частоты. Смягчение: структурированные readback — итог приемлемый.",
    selfAssessment:
      "Сопоставить самоощущение по COM с заметками инструктора при нагрузке ECAM и заходе RNAV.",
    debriefNotes:
      "Фокус COM-01 под нагрузкой ECAM; инструктор отметил положительную динамику по FPA/SAW.",
    remedialAdditionalActions: "По желанию: micro-lesson по COM в CoPilot перед следующим сектором.",
    trendVsPriorSessions:
      "Относительно предыдущих сессий: разброс COM при пиковой загрузке (повторяющаяся тема).",
  },
  "p1-s2": {
    lessonPlanTrainingObjective: "Congested TMA — communication, descent path monitoring, crew coordination.",
    conditions:
      "Линия — высокая загрузка ATC, множественные изменения скорости и курса.",
    howMany: "Sector length ~6h block; 12+ frequency changes (illustrative).",
    howOften: "Line check per policy (demo).",
    temOutcome:
      "Сложность трафика и ATC удержаны в управляемых пределах; потери эшелонирования не было (демо).",
    selfAssessment:
      "Оценить баланс лаконичности на частоте и полноты handoff на быстрых сегментах снижения.",
    debriefNotes:
      "LTW/COM на высоком уровне; зоны внимания SAW/FPM на быстрых сегментах снижения.",
    remedialAdditionalActions: "Раньше вербализовать кросс-проверку траектории снижения.",
    trendVsPriorSessions:
      "Относительно p1-s1: иной профиль нагрузки (линия vs тренажёр); COM улучшился.",
  },
  "p1-s3": {
    lessonPlanTrainingObjective: "Winter contaminated runway — braking action, anti-ice, rollout energy.",
    conditions:
      "Тренажёр — загрязнённая ВПП, низкая видимость, braking action medium.",
    howMany: "3 landing rolls + briefing cycles (demo).",
    howOften: "Seasonal module as scheduled.",
    temOutcome:
      "Угрозы состояния ВПП отбрифованы; план decel выполнен по задуманной логике.",
    selfAssessment:
      "Зафиксировать самооценку: полнота брифинга по ВПП и дисциплина anti-ice относительно фактического rollout.",
    debriefNotes:
      "Баланс KNO/PRO для зимних операций; инструктор отметил полноту брифинга.",
    remedialAdditionalActions: "Повторить карту mindset торможения на загрязнённой ВПП.",
    trendVsPriorSessions:
      "Относительно предыдущих проверок: разброс FPM при позднем изменении состояния ВПП.",
  },
  "p1-s4": {
    lessonPlanTrainingObjective: "Oceanic CPDLC + contingency levels + voice backup.",
    conditions:
      "Линия — океанический процедурный трек, основной канал CPDLC.",
    howMany: "1 oceanic entry, 2 contingency drills discussed.",
    howOften: "As per oceanic qualification refresh (demo).",
    temOutcome:
      "План коммуникации устойчив; contingency altitudes целесообразно озвучивать раньше в цикле брифинга.",
    selfAssessment:
      "Отразить, насколько рано вербализовались contingency altitudes и Plan B по сравнению с фактическим входом в oceanic.",
    debriefNotes: "PSD-01 — SAT по времени адаптации плана.",
    remedialAdditionalActions:
      "Брифовать contingency altitudes в точке входа, а не после выхода на эшелон.",
    trendVsPriorSessions:
      "Стабильный тренд PSD относительно тренажёрных сессий; океаническая специфика — новый нюанс.",
  },
  "p1-s5": {
    lessonPlanTrainingObjective: "RNAV GNSS missed approach, hold, mode reversion cues.",
    conditions:
      "Тренажёр — заход GNSS, уход на второй круг с выдерживанием.",
    howMany: "2 missed segments, 1 full hold (demo).",
    howOften: "EBT module rotation (demo).",
    temOutcome:
      "Управление траекторией приемлемо; угрозу реверсии режима сняли частично (FMA / automation).",
    selfAssessment:
      "Оценить взаимодействие PM/PF после смены режима и полноту challenge по FMA на missed и в выдерживании.",
    debriefNotes:
      "FPA/SAW — SAT; challenge PM по FMA после смены режима.",
    remedialAdditionalActions: "Micro-lesson по автоматизации + парное cueing PM на тренажёре.",
    trendVsPriorSessions:
      "Согласуется с темой micro-lesson #2 из заметок по автоматизации (p1-s1).",
  },
  "p1-s6": {
    lessonPlanTrainingObjective: "Steep programme — terrain, FAF energy gates, go-around escape.",
    conditions:
      "Линия (training) — сектор рельефа, сжатая вертикальная траектория.",
    howMany: "4 approaches / segments in programme (demo).",
    howOften: "Annual steep programme exposure (demo).",
    temOutcome:
      "Угрозы рельефа удержаны в допустимых пределах; энергия перед FAF остаётся зоной повышенного внимания.",
    selfAssessment:
      "Сопоставить субъективное ощущение энергии до FAF с фактами профиля из дебрифа (FPM / FPA).",
    debriefNotes: "FPM — SAT; FPA/SAW/WLM положительно.",
    remedialAdditionalActions:
      "Отработать пункты FPM/FPA при подготовке к следующему сектору; cue инструктора занесён.",
    trendVsPriorSessions:
      "Энергия перед FAF по FPM: небольшая регрессия относительно дисциплины rollout в p1-s3.",
  },
};

const UPCOMING_P1_S7: PilotSessionWorkspaceEntry = {
  role: "First Officer — PF rotation as scheduled",
  aircraftFleetSim: "B777 · Fleet (demo) · Тренажёр",
  lessonPlanTrainingObjective: "Windshear on approach — go-around, re-sequence, windshear escape manoeuvre if required.",
  targetCompetencies: "FPM, FPA, COM, SAW, PSD (planned)",
  targetObs: "FPM-01, FPA-01, COM-01, SAW-02, PSD-02 (planned)",
  conditions:
    "Тренажёр — модели windshear на заходе, порывы, повторный заход по ATC.",
  observedBehaviors: "(После сессии)",
  selfAssessment:
    "(Предсессионно) Повторил SOP и FCTM по windshear; намерение — стабильная энергия до применения тяги GA.",
  instructorAssessment: "(После сессии)",
  howMany: "3 approach profiles with windshear injection (planned).",
  howOften: "Recurrent windshear module — once per cycle (demo).",
  temOutcome: "(После сессии)",
  gradeByCompetency: "(После сессии)",
  noFlags: "(После сессии)",
  debriefNotes: "(После сессии)",
  remedialAdditionalActions: "(При необходимости после сессии)",
  trendVsPriorSessions:
    "Сопоставить с темами p1-s5 (missed) и p1-s6 (энергия / траектория FPM–FPA) после дебрифа.",
};

export const PILOT_CARD_FIELD_ROWS: { key: PilotSessionCardFieldKey; label: string }[] = [
  { key: "role", label: "Role" },
  { key: "aircraftFleetSim", label: "Aircraft / fleet / sim" },
  { key: "lessonPlanTrainingObjective", label: "Lesson plan / training objective" },
  { key: "targetCompetencies", label: "Target competencies" },
  { key: "targetObs", label: "Target OBs" },
  { key: "conditions", label: "Conditions" },
  { key: "observedBehaviors", label: "Observed behaviors" },
  { key: "selfAssessment", label: "Self-assessment" },
  { key: "instructorAssessment", label: "Instructor assessment" },
  { key: "howMany", label: "How many" },
  { key: "howOften", label: "How often" },
  { key: "temOutcome", label: "TEM outcome" },
  { key: "gradeByCompetency", label: "Grade by competency" },
  { key: "noFlags", label: "N/O flags" },
  { key: "debriefNotes", label: "Debrief notes" },
  { key: "remedialAdditionalActions", label: "Remedial / additional actions" },
  { key: "trendVsPriorSessions", label: "Trend vs prior sessions" },
];

export function buildPilotSessionBaseline(
  session: CbtaSession,
  report: SessionReport | undefined,
  pilotUserId: string
): PilotSessionWorkspaceEntry {
  const pilot = DEMO_PEOPLE[pilotUserId];
  const extras = DEMO_EXTRAS[session.id];

  if (session.status === "SCHEDULED" || session.status === "IN_PROGRESS") {
    if (session.id === "p1-s7") {
      return { ...UPCOMING_P1_S7 };
    }
    return {
      role: pilot?.role ?? "—",
      aircraftFleetSim: aircraftFleetSimLine(session),
      lessonPlanTrainingObjective: session.scenarioLabel,
      targetCompetencies: "(To be confirmed in Session Prep)",
      targetObs: "(To be confirmed in Session Prep)",
      conditions: `${sessionVenueRu(session.type)} · ${new Date(session.scheduledStart).toLocaleString()}`,
      observedBehaviors: "(После сессии)",
      selfAssessment: "",
      instructorAssessment: "(После сессии)",
      howMany: "",
      howOften: "",
      temOutcome: "(После сессии)",
      gradeByCompetency: "(После сессии)",
      noFlags: "(После сессии)",
      debriefNotes: "",
      remedialAdditionalActions: "",
      trendVsPriorSessions: "",
    };
  }

  const base: PilotSessionWorkspaceEntry = {
    role: pilot?.role ?? "—",
    aircraftFleetSim: aircraftFleetSimLine(session),
    lessonPlanTrainingObjective: extras?.lessonPlanTrainingObjective ?? session.scenarioLabel,
    targetCompetencies: targetCompetenciesFromReport(report),
    targetObs: targetObsFromReport(report),
    conditions: extras?.conditions ?? conditionsFallback(session),
    observedBehaviors: formatObservedBehaviors(report),
    selfAssessment: extras?.selfAssessment ?? "Кратко зафиксировать постсессионную самооценку и сопоставить с обратной связью инструктора.",
    instructorAssessment: report?.overallSummary ?? "—",
    howMany: extras?.howMany ?? "—",
    howOften: extras?.howOften ?? "—",
    temOutcome: extras?.temOutcome ?? "—",
    gradeByCompetency: formatGradeByCompetency(report),
    noFlags: formatNoFlags(report),
    debriefNotes: extras?.debriefNotes ?? "—",
    remedialAdditionalActions: extras?.remedialAdditionalActions ?? "—",
    trendVsPriorSessions: extras?.trendVsPriorSessions ?? "—",
  };

  return base;
}

export function mergeBaselineIntoWorkspace(
  loaded: Record<string, PilotSessionWorkspaceEntry>,
  sessions: CbtaSession[],
  pilotUserId: string,
  reportById: (sessionId: string) => SessionReport | undefined
): Record<string, PilotSessionWorkspaceEntry> {
  const out: Record<string, PilotSessionWorkspaceEntry> = { ...loaded };
  for (const s of sessions) {
    if (s.pilotUserId !== pilotUserId) continue;
    const baseline = buildPilotSessionBaseline(s, reportById(s.id), pilotUserId);
    const cur = out[s.id] ? { ...out[s.id] } : {};
    for (const [k, v] of Object.entries(baseline)) {
      const key = k as keyof PilotSessionWorkspaceEntry;
      const curVal = cur[key];
      if (curVal === undefined || curVal === "") {
        (cur as Record<string, unknown>)[key] = v;
      }
    }
    out[s.id] = cur;
  }
  return out;
}
