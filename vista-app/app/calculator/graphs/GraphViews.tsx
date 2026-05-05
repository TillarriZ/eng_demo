"use client";

import Card, { CardBody } from "@/components/ui/Card";

const nodeStyle = "fill-[var(--card)] stroke-[var(--accent)] stroke-[1.5]";
const nodeStyleEvent = "fill-amber-50 stroke-amber-600 stroke-[1.5]";
const edgeStyle = "stroke-slate-400 stroke-[1] fill-none";
const edgeStyleDiff = "stroke-red-500 stroke-[1.5] stroke-dasharray-4 fill-none";

/** Normative graph: nodes (tasks, conditions, processes), edges (expected dependencies, interactions, intersections, repetitions) */
function NormativeGraph() {
  const w = 380;
  const h = 220;
  const nodes = [
    { id: "A", label: "Task 1", x: 60, y: 50 },
    { id: "B", label: "Condition", x: 180, y: 50 },
    { id: "C", label: "Process 2", x: 300, y: 50 },
    { id: "D", label: "Process 3", x: 180, y: 120 },
    { id: "E", label: "Task 4", x: 60, y: 180 },
    { id: "F", label: "Condition", x: 300, y: 180 },
  ];
  const edges = [
    { from: "A", to: "B", label: "dependency" },
    { from: "B", to: "C", label: "interaction" },
    { from: "B", to: "D", label: "intersection" },
    { from: "D", to: "E", label: "repetition" },
    { from: "D", to: "F", label: "dependency" },
    { from: "E", to: "A", label: "expected link" },
  ];
  const getPos = (id: string) => nodes.find((n) => n.id === id)!;

  return (
    <div className="overflow-x-auto">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full" style={{ minHeight: 200 }}>
        {edges.map((e, i) => {
          const a = getPos(e.from);
          const b = getPos(e.to);
          const midX = (a.x + b.x) / 2;
          const midY = (a.y + b.y) / 2;
          return (
            <g key={i}>
              <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={edgeStyle} />
              <text x={midX} y={midY - 4} textAnchor="middle" className="fill-slate-500 text-[8px]">{e.label}</text>
            </g>
          );
        })}
        {nodes.map((n) => (
          <g key={n.id}>
            <circle cx={n.x} cy={n.y} r={22} className={nodeStyle} />
            <text x={n.x} y={n.y} textAnchor="middle" dominantBaseline="middle" className="fill-slate-700 text-[9px]">{n.label}</text>
          </g>
        ))}
      </svg>
      <p className="text-xs text-slate-500 mt-1">Nodes: tasks, conditions, processes. Edges: expected dependencies, interactions, intersections, repetitions.</p>
    </div>
  );
}

/** Event graph: differences from the normative model */
function EventGraph() {
  const w = 380;
  const h = 220;
  const nodes = [
    { id: "A", label: "Task 1", x: 60, y: 50, norm: true },
    { id: "B", label: "Condition", x: 180, y: 50, norm: true },
    { id: "C", label: "Process 2", x: 300, y: 50, norm: false },
    { id: "D", label: "Process 3", x: 180, y: 120, norm: false },
    { id: "E", label: "Task 4", x: 60, y: 180, norm: true },
    { id: "F", label: "Deviation", x: 300, y: 180, norm: false },
  ];
  const edges = [
    { from: "A", to: "B", diff: false },
    { from: "B", to: "C", diff: true },
    { from: "B", to: "D", diff: true },
    { from: "D", to: "E", diff: false },
    { from: "D", to: "F", diff: true },
  ];
  const getPos = (id: string) => nodes.find((n) => n.id === id)!;

  return (
    <div className="overflow-x-auto">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full" style={{ minHeight: 200 }}>
        {edges.map((e, i) => {
          const a = getPos(e.from);
          const b = getPos(e.to);
          const midX = (a.x + b.x) / 2;
          const midY = (a.y + b.y) / 2;
          return (
            <g key={i}>
              <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={e.diff ? edgeStyleDiff : edgeStyle} />
              {e.diff && <text x={midX} y={midY - 4} textAnchor="middle" className="fill-red-600 text-[8px]">non-compliant</text>}
            </g>
          );
        })}
        {nodes.map((n) => (
          <g key={n.id}>
            <circle cx={n.x} cy={n.y} r={22} className={n.norm ? nodeStyle : nodeStyleEvent} />
            <text x={n.x} y={n.y} textAnchor="middle" dominantBaseline="middle" className="fill-slate-700 text-[9px]">{n.label}</text>
          </g>
        ))}
      </svg>
      <p className="text-xs text-slate-500 mt-1">Only deviations from the normative graph are shown (nodes/edges with deviations are highlighted).</p>
    </div>
  );
}

/** Interaction graph: nodes (services, roles), edges (dependencies, intersections, interactions, missing interactions) */
function InteractionGraph() {
  const w = 380;
  const h = 200;
  const nodes = [
    { id: "S1", label: "Flight Operations", x: 80, y: 50 },
    { id: "S2", label: "Flight Crew", x: 280, y: 50 },
    { id: "S3", label: "ATC", x: 50, y: 120 },
    { id: "S4", label: "Tech Service", x: 180, y: 120 },
    { id: "S5", label: "Safety", x: 310, y: 120 },
    { id: "R1", label: "Captain", x: 120, y: 180 },
    { id: "R2", label: "First Officer", x: 260, y: 180 },
  ];
  const edges = [
    { from: "S1", to: "S2", label: "interaction" },
    { from: "S1", to: "S3", label: "dependency" },
    { from: "S2", to: "S4", label: "intersection" },
    { from: "S4", to: "S5", label: "interaction" },
    { from: "S3", to: "R1", label: "missing interaction" },
    { from: "R1", to: "R2", label: "interaction" },
  ];
  const getPos = (id: string) => nodes.find((n) => n.id === id)!;

  return (
    <div className="overflow-x-auto">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full" style={{ minHeight: 180 }}>
        {edges.map((e, i) => {
          const a = getPos(e.from);
          const b = getPos(e.to);
          const midX = (a.x + b.x) / 2;
          const midY = (a.y + b.y) / 2;
          const isMissing = e.label === "missing interaction";
          return (
            <g key={i}>
              <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={isMissing ? "stroke-amber-500 stroke-dasharray-2 stroke-[1]" : edgeStyle} />
              <text x={midX} y={midY - 4} textAnchor="middle" className="fill-slate-500 text-[8px]">{e.label}</text>
            </g>
          );
        })}
        {nodes.map((n) => (
          <g key={n.id}>
            <rect x={n.x - 38} y={n.y - 12} width={76} height={24} rx={4} className={nodeStyle} />
            <text x={n.x} y={n.y} textAnchor="middle" dominantBaseline="middle" className="fill-slate-700 text-[8px]">{n.label}</text>
          </g>
        ))}
      </svg>
      <p className="text-xs text-slate-500 mt-1">Nodes: services and roles. Edges: dependencies, intersections, interactions, and missing interactions.</p>
    </div>
  );
}

/** HF components graph: nodes (HF components, factors, deviations, anomalies), edges (causes, disrupts, blocks, links) */
function HFComponentsGraph() {
  const w = 380;
  const h = 220;
  const nodes = [
    { id: "H1", label: "Fatigue", x: 70, y: 50 },
    { id: "H2", label: "Stress", x: 190, y: 50 },
    { id: "H3", label: "Deviation", x: 310, y: 50 },
    { id: "H4", label: "Risk factor", x: 130, y: 120 },
    { id: "H5", label: "Anomaly", x: 250, y: 120 },
    { id: "H6", label: "HF component", x: 190, y: 190 },
  ];
  const edges = [
    { from: "H1", to: "H2", label: "causes" },
    { from: "H2", to: "H3", label: "disrupts" },
    { from: "H1", to: "H4", label: "links" },
    { from: "H4", to: "H5", label: "blocks" },
    { from: "H3", to: "H5", label: "causes" },
    { from: "H4", to: "H6", label: "links" },
    { from: "H5", to: "H6", label: "disrupts" },
  ];
  const getPos = (id: string) => nodes.find((n) => n.id === id)!;

  return (
    <div className="overflow-x-auto">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full" style={{ minHeight: 200 }}>
        {edges.map((e, i) => {
          const a = getPos(e.from);
          const b = getPos(e.to);
          const midX = (a.x + b.x) / 2;
          const midY = (a.y + b.y) / 2;
          return (
            <g key={i}>
              <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={edgeStyle} />
              <text x={midX} y={midY - 4} textAnchor="middle" className="fill-slate-500 text-[8px]">{e.label}</text>
            </g>
          );
        })}
        {nodes.map((n) => (
          <g key={n.id}>
            <circle cx={n.x} cy={n.y} r={24} className={nodeStyle} />
            <text x={n.x} y={n.y} textAnchor="middle" dominantBaseline="middle" className="fill-slate-700 text-[9px]">{n.label}</text>
          </g>
        ))}
      </svg>
      <p className="text-xs text-slate-500 mt-1">Nodes: HF components, factors, deviations, anomalies. Edges: causes, disrupts, blocks, and links.</p>
    </div>
  );
}

export function GraphViewsSection() {
  return (
    <div className="space-y-6">
      <Card>
        <CardBody>
          <h3 className="font-medium text-slate-800 mb-3">Normative graph</h3>
          <NormativeGraph />
        </CardBody>
      </Card>
      <Card>
        <CardBody>
          <h3 className="font-medium text-slate-800 mb-3">Event graph</h3>
          <EventGraph />
        </CardBody>
      </Card>
      <Card>
        <CardBody>
          <h3 className="font-medium text-slate-800 mb-3">Interaction graph</h3>
          <InteractionGraph />
        </CardBody>
      </Card>
      <Card>
        <CardBody>
          <h3 className="font-medium text-slate-800 mb-3">Human factor components graph</h3>
          <HFComponentsGraph />
        </CardBody>
      </Card>
    </div>
  );
}
