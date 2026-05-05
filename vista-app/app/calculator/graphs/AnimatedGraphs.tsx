"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Card, { CardBody } from "@/components/ui/Card";

type Node = { id: string; label: string; x: number; y: number; vx: number; vy: number; r: number; color: string };
type Edge = { from: string; to: string; problem?: boolean; problemReason?: string };

const W = 500;
const H = 320;

function useForceGraph(nodesInit: Omit<Node, "x" | "y" | "vx" | "vy">[], edges: Edge[], run: boolean) {
  const [nodes, setNodes] = useState<Node[]>(() =>
    nodesInit.map((n, i) => ({
      ...n,
      x: W / 2 + (Math.random() - 0.5) * W * 0.8,
      y: H / 2 + (Math.random() - 0.5) * H * 0.8,
      vx: 0,
      vy: 0,
    }))
  );
  const raf = useRef<number>(0);

  useEffect(() => {
    if (!run) return;
    const repulsion = 800;
    const attraction = 0.02;
    const damp = 0.85;
    const maxSpeed = 4;

    const step = () => {
      setNodes((prev) => {
        const next = prev.map((n) => ({ ...n, vx: n.vx * damp, vy: n.vy * damp }));
        const byId = new Map(next.map((n) => [n.id, { ...n }]));

        next.forEach((a, i) => {
          const na = byId.get(a.id)!;
          next.forEach((b, j) => {
            if (i === j) return;
            const nb = byId.get(b.id)!;
            const dx = na.x - nb.x;
            const dy = na.y - nb.y;
            const d = Math.hypot(dx, dy) || 0.01;
            const isEdge = edges.some((e) => (e.from === a.id && e.to === b.id) || (e.from === b.id && e.to === a.id));
            if (isEdge) {
              const f = (d - 80) * attraction;
              const fx = (dx / d) * f;
              const fy = (dy / d) * f;
              na.vx -= fx;
              na.vy -= fy;
              nb.vx += fx;
              nb.vy += fy;
            } else {
              const f = repulsion / (d * d);
              const fx = (dx / d) * f;
              const fy = (dy / d) * f;
              na.vx += fx;
              na.vy += fy;
              nb.vx -= fx;
              nb.vy -= fy;
            }
          });
        });

        next.forEach((n) => {
          const nn = byId.get(n.id)!;
          nn.vx = Math.max(-maxSpeed, Math.min(maxSpeed, nn.vx));
          nn.vy = Math.max(-maxSpeed, Math.min(maxSpeed, nn.vy));
          nn.x = Math.max(20, Math.min(W - 20, nn.x + nn.vx));
          nn.y = Math.max(20, Math.min(H - 20, nn.y + nn.vy));
        });

        return next.map((n) => byId.get(n.id)!);
      });
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
  }, [run, edges]);

  return nodes;
}

// Normative graph: tasks, conditions, processes and many links
const NORM_NODES: Omit<Node, "x" | "y" | "vx" | "vy">[] = [
  { id: "n1", label: "Task 1", r: 18, color: "#0d9488" },
  { id: "n2", label: "Condition", r: 16, color: "#64748b" },
  { id: "n3", label: "Process 2", r: 18, color: "#0d9488" },
  { id: "n4", label: "Process 3", r: 16, color: "#64748b" },
  { id: "n5", label: "Task 4", r: 14, color: "#94a3b8" },
  { id: "n6", label: "Condition", r: 14, color: "#94a3b8" },
  { id: "n7", label: "Control", r: 16, color: "#0d9488" },
  { id: "n8", label: "Regulation", r: 14, color: "#64748b" },
  { id: "n9", label: "Instruction", r: 14, color: "#64748b" },
  { id: "n10", label: "Check", r: 14, color: "#94a3b8" },
  ...Array.from({ length: 22 }, (_, i) => ({ id: `n${i + 11}`, label: "", r: 6 + (i % 4), color: "#cbd5e1" })),
];
const normIds = NORM_NODES.map((n) => n.id);
const NORM_EDGES: Edge[] = [
  { from: "n1", to: "n2" }, { from: "n2", to: "n3", problem: true, problemReason: "Condition -> Process 2: the relationship description is contradictory or lacks detail." },
  { from: "n2", to: "n4" }, { from: "n4", to: "n5" }, { from: "n4", to: "n6", problem: true, problemReason: "Process 3 -> Condition: transition requirements are not fully specified." },
  { from: "n3", to: "n7" }, { from: "n7", to: "n8" }, { from: "n8", to: "n9" }, { from: "n5", to: "n10" }, { from: "n6", to: "n10" },
  ...Array.from({ length: 38 }, (_, i) => ({ from: normIds[i % normIds.length], to: normIds[(i + 3 + (i % 5)) % normIds.length] })).filter((e) => e.from !== e.to),
];

// Event graph: same structure with highlighted differences
const EVENT_NODES = NORM_NODES.map((n, i) => ({ ...n, color: [2, 3, 5, 7, 9].includes(i) ? "#ea580c" : n.color }));
const EVENT_EDGES = NORM_EDGES;

// Interaction graph: services and roles
const INT_NODES: Omit<Node, "x" | "y" | "vx" | "vy">[] = [
  { id: "s1", label: "Flight Operations", r: 16, color: "#0d9488" },
  { id: "s2", label: "Flight Crew", r: 16, color: "#0d9488" },
  { id: "s3", label: "ATC", r: 14, color: "#64748b" },
  { id: "s4", label: "Tech Service", r: 14, color: "#64748b" },
  { id: "s5", label: "Safety", r: 14, color: "#64748b" },
  { id: "r1", label: "Captain", r: 14, color: "#7c3aed" },
  { id: "r2", label: "First Officer", r: 14, color: "#7c3aed" },
  { id: "s6", label: "Dispatch", r: 14, color: "#64748b" },
  { id: "s7", label: "Meteo", r: 12, color: "#94a3b8" },
  { id: "s8", label: "Ground Ops", r: 12, color: "#94a3b8" },
  { id: "r3", label: "Navigator", r: 12, color: "#7c3aed" },
  ...Array.from({ length: 20 }, (_, i) => ({ id: `s${i + 9}`, label: "", r: 6 + (i % 3), color: "#cbd5e1" })),
];
const intIds = INT_NODES.map((n) => n.id);
const INT_EDGES: Edge[] = [
  { from: "s1", to: "s2" }, { from: "s1", to: "s3", problem: true, problemReason: "Flight Operations - ATC link: frequent communication failures and slot shortages." },
  { from: "s2", to: "s4" }, { from: "s4", to: "s5" }, { from: "s3", to: "r1", problem: true, problemReason: "ATC to Captain handoff: delayed clearances increase risk during controller changes." },
  { from: "r1", to: "r2" }, { from: "s1", to: "s6" }, { from: "s6", to: "s7" }, { from: "s6", to: "s8", problem: true, problemReason: "Dispatch - ground services: status desynchronization on fueling and arrival readiness." },
  { from: "s2", to: "r3" }, { from: "r1", to: "s7" }, { from: "s5", to: "s8" },
  ...Array.from({ length: 42 }, (_, i) => ({ from: intIds[i % intIds.length], to: intIds[(i + 4 + (i % 4)) % intIds.length] })).filter((e) => e.from !== e.to),
];

// HF components
const HF_NODES: Omit<Node, "x" | "y" | "vx" | "vy">[] = [
  { id: "hf1", label: "Awareness", r: 22, color: "#0d9488" },
  { id: "hf2", label: "Knowledge Gap", r: 24, color: "#dc2626" },
  { id: "hf3", label: "Pressure", r: 18, color: "#dc2626" },
  { id: "hf4", label: "Distractions", r: 18, color: "#dc2626" },
  { id: "hf5", label: "Resource Shortage", r: 16, color: "#ea580c" },
  { id: "hf6", label: "Fatigue", r: 16, color: "#ea580c" },
  { id: "hf7", label: "Miscommunication", r: 14, color: "#ea580c" },
  { id: "hf8", label: "Stress", r: 14, color: "#ea580c" },
  { id: "hf9", label: "Inattention", r: 16, color: "#dc2626" },
  { id: "hf10", label: "Overconfidence", r: 14, color: "#ea580c" },
  { id: "hf11", label: "Coordination", r: 14, color: "#0d9488" },
  ...Array.from({ length: 28 }, (_, i) => ({ id: `hf${i + 12}`, label: "", r: 6 + (i % 4), color: i % 3 === 0 ? "#86efac" : "#cbd5e1" })),
];
const hfIds = HF_NODES.map((n) => n.id);
const HF_EDGES: Edge[] = [
  { from: "hf1", to: "hf2", problem: true, problemReason: "Awareness -> Knowledge Gap: insufficient procedural training increases error risk." },
  { from: "hf2", to: "hf3" }, { from: "hf2", to: "hf4", problem: true, problemReason: "Knowledge Gap -> Distractions: incident rates rise under high workload." },
  { from: "hf3", to: "hf5" }, { from: "hf4", to: "hf6" }, { from: "hf5", to: "hf7" }, { from: "hf6", to: "hf8" }, { from: "hf7", to: "hf8" },
  { from: "hf2", to: "hf9", problem: true, problemReason: "Knowledge Gap -> Inattention: repeated violations during task switching." },
  { from: "hf9", to: "hf10" }, { from: "hf3", to: "hf10" }, { from: "hf1", to: "hf11" }, { from: "hf11", to: "hf4" },
  ...Array.from({ length: 52 }, (_, i) => ({ from: hfIds[i % hfIds.length], to: hfIds[(i + 5 + (i % 6)) % hfIds.length] })).filter((e) => e.from !== e.to),
];

const PEOPLE_BY_NODE_INT: Record<string, string[]> = {
  s1: ["Alex Ivanov", "Pavel Petrov", "Sergey Sidorov"],
  s2: ["Andrey Volkov", "Dmitry Morozov"],
  s3: ["Kirill Kozlov", "Nikolay Novikov"],
  s4: ["Stanislav Smirnov", "Konstantin Kuznetsov"],
  s5: ["Petr Popov", "Stepan Sokolov"],
  r1: ["Andrey Volkov"],
  r2: ["Dmitry Morozov"],
  s6: ["Alex Ivanov", "Pavel Petrov"],
  s7: ["Leonid Lebedev", "Nikolay Novikov"],
  s8: ["Sergey Sidorov", "Kirill Kozlov"],
  r3: ["Viktor Vinogradov"],
  ...Object.fromEntries(Array.from({ length: 20 }, (_, i) => [`s${i + 9}`, ["Employee " + (i + 1)]])),
};
const PEOPLE_BY_NODE_HF: Record<string, string[]> = {
  hf1: ["Alex Ivanov", "Andrey Volkov"],
  hf2: ["Pavel Petrov", "Dmitry Morozov"],
  hf3: ["Sergey Sidorov", "Alex Ivanov"],
  hf4: ["Kirill Kozlov", "Pavel Petrov"],
  hf5: ["Nikolay Novikov", "Sergey Sidorov"],
  hf6: ["Dmitry Morozov", "Pavel Petrov"],
  hf7: ["Andrey Volkov", "Dmitry Morozov"],
  hf8: ["Kirill Kozlov", "Nikolay Novikov"],
  hf9: ["Pavel Petrov"],
  hf10: ["Sergey Sidorov"],
  hf11: ["Alex Ivanov", "Pavel Petrov"],
  ...Object.fromEntries(Array.from({ length: 28 }, (_, i) => [`hf${i + 12}`, ["HF Employee " + (i + 1)]])),
};

function AnimatedGraph({
  nodesInit,
  edges,
  title,
  desc,
  peopleByNode,
  showNormativeRedText,
}: {
  nodesInit: Omit<Node, "x" | "y" | "vx" | "vy">[];
  edges: Edge[];
  title: string;
  desc: string;
  peopleByNode?: Record<string, string[]>;
  showNormativeRedText?: boolean;
}) {
  const [run, setRun] = useState(true);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const nodes = useForceGraph(nodesInit, edges, run);

  const connectedSet = useMemo(() => {
    if (!selectedNodeId) return new Set<string>();
    const set = new Set<string>([selectedNodeId]);
    edges.forEach((e) => {
      if (e.from === selectedNodeId || e.to === selectedNodeId) {
        set.add(e.from);
        set.add(e.to);
      }
    });
    return set;
  }, [selectedNodeId, edges]);

  const selectedEdges = useMemo(() => {
    if (!selectedNodeId) return new Set<string>();
    const set = new Set<string>();
    edges.forEach((e, i) => {
      if (e.from === selectedNodeId || e.to === selectedNodeId) set.add(`${e.from}-${e.to}-${i}`);
    });
    return set;
  }, [selectedNodeId, edges]);

  const problemReasonsForNode = useMemo(() => {
    if (!selectedNodeId) return [];
    const reasons: string[] = [];
    edges.forEach((e) => {
      if (e.problem && e.problemReason && (e.from === selectedNodeId || e.to === selectedNodeId)) {
        reasons.push(e.problemReason);
      }
    });
    return reasons;
  }, [selectedNodeId, edges]);

  const hasProblemEdge = useMemo(() => {
    if (!selectedNodeId) return false;
    return edges.some((e) => e.problem && (e.from === selectedNodeId || e.to === selectedNodeId));
  }, [selectedNodeId, edges]);

  const handleNodeClick = (n: Node) => {
    const isBig = n.r >= 14 || !!n.label;
    if (!isBig) return;
    setSelectedNodeId((prev) => (prev === n.id ? null : n.id));
  };

  const selectedNode = selectedNodeId ? nodes.find((n) => n.id === selectedNodeId) : null;
  const neighborLabels = useMemo(() => {
    if (!selectedNodeId) return [];
    const labels: string[] = [];
    const added = new Set<string>();
    edges.forEach((e) => {
      const other = e.from === selectedNodeId ? e.to : e.to === selectedNodeId ? e.from : null;
      if (other && !added.has(other)) {
        added.add(other);
        const node = nodesInit.find((n) => n.id === other);
        labels.push(node?.label || other);
      }
    });
    return labels;
  }, [selectedNodeId, edges, nodesInit]);

  const peopleForNode = selectedNodeId && peopleByNode ? peopleByNode[selectedNodeId] : undefined;

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-medium text-slate-800">{title}</h3>
        <button type="button" onClick={() => setRun((r) => !r)} className="text-xs text-[var(--accent)] hover:underline">
          {run ? "Pause" : "Run"}
        </button>
      </div>
      {selectedNode && (
        <div className="mb-2 p-2 rounded-lg bg-slate-100 border border-slate-200 text-sm">
          <div className="font-medium text-slate-800">Node: {selectedNode.label || selectedNode.id}</div>
          <div className="text-slate-600 mt-0.5">Connected: {neighborLabels.length ? neighborLabels.join(", ") : "-"}</div>
          {peopleForNode && peopleForNode.length > 0 && (
            <div className="text-slate-700 mt-1">
              People matching this trait: {peopleForNode.join(", ")}
            </div>
          )}
          {hasProblemEdge && problemReasonsForNode.length > 0 && !showNormativeRedText && (
            <div className="mt-1 p-1.5 rounded bg-amber-50 border border-amber-200 text-xs text-slate-700">
              <span className="font-semibold">Pay attention to:</span> {problemReasonsForNode.join(" ")}
            </div>
          )}
          {showNormativeRedText && hasProblemEdge && (
            <div className="mt-1 p-1.5 rounded bg-amber-50 border border-amber-200 text-xs text-slate-700">
              {problemReasonsForNode.length > 0 ? <><span className="font-semibold">Pay attention to:</span> {problemReasonsForNode.join(" ")}<br /></> : null}
              Processes tied to this node are described inconsistently or with insufficient detail.
            </div>
          )}
          <button type="button" onClick={() => setSelectedNodeId(null)} className="mt-1 text-xs text-[var(--accent)] hover:underline">
            Close
          </button>
        </div>
      )}
      <div className="overflow-hidden rounded-lg border border-[var(--border)] bg-slate-50/50">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ minHeight: 280 }}>
          {edges.map((e, i) => {
            const a = nodes.find((n) => n.id === e.from);
            const b = nodes.find((n) => n.id === e.to);
            if (!a || !b) return null;
            const isHighlight = selectedEdges.has(`${e.from}-${e.to}-${i}`);
            const isProblem = e.problem;
            const strokeColor = isProblem ? "#dc2626" : isHighlight ? "#0d9488" : "#cbd5e1";
            const strokeW = isProblem ? 2 : isHighlight ? 2.5 : 1;
            return (
              <line
                key={i}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={strokeColor}
                strokeWidth={strokeW}
                className="transition-all duration-150"
                opacity={!selectedNodeId ? 1 : isHighlight || isProblem ? 1 : 0.35}
              />
            );
          })}
          {nodes.map((n) => {
            const isSelected = n.id === selectedNodeId;
            const isConnected = connectedSet.has(n.id);
            const isDimmed = selectedNodeId && !connectedSet.has(n.id);
            const isClickable = n.r >= 14 || !!n.label;
            const r = isSelected ? n.r * 1.25 : n.r;
            return (
              <g key={n.id} onClick={() => handleNodeClick(n)} style={{ cursor: isClickable ? "pointer" : "default" }}>
                <circle
                  cx={n.x}
                  cy={n.y}
                  r={r}
                  fill={n.color}
                  stroke={isSelected ? "#0f766e" : "#475569"}
                  strokeWidth={isSelected ? 2.5 : 1}
                  className="transition-all duration-150"
                  style={{
                    filter: isSelected ? "drop-shadow(0 0 6px rgba(13,148,136,.5))" : "drop-shadow(0 1px 2px rgba(0,0,0,.1))",
                    opacity: isDimmed ? 0.4 : 1,
                  }}
                />
                {n.label && (
                  <text
                    x={n.x}
                    y={n.y}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="fill-white text-[10px] font-medium pointer-events-none"
                    style={{ textShadow: "0 0 2px #000" }}
                  >
                    {n.label.length > 18 ? n.label.slice(0, 17) + "…" : n.label}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
      <p className="text-xs text-slate-500 mt-1">{desc}</p>
    </div>
  );
}

export function AnimatedGraphViewsSection() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardBody>
          <AnimatedGraph
            nodesInit={NORM_NODES}
            edges={NORM_EDGES}
            title="Normative graph"
            desc="Nodes: tasks, conditions, processes. Red edges indicate contradictions or missing detail. Click a node with a red edge for context."
            showNormativeRedText
          />
        </CardBody>
      </Card>
      <Card>
        <CardBody>
          <AnimatedGraph
            nodesInit={EVENT_NODES}
            edges={EVENT_EDGES}
            title="Event graph"
            desc="Differences from the normative model. Click a node with a red edge to see what needs attention."
          />
        </CardBody>
      </Card>
      <Card>
        <CardBody>
          <AnimatedGraph
            nodesInit={INT_NODES}
            edges={INT_EDGES}
            title="Interaction graph"
            desc="Nodes: services and roles. Edges: dependencies; red edges require attention. Click a node to see related people."
            peopleByNode={PEOPLE_BY_NODE_INT}
          />
        </CardBody>
      </Card>
      <Card>
        <CardBody>
          <AnimatedGraph
            nodesInit={HF_NODES}
            edges={HF_EDGES}
            title="Human factor components graph"
            desc="Nodes: HF components, factors, and deviations. Red edges indicate problematic links. Click a node to see affected people."
            peopleByNode={PEOPLE_BY_NODE_HF}
          />
        </CardBody>
      </Card>
    </div>
  );
}
