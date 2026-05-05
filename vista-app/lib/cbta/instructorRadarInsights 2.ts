import { getInstructorFleetRadarDisplayAxes } from "./instructorFleetRadarDisplay";
import type { CbtaSession, MatrixVersion, ObservationRating, SessionReport } from "./types";

const RATING_SCORE: Record<ObservationRating, number> = {
  HIGH: 4,
  SATISFACTORY: 3,
  LOW: 2,
  NOT_OBSERVED: 1,
};

function avgRatingScore(rows: { rating: ObservationRating }[]): number {
  if (rows.length === 0) return 0;
  return rows.reduce((a, x) => a + RATING_SCORE[x.rating], 0) / rows.length;
}

function formatScore(x: number): string {
  return x.toFixed(2);
}

function pilotShortId(pilotUserId: string): string {
  return pilotUserId.replace(/^pilot/, "P");
}

/** Пояснение к блоку «Instructor radar» — в начале текстового саммари. */
const RADAR_HOW_TO_READ: string[] = [
  "Радар: зеленая линия - это на каждой оси показано, сколько раз по этому коду встретилась строка competency rating в учёте, который отображается на графике (девять осей — фиксированный набор кодов компетенций Appendix A для сравнения плотности записи). Оранжевая линия — сколько раз по той же оси учтены строки OB rating, сопоставленные компетенции в матрице. Оранжевый цвет не означает «плохо» и не соответствует оценке LOW: это вторая серия счётчиков, рядом с зелёной.",
  "Почему многоугольник выглядит «рваным»: на графике каждая ось масштабируется отдельно — расстояние от центра = count, делённый на max(Comp, OB, 1) на этой оси. Форма показывает баланс двух счётчиков, а не разброс HIGH/SAT/LOW. Сырые числа без нормализации — в таблице «Счётчики по осям»; строка Σ внизу таблицы и суммы в шапке карточки совпадают с суммой по столбцам Comp и OB.",
];

/** Текстовое саммари по историческим отчётам инструктора. */
export function buildInstructorRadarInsights(args: {
  instructorId: string;
  sessions: CbtaSession[];
  reports: SessionReport[];
  matrix: MatrixVersion;
}): string[] {
  const { instructorId, sessions, reports, matrix } = args;

  const myReports = reports.filter((r) => r.instructorUserId === instructorId);
  const sessionById = new Map(sessions.map((s) => [s.id, s]));

  if (myReports.length === 0) {
    return [
      ...RADAR_HOW_TO_READ,
      "Пока нет отправленных вами отчётов по завершённым сессиям — после накопления данных радар и блок ниже заполнятся; появится саммари по фокусу оценивания, разбросу оценок и динамике пилотов.",
    ];
  }

  const compByCode = new Map<string, number>();
  const obByCode = new Map<string, number>();
  let compRows = 0;
  let obRows = 0;
  const compRatingHist = { HIGH: 0, SATISFACTORY: 0, LOW: 0, NOT_OBSERVED: 0 } as Record<ObservationRating, number>;
  const obRatingHist = { HIGH: 0, SATISFACTORY: 0, LOW: 0, NOT_OBSERVED: 0 } as Record<ObservationRating, number>;

  for (const r of myReports) {
    for (const row of r.competencyRatings) {
      compRows++;
      compByCode.set(row.competencyCode, (compByCode.get(row.competencyCode) || 0) + 1);
      compRatingHist[row.rating]++;
    }
    for (const row of r.obRatings) {
      obRows++;
      obByCode.set(row.obCode, (obByCode.get(row.obCode) || 0) + 1);
      obRatingHist[row.rating]++;
    }
  }

  const sortedComp = [...compByCode.entries()].sort((a, b) => b[1] - a[1]);
  const topComp = sortedComp.slice(0, 4).map(([c]) => c);
  const coldComp = [...matrix.competencies]
    .map((c) => ({ code: c.code, n: compByCode.get(c.code) || 0 }))
    .sort((a, b) => a.n - b.n)
    .slice(0, 4)
    .map((x) => x.code);

  const compHighShare = compRows ? compRatingHist.HIGH / compRows : 0;
  const compSatShare = compRows ? compRatingHist.SATISFACTORY / compRows : 0;
  const compLowShare = compRows ? compRatingHist.LOW / compRows : 0;
  const compNoShare = compRows ? compRatingHist.NOT_OBSERVED / compRows : 0;

  const obPerCompRow = compRows ? obRows / compRows : 0;

  const fleetAxes = getInstructorFleetRadarDisplayAxes();
  const fleetCodes = fleetAxes.map((a) => a.shortLabel).join(", ");
  const fleetCompSum = fleetAxes.reduce((s, a) => s + a.compValue, 0);
  const fleetObSum = fleetAxes.reduce((s, a) => s + a.obValue, 0);

  const paragraphs: string[] = [];

  paragraphs.push(
    `Над этим саммари на радаре показаны оси в порядке обхода: ${fleetCodes}. В таблице «Счётчики по осям» те же значения: по столбцу Comp суммарно ${fleetCompSum} строк competency, по столбцу OB — ${fleetObSum} строк (совпадает с Σ в таблице и с суммами в шапке карточки). Это срез по девяти компетенциям пилота на радаре; полный пул отчётов шире.`
  );

  paragraphs.push(
    `По ${myReports.length} отправленным отчётам зафиксировано всего ${compRows} строк competency и ${obRows} строк OB по всем кодам. ` +
      `Чаще всего в карточках встречаются компетенции: ${topComp.length ? topComp.join(", ") : "—"} — это агрегат по всему пулу, а не только по девяти осям радара. ` +
      `Так видно, на каких областях Appendix A (IATA CBTA Manual 2025) вы в среднем чаще собираете evidence при текущем миксе сценариев.`
  );

  if (coldComp.length) {
    paragraphs.push(
      `Относительно реже документируются (или почти не встречаются в выборке): ${coldComp.join(", ")}. ` +
        `Это не обязательно «пробел в обучении»: часто связано с профилем сценариев (меньше триггеров для данных OB), приоритетом сессии или тем, что часть компетенций закрывается косвенно через другие OB. ` +
        `Имеет смысл периодически проверять покрытие матрицы в планируемых событиях.`
    );
  }

  paragraphs.push(
    `Распределение ваших competency-оценок: HIGH — ${Math.round(compHighShare * 100)}%, SATISFACTORY — ${Math.round(compSatShare * 100)}%, LOW — ${Math.round(compLowShare * 100)}%, NOT OBSERVED — ${Math.round(compNoShare * 100)}%. ` +
      (compSatShare > compHighShare && compSatShare >= 0.35
        ? "Профиль выглядит осторожным: заметная доля SATISFACTORY — типично при жёстком следовании шкале или при сценариях без явного «эталонного» эталона для HIGH. "
        : compHighShare >= 0.45
          ? "Высокая доля HIGH может отражать сильные экипажи и удачный набор сценариев; полезно сверяться с калибровкой флота, чтобы исключить смещение в сторону мягкости. "
          : "Смесь оценок выглядит относительно сбалансированной; для рабочей практики сравнивайте с внутренним бенчмарком флота. ") +
      `Соотношение строк OB к competency (≈${obPerCompRow.toFixed(2)} на строку) показывает, насколько плотно вы детализируете наблюдения через OB: при низком коэффициенте часть компетенций может оставаться без прямой связки с observable behaviours в отчёте.`
  );

  if (obPerCompRow < 0.85) {
    paragraphs.push(
      `Гипотеза по «незамеченным» деталям: при нехватке OB-строк часть микроповедения не попадает в запись — не из-за игнорирования, а из‑за нагрузки в кабине/на тренажёре или из‑за выбора узкого набора OB в сценарии. ` +
        `Рекомендации рынка: заранее помечать целевые OB в briefing, использовать короткие time-stamped заметки и последующее сопоставление с матрицей.`
    );
  } else {
    paragraphs.push(
      `Плотная связка OB с competency снижает риск «слепых зон» в записи: при последующем разборе проще объяснить регулятору и коллегам, на каком evidence основана оценка.`
    );
  }

  const byPilot = new Map<string, { session: CbtaSession; report: SessionReport }[]>();
  for (const rep of myReports) {
    const s = sessionById.get(rep.sessionId);
    if (!s || s.status !== "COMPLETED" || s.instructorUserId !== instructorId) continue;
    const list = byPilot.get(s.pilotUserId) ?? [];
    list.push({ session: s, report: rep });
    byPilot.set(s.pilotUserId, list);
  }
  for (const [, list] of byPilot) {
    list.sort((a, b) => a.session.scheduledStart.localeCompare(b.session.scheduledStart));
  }

  const progression: { pilot: string; first: number; last: number; n: number }[] = [];
  for (const [pilotId, list] of byPilot) {
    if (list.length < 2) continue;
    const first = avgRatingScore(list[0].report.competencyRatings);
    const last = avgRatingScore(list[list.length - 1].report.competencyRatings);
    progression.push({ pilot: pilotId, first, last, n: list.length });
  }

  if (progression.length) {
    const improved = progression.filter((p) => p.last > p.first + 0.05).length;
    const declined = progression.filter((p) => p.last < p.first - 0.05).length;
    const stable = progression.length - improved - declined;
    paragraphs.push(
      `У ${progression.length} пилотов есть минимум две завершённые сессии с вами; условное сравнение среднего балла по competency (шкала 1–4) между первой и последней записью: ` +
        `рост у ${improved}, снижение у ${declined}, без явного сдвига у ${stable}. ` +
        `Это грубый индикатор динамики «до/после» в рамках работы с вами, а не абсолютный уровень пилота; на вывод влияют сценарий, усталость и изменение фокуса программы.`
    );
    const sample = progression.slice(0, 3);
    const detail = sample
      .map((p) => `${pilotShortId(p.pilot)}: первая сессия ≈${formatScore(p.first)}, последняя ≈${formatScore(p.last)} (${p.n} сессий)`)
      .join("; ");
    paragraphs.push(`Примеры: ${detail}.`);
  } else {
    paragraphs.push(
      `Для сравнения «уровня до/после» в паре с вами нужно минимум две завершённые сессии на пилота в этой выборке; сейчас таких цепочек мало — по мере накопления отчётов блок автоматически покажет тренды.`
    );
  }

  return [...RADAR_HOW_TO_READ, ...paragraphs];
}
