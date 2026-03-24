"use client";

import { useState } from "react";
import Link from "next/link";
import Card, { CardBody, CardHeader } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import ReliabilityTrendsChart from "@/app/copilot/trends/ReliabilityTrendsChart";
import AnomaliesSignalsSankey from "./AnomaliesSignalsSankey";
import RiskMatrix from "@/components/RiskMatrix";

type Panel = "hf" | "simulator" | "monitor" | null;

// Параметры Human Factor оптимизации (по лучшим практикам RMS в авиации)
const HF_PARAM_OPTIONS = {
  distance: [
    { value: "min", label: "Минимальная" },
    { value: "low", label: "Низкая" },
    { value: "medium", label: "Средняя" },
    { value: "high", label: "Высокая" },
  ],
  timeBetweenTasks: [
    { value: "0-5", label: "0–5 мин" },
    { value: "5-15", label: "5–15 мин" },
    { value: "15-30", label: "15–30 мин" },
    { value: "30+", label: "30+ мин" },
  ],
  workloadLevel: [
    { value: "low", label: "Низкая" },
    { value: "medium", label: "Средняя" },
    { value: "high", label: "Высокая" },
    { value: "peak", label: "Пиковая" },
  ],
  crewIntersection: [
    { value: "none", label: "Без пересечений" },
    { value: "minimal", label: "Минимальное" },
    { value: "moderate", label: "Умеренное" },
    { value: "high", label: "Частое" },
  ],
  compatibility: [
    { value: "strict", label: "Строгая (по квалификации)" },
    { value: "preferred", label: "Предпочтительные пары" },
    { value: "flexible", label: "Гибкая" },
    { value: "any", label: "Любая" },
  ],
  executionTime: [
    { value: "tight", label: "Жёсткие окна" },
    { value: "normal", label: "Норма" },
    { value: "buffer", label: "С буфером" },
    { value: "flex", label: "Гибкие окна" },
  ],
  delays: [
    { value: "none", label: "Не учитывать" },
    { value: "low", label: "Низкий риск" },
    { value: "medium", label: "Средний риск" },
    { value: "high", label: "Высокий риск" },
  ],
  resourceAvailability: [
    { value: "current", label: "Текущая укомплектованность" },
    { value: "with_reserve", label: "С учётом резерва" },
    { value: "planned", label: "Плановые отпуска/больничные" },
    { value: "min_staff", label: "Минимальный состав" },
  ],
} as const;

const PRIMARY_CRITERIA = [
  { id: "distance", label: "Расстояние" },
  { id: "timeBetweenTasks", label: "Время между задачами" },
  { id: "workloadLevel", label: "Уровень нагрузки" },
  { id: "crewIntersection", label: "Пересечение с экипажем" },
  { id: "compatibility", label: "Совместимость" },
  { id: "executionTime", label: "Время для выполнения" },
  { id: "delays", label: "Задержки" },
  { id: "resourceAvailability", label: "Наличие ресурсов" },
] as const;

const SCHEDULE_STATS = [
  { label: "Готовность ВС", value: "270" },
  { label: "Рейсов в сутки", value: "255" },
  { label: "Терминалы", value: "3" },
  { label: "Места стоянки", value: "108" },
  { label: "Покрытие", value: "98%" },
] as const;

type GanttTask = {
  startMinute: number;
  durationMinute: number;
  colorClass: string;
  flightNumber: string;
  title: string;
  position: string;
  aircraftService: string;
  abCheck: string;
  flightAssignment: string;
};

const GANTT_WORKER_IDS = [
  "5001001",
  "5001002",
  "88112233",
  "88112234",
  "363893",
  "4832412",
  "24965494",
  "10483409",
  "3465434",
  "56753896",
  "01099028",
  "7701001",
  "7701002",
  "7701003",
  "7701004",
  "7701005",
  "7701006",
] as const;

const GANTT_START_MIN = 0;
const GANTT_END_MIN = 1440;

const GANTT_TASKS_BY_WORKER: Record<string, GanttTask[]> = {
  "5001001": [
    { startMinute: 360, durationMinute: 240, colorClass: "bg-[var(--accent)]", flightNumber: "SY-2407", title: "Рейс длительностью - 4 часа", position: "Второй пилот", aircraftService: "Подготовка ВС и сопровождение рейса по маршруту", abCheck: "Проверка АБ по брифингу экипажа и процедурам на вылет/посадку", flightAssignment: "Задание на полет: SY-2407, 06:00-10:00" },
    { startMinute: 840, durationMinute: 180, colorClass: "bg-red-600", flightNumber: "SY-2416", title: "Рейс длительностью - 3 часа", position: "Второй пилот", aircraftService: "Сопровождение рейса и постполетный разбор", abCheck: "Проверка АБ перед вылетом и закрытие пунктов после прилета", flightAssignment: "Задание на полет: SY-2416, 14:00-17:00" },
  ],
  "5001002": [
    { startMinute: 420, durationMinute: 300, colorClass: "bg-orange-700", flightNumber: "SY-2409", title: "Рейс длительностью - 5 часов", position: "Второй пилот", aircraftService: "Полетный сегмент с подготовкой документации", abCheck: "Проверка АБ перед рулением, контроль процедур в полете", flightAssignment: "Задание на полет: SY-2409, 07:00-12:00" },
    { startMinute: 930, durationMinute: 120, colorClass: "bg-slate-900", flightNumber: "SY-2421", title: "Рейс длительностью - 2 часа", position: "Второй пилот", aircraftService: "Короткий рейс вечерней волны", abCheck: "Проверка АБ по стандартному чек-листу", flightAssignment: "Задание на полет: SY-2421, 15:30-17:30" },
  ],
  "88112233": [
    { startMinute: 390, durationMinute: 180, colorClass: "bg-[var(--accent)]", flightNumber: "SY-2407", title: "Рейс длительностью - 3 часа", position: "Бортпроводник", aircraftService: "Сервис пассажиров и подготовка салона в рейсе", abCheck: "Проверка АБ: демонстрация и контроль cabin safety", flightAssignment: "Задание на полет: SY-2407, 06:30-09:30" },
    { startMinute: 960, durationMinute: 240, colorClass: "bg-red-600", flightNumber: "SY-2419", title: "Рейс длительностью - 4 часа", position: "Бортпроводник", aircraftService: "Обслуживание пассажиров на вечернем рейсе", abCheck: "Проверка АБ: контроль выхода и посадки пассажиров", flightAssignment: "Задание на полет: SY-2419, 16:00-20:00" },
  ],
  "88112234": [
    { startMinute: 480, durationMinute: 600, colorClass: "bg-orange-700", flightNumber: "SY-2411", title: "Рейс длительностью - 10 часов", position: "Бортпроводник", aircraftService: "Полный цикл обслуживания пассажиров на длительном рейсе", abCheck: "Проверка АБ: контроль cabin safety и процедур на длительном сегменте", flightAssignment: "Задание на полет: SY-2411, 08:00-18:00" },
  ],
  "363893": [
    { startMinute: 360, durationMinute: 30, colorClass: "bg-slate-900", flightNumber: "SY-2405", title: "Линейный осмотр борта", position: "Авиатехник", aircraftService: "Проверка состояния стоек, люков и внешних элементов", abCheck: "Проверка АБ: техдопуск и контроль периметра", flightAssignment: "Задание: техподготовка SY-2405" },
    { startMinute: 395, durationMinute: 25, colorClass: "bg-[var(--accent)]", flightNumber: "SY-2406", title: "Проверка давления в шинах", position: "Авиатехник", aircraftService: "Контроль параметров шасси", abCheck: "Проверка АБ: отметка в техжурнале", flightAssignment: "Задание: подготовка SY-2406" },
    { startMinute: 425, durationMinute: 30, colorClass: "bg-orange-700", flightNumber: "SY-2407", title: "Подключение наземного питания", position: "Авиатехник", aircraftService: "Подключение GPU и тест цепей питания", abCheck: "Проверка АБ: допуск к техзоне", flightAssignment: "Задание: подготовка SY-2407" },
    { startMinute: 460, durationMinute: 25, colorClass: "bg-red-600", flightNumber: "SY-2408", title: "Осмотр створок и люков", position: "Авиатехник", aircraftService: "Проверка герметичности и механики люков", abCheck: "Проверка АБ: контроль стоянки", flightAssignment: "Задание: подготовка SY-2408" },
    { startMinute: 490, durationMinute: 30, colorClass: "bg-slate-900", flightNumber: "SY-2409", title: "Закрытие техзамечаний MEL", position: "Авиатехник", aircraftService: "Устранение замечаний MEL", abCheck: "Проверка АБ: контроль выполнения регламентов", flightAssignment: "Задание: выпуск SY-2409" },
    { startMinute: 525, durationMinute: 25, colorClass: "bg-[var(--accent)]", flightNumber: "SY-2410", title: "Проверка тормозной системы", position: "Авиатехник", aircraftService: "Тест давления и температуры", abCheck: "Проверка АБ: безопасный доступ к узлам", flightAssignment: "Задание: выпуск SY-2410" },
    { startMinute: 555, durationMinute: 30, colorClass: "bg-orange-700", flightNumber: "SY-2411", title: "Осмотр гидросистем", position: "Авиатехник", aircraftService: "Контроль контуров и утечек", abCheck: "Проверка АБ: регистрация работ", flightAssignment: "Задание: подготовка SY-2411" },
    { startMinute: 590, durationMinute: 25, colorClass: "bg-red-600", flightNumber: "SY-2412", title: "Контроль авионики", position: "Авиатехник", aircraftService: "Проверка базовых систем авионики", abCheck: "Проверка АБ: контроль отключения питания", flightAssignment: "Задание: подготовка SY-2412" },
    { startMinute: 705, durationMinute: 30, colorClass: "bg-slate-900", flightNumber: "SY-2416", title: "Возобновление смены после перерыва", position: "Авиатехник", aircraftService: "Повторный осмотр борта после дневного окна", abCheck: "Проверка АБ: повторный допуск персонала", flightAssignment: "Задание: выпуск SY-2416" },
    { startMinute: 740, durationMinute: 25, colorClass: "bg-[var(--accent)]", flightNumber: "SY-2417", title: "Проверка топливной системы", position: "Авиатехник", aircraftService: "Проверка клапанов и датчиков", abCheck: "Проверка АБ: fire-safety контроль", flightAssignment: "Задание: выпуск SY-2417" },
    { startMinute: 770, durationMinute: 30, colorClass: "bg-orange-700", flightNumber: "SY-2418", title: "Проверка тормозной группы", position: "Авиатехник", aircraftService: "Контроль износа и давления", abCheck: "Проверка АБ: закрытие по чек-листу", flightAssignment: "Задание: выпуск SY-2418" },
    { startMinute: 805, durationMinute: 25, colorClass: "bg-red-600", flightNumber: "SY-2419", title: "Финальный техосмотр", position: "Авиатехник", aircraftService: "Финальный осмотр узлов", abCheck: "Проверка АБ: отсутствие критических замечаний", flightAssignment: "Задание: закрыть подготовку SY-2419" },
  ],
  "4832412": [
    { startMinute: 360, durationMinute: 18, colorClass: "bg-red-600", flightNumber: "SY-2408", title: "Проверка периметра стоянки", position: "Авиационная безопасность", aircraftService: "Контроль зоны обслуживания борта", abCheck: "Проверка АБ: досмотр периметра", flightAssignment: "Задание: security-допуск SY-2408" },
    { startMinute: 382, durationMinute: 16, colorClass: "bg-orange-700", flightNumber: "SY-2409", title: "Контроль пассажирского потока", position: "Авиационная безопасность", aircraftService: "Сопровождение потока к гейту", abCheck: "Проверка АБ: проверка документов", flightAssignment: "Задание: посадка SY-2409" },
    { startMinute: 402, durationMinute: 18, colorClass: "bg-[var(--accent)]", flightNumber: "SY-2410", title: "Сверка пропусков персонала", position: "Авиационная безопасность", aircraftService: "Контроль допуска персонала", abCheck: "Проверка АБ: ID и пропуска", flightAssignment: "Задание: допуск SY-2410" },
    { startMinute: 424, durationMinute: 16, colorClass: "bg-slate-900", flightNumber: "SY-2411", title: "Контроль посадки группы риска", position: "Авиационная безопасность", aircraftService: "Приоритетный контроль категории риска", abCheck: "Проверка АБ: выборочный досмотр", flightAssignment: "Задание: security-поддержка SY-2411" },
    { startMinute: 444, durationMinute: 18, colorClass: "bg-red-600", flightNumber: "SY-2412", title: "Контроль загрузки спецгруза", position: "Авиационная безопасность", aircraftService: "Безопасная загрузка и маркировка", abCheck: "Проверка АБ: документы спецгруза", flightAssignment: "Задание: security-контроль SY-2412" },
    { startMinute: 466, durationMinute: 16, colorClass: "bg-orange-700", flightNumber: "SY-2413", title: "Контроль зоны выхода", position: "Авиационная безопасность", aircraftService: "Контроль стерильной зоны", abCheck: "Проверка АБ: исключение несанкционированного доступа", flightAssignment: "Задание: контроль гейта SY-2413" },
    { startMinute: 486, durationMinute: 18, colorClass: "bg-[var(--accent)]", flightNumber: "SY-2414", title: "Проверка boarding gate", position: "Авиационная безопасность", aircraftService: "Контроль процесса посадки", abCheck: "Проверка АБ: повторный контроль документов", flightAssignment: "Задание: посадка SY-2414" },
    { startMinute: 508, durationMinute: 16, colorClass: "bg-slate-900", flightNumber: "SY-2415", title: "Контроль доступа в перронную зону", position: "Авиационная безопасность", aircraftService: "Контроль входа в перрон", abCheck: "Проверка АБ: проверка маршрутов доступа", flightAssignment: "Задание: допуск работ SY-2415" },
    { startMinute: 705, durationMinute: 18, colorClass: "bg-red-600", flightNumber: "SY-2421", title: "Посадочный security-контур", position: "Авиационная безопасность", aircraftService: "Контроль зоны посадки", abCheck: "Проверка АБ: выборочный досмотр группы риска", flightAssignment: "Задание: выпуск SY-2421" },
    { startMinute: 727, durationMinute: 16, colorClass: "bg-orange-700", flightNumber: "SY-2422", title: "Контроль досмотра ручной клади", position: "Авиационная безопасность", aircraftService: "Сопровождение смены досмотра", abCheck: "Проверка АБ: контроль SOP на рамке", flightAssignment: "Задание: boarding SY-2422" },
    { startMinute: 747, durationMinute: 18, colorClass: "bg-[var(--accent)]", flightNumber: "SY-2423", title: "Финальная проверка перед pushback", position: "Авиационная безопасность", aircraftService: "Контроль зоны вокруг ВС", abCheck: "Проверка АБ: финальный security check", flightAssignment: "Задание: выпуск SY-2423" },
    { startMinute: 769, durationMinute: 16, colorClass: "bg-slate-900", flightNumber: "SY-2424", title: "Контроль посадки вечерней волны", position: "Авиационная безопасность", aircraftService: "Контроль доступа пассажиров к гейту", abCheck: "Проверка АБ: финальный контроль документов", flightAssignment: "Задание: посадка SY-2424" },
  ],
  "24965494": [
    { startMinute: 360, durationMinute: 28, colorClass: "bg-[var(--accent)]", flightNumber: "SY-2412", title: "Диагностика системы кондиционирования", position: "Авиатехник", aircraftService: "Проверка параметров ECS", abCheck: "Проверка АБ: фиксация работ", flightAssignment: "Задание: техготовность SY-2412" },
    { startMinute: 392, durationMinute: 24, colorClass: "bg-slate-900", flightNumber: "SY-2413", title: "Контроль гидросистемы перед вылетом", position: "Авиатехник", aircraftService: "Проверка контуров и давления", abCheck: "Проверка АБ: контроль блокировок", flightAssignment: "Задание: выпуск SY-2413" },
    { startMinute: 420, durationMinute: 26, colorClass: "bg-orange-700", flightNumber: "SY-2414", title: "Проверка системы электропитания", position: "Авиатехник", aircraftService: "Тест цепей электропитания", abCheck: "Проверка АБ: контроль техдопуска", flightAssignment: "Задание: подготовка SY-2414" },
    { startMinute: 450, durationMinute: 24, colorClass: "bg-red-600", flightNumber: "SY-2415", title: "Обслуживание узлов шасси", position: "Авиатехник", aircraftService: "Осмотр и подготовка шасси", abCheck: "Проверка АБ: отсутствие ограничений", flightAssignment: "Задание: подготовка SY-2415" },
    { startMinute: 478, durationMinute: 26, colorClass: "bg-[var(--accent)]", flightNumber: "SY-2416", title: "Контроль пневмосистем", position: "Авиатехник", aircraftService: "Проверка давления пневмолиний", abCheck: "Проверка АБ: закрытие работ по процедуре", flightAssignment: "Задание: выпуск SY-2416" },
    { startMinute: 508, durationMinute: 24, colorClass: "bg-slate-900", flightNumber: "SY-2417", title: "Осмотр панели управления", position: "Авиатехник", aircraftService: "Тест контрольных панелей", abCheck: "Проверка АБ: верификация статусов", flightAssignment: "Задание: выпуск SY-2417" },
    { startMinute: 705, durationMinute: 28, colorClass: "bg-orange-700", flightNumber: "SY-2422", title: "Возобновление смены: техосмотр", position: "Авиатехник", aircraftService: "Осмотр борта после перерыва", abCheck: "Проверка АБ: повторный допуск", flightAssignment: "Задание: техподготовка SY-2422" },
    { startMinute: 737, durationMinute: 24, colorClass: "bg-red-600", flightNumber: "SY-2423", title: "Проверка топливной магистрали", position: "Авиатехник", aircraftService: "Контроль клапанов и датчиков", abCheck: "Проверка АБ: fire-safety", flightAssignment: "Задание: выпуск SY-2423" },
    { startMinute: 765, durationMinute: 26, colorClass: "bg-[var(--accent)]", flightNumber: "SY-2424", title: "Техконтроль после прилета", position: "Авиатехник", aircraftService: "Осмотр ВС после рейса", abCheck: "Проверка АБ: контроль критических замечаний", flightAssignment: "Задание: восстановление ресурса SY-2424" },
    { startMinute: 795, durationMinute: 24, colorClass: "bg-slate-900", flightNumber: "SY-2425", title: "Финальный осмотр смены", position: "Авиатехник", aircraftService: "Финальный чек узлов", abCheck: "Проверка АБ: запись статуса готовности", flightAssignment: "Задание: закрытие смены SY-2425" },
  ],
  "10483409": [
    { startMinute: 360, durationMinute: 24, colorClass: "bg-slate-900", flightNumber: "SY-2415", title: "Проверка электрооборудования", position: "Авиатехник", aircraftService: "Тест цепей питания", abCheck: "Проверка АБ: изоляция зоны работ", flightAssignment: "Задание: выпуск SY-2415" },
    { startMinute: 388, durationMinute: 22, colorClass: "bg-[var(--accent)]", flightNumber: "SY-2416", title: "Проверка датчиков навигации", position: "Авиатехник", aircraftService: "Сверка датчиков и индикации", abCheck: "Проверка АБ: техдопуск", flightAssignment: "Задание: выпуск SY-2416" },
    { startMinute: 414, durationMinute: 24, colorClass: "bg-orange-700", flightNumber: "SY-2417", title: "Осмотр топливной системы", position: "Авиатехник", aircraftService: "Проверка клапанов и датчиков", abCheck: "Проверка АБ: fire-safety", flightAssignment: "Задание: выпуск SY-2417" },
    { startMinute: 442, durationMinute: 22, colorClass: "bg-red-600", flightNumber: "SY-2418", title: "Проверка тормозной группы", position: "Авиатехник", aircraftService: "Контроль износа и давления", abCheck: "Проверка АБ: закрытие чек-листа", flightAssignment: "Задание: выпуск SY-2418" },
    { startMinute: 468, durationMinute: 24, colorClass: "bg-slate-900", flightNumber: "SY-2419", title: "Проверка гидроконтуров", position: "Авиатехник", aircraftService: "Осмотр контуров гидросистем", abCheck: "Проверка АБ: контроль утечек", flightAssignment: "Задание: выпуск SY-2419" },
    { startMinute: 496, durationMinute: 22, colorClass: "bg-[var(--accent)]", flightNumber: "SY-2420", title: "Проверка электросистемы", position: "Авиатехник", aircraftService: "Контроль блоков питания", abCheck: "Проверка АБ: техбезопасность", flightAssignment: "Задание: подготовка SY-2420" },
    { startMinute: 705, durationMinute: 24, colorClass: "bg-orange-700", flightNumber: "SY-2425", title: "Финальный техосмотр после перерыва", position: "Авиатехник", aircraftService: "Осмотр узлов перед вечерней волной", abCheck: "Проверка АБ: подтверждение статуса", flightAssignment: "Задание: выпуск SY-2425" },
    { startMinute: 733, durationMinute: 22, colorClass: "bg-red-600", flightNumber: "SY-2426", title: "Контроль авионики", position: "Авиатехник", aircraftService: "Проверка авионики перед вылетом", abCheck: "Проверка АБ: регистрация проверки", flightAssignment: "Задание: выпуск SY-2426" },
    { startMinute: 759, durationMinute: 24, colorClass: "bg-slate-900", flightNumber: "SY-2427", title: "Проверка шасси", position: "Авиатехник", aircraftService: "Осмотр стоек и шин", abCheck: "Проверка АБ: подтверждение допуска", flightAssignment: "Задание: выпуск SY-2427" },
    { startMinute: 787, durationMinute: 22, colorClass: "bg-[var(--accent)]", flightNumber: "SY-2428", title: "Закрытие смены: контрольный осмотр", position: "Авиатехник", aircraftService: "Финальная проверка борта", abCheck: "Проверка АБ: закрытие сменного листа", flightAssignment: "Задание: закрытие смены SY-2428" },
  ],
  "3465434": [
    { startMinute: 360, durationMinute: 16, colorClass: "bg-red-600", flightNumber: "SY-2406", title: "Досмотр зоны посадки", position: "Авиационная безопасность", aircraftService: "Проверка гейта и стерильной зоны", abCheck: "Проверка АБ: контроль доступа", flightAssignment: "Задание: посадка SY-2406" },
    { startMinute: 380, durationMinute: 14, colorClass: "bg-orange-700", flightNumber: "SY-2407", title: "Контроль экипажа перед вылетом", position: "Авиационная безопасность", aircraftService: "Подтверждение допуска экипажа", abCheck: "Проверка АБ: верификация документов", flightAssignment: "Задание: security-допуск SY-2407" },
    { startMinute: 398, durationMinute: 16, colorClass: "bg-[var(--accent)]", flightNumber: "SY-2408", title: "Контроль трансферного потока", position: "Авиационная безопасность", aircraftService: "Сопровождение транзитной группы", abCheck: "Проверка АБ: выборочный досмотр", flightAssignment: "Задание: посадка SY-2408" },
    { startMinute: 418, durationMinute: 14, colorClass: "bg-slate-900", flightNumber: "SY-2409", title: "Контроль boarding gate", position: "Авиационная безопасность", aircraftService: "Верификация зоны посадки", abCheck: "Проверка АБ: контроль рамки", flightAssignment: "Задание: boarding SY-2409" },
    { startMinute: 436, durationMinute: 16, colorClass: "bg-red-600", flightNumber: "SY-2410", title: "Security-check перед рулением", position: "Авиационная безопасность", aircraftService: "Контроль борта перед запуском", abCheck: "Проверка АБ: security clearance", flightAssignment: "Задание: выпуск SY-2410" },
    { startMinute: 456, durationMinute: 14, colorClass: "bg-orange-700", flightNumber: "SY-2411", title: "Контроль досмотра багажа", position: "Авиационная безопасность", aircraftService: "Контроль движения багажа в зоне досмотра", abCheck: "Проверка АБ: проверка маркировки", flightAssignment: "Задание: security контроль SY-2411" },
    { startMinute: 474, durationMinute: 16, colorClass: "bg-[var(--accent)]", flightNumber: "SY-2412", title: "Контроль зоны выхода", position: "Авиационная безопасность", aircraftService: "Контроль посадочного выхода", abCheck: "Проверка АБ: исключение несанкционированного доступа", flightAssignment: "Задание: контроль гейта SY-2412" },
    { startMinute: 494, durationMinute: 14, colorClass: "bg-slate-900", flightNumber: "SY-2413", title: "Контроль доступа подрядчиков", position: "Авиационная безопасность", aircraftService: "Проверка перемещения подрядчиков по перрону", abCheck: "Проверка АБ: контроль пропусков", flightAssignment: "Задание: допуск работ SY-2413" },
    { startMinute: 705, durationMinute: 16, colorClass: "bg-red-600", flightNumber: "SY-2418", title: "Контроль посадки вечерней волны", position: "Авиационная безопасность", aircraftService: "Контроль потока пассажиров", abCheck: "Проверка АБ: повторный контроль документов", flightAssignment: "Задание: посадка SY-2418" },
    { startMinute: 725, durationMinute: 14, colorClass: "bg-orange-700", flightNumber: "SY-2419", title: "Security-check перед pushback", position: "Авиационная безопасность", aircraftService: "Осмотр зоны вокруг ВС", abCheck: "Проверка АБ: финальный security check", flightAssignment: "Задание: выпуск SY-2419" },
    { startMinute: 743, durationMinute: 16, colorClass: "bg-[var(--accent)]", flightNumber: "SY-2420", title: "Контроль технической зоны", position: "Авиационная безопасность", aircraftService: "Контроль доступа в техзону", abCheck: "Проверка АБ: проверка маршрутов доступа", flightAssignment: "Задание: допуск подготовки SY-2420" },
    { startMinute: 763, durationMinute: 14, colorClass: "bg-slate-900", flightNumber: "SY-2421", title: "Финальный контроль посадки", position: "Авиационная безопасность", aircraftService: "Контроль доступа к телетрапу", abCheck: "Проверка АБ: финальный контроль документов", flightAssignment: "Задание: безопасная посадка SY-2421" },
  ],
  "56753896": [
    { startMinute: 360, durationMinute: 28, colorClass: "bg-[var(--accent)]", flightNumber: "SY-2406", title: "Открытие стоек регистрации", position: "Работник по обслуживанию пассажиров", aircraftService: "Подготовка зоны регистрации и информационных стоек", abCheck: "Проверка АБ: контроль доступа в зону регистрации", flightAssignment: "Задание: подготовка пассажирского потока SY-2406" },
    { startMinute: 392, durationMinute: 24, colorClass: "bg-slate-900", flightNumber: "SY-2407", title: "Сопровождение посадки группы PRM", position: "Работник по обслуживанию пассажиров", aircraftService: "Организация приоритетного обслуживания PRM/UMNR", abCheck: "Проверка АБ: контроль маршрута в стерильной зоне", flightAssignment: "Задание: посадка PRM на SY-2407" },
    { startMinute: 420, durationMinute: 26, colorClass: "bg-orange-700", flightNumber: "SY-2408", title: "Контроль трансфера пассажиров", position: "Работник по обслуживанию пассажиров", aircraftService: "Сопровождение трансферных пассажиров между терминалами", abCheck: "Проверка АБ: сверка посадочных данных", flightAssignment: "Задание: трансфер на SY-2408" },
    { startMinute: 450, durationMinute: 24, colorClass: "bg-red-600", flightNumber: "SY-2409", title: "Обработка нестандартных обращений", position: "Работник по обслуживанию пассажиров", aircraftService: "Обработка кейсов missed connection и special service", abCheck: "Проверка АБ: контроль документов пассажиров", flightAssignment: "Задание: поддержка рейса SY-2409" },
    { startMinute: 478, durationMinute: 26, colorClass: "bg-[var(--accent)]", flightNumber: "SY-2410", title: "Поддержка посадки на гейте", position: "Работник по обслуживанию пассажиров", aircraftService: "Ускорение потока посадки и контроль очередности", abCheck: "Проверка АБ: координация с службой досмотра", flightAssignment: "Задание: boarding SY-2410" },
    { startMinute: 508, durationMinute: 24, colorClass: "bg-slate-900", flightNumber: "SY-2411", title: "Сопровождение прибытия", position: "Работник по обслуживанию пассажиров", aircraftService: "Организация выхода пассажиров и навигации по терминалу", abCheck: "Проверка АБ: контроль раздельных потоков", flightAssignment: "Задание: встреча SY-2411" },
    { startMinute: 705, durationMinute: 28, colorClass: "bg-orange-700", flightNumber: "SY-2418", title: "Возобновление смены: контроль стоек", position: "Работник по обслуживанию пассажиров", aircraftService: "Перезапуск стоек и очередей после перерыва", abCheck: "Проверка АБ: обновление допуска персонала", flightAssignment: "Задание: обслуживание SY-2418" },
    { startMinute: 737, durationMinute: 24, colorClass: "bg-red-600", flightNumber: "SY-2419", title: "Сопровождение поздней посадки", position: "Работник по обслуживанию пассажиров", aircraftService: "Контроль досадки и закрытия гейта", abCheck: "Проверка АБ: сверка final manifest", flightAssignment: "Задание: boarding SY-2419" },
    { startMinute: 765, durationMinute: 26, colorClass: "bg-[var(--accent)]", flightNumber: "SY-2420", title: "Обслуживание пассажиров с пересадкой", position: "Работник по обслуживанию пассажиров", aircraftService: "Организация ускоренного перехода на стыковочные рейсы", abCheck: "Проверка АБ: контроль временных пропусков", flightAssignment: "Задание: поддержка transfer SY-2420" },
    { startMinute: 795, durationMinute: 24, colorClass: "bg-slate-900", flightNumber: "SY-2421", title: "Закрытие сменного окна", position: "Работник по обслуживанию пассажиров", aircraftService: "Финальная обработка очередей и отчетность", abCheck: "Проверка АБ: закрытие доступа к гейтам", flightAssignment: "Задание: завершение обслуживания SY-2421" },
  ],
  "01099028": [
    { startMinute: 360, durationMinute: 30, colorClass: "bg-slate-900", flightNumber: "SY-2405", title: "Подготовка перрона к обслуживанию", position: "Работник по обслуживанию ВС", aircraftService: "Подготовка спецтехники и зон обслуживания у борта", abCheck: "Проверка АБ: контроль безопасных коридоров техники", flightAssignment: "Задание: наземное обслуживание SY-2405" },
    { startMinute: 395, durationMinute: 25, colorClass: "bg-[var(--accent)]", flightNumber: "SY-2406", title: "Подача трапа и наземного питания", position: "Работник по обслуживанию ВС", aircraftService: "Подача трапа/GPU и проверка подключения", abCheck: "Проверка АБ: контроль зоны под крылом", flightAssignment: "Задание: обслуживание SY-2406" },
    { startMinute: 425, durationMinute: 30, colorClass: "bg-orange-700", flightNumber: "SY-2407", title: "Багажно-грузовые операции", position: "Работник по обслуживанию ВС", aircraftService: "Контроль загрузки ULD и багажных отсеков", abCheck: "Проверка АБ: контроль маркировки и пломб", flightAssignment: "Задание: turnaround SY-2407" },
    { startMinute: 460, durationMinute: 25, colorClass: "bg-red-600", flightNumber: "SY-2408", title: "Координация pushback", position: "Работник по обслуживанию ВС", aircraftService: "Подготовка тягача и сопровождение выталкивания", abCheck: "Проверка АБ: очистка зоны руления", flightAssignment: "Задание: выпуск SY-2408" },
    { startMinute: 490, durationMinute: 30, colorClass: "bg-slate-900", flightNumber: "SY-2409", title: "Заправка и контроль времени оборота", position: "Работник по обслуживанию ВС", aircraftService: "Координация заправки и SLA по turnaround", abCheck: "Проверка АБ: fire-safety в зоне заправки", flightAssignment: "Задание: turnaround SY-2409" },
    { startMinute: 525, durationMinute: 25, colorClass: "bg-[var(--accent)]", flightNumber: "SY-2410", title: "Подготовка буксировки на стоянку", position: "Работник по обслуживанию ВС", aircraftService: "Подготовка буксировки и парковки борта", abCheck: "Проверка АБ: контроль перронной зоны", flightAssignment: "Задание: обслуживание SY-2410" },
    { startMinute: 555, durationMinute: 30, colorClass: "bg-orange-700", flightNumber: "SY-2411", title: "Контроль технической смены на борту", position: "Работник по обслуживанию ВС", aircraftService: "Передача борта между службами обслуживания", abCheck: "Проверка АБ: подтверждение допуска смены", flightAssignment: "Задание: обслуживание SY-2411" },
    { startMinute: 590, durationMinute: 25, colorClass: "bg-red-600", flightNumber: "SY-2412", title: "Финальный turnaround-контроль", position: "Работник по обслуживанию ВС", aircraftService: "Финальная сверка готовности борта к вылету", abCheck: "Проверка АБ: итоговый осмотр зоны", flightAssignment: "Задание: выпуск SY-2412" },
    { startMinute: 705, durationMinute: 30, colorClass: "bg-slate-900", flightNumber: "SY-2418", title: "Возобновление смены: прием борта", position: "Работник по обслуживанию ВС", aircraftService: "Прием борта после дневного окна", abCheck: "Проверка АБ: повторный допуск техники", flightAssignment: "Задание: обслуживание SY-2418" },
    { startMinute: 740, durationMinute: 25, colorClass: "bg-[var(--accent)]", flightNumber: "SY-2419", title: "Контроль загрузки и буксировки", position: "Работник по обслуживанию ВС", aircraftService: "Координация загрузки, pushback и вылета", abCheck: "Проверка АБ: контроль перрона и техники", flightAssignment: "Задание: turnaround SY-2419" },
    { startMinute: 770, durationMinute: 30, colorClass: "bg-orange-700", flightNumber: "SY-2420", title: "Обслуживание вечернего пика", position: "Работник по обслуживанию ВС", aircraftService: "Сопровождение нескольких операций наземного цикла", abCheck: "Проверка АБ: контроль безопасного взаимодействия служб", flightAssignment: "Задание: обслуживание SY-2420" },
    { startMinute: 805, durationMinute: 25, colorClass: "bg-red-600", flightNumber: "SY-2421", title: "Закрытие смены: контроль готовности", position: "Работник по обслуживанию ВС", aircraftService: "Итоговая проверка готовности стоянок и техники", abCheck: "Проверка АБ: закрытие сменного чек-листа", flightAssignment: "Задание: закрытие обслуживания SY-2421" },
  ],
  "7701001": [
    { startMinute: 60, durationMinute: 180, colorClass: "bg-slate-900", flightNumber: "SY-2301", title: "Рейс длительностью - 3 часа", position: "Второй пилот", aircraftService: "Ночной полетный сегмент с предполетной подготовкой", abCheck: "Проверка АБ по ночному чек-листу и процедурам допуска", flightAssignment: "Задание на полет: SY-2301, 01:00-04:00" },
    { startMinute: 1260, durationMinute: 150, colorClass: "bg-[var(--accent)]", flightNumber: "SY-2501", title: "Рейс длительностью - 2.5 часа", position: "Второй пилот", aircraftService: "Ночной вылет с сокращенным turnaround", abCheck: "Проверка АБ ночного вылета и контроля cabin-door", flightAssignment: "Задание на полет: SY-2501, 21:00-23:30" },
  ],
  "7701002": [
    { startMinute: 90, durationMinute: 150, colorClass: "bg-orange-700", flightNumber: "SY-2302", title: "Рейс длительностью - 2.5 часа", position: "Бортпроводник", aircraftService: "Ночной сервис на коротком рейсе", abCheck: "Проверка АБ: контроль cabin safety в ночном сегменте", flightAssignment: "Задание на полет: SY-2302, 01:30-04:00" },
    { startMinute: 1260, durationMinute: 120, colorClass: "bg-slate-900", flightNumber: "SY-2502", title: "Рейс длительностью - 2 часа", position: "Бортпроводник", aircraftService: "Поздний рейс с укороченным пассажирским сервисом", abCheck: "Проверка АБ: контроль салона и посадки в ночной волне", flightAssignment: "Задание на полет: SY-2502, 21:00-23:00" },
  ],
  "7701003": [
    { startMinute: 1230, durationMinute: 30, colorClass: "bg-slate-900", flightNumber: "SY-2505", title: "Ночной линейный осмотр борта", position: "Авиатехник", aircraftService: "Осмотр и подготовка ВС перед ночным вылетом", abCheck: "Проверка АБ: контроль техзоны в ночной смене", flightAssignment: "Задание: техподготовка SY-2505" },
    { startMinute: 1265, durationMinute: 25, colorClass: "bg-[var(--accent)]", flightNumber: "SY-2506", title: "Проверка электросистемы", position: "Авиатехник", aircraftService: "Тест цепей питания на ночном борте", abCheck: "Проверка АБ: безопасный допуск к электроузлам", flightAssignment: "Задание: выпуск SY-2506" },
    { startMinute: 1295, durationMinute: 30, colorClass: "bg-orange-700", flightNumber: "SY-2507", title: "Проверка гидроконтуров", position: "Авиатехник", aircraftService: "Контроль давления и утечек", abCheck: "Проверка АБ: контроль работ в перронной зоне", flightAssignment: "Задание: выпуск SY-2507" },
    { startMinute: 1330, durationMinute: 25, colorClass: "bg-red-600", flightNumber: "SY-2508", title: "Финальный техосмотр ночной волны", position: "Авиатехник", aircraftService: "Итоговый осмотр перед вылетом", abCheck: "Проверка АБ: закрытие ночного чек-листа", flightAssignment: "Задание: закрытие подготовки SY-2508" },
  ],
  "7701004": [
    { startMinute: 1230, durationMinute: 18, colorClass: "bg-red-600", flightNumber: "SY-2508", title: "Ночной контроль периметра", position: "Авиационная безопасность", aircraftService: "Контроль зоны обслуживания ночной волны", abCheck: "Проверка АБ: досмотр и исключение доступа", flightAssignment: "Задание: security-допуск SY-2508" },
    { startMinute: 1252, durationMinute: 16, colorClass: "bg-orange-700", flightNumber: "SY-2509", title: "Контроль boarding gate", position: "Авиационная безопасность", aircraftService: "Контроль прохода пассажиров на ночный рейс", abCheck: "Проверка АБ: документы и ручная кладь", flightAssignment: "Задание: boarding SY-2509" },
    { startMinute: 1272, durationMinute: 18, colorClass: "bg-[var(--accent)]", flightNumber: "SY-2510", title: "Контроль доступа подрядчиков", position: "Авиационная безопасность", aircraftService: "Контроль техперсонала в ночной зоне", abCheck: "Проверка АБ: пропуска и маршрут доступа", flightAssignment: "Задание: допуск работ SY-2510" },
    { startMinute: 1294, durationMinute: 16, colorClass: "bg-slate-900", flightNumber: "SY-2511", title: "Финальный security-check", position: "Авиационная безопасность", aircraftService: "Осмотр зоны перед pushback", abCheck: "Проверка АБ: финальный контур безопасности", flightAssignment: "Задание: выпуск SY-2511" },
  ],
  "7701005": [
    { startMinute: 1215, durationMinute: 28, colorClass: "bg-[var(--accent)]", flightNumber: "SY-2512", title: "Ночная поддержка стоек регистрации", position: "Работник по обслуживанию пассажиров", aircraftService: "Поддержка поздней волны регистрации", abCheck: "Проверка АБ: контроль пассажирского потока", flightAssignment: "Задание: обслуживание SY-2512" },
    { startMinute: 1248, durationMinute: 24, colorClass: "bg-slate-900", flightNumber: "SY-2513", title: "Сопровождение посадки ночного рейса", position: "Работник по обслуживанию пассажиров", aircraftService: "Сопровождение boarding и закрытие гейта", abCheck: "Проверка АБ: сверка final manifest", flightAssignment: "Задание: посадка SY-2513" },
    { startMinute: 1276, durationMinute: 26, colorClass: "bg-orange-700", flightNumber: "SY-2514", title: "Поддержка трансферных пассажиров", position: "Работник по обслуживанию пассажиров", aircraftService: "Организация перехода на стыковку", abCheck: "Проверка АБ: контроль временных пропусков", flightAssignment: "Задание: transfer SY-2514" },
    { startMinute: 1306, durationMinute: 24, colorClass: "bg-red-600", flightNumber: "SY-2515", title: "Закрытие ночной смены терминала", position: "Работник по обслуживанию пассажиров", aircraftService: "Финальная обработка очередей и отчетность", abCheck: "Проверка АБ: закрытие доступа к гейтам", flightAssignment: "Задание: завершение обслуживания SY-2515" },
  ],
  "7701006": [
    { startMinute: 1215, durationMinute: 30, colorClass: "bg-slate-900", flightNumber: "SY-2516", title: "Ночной прием борта на стоянке", position: "Работник по обслуживанию ВС", aircraftService: "Прием борта и подготовка техники к ночной волне", abCheck: "Проверка АБ: контроль перронного коридора", flightAssignment: "Задание: обслуживание SY-2516" },
    { startMinute: 1250, durationMinute: 25, colorClass: "bg-[var(--accent)]", flightNumber: "SY-2517", title: "Ночная подача трапа и GPU", position: "Работник по обслуживанию ВС", aircraftService: "Подача оборудования и контроль подключения", abCheck: "Проверка АБ: контроль зоны под крылом", flightAssignment: "Задание: обслуживание SY-2517" },
    { startMinute: 1280, durationMinute: 30, colorClass: "bg-orange-700", flightNumber: "SY-2518", title: "Контроль багажа и буксировки", position: "Работник по обслуживанию ВС", aircraftService: "Координация ULD и pushback", abCheck: "Проверка АБ: контроль техники и маршрутов", flightAssignment: "Задание: turnaround SY-2518" },
    { startMinute: 1315, durationMinute: 25, colorClass: "bg-red-600", flightNumber: "SY-2519", title: "Финальный контроль ночной смены", position: "Работник по обслуживанию ВС", aircraftService: "Итоговая проверка готовности стоянок", abCheck: "Проверка АБ: закрытие сменного чек-листа", flightAssignment: "Задание: закрытие обслуживания SY-2519" },
  ],
};

const IATA_DELAY_CODE_SECTIONS = [
  {
    id: "others",
    title: "Others",
    options: [
      { value: "00_05_OA_INTERNAL", label: "00-05 Airline internal codes" },
      { value: "06_OA", label: "06 (OA) No gate/stand availability due to own airline activity" },
      { value: "09_SG", label: "09 (SG) Scheduled ground time below minimum" },
    ],
  },
  {
    id: "passenger_baggage",
    title: "Passenger and Baggage",
    options: [
      { value: "11_PD", label: "11 (PD) Late check-in after deadline" },
      { value: "12_PL", label: "12 (PL) Congestion in check-in area" },
      { value: "13_PE", label: "13 (PE) Check-in error (PAX/BAG)" },
      { value: "14_PO", label: "14 (PO) Oversales / booking errors" },
      { value: "15_PH", label: "15 (PH) Boarding discrepancies / missing pax" },
      { value: "16_PS", label: "16 (PS) Passenger convenience / VIP / missing personal items" },
      { value: "17_PC", label: "17 (PC) Catering order late/incorrect" },
      { value: "18_PB", label: "18 (PB) Baggage processing" },
      { value: "19_PW", label: "19 (PW) Reduced mobility boarding/deboarding" },
    ],
  },
  {
    id: "cargo_mail",
    title: "Cargo and Mail",
    options: [
      { value: "21_CD", label: "21 (CD) Documentation errors" },
      { value: "22_CP", label: "22 (CP) Late positioning" },
      { value: "23_CC", label: "23 (CC) Late acceptance" },
      { value: "24_CI", label: "24 (CI) Inadequate packing" },
      { value: "25_CO", label: "25 (CO) Oversales / booking errors" },
      { value: "26_CU", label: "26 (CU) Late warehouse preparation" },
      { value: "27_CE", label: "27 (CE) Mail documentation/packing" },
      { value: "28_CL", label: "28 (CL) Mail late positioning" },
      { value: "29_CA", label: "29 (CA) Mail late acceptance" },
    ],
  },
  {
    id: "aircraft_ramp",
    title: "Aircraft and Ramp Handling",
    options: [
      { value: "31_GD", label: "31 (GD) Aircraft documentation late/inaccurate" },
      { value: "32_GL", label: "32 (GL) Loading/unloading staff shortage" },
      { value: "33_GE", label: "33 (GE) Loading equipment lack/breakdown" },
      { value: "34_GS", label: "34 (GS) Servicing equipment breakdown" },
      { value: "35_GC", label: "35 (GC) Aircraft cleaning" },
      { value: "36_GF", label: "36 (GF) Fuelling/defuelling" },
      { value: "37_GB", label: "37 (GB) Catering delivery/loading" },
      { value: "38_GU", label: "38 (GU) ULD lack/serviceability" },
      { value: "39_GT", label: "39 (GT) Technical equipment / pushback" },
    ],
  },
  {
    id: "technical_aircraft",
    title: "Technical and Aircraft Equipment",
    options: [
      { value: "41_TD", label: "41 (TD) Aircraft defects" },
      { value: "42_TM", label: "42 (TM) Scheduled maintenance late release" },
      { value: "43_TN", label: "43 (TN) Non-scheduled maintenance" },
      { value: "44_TS", label: "44 (TS) Spares and maintenance equipment" },
      { value: "45_TA", label: "45 (TA) AOG spares" },
      { value: "46_TC", label: "46 (TC) Aircraft change (technical)" },
      { value: "47_TL", label: "47 (TL) Stand-by aircraft unavailable" },
      { value: "48_TV", label: "48 (TV) Cabin configuration/version adjustments" },
    ],
  },
  {
    id: "damage_edp",
    title: "Damage to Aircraft & EDP/Automated Equipment Failure",
    options: [
      { value: "51_DF", label: "51 (DF) Damage during flight operations" },
      { value: "52_DG", label: "52 (DG) Damage during ground operations" },
      { value: "55_ED", label: "55 (ED) Departure control" },
      { value: "56_EC", label: "56 (EC) Cargo preparation/documentation" },
      { value: "57_EF", label: "57 (EF) Flight plans" },
      { value: "58_EO", label: "58 (EO) Other automated system" },
    ],
  },
  {
    id: "flight_ops_crewing",
    title: "Flight Operations and Crewing",
    options: [
      { value: "61_FP", label: "61 (FP) Flight plan late completion/change" },
      { value: "62_FF", label: "62 (FF) Operational requirements (fuel/load alteration)" },
      { value: "63_FT", label: "63 (FT) Late crew boarding/procedures" },
      { value: "64_FS", label: "64 (FS) Flight deck crew shortage" },
      { value: "65_FR", label: "65 (FR) Flight deck crew special request" },
      { value: "66_FL", label: "66 (FL) Late cabin crew boarding/procedures" },
      { value: "67_FC", label: "67 (FC) Cabin crew shortage" },
      { value: "68_FA", label: "68 (FA) Cabin crew error/special request" },
      { value: "69_FB", label: "69 (FB) Captain security check request" },
    ],
  },
  {
    id: "weather",
    title: "Weather",
    options: [
      { value: "71_WO", label: "71 (WO) Weather at departure station" },
      { value: "72_WT", label: "72 (WT) Weather at destination station" },
      { value: "73_WR", label: "73 (WR) En-route or alternate weather" },
      { value: "75_WI", label: "75 (WI) De-icing" },
      { value: "76_WS", label: "76 (WS) Removal of snow/ice/water/sand" },
      { value: "77_WG", label: "77 (WG) Ground handling impaired by weather" },
    ],
  },
  {
    id: "atfm_airport_government",
    title: "ATFM + Airport + Governmental Authorities",
    options: [
      { value: "81_AT", label: "81 (AT) ATFM demand/capacity restriction" },
      { value: "82_AX", label: "82 (AX) ATFM staff/equipment restriction" },
      { value: "83_AE", label: "83 (AE) Restriction at destination airport" },
      { value: "84_AW", label: "84 (AW) ATFM due to weather at destination" },
      { value: "85_AS", label: "85 (AS) Mandatory security" },
      { value: "86_AG", label: "86 (AG) Immigration/customs/health" },
      { value: "87_AF", label: "87 (AF) Airport facilities limitations" },
      { value: "88_AD", label: "88 (AD) Restrictions at destination airport" },
      { value: "89_AM", label: "89 (AM) Restriction at departure airport" },
    ],
  },
  {
    id: "reactionary",
    title: "Reactionary",
    options: [
      { value: "91_RL", label: "91 (RL) Load connection from another flight" },
      { value: "92_RT", label: "92 (RT) Through check-in error" },
      { value: "93_RA", label: "93 (RA) Aircraft rotation (late inbound)" },
      { value: "94_RS", label: "94 (RS) Cabin crew rotation (late inbound)" },
      { value: "95_RC", label: "95 (RC) Crew rotation (late inbound)" },
      { value: "96_RO", label: "96 (RO) Operations control / rerouting / diversion" },
    ],
  },
  {
    id: "miscellaneous",
    title: "Miscellaneous",
    options: [
      { value: "97_MI", label: "97 (MI) Industrial action with own airline" },
      { value: "98_MO", label: "98 (MO) Industrial action outside own airline" },
      { value: "99_MX", label: "99 (MX) Other reason" },
    ],
  },
] as const;

const DATA_COLLECTION_OPTIONS = [
  "количество резерва",
  "ресурсы запасных аэропортов (евро контроль)",
  "Airport Corner",
  "рабочее время экипажа",
  "ресурс в базовом аэропорту",
  "пассажиры (особенности)",
  "топливо (остаток)",
  "возможные дефекты ВС",
  "остаток ресурса до ТО (daily check)",
  "остаток рабочего времени (полетное, предпролетное, после полетное)",
  "слоты аэропортов",
  "метеоусловия на запасных",
  "отдельное указание руководства",
  "перенос вылета",
] as const;

const DATA_SOURCE_DETAILS: Record<string, string> = {
  "количество резерва":
    "Пример: резерв на текущие сутки — 2 экипажа B-737, 1 экипаж A-320, 1 бригада бортпроводников, 1 мобильная техбригада; покрытие пикового окна 06:00-10:00 составляет 92%.",
  "ресурсы запасных аэропортов (евро контроль)":
    "Пример: по данным сетевого планирования/ATFM и справочников запасных — UUEE/UUWW доступны, ограничение по перрону на UUDD (минус 2 стоянки), расчетное время приема резервного рейса +18 минут.",
  "Airport Corner":
    "Пример: статус узлов аэропорта — гейты 12/14/18 доступны, рампа загружена на 81%, средний turnaround 34 мин (для narrow-body целевой коридор 30-45 мин), узкое место: багажная линия B2.",
  "рабочее время экипажа":
    "Пример: у 3 из 14 экипажей остаток duty time менее 2:30, у 1 экипажа приближение к лимиту FDP; требуется замена на резерв в секторе 09:00-11:00.",
  "ресурс в базовом аэропорту":
    "Пример: в базовом аэропорту 3 технические бригады; 2 резервных экипажа B-737, 1 резервный экипаж A-320, 3 резервных экипажа Ми-8; 1 резервная бригада бортпроводников; закреплено 10 стоянок; выход смены наземного обслуживания 93%; готовность спецтехники 89%; 3 ВС на ТО.",
  "пассажиры (особенности)":
    "Пример: на волне вылета 06:30-08:00 — 47 трансферных PAX с короткой стыковкой, 12 UMNR/PRM, 3 группы >20 чел.; риск увеличения времени boarding +6-10 минут.",
  "топливо (остаток)":
    "Пример: средний остаток block fuel после прилета 2.1 т; по 2 рейсам требуется extra uplift +0.6 т из-за прогноза ветра/holding; contingency соответствует политике компании и резерву на alternate.",
  "возможные дефекты ВС":
    "Пример: открытые MEL-позиции на 2 бортах (HYD qty sensor, cabin door indication), 1 борт в статусе AOG-risk; при дефиците ротаблов прогноз задержки выпуска 25-40 минут.",
  "остаток ресурса до ТО (daily check)":
    "Пример: до daily check — B-737 RA-73XX: 7:40 block hours, A-320 RA-32XX: 5:10, Ми-8 RA-24XX: 3 цикла; окно ТО запланировано на 22:30-01:30.",
  "остаток рабочего времени (полетное, предпролетное, после полетное)":
    "Пример: экипаж C-12 — полетное 3:20, предполетное 0:45, послеполетное 0:30, остаток рабочего времени 2:10; при сдвиге рейса >35 минут требуется подмена.",
  "слоты аэропортов":
    "Пример: подтверждено 14 из 15 слотов на период 06:00-12:00; 1 рейс имеет CTOT +17 минут, 2 рейса в зоне риска из-за ограничений пропускной способности сектора.",
  "метеоусловия на запасных":
    "Пример: по METAR/TAF на alternates — UUDD: CAVOK, боковой ветер 7 m/s; UUEE: TEMPO 1500 m; UUWW: слабый снег после 11:00; рекомендован основной запасной UUDD.",
  "отдельное указание руководства":
    "Пример: директива OPS-24/03 — приоритет пунктуальности рейсов с высокой коммерческой загрузкой и санитарным бортам; допускается перераспределение 1 резервной бригады с непиковых стоянок.",
  "перенос вылета":
    "Пример: перенос рейса SY-2414 с 08:10 на 08:45 приводит к каскадному смещению 3 связанных операций (багаж, заправка, pushback) и снижает буфер следующего оборота до 12 минут.",
};

type ScenarioResult = {
  id: number;
  name: string;
  coveragePercent: number;
  scheduleCompliancePercent: number;
  cost: number;
  budgetStatus: "within" | "under" | "over";
  additionalResourcesNeeded: boolean;
  additionalResourcesCost: number;
  additionalResourceTypes: string[];
  delayPropagationRisk: string;
  regulatoryCompliance: string;
  reserveCoverage: string;
  /** Шаги для реализации сценария */
  implementationSteps: string[];
};

// Сотрудник: имя, локация, статус готовности
type AssignedStaff = { name: string; location: string; readiness: "Готов" | "В пути" | "Занят" | "Не готов" | "—" };

// Задача с детализацией по сотрудникам и альтернативам
type TaskDetail = {
  id: string;
  name: string;
  resource: string;
  status: string;
  slot: string;
  assigned: AssignedStaff[];
  alternatives: AssignedStaff[];
};

const SAMPLE_TASKS: TaskDetail[] = [
  {
    id: "T1",
    name: "Брифинг экипажа SY-2407",
    resource: "Экипаж 12",
    status: "Назначено",
    slot: "06:00–06:30",
    assigned: [
      { name: "Иванов А.П. (КВС)", location: "Брифинг-зал 2", readiness: "Готов" },
      { name: "Петрова Е.С. (ВП)", location: "Брифинг-зал 2", readiness: "Готов" },
      { name: "Сидоров М.И. (Штурман)", location: "Брифинг-зал 2", readiness: "В пути" },
    ],
    alternatives: [
      { name: "Козлов В.Н. (КВС)", location: "Перрон 3", readiness: "Готов" },
      { name: "Новикова О.Л. (ВП)", location: "Офис экипажей", readiness: "Готов" },
    ],
  },
  {
    id: "T2",
    name: "Подготовка ВС B-777",
    resource: "Наземная бригада A",
    status: "В работе",
    slot: "06:15–07:00",
    assigned: [
      { name: "Груздев Д.В.", location: "Перрон 1, стойка 12", readiness: "Готов" },
      { name: "Волкова Т.А.", location: "Перрон 1, стойка 12", readiness: "Готов" },
      { name: "Морозов К.С.", location: "Склад ЗИП", readiness: "В пути" },
    ],
    alternatives: [
      { name: "Белов А.И.", location: "Перрон 2", readiness: "Готов" },
      { name: "Соколова Н.П.", location: "Наземная база", readiness: "Занят" },
    ],
  },
  {
    id: "T3",
    name: "Заправка",
    resource: "—",
    status: "Ожидание",
    slot: "06:45–07:15",
    assigned: [{ name: "—", location: "—", readiness: "—" }],
    alternatives: [
      { name: "Топливная бригада 1 (Федоров, Кузнецов)", location: "Топливная база", readiness: "Занят" },
      { name: "Топливная бригада 2 (Орлова, Лебедев)", location: "Перрон 5", readiness: "Готов" },
    ],
  },
  {
    id: "T4",
    name: "Погрузка багажа",
    resource: "Наземная бригада B",
    status: "Назначено",
    slot: "06:30–07:00",
    assigned: [
      { name: "Киселёв Р.О.", location: "Конвейер багажа, зона B", readiness: "Готов" },
      { name: "Павлова И.Г.", location: "Конвейер багажа, зона B", readiness: "В пути" },
    ],
    alternatives: [
      { name: "Андреев С.М.", location: "Зона выдачи", readiness: "Готов" },
      { name: "Михайлова Л.К.", location: "Склад ручной клади", readiness: "Готов" },
    ],
  },
  {
    id: "T5",
    name: "УВД-слот вылета",
    resource: "Диспетчерская смена 1",
    status: "Назначено",
    slot: "07:00–07:30",
    assigned: [
      { name: "Диспетчер вылета: Смирнов П.А.", location: "Башня УВД, сектор вылетов", readiness: "Готов" },
      { name: "Координатор слотов: Егорова В.Д.", location: "Башня УВД, пульт 4", readiness: "Готов" },
    ],
    alternatives: [
      { name: "Диспетчер: Романов И.С.", location: "Башня УВД, сектор вылетов", readiness: "Готов" },
      { name: "Координатор: Калинина М.В.", location: "Резервная смена", readiness: "В пути" },
    ],
  },
  {
    id: "T6",
    name: "Обслуживание рейса SY-2408",
    resource: "—",
    status: "Не распределено",
    slot: "08:00–09:00",
    assigned: [{ name: "—", location: "—", readiness: "—" }],
    alternatives: [
      { name: "Наземная бригада A (после T2)", location: "Перрон 1", readiness: "Готов" },
      { name: "Наземная бригада C", location: "Перрон 4", readiness: "Готов" },
      { name: "Резервная бригада", location: "База", readiness: "Не готов" },
    ],
  },
];

export default function DigitalTwinPage() {
  const [panel, setPanel] = useState<Panel>(null);
  const [simInput, setSimInput] = useState({ process: "", change: "", budget: "" });
  const [simResult, setSimResult] = useState<{ risk: string; cost: string; corrections: string[] } | null>(null);
  const [rmsScenarios, setRmsScenarios] = useState<string[]>([]);

  // Human Factor оптимизация: настройки и сценарии
  const [hfSettingsOpen, setHfSettingsOpen] = useState(false);
  const [hfParams, setHfParams] = useState({
    distance: "medium",
    timeBetweenTasks: "15-30",
    workloadLevel: "medium",
    crewIntersection: "moderate",
    compatibility: "preferred",
    executionTime: "normal",
    delays: "medium",
    resourceAvailability: "current",
  });
  const [scenariosLoading, setScenariosLoading] = useState(false);
  const [scenarios, setScenarios] = useState<ScenarioResult[] | null>(null);
  const [selectedScenario, setSelectedScenario] = useState<ScenarioResult | null>(null);
  const [personnelBudget, setPersonnelBudget] = useState(280000);
  const [selectedTask, setSelectedTask] = useState<TaskDetail | null>(null);
  const [selectedWorkerId, setSelectedWorkerId] = useState<string>("all");
  const [isGanttOpen, setIsGanttOpen] = useState(false);
  const [expandedGanttTaskKey, setExpandedGanttTaskKey] = useState<string | null>(null);
  const [selectedPrimaryCriteria, setSelectedPrimaryCriteria] = useState<string[]>(["resourceAvailability"]);
  const [iataDelaySelection, setIataDelaySelection] = useState<Record<string, string[]>>(
    IATA_DELAY_CODE_SECTIONS.reduce<Record<string, string[]>>((acc, section) => {
      acc[section.id] = [];
      return acc;
    }, {})
  );
  const [iataDelaySearch, setIataDelaySearch] = useState("");
  const [openIataSectionIds, setOpenIataSectionIds] = useState<string[]>([]);
  const [dataCollectionSources, setDataCollectionSources] = useState<string[]>([""]);

  const ganttWorkerRows =
    selectedWorkerId === "all" ? [...GANTT_WORKER_IDS] : GANTT_WORKER_IDS.filter((workerId) => workerId === selectedWorkerId);

  const formatMinuteLabel = (minute: number) => {
    const normalized = ((minute % 1440) + 1440) % 1440;
    const hh = String(Math.floor(normalized / 60)).padStart(2, "0");
    const mm = String(normalized % 60).padStart(2, "0");
    return `${hh}:${mm}`;
  };

  const getScenarioBudgetInfo = (cost: number) => {
    const delta = cost - personnelBudget;
    if (delta > 0) {
      return {
        statusLabel: "свыше бюджета",
        deltaLabel: `+${delta.toLocaleString("ru-RU")} ₽`,
        className: "text-red-600",
      };
    }
    if (delta < 0) {
      const economy = Math.abs(delta);
      return {
        statusLabel: "ниже бюджета",
        deltaLabel: `-${economy.toLocaleString("ru-RU")} ₽`,
        className: "text-[var(--accent)]",
      };
    }
    return {
      statusLabel: "в пределах бюджета",
      deltaLabel: "0 ₽",
      className: "text-slate-600",
    };
  };

  const getScenarioAdditionalResourcesInfo = (scenario: ScenarioResult) => {
    const budgetInfo = getScenarioBudgetInfo(scenario.cost);
    const computedTypes = [...scenario.additionalResourceTypes];

    // Если стоимость выше бюджета — минимум требуется финансовый ресурс.
    if (scenario.cost > personnelBudget && !computedTypes.includes("Финансы")) {
      computedTypes.push("Финансы");
    }

    const hasAdditionalNeed =
      scenario.additionalResourcesNeeded ||
      scenario.additionalResourcesCost > 0 ||
      computedTypes.length > 0;

    return {
      hasAdditionalNeed,
      types: computedTypes,
      costLabel:
        scenario.additionalResourcesCost > 0
          ? `${scenario.additionalResourcesCost.toLocaleString("ru-RU")} ₽`
          : budgetInfo.deltaLabel,
    };
  };

  const toggleCriterion = (criterionId: string) => {
    setSelectedPrimaryCriteria((prev) => {
      if (prev.includes(criterionId)) {
        return prev.filter((id) => id !== criterionId);
      }
      return [...prev, criterionId];
    });
  };

  const handleIataSectionChange = (sectionId: string, selectedOptions: HTMLOptionsCollection) => {
    const values = Array.from(selectedOptions)
      .filter((option) => option.selected)
      .map((option) => option.value);
    setIataDelaySelection((prev) => ({ ...prev, [sectionId]: values }));
  };

  const updateDataCollectionSource = (index: number, value: string) => {
    setDataCollectionSources((prev) => prev.map((entry, i) => (i === index ? value : entry)));
  };

  const addDataCollectionSource = () => {
    setDataCollectionSources((prev) => [...prev, ""]);
  };

  const removeDataCollectionSource = (index: number) => {
    setDataCollectionSources((prev) => {
      if (prev.length === 1) {
        return [""];
      }
      return prev.filter((_, i) => i !== index);
    });
  };

  const normalizedIataSearch = iataDelaySearch.trim().toLowerCase();
  const iataSearchMatches = IATA_DELAY_CODE_SECTIONS.flatMap((section) =>
    section.options
      .filter((code) =>
        normalizedIataSearch
          ? code.label.toLowerCase().includes(normalizedIataSearch) ||
            code.value.toLowerCase().includes(normalizedIataSearch) ||
            section.title.toLowerCase().includes(normalizedIataSearch)
          : false
      )
      .map((code) => ({
        sectionId: section.id,
        sectionTitle: section.title,
        value: code.value,
        label: code.label,
      }))
  );

  const handleIataSearchResultSelect = (raw: string) => {
    if (!raw) {
      return;
    }
    const [sectionId, codeValue] = raw.split("::");
    if (!sectionId || !codeValue) {
      return;
    }
    setIataDelaySelection((prev) => {
      const current = prev[sectionId] ?? [];
      if (current.includes(codeValue)) {
        return prev;
      }
      return { ...prev, [sectionId]: [...current, codeValue] };
    });
    setOpenIataSectionIds((prev) => (prev.includes(sectionId) ? prev : [...prev, sectionId]));
  };

  const toggleIataSection = (sectionId: string) => {
    setOpenIataSectionIds((prev) => (prev.includes(sectionId) ? prev.filter((id) => id !== sectionId) : [...prev, sectionId]));
  };

  const expandAllIataSections = () => {
    setOpenIataSectionIds(IATA_DELAY_CODE_SECTIONS.map((section) => section.id));
  };

  const collapseAllIataSections = () => {
    setOpenIataSectionIds([]);
  };

  const clearAllIataSelections = () => {
    setIataDelaySearch("");
    setIataDelaySelection(
      IATA_DELAY_CODE_SECTIONS.reduce<Record<string, string[]>>((acc, section) => {
        acc[section.id] = [];
        return acc;
      }, {})
    );
  };

  const selectedCriteriaLabels = PRIMARY_CRITERIA.filter((criterion) =>
    selectedPrimaryCriteria.includes(criterion.id)
  ).map((criterion) => criterion.label);

  const selectedIataCodesBySection = IATA_DELAY_CODE_SECTIONS.map((section) => {
    const selectedValues = iataDelaySelection[section.id] ?? [];
    const selectedLabels = section.options
      .filter((option) => selectedValues.includes(option.value))
      .map((option) => option.label);
    return { sectionTitle: section.title, selectedLabels };
  }).filter((entry) => entry.selectedLabels.length > 0);

  const selectedDataSources = dataCollectionSources
    .map((source) => source.trim())
    .filter((source): source is string => source.length > 0);
  const selectedScenarioBudgetInfo = selectedScenario ? getScenarioBudgetInfo(selectedScenario.cost) : null;
  const selectedScenarioAdditionalInfo = selectedScenario ? getScenarioAdditionalResourcesInfo(selectedScenario) : null;

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-slate-800">Цифровой двойник и стратегический симулятор</h1>
      <p className="text-slate-600 text-sm">
        Выберите раздел для работы с оптимизацией человеческого фактора, симулятором или монитором.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => setPanel(panel === "hf" ? null : "hf")}
          className={`text-left rounded-xl border-2 px-5 py-4 transition-colors ${
            panel === "hf" ? "border-[var(--accent)] bg-[var(--accent-light)]" : "border-slate-200 hover:border-slate-300 bg-white"
          }`}
        >
          <span className="font-semibold text-slate-800">Оптимизация ресурсов ЧФ</span>
        </button>
        <button
          type="button"
          onClick={() => setPanel(panel === "simulator" ? null : "simulator")}
          className={`text-left rounded-xl border-2 px-5 py-4 transition-colors ${
            panel === "simulator" ? "border-amber-500 bg-amber-50" : "border-slate-200 hover:border-slate-300 bg-white"
          }`}
        >
          <span className="font-semibold text-slate-800">Стратегический симулятор</span>
        </button>
        <button
          type="button"
          onClick={() => setPanel(panel === "monitor" ? null : "monitor")}
          className={`text-left rounded-xl border-2 px-5 py-4 transition-colors ${
            panel === "monitor" ? "border-slate-500 bg-slate-50" : "border-slate-200 hover:border-slate-300 bg-white"
          }`}
        >
          <span className="font-semibold text-slate-800">Монитор</span>
        </button>
      </div>

      {panel === "hf" && (
        <Card className="border-l-4 border-l-[var(--accent)]">
          <CardHeader className="flex flex-row items-center justify-between">
            <h2 className="font-semibold text-slate-800">Оптимизация ресурсов ЧФ</h2>
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" onClick={() => setHfSettingsOpen(true)}>
                Настройки модуля
              </Button>
              <button type="button" onClick={() => setPanel(null)} className="text-slate-400 hover:text-slate-600 text-sm">Свернуть</button>
            </div>
          </CardHeader>
          <CardBody className="pt-0 space-y-6">
            <p className="text-sm text-slate-600">
              AI-модуль разрабатывает сценарии для RMS (распределение ресурсов) на основе данных по человеческому фактору. Ниже — базовая часть распределения задач (по лучшим практикам RMS в авиации).
            </p>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-800">Статистика расписания</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {SCHEDULE_STATS.map((metric) => (
                  <div key={metric.label} className="rounded-xl border border-slate-200 bg-white p-3">
                    <p className="text-xs text-slate-500">{metric.label}</p>
                    <p className="text-2xl font-semibold text-[var(--accent)] mt-1">{metric.value}</p>
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                <button
                  type="button"
                  onClick={() => setIsGanttOpen((prev) => !prev)}
                  className="w-full px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-left hover:bg-slate-100 transition-colors"
                >
                  <h4 className="text-base font-semibold text-slate-800">Диаграмма Ганта</h4>
                  <span className="text-sm text-slate-500">{isGanttOpen ? "Свернуть ▴" : "Развернуть ▾"}</span>
                </button>

                {isGanttOpen && (
                  <div className="p-4 space-y-4">
                    <div className="flex flex-wrap items-end gap-3">
                      <label className="block">
                        <span className="text-xs font-medium text-slate-500">Сотрудник (ID)</span>
                        <select
                          value={selectedWorkerId}
                          onChange={(e) => setSelectedWorkerId(e.target.value)}
                          className="mt-1 w-56 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800"
                        >
                          <option value="all">Показать всех</option>
                          {GANTT_WORKER_IDS.map((workerId) => (
                            <option key={workerId} value={workerId}>
                              {workerId}
                            </option>
                          ))}
                        </select>
                      </label>
                      <Button variant="secondary" size="sm" onClick={() => setSelectedWorkerId("all")}>
                        Показать всех
                      </Button>
                      <span className="text-xs text-slate-500">
                        Временная линия: 00:00-24:00
                      </span>
                    </div>

                    <div className="rounded-lg border border-slate-200 overflow-hidden">
                      <div className="grid grid-cols-[120px_1fr] bg-slate-50 border-b border-slate-200 text-xs text-slate-500 font-medium">
                        <div className="px-3 py-2">ID сотрудника</div>
                        <div className="px-3 py-2">Временная линия</div>
                      </div>
                      {ganttWorkerRows.map((workerId) => (
                        <div key={workerId} className="grid grid-cols-[120px_1fr] border-b border-slate-100 last:border-0">
                          <div className="px-3 py-2 text-sm text-slate-700 font-medium">{workerId}</div>
                          <div className="px-3 py-2 space-y-2">
                            <div className="relative h-8 rounded bg-slate-50 border border-slate-100">
                              {(GANTT_TASKS_BY_WORKER[workerId] ?? []).map((task) => {
                                const leftPercent = ((task.startMinute - GANTT_START_MIN) / (GANTT_END_MIN - GANTT_START_MIN)) * 100;
                                const widthPercent = (task.durationMinute / (GANTT_END_MIN - GANTT_START_MIN)) * 100;
                                const taskKey = `${workerId}-${task.startMinute}-${task.flightNumber}`;
                                return (
                                  <button
                                    type="button"
                                    key={taskKey}
                                    title={`${task.flightNumber}: ${formatMinuteLabel(task.startMinute)}-${formatMinuteLabel(task.startMinute + task.durationMinute)}`}
                                    onClick={() => setExpandedGanttTaskKey((prev) => (prev === taskKey ? null : taskKey))}
                                    className={`absolute top-1 h-6 rounded ${task.colorClass} border border-white/40`}
                                    style={{ left: `${leftPercent}%`, width: `${Math.max(widthPercent, 1.1)}%` }}
                                  />
                                );
                              })}
                            </div>
                            {(GANTT_TASKS_BY_WORKER[workerId] ?? []).map((task) => {
                              const taskKey = `${workerId}-${task.startMinute}-${task.flightNumber}`;
                              if (expandedGanttTaskKey !== taskKey) return null;
                              return (
                                <div key={`${taskKey}-detail`} className="rounded-lg border border-slate-200 bg-white p-2 text-xs text-slate-700">
                                  <p className="font-semibold text-slate-800">{task.title}</p>
                                  <p className="text-slate-500 mt-1">
                                    Позиция: {task.position} | Рейс: {task.flightNumber} | Время: {formatMinuteLabel(task.startMinute)}-{formatMinuteLabel(task.startMinute + task.durationMinute)}
                                  </p>
                                  <p className="mt-1"><span className="font-medium">Обслуживание ВС:</span> {task.aircraftService}</p>
                                  <p className="mt-1"><span className="font-medium">Проверки АБ:</span> {task.abCheck}</p>
                                  <p className="mt-1"><span className="font-medium">Задание на полет:</span> {task.flightAssignment}</p>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Базовая часть: распределение задач (RMS-стиль) */}
            <div className="rounded-xl border border-slate-200 overflow-hidden bg-white">
              <div className="px-4 py-2 bg-slate-100 border-b border-slate-200 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-800">Распределение задач — текущее состояние</h3>
                <span className="text-xs text-slate-500">Источник: интеграция с RMS / Flight Info</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="text-left py-2.5 px-3 font-medium text-slate-600">Задача</th>
                      <th className="text-left py-2.5 px-3 font-medium text-slate-600">Временное окно</th>
                      <th className="text-left py-2.5 px-3 font-medium text-slate-600">Назначенный ресурс</th>
                      <th className="text-left py-2.5 px-3 font-medium text-slate-600">Статус</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SAMPLE_TASKS.map((t) => (
                      <tr
                        key={t.id}
                        onClick={() => setSelectedTask(t)}
                        className="border-b border-slate-100 hover:bg-slate-50/50 cursor-pointer transition-colors"
                      >
                        <td className="py-2 px-3 text-slate-800">{t.name}</td>
                        <td className="py-2 px-3 text-slate-600">{t.slot}</td>
                        <td className="py-2 px-3 text-slate-700">{t.resource}</td>
                        <td className="py-2 px-3">
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${
                              t.status === "Назначено" ? "bg-emerald-100 text-emerald-800" :
                              t.status === "В работе" ? "bg-amber-100 text-amber-800" :
                              t.status === "Ожидание" ? "bg-slate-100 text-slate-700" :
                              "bg-red-50 text-red-700"
                            }`}
                          >
                            {t.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-4 py-2 bg-slate-50 border-t border-slate-200 text-xs text-slate-500 space-y-1">
                <p>Покрытие задач ресурсами: 4 из 6 (67%). Цель сценариев — повысить покрытие и соответствие расписанию при заданных ограничениях.</p>
                <p className="text-slate-400">Клик по строке задачи — детали: назначенные сотрудники, локация, статус готовности и альтернативные варианты.</p>
              </div>
            </div>

            {/* Модальное окно: детали задачи — сотрудники, локация, готовность, альтернативы */}
            {selectedTask && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40" onClick={() => setSelectedTask(null)}>
                <div
                  className="bg-white rounded-2xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto border border-slate-200"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between rounded-t-2xl">
                    <h3 className="text-lg font-semibold text-slate-800">{selectedTask.name}</h3>
                    <button type="button" onClick={() => setSelectedTask(null)} className="p-1 rounded hover:bg-slate-100 text-slate-500" aria-label="Закрыть">✕</button>
                  </div>
                  <div className="p-6 space-y-5">
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="flex justify-between py-1 border-b border-slate-100">
                        <span className="text-slate-500">Временное окно</span>
                        <span className="font-medium text-slate-800">{selectedTask.slot}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-slate-100">
                        <span className="text-slate-500">Статус</span>
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${
                            selectedTask.status === "Назначено" ? "bg-emerald-100 text-emerald-800" :
                            selectedTask.status === "В работе" ? "bg-amber-100 text-amber-800" :
                            selectedTask.status === "Ожидание" ? "bg-slate-100 text-slate-700" :
                            "bg-red-50 text-red-700"
                          }`}
                        >
                          {selectedTask.status}
                        </span>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-semibold text-slate-800 mb-2">Назначенные сотрудники</h4>
                      <div className="rounded-lg border border-slate-200 overflow-hidden">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="bg-slate-50 border-b border-slate-200">
                              <th className="text-left py-2 px-3 font-medium text-slate-600">Сотрудник</th>
                              <th className="text-left py-2 px-3 font-medium text-slate-600">Локация</th>
                              <th className="text-left py-2 px-3 font-medium text-slate-600">Готовность</th>
                            </tr>
                          </thead>
                          <tbody>
                            {selectedTask.assigned.map((s, i) => (
                              <tr key={i} className="border-b border-slate-100 last:border-0">
                                <td className="py-2 px-3 text-slate-800">{s.name}</td>
                                <td className="py-2 px-3 text-slate-600">{s.location}</td>
                                <td className="py-2 px-3">
                                  <span
                                    className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${
                                      s.readiness === "Готов" ? "bg-emerald-100 text-emerald-800" :
                                      s.readiness === "В пути" ? "bg-amber-100 text-amber-800" :
                                      s.readiness === "Занят" ? "bg-slate-100 text-slate-700" :
                                      s.readiness === "Не готов" ? "bg-red-50 text-red-700" :
                                      "text-slate-400"
                                    }`}
                                  >
                                    {s.readiness}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-semibold text-slate-800 mb-2">Альтернативные варианты по сотрудникам</h4>
                      <p className="text-xs text-slate-500 mb-2">Возможные замены при необходимости перераспределения</p>
                      <div className="rounded-lg border border-slate-200 overflow-hidden">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="bg-slate-50 border-b border-slate-200">
                              <th className="text-left py-2 px-3 font-medium text-slate-600">Сотрудник / бригада</th>
                              <th className="text-left py-2 px-3 font-medium text-slate-600">Локация</th>
                              <th className="text-left py-2 px-3 font-medium text-slate-600">Готовность</th>
                            </tr>
                          </thead>
                          <tbody>
                            {selectedTask.alternatives.map((s, i) => (
                              <tr key={i} className="border-b border-slate-100 last:border-0">
                                <td className="py-2 px-3 text-slate-800">{s.name}</td>
                                <td className="py-2 px-3 text-slate-600">{s.location}</td>
                                <td className="py-2 px-3">
                                  <span
                                    className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${
                                      s.readiness === "Готов" ? "bg-emerald-100 text-emerald-800" :
                                      s.readiness === "В пути" ? "bg-amber-100 text-amber-800" :
                                      s.readiness === "Занят" ? "bg-slate-100 text-slate-700" :
                                      s.readiness === "Не готов" ? "bg-red-50 text-red-700" :
                                      "text-slate-400"
                                    }`}
                                  >
                                    {s.readiness}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                  <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 rounded-b-2xl">
                    <Button variant="secondary" onClick={() => setSelectedTask(null)}>Закрыть</Button>
                  </div>
                </div>
              </div>
            )}

            {/* Запуск разработки сценариев */}
            <div className="flex flex-wrap items-center gap-3">
              <Button
                disabled={scenariosLoading}
                onClick={async () => {
                  setScenariosLoading(true);
                  setScenarios(null);
                  await new Promise((r) => setTimeout(r, 1800));
                  setScenarios([
                    {
                      id: 1,
                      name: "Минимизация расстояний",
                      coveragePercent: 92,
                      scheduleCompliancePercent: 88,
                      cost: 265000,
                      budgetStatus: "within",
                      additionalResourcesNeeded: false,
                      additionalResourcesCost: 0,
                      additionalResourceTypes: ["Технический", "Инфраструктурный"],
                      delayPropagationRisk: "Низкий",
                      regulatoryCompliance: "100%",
                      reserveCoverage: "Достаточный",
                      implementationSteps: [
                        "Перераспределить наземные бригады по зонам так, чтобы минимизировать переходы между объектами.",
                        "Закрепить за бригадой A сектор 1 (перрон 1–3), за бригадой B — сектор 2 (перрон 4–6).",
                        "Внести изменения в RMS: обновить зоны обслуживания и приоритеты назначения по расстоянию.",
                        "Провести брифинг с руководителями смен о новых зонах ответственности.",
                      ],
                    },
                    {
                      id: 2,
                      name: "Баланс нагрузки и совместимости",
                      coveragePercent: 95,
                      scheduleCompliancePercent: 91,
                      cost: 278000,
                      budgetStatus: "within",
                      additionalResourcesNeeded: false,
                      additionalResourcesCost: 0,
                      additionalResourceTypes: ["Персонал", "Операционный"],
                      delayPropagationRisk: "Низкий",
                      regulatoryCompliance: "100%",
                      reserveCoverage: "Достаточный",
                      implementationSteps: [
                        "Загрузить в модуль HF матрицу совместимости экипажей (предпочтительные пары и ограничения).",
                        "Настроить веса «нагрузка» и «совместимость» в алгоритме распределения в RMS.",
                        "Ввести лимиты непрерывной работы без перерыва (не более 4 ч в пиковой нагрузке).",
                        "Запустить пересчёт расписания на следующую неделю и согласовать с профсоюзом/кадровой службой.",
                      ],
                    },
                    {
                      id: 3,
                      name: "Максимальное покрытие расписания",
                      coveragePercent: 98,
                      scheduleCompliancePercent: 96,
                      cost: 312000,
                      budgetStatus: "over",
                      additionalResourcesNeeded: true,
                      additionalResourcesCost: 32000,
                      additionalResourceTypes: ["Финансы", "Персонал", "Технический", "Инфраструктурный"],
                      delayPropagationRisk: "Средний",
                      regulatoryCompliance: "100%",
                      reserveCoverage: "Расширенный",
                      implementationSteps: [
                        "Утвердить привлечение дополнительных ресурсов: +2 диспетчера УВД в окне 06:00–10:00, +1 наземная бригада 11:00–14:00.",
                        "Оформить смены/подмены или привлечение внешнего персонала; заложить бюджет 32 000 в текущий период.",
                        "Обновить слоты в Flight Information System и синхронизировать с RMS.",
                        "Назначить ответственного за мониторинг выполнения сценария и отчёт по покрытию рейсов.",
                      ],
                    },
                    {
                      id: 4,
                      name: "Экономия бюджета",
                      coveragePercent: 85,
                      scheduleCompliancePercent: 82,
                      cost: 242000,
                      budgetStatus: "under",
                      additionalResourcesNeeded: false,
                      additionalResourcesCost: 0,
                      additionalResourceTypes: ["Операционный"],
                      delayPropagationRisk: "Средний",
                      regulatoryCompliance: "100%",
                      reserveCoverage: "Минимальный",
                      implementationSteps: [
                        "Сократить резервные слоты в окнах с низкой вероятностью сбоев (по данным за последние 3 месяца).",
                        "Объединить части задач наземного обслуживания в совмещённые смены при соблюдении ТК и норм отдыха.",
                        "Закрепить в RMS приоритет «минимизация стоимости» и пересчитать раскладку на месяц.",
                        "Усилить контроль соблюдения расписания и готовности к эскалации при сбоях (дежурный менеджер).",
                      ],
                    },
                    {
                      id: 5,
                      name: "Минимизация пересечений экипажа",
                      coveragePercent: 90,
                      scheduleCompliancePercent: 87,
                      cost: 271000,
                      budgetStatus: "within",
                      additionalResourcesNeeded: false,
                      additionalResourcesCost: 0,
                      additionalResourceTypes: ["Персонал", "Операционный"],
                      delayPropagationRisk: "Низкий",
                      regulatoryCompliance: "100%",
                      reserveCoverage: "Достаточный",
                      implementationSteps: [
                        "Включить в настройках RMS ограничение на частую смену состава экипажа в одной смене.",
                        "Сформировать стабильные мини-бригады (unit crewing) для рейсов SY-24xx на период не менее 2 недель.",
                        "Внести в систему предпочтения экипажей по составу (если есть согласованные пары).",
                        "Провести оценку риска распространения задержек после внедрения и при необходимости скорректировать резерв.",
                      ],
                    },
                  ]);
                  setScenariosLoading(false);
                }}
              >
                {scenariosLoading ? "Разработка сценариев…" : "Запустить разработку сценариев"}
              </Button>
              {scenarios && (
                <span className="text-sm text-slate-500">Получено сценариев: {scenarios.length}</span>
              )}
            </div>

            {/* Результаты: 5 сценариев */}
            {scenarios && scenarios.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-slate-800">Сценарии распределения ресурсов</h3>
                <p className="text-xs text-slate-500">Нажмите на плашку сценария, чтобы открыть детали и шаги по реализации.</p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {scenarios.slice(0, 5).map((s) => (
                    (() => {
                      const budgetInfo = getScenarioBudgetInfo(s.cost);
                      const additionalInfo = getScenarioAdditionalResourcesInfo(s);
                      return (
                    <button
                      type="button"
                      key={s.id}
                      onClick={() => setSelectedScenario(s)}
                      className="p-4 rounded-xl border border-slate-200 bg-white shadow-sm hover:shadow-md hover:border-[var(--accent)] transition-all text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:ring-offset-2"
                    >
                      <h4 className="font-medium text-slate-800 mb-3">{s.name}</h4>
                      <dl className="space-y-2 text-sm">
                        <div className="flex items-start justify-between gap-3">
                          <dt className="text-slate-500">Покрытие задач ресурсом</dt>
                          <dd className="font-semibold text-slate-800 text-right">{s.coveragePercent}%</dd>
                        </div>
                        <div className="flex items-start justify-between gap-3">
                          <dt className="text-slate-500">Соответствие расписанию</dt>
                          <dd className="font-semibold text-slate-800 text-right">{s.scheduleCompliancePercent}%</dd>
                        </div>
                        <div className="flex items-start justify-between gap-3">
                          <dt className="text-slate-500">Стоимость</dt>
                          <dd className="font-semibold text-right break-words">
                            {s.cost.toLocaleString("ru-RU")}{" "}
                            <span className={`${budgetInfo.className} whitespace-normal break-words`}>
                              ({budgetInfo.statusLabel}, {budgetInfo.deltaLabel})
                            </span>
                          </dd>
                        </div>
                        <div className="flex items-start justify-between gap-3">
                          <dt className="text-slate-500">Доп. ресурс</dt>
                          <dd className="font-medium text-right break-words whitespace-normal max-w-[60%]">
                            {additionalInfo.hasAdditionalNeed
                              ? `${additionalInfo.types.join(", ")} (${additionalInfo.costLabel})`
                              : "Не требуется"}
                          </dd>
                        </div>
                        <div className="flex items-start justify-between gap-3">
                          <dt className="text-slate-500">Риск распространения задержек</dt>
                          <dd className="text-slate-700 text-right">{s.delayPropagationRisk}</dd>
                        </div>
                        <div className="flex items-start justify-between gap-3">
                          <dt className="text-slate-500">Соответствие нормативам</dt>
                          <dd className="text-slate-700 text-right">{s.regulatoryCompliance}</dd>
                        </div>
                        <div className="flex items-start justify-between gap-3">
                          <dt className="text-slate-500">Резерв экипажа/персонала</dt>
                          <dd className="text-slate-700 text-right">{s.reserveCoverage}</dd>
                        </div>
                      </dl>
                      <p className="mt-3 text-xs text-[var(--accent)] font-medium">Подробнее →</p>
                    </button>
                      );
                    })()
                  ))}
                </div>
              </div>
            )}

            {/* Окно с деталями сценария и шагами реализации */}
            {selectedScenario && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40" onClick={() => setSelectedScenario(null)}>
                <div
                  className="bg-white rounded-2xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto border border-slate-200"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between rounded-t-2xl">
                    <h3 className="text-lg font-semibold text-slate-800">{selectedScenario.name}</h3>
                    <button type="button" onClick={() => setSelectedScenario(null)} className="p-1 rounded hover:bg-slate-100 text-slate-500" aria-label="Закрыть">✕</button>
                  </div>
                  <div className="p-6 space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                      <div className="flex items-start justify-between gap-3 py-1 border-b border-slate-100">
                        <span className="text-slate-500">Покрытие задач</span>
                        <span className="font-semibold text-slate-800 text-right">{selectedScenario.coveragePercent}%</span>
                      </div>
                      <div className="flex items-start justify-between gap-3 py-1 border-b border-slate-100">
                        <span className="text-slate-500">Соответствие расписанию</span>
                        <span className="font-semibold text-slate-800 text-right">{selectedScenario.scheduleCompliancePercent}%</span>
                      </div>
                      <div className="flex items-start justify-between gap-3 py-1 border-b border-slate-100">
                        <span className="text-slate-500">Стоимость</span>
                        <span className="font-semibold text-right break-words max-w-[65%]">
                          {selectedScenario.cost.toLocaleString("ru-RU")} ₽{" "}
                          {selectedScenarioBudgetInfo && (
                            <span className={`${selectedScenarioBudgetInfo.className} whitespace-normal break-words`}>
                              ({selectedScenarioBudgetInfo.statusLabel}, {selectedScenarioBudgetInfo.deltaLabel})
                            </span>
                          )}
                        </span>
                      </div>
                      <div className="flex items-start justify-between gap-3 py-1 border-b border-slate-100">
                        <span className="text-slate-500">Доп. ресурс</span>
                        <span className="font-medium text-right break-words whitespace-normal max-w-[65%]">
                          {selectedScenarioAdditionalInfo?.hasAdditionalNeed
                            ? `${selectedScenarioAdditionalInfo.types.join(", ")} (${selectedScenarioAdditionalInfo.costLabel})`
                            : "Не требуется"}
                        </span>
                      </div>
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-slate-800 mb-3">Что необходимо сделать для реализации сценария</h4>
                      <ol className="space-y-2 list-decimal list-inside text-sm text-slate-700">
                        {selectedScenario.implementationSteps.map((step, i) => (
                          <li key={i} className="pl-1">{step}</li>
                        ))}
                      </ol>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-4">
                      <h4 className="text-sm font-semibold text-slate-800">
                        Параметры сценария из настроек модуля «Оптимизация ресурсов ЧФ»
                      </h4>

                      <div>
                        <p className="text-xs font-medium text-slate-500 mb-1">Коды задержек</p>
                        {selectedIataCodesBySection.length > 0 ? (
                          <div className="space-y-2">
                            {selectedIataCodesBySection.map((section) => (
                              <div key={section.sectionTitle}>
                                <p className="text-xs text-slate-500">{section.sectionTitle}</p>
                                <p className="text-sm text-slate-700">{section.selectedLabels.join("; ")}</p>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-slate-500">Коды задержек не выбраны.</p>
                        )}
                      </div>

                      <div>
                        <p className="text-xs font-medium text-slate-500 mb-1">Главный критерий</p>
                        <p className="text-sm text-slate-700">
                          {selectedCriteriaLabels.length > 0 ? selectedCriteriaLabels.join(", ") : "Критерии не выбраны."}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs font-medium text-slate-500 mb-1">Выбранные источники данных</p>
                        {selectedDataSources.length > 0 ? (
                          <ul className="space-y-2">
                            {selectedDataSources.map((source) => (
                              <li key={source} className="text-sm text-slate-700">
                                <span className="font-medium">{source}:</span>{" "}
                                {DATA_SOURCE_DETAILS[source] ?? "Описание источника не задано."}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-sm text-slate-500">Источники данных не выбраны.</p>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 rounded-b-2xl">
                    <Button variant="secondary" onClick={() => setSelectedScenario(null)}>Закрыть</Button>
                  </div>
                </div>
              </div>
            )}
          </CardBody>
        </Card>
      )}

      {/* Окно настроек Human Factor оптимизации */}
      {hfSettingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40" onClick={() => setHfSettingsOpen(false)}>
          <div
            className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-800">Настройки модуля «Оптимизация ресурсов ЧФ»</h3>
              <button type="button" onClick={() => setHfSettingsOpen(false)} className="p-1 rounded hover:bg-slate-100 text-slate-500">✕</button>
            </div>
            <div className="p-6 space-y-6">
              <p className="text-sm text-slate-600">
                Задайте параметры и выберите главный критерий для построения сценариев распределения ресурсов (по лучшим практикам RMS в авиации).
              </p>

              {/* Параметры — выпадающие списки */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="text-xs font-medium text-slate-500">Расстояние</span>
                  <select
                    value={hfParams.distance}
                    onChange={(e) => setHfParams((p) => ({ ...p, distance: e.target.value }))}
                    className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800"
                  >
                    {HF_PARAM_OPTIONS.distance.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-500">Время между задачами</span>
                  <select
                    value={hfParams.timeBetweenTasks}
                    onChange={(e) => setHfParams((p) => ({ ...p, timeBetweenTasks: e.target.value }))}
                    className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800"
                  >
                    {HF_PARAM_OPTIONS.timeBetweenTasks.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-500">Уровень нагрузки</span>
                  <select
                    value={hfParams.workloadLevel}
                    onChange={(e) => setHfParams((p) => ({ ...p, workloadLevel: e.target.value }))}
                    className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800"
                  >
                    {HF_PARAM_OPTIONS.workloadLevel.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-500">Пересечение с экипажем</span>
                  <select
                    value={hfParams.crewIntersection}
                    onChange={(e) => setHfParams((p) => ({ ...p, crewIntersection: e.target.value }))}
                    className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800"
                  >
                    {HF_PARAM_OPTIONS.crewIntersection.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-500">Совместимость</span>
                  <select
                    value={hfParams.compatibility}
                    onChange={(e) => setHfParams((p) => ({ ...p, compatibility: e.target.value }))}
                    className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800"
                  >
                    {HF_PARAM_OPTIONS.compatibility.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-500">Время для выполнения</span>
                  <select
                    value={hfParams.executionTime}
                    onChange={(e) => setHfParams((p) => ({ ...p, executionTime: e.target.value }))}
                    className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800"
                  >
                    {HF_PARAM_OPTIONS.executionTime.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-500">Задержки</span>
                  <select
                    value={hfParams.delays}
                    onChange={(e) => setHfParams((p) => ({ ...p, delays: e.target.value }))}
                    className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800"
                  >
                    {HF_PARAM_OPTIONS.delays.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-500">Наличие ресурсов</span>
                  <select
                    value={hfParams.resourceAvailability}
                    onChange={(e) => setHfParams((p) => ({ ...p, resourceAvailability: e.target.value }))}
                    className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800"
                  >
                    {HF_PARAM_OPTIONS.resourceAvailability.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </label>
              </div>

              {/* Колесико/ввод: бюджет персонала */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <label className="block">
                  <span className="text-xs font-medium text-slate-500">Бюджет персонала (для сравнения со сценариями)</span>
                  <div className="mt-1 flex items-center gap-2">
                    <input
                      type="number"
                      min={100000}
                      max={500000}
                      step={10000}
                      value={personnelBudget}
                      onChange={(e) => setPersonnelBudget(Number(e.target.value) || 280000)}
                      className="w-32 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <span className="text-slate-500 text-sm">₽</span>
                    <input
                      type="range"
                      min={100000}
                      max={500000}
                      step={10000}
                      value={personnelBudget}
                      onChange={(e) => setPersonnelBudget(Number(e.target.value))}
                      className="flex-1 max-w-[200px] h-2 rounded-lg appearance-none bg-slate-200 accent-[var(--accent)]"
                    />
                  </div>
                </label>
              </div>

              {/* IATA коды задержек по разделам */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-semibold text-slate-800">Коды задержек IATA по разделам</h4>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        openIataSectionIds.length === IATA_DELAY_CODE_SECTIONS.length ? collapseAllIataSections() : expandAllIataSections()
                      }
                    >
                      {openIataSectionIds.length === IATA_DELAY_CODE_SECTIONS.length ? "Свернуть все" : "Развернуть все"}
                    </Button>
                    <Button variant="secondary" size="sm" onClick={clearAllIataSelections}>
                      Очистить все
                    </Button>
                  </div>
                </div>
                <p className="text-xs text-slate-500">
                  Перед выбором можно отфильтровать коды по номеру/аббревиатуре/описанию.
                </p>
                <label className="block">
                  <span className="text-xs font-medium text-slate-500">Поиск задержки</span>
                  <input
                    type="text"
                    value={iataDelaySearch}
                    onChange={(e) => setIataDelaySearch(e.target.value)}
                    placeholder="Например: 93, rotation, crew, weather..."
                    className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800"
                  />
                </label>
                {normalizedIataSearch && (
                  <label className="block">
                    <span className="text-xs font-medium text-slate-500">
                      Результаты поиска ({iataSearchMatches.length})
                    </span>
                    <select
                      defaultValue=""
                      onChange={(e) => {
                        handleIataSearchResultSelect(e.target.value);
                        e.currentTarget.value = "";
                      }}
                      className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800"
                    >
                      <option value="">Выберите найденный код</option>
                      {iataSearchMatches.map((match) => (
                        <option key={`${match.sectionId}-${match.value}`} value={`${match.sectionId}::${match.value}`}>
                          {match.label} - {match.sectionTitle}
                        </option>
                      ))}
                      {iataSearchMatches.length === 0 && <option value="" disabled>Совпадений не найдено</option>}
                    </select>
                  </label>
                )}
                <div className="grid grid-cols-1 gap-3">
                  {IATA_DELAY_CODE_SECTIONS.map((section) => {
                    const filteredOptions = section.options.filter((code) =>
                      normalizedIataSearch
                        ? code.label.toLowerCase().includes(normalizedIataSearch) ||
                          code.value.toLowerCase().includes(normalizedIataSearch)
                        : true
                    );
                    const isOpen = openIataSectionIds.includes(section.id);
                    const selectedCodes = iataDelaySelection[section.id] ?? [];

                    return (
                      <div key={section.id} className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                        <button
                          type="button"
                          onClick={() => toggleIataSection(section.id)}
                          className="w-full px-3 py-2.5 flex items-center justify-between text-left hover:bg-slate-50 transition-colors"
                        >
                          <span className="text-sm font-medium text-slate-700">{section.title}</span>
                          <span className="text-xs text-slate-500 truncate ml-3">
                            {selectedCodes.length > 0 ? `Выбрано: ${selectedCodes.length}` : "Коды не выбраны"} {isOpen ? "▴" : "▾"}
                          </span>
                        </button>

                        {isOpen && (
                          <div className="px-3 pb-3 border-t border-slate-100">
                            <label className="block pt-3">
                              <span className="text-xs font-medium text-slate-500">Выбор кодов (можно несколько)</span>
                              <select
                                multiple
                                value={selectedCodes}
                                onChange={(e) => handleIataSectionChange(section.id, e.target.options)}
                                className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800 min-h-[120px]"
                              >
                                {filteredOptions.map((code) => (
                                  <option key={code.value} value={code.value}>
                                    {code.label}
                                  </option>
                                ))}
                                {filteredOptions.length === 0 && <option value="" disabled>Ничего не найдено</option>}
                              </select>
                            </label>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Главные критерии для сценариев */}
              <div>
                <span className="text-xs font-medium text-slate-500 block mb-2">Главный критерий для создания сценариев (можно выбрать несколько)</span>
                <div className="flex flex-wrap gap-2">
                  {PRIMARY_CRITERIA.map((c) => (
                    <label
                      key={c.id}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border cursor-pointer text-sm transition-colors ${
                        selectedPrimaryCriteria.includes(c.id)
                          ? "border-[var(--accent)] bg-[var(--accent-light)] text-slate-800"
                          : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                      }`}
                    >
                      <input
                        type="checkbox"
                        value={c.id}
                        checked={selectedPrimaryCriteria.includes(c.id)}
                        onChange={() => toggleCriterion(c.id)}
                        className="sr-only"
                      />
                      {c.label}
                    </label>
                  ))}
                </div>
              </div>

              {/* Сбор данных */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-slate-800">Сбор данных</h4>
                  <Button variant="secondary" size="sm" onClick={addDataCollectionSource}>
                    + Добавить
                  </Button>
                </div>
                <div className="space-y-2">
                  {dataCollectionSources.map((source, index) => (
                    <div key={`${index}-${source}`} className="flex items-center gap-2">
                      <select
                        value={source}
                        onChange={(e) => updateDataCollectionSource(index, e.target.value)}
                        className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800"
                      >
                        <option value="">Выберите источник данных</option>
                        {DATA_COLLECTION_OPTIONS.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => removeDataCollectionSource(index)}
                        className="px-3 py-2 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50 text-sm"
                        aria-label="Удалить источник"
                      >
                        −
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button variant="secondary" onClick={() => setHfSettingsOpen(false)}>Закрыть</Button>
                <Button onClick={() => { setHfSettingsOpen(false); }}>Применить и закрыть</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {panel === "simulator" && (
        <Card className="border-l-4 border-l-amber-500">
          <CardHeader className="flex flex-row items-center justify-between">
            <h2 className="font-semibold text-slate-800">Стратегический симулятор</h2>
            <button type="button" onClick={() => setPanel(null)} className="text-slate-400 hover:text-slate-600 text-sm">Свернуть</button>
          </CardHeader>
          <CardBody className="pt-0">
            <p className="text-sm text-slate-600 mb-4">Внесите данные для изменения процессов (цифровой двойник). Получите оценку рисков, расходов и предложения по корректировкам.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <label className="block">
                  <span className="text-xs font-medium text-slate-500">Бизнес-процесс</span>
                  <select
                    value={simInput.process}
                    onChange={(e) => setSimInput((s) => ({ ...s, process: e.target.value }))}
                    className="mt-0.5 w-full border border-slate-300 rounded px-3 py-2 text-sm text-slate-800"
                  >
                    <option value="">Выберите процесс</option>
                    <option value="Наземное обслуживание">Наземное обслуживание</option>
                    <option value="Управление воздушным движением">Управление воздушным движением</option>
                    <option value="Оперативное управление полетами">Оперативное управление полетами</option>
                    <option value="Планирование экипажей">Планирование экипажей</option>
                    <option value="Техническое обслуживание ВС">Техническое обслуживание ВС</option>
                    <option value="Обслуживание пассажиров">Обслуживание пассажиров</option>
                    <option value="Обработка багажа">Обработка багажа</option>
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-500">Предлагаемое изменение</span>
                  <textarea
                    placeholder="Опишите предлагаемые изменения процесса (цели, шаги, участники)..."
                    value={simInput.change}
                    onChange={(e) => setSimInput((s) => ({ ...s, change: e.target.value }))}
                    rows={5}
                    className="mt-0.5 w-full border border-slate-300 rounded px-3 py-2 text-sm text-slate-800 resize-y min-h-[100px]"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-500">Бюджет</span>
                  <select
                    value={simInput.budget}
                    onChange={(e) => setSimInput((s) => ({ ...s, budget: e.target.value }))}
                    className="mt-0.5 w-full border border-slate-300 rounded px-3 py-2 text-sm text-slate-800"
                  >
                    <option value="">Выберите диапазон</option>
                    <option value="до 25 000">до 25 000</option>
                    <option value="25 000 – 50 000">25 000 – 50 000</option>
                    <option value="50 000 – 100 000">50 000 – 100 000</option>
                    <option value="100 000 – 250 000">100 000 – 250 000</option>
                    <option value="250 000 – 500 000">250 000 – 500 000</option>
                    <option value="свыше 500 000">свыше 500 000</option>
                  </select>
                </label>
                <Button
                  onClick={() =>
                    setSimResult({
                      risk: "Умеренный (остаточный риск 28%)",
                      cost: "47 000 (в пределах выбранного бюджета)",
                      corrections: [
                        "Ввести буфер 5 мин между окончанием загрузки и заправкой",
                        "Добавить 1 FTE на пиковые окна для снижения перегрузки",
                      ],
                    })
                  }
                >
                  Рассчитать риски и расходы
                </Button>
              </div>
              {simResult && (
                <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 text-sm space-y-2">
                  <p><span className="font-medium text-slate-700">Оценка риска:</span> {simResult.risk}</p>
                  <p><span className="font-medium text-slate-700">Вероятные расходы:</span> {simResult.cost}</p>
                  <p className="font-medium text-slate-700 mt-2">Предложение по корректировкам:</p>
                  <ul className="list-disc list-inside text-slate-600">
                    {simResult.corrections.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </CardBody>
        </Card>
      )}

      {panel === "monitor" && (
        <Card className="border-l-4 border-l-slate-500">
          <CardHeader className="flex flex-row items-center justify-between">
            <h2 className="font-semibold text-slate-800">Монитор для топ-менеджмента</h2>
            <button type="button" onClick={() => setPanel(null)} className="text-slate-400 hover:text-slate-600 text-sm">Свернуть</button>
          </CardHeader>
          <CardBody className="pt-0 space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <h3 className="text-sm font-semibold text-slate-700 mb-2">Матрица рисков</h3>
                <RiskMatrix maxWidth="280px" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-700 mb-2">Показатели человеческого фактора (%)</h3>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {[
                    { label: "Внешние факторы", val: 34 },
                    { label: "Осведомлённость", val: 72 },
                    { label: "Давление со стороны", val: 58 },
                    { label: "Командная работа", val: 81 },
                    { label: "Самонадеянность", val: 29 },
                    { label: "Пробелы в знаниях", val: 41 },
                    { label: "Недостаток информации", val: 38 },
                    { label: "Неверные решения", val: 22 },
                    { label: "«Слепые зоны» культуры", val: 45 },
                    { label: "Добровольные сообщения", val: 67 },
                    { label: "Стресс", val: 78 },
                    { label: "Усталость", val: 65 },
                    { label: "Коммуникация", val: 43 },
                    { label: "Соблюдение процедур", val: 82 },
                  ].map((item, i) => (
                    <div key={i} className="p-2 rounded bg-[#f6f6f6] flex justify-between border border-[#e6e6e6]">
                      <span className="text-slate-600 truncate mr-1">{item.label}</span>
                      <span className="font-semibold text-slate-800 shrink-0">{item.val}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-700 mb-2">Тренды проф. надёжности</h3>
              <p className="text-xs text-slate-600 mb-3">По компании: ↑2% · Диспетчерская служба: ↓1% · Наземное обслуживание: → · Лётная служба: ↑1%</p>
              <ReliabilityTrendsChart fullWidth />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-700 mb-2">Аномалии и сигналы</h3>
              <p className="text-xs text-slate-600 mb-3">Связь сигналов и аномалий с компонентами человеческого фактора</p>
              <AnomaliesSignalsSankey />
            </div>
            <div className="p-4 rounded-lg bg-[#f6f6f6] border border-[#e6e6e6]">
              <h3 className="text-sm font-semibold text-slate-800 mb-2">Финансовые показатели по HF</h3>
              <ul className="text-xs text-slate-700 space-y-1">
                <li>• Стоимость повторяющихся инцидентов: 127 000</li>
                <li>• Ошибки и неверные решения: 89 000</li>
                <li>• Задержки: 340 000</li>
                <li>• Ремонты и потери: 56 000</li>
              </ul>
            </div>
            <Link href="/analytics">
              <Button variant="secondary">Открыть полный дашборд</Button>
            </Link>
          </CardBody>
        </Card>
      )}
    </div>
  );
}
