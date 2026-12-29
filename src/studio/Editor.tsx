import { useRef, useState } from "react";
import { ArrowLeft, Download, Link2, Plus, Trash2, Undo2 } from "lucide-react";
import { Capacity } from "./Capacity";
import { config } from "../config";
import { download, read, useStored } from "./storage";
import type { Scenario } from "./cases";

type Block = { id: number; x: number; y: number; name: string };
type Edge = { from: number; to: number };
type Drawing = { nodes: Block[]; edges: Edge[] };
const palette = [
  "Cliente",
  "Gateway",
  "API",
  "Cache",
  "Fila",
  "Worker",
  "Banco",
  "CDN",
  "Storage",
];
const sample: Drawing = {
  nodes: [
    { id: 1, name: "Cliente", x: 110, y: 115 },
    { id: 2, name: "API", x: 360, y: 115 },
    { id: 3, name: "Banco", x: 610, y: 115 },
  ],
  edges: [
    { from: 1, to: 2 },
    { from: 2, to: 3 },
  ],
};

export function Editor({ scenario }: { scenario?: Scenario }) {
  const [graph, store] = useStored(
    "drawing-" + (scenario?.id ?? "free"),
    sample,
  );
  const { nodes, edges } = graph;
  const ongoing = scenario && read("draft-" + scenario.id, { start: 0 }).start;
  const [undo, setUndo] = useState<Drawing[]>([]);
  const [selected, select] = useState<number>();
  const [linking, link] = useState(false);
  const drag = useRef<{
    x: number;
    y: number;
    initial: Drawing;
    id: number;
  } | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const block = nodes.find((n) => n.id === selected);
  function commit(next: Drawing, previous = graph) {
    setUndo([...undo.slice(-29), previous]);
    store(next);
  }
  function add(name: string) {
    const id = Math.max(0, ...nodes.map((n) => n.id)) + 1;
    const positions = Array.from({ length: config.editorLimit }, (_, i) => ({
      x: 90 + (i % 4) * 180,
      y: 60 + Math.floor(i / 4) * 110,
    }));
    const pos =
      positions.find((p) =>
        nodes.every(
          (n) => Math.abs(p.x - n.x) > 143 || Math.abs(p.y - n.y) > 64,
        ),
      ) ?? positions[nodes.length];
    commit({ nodes: [...nodes, { id, name, ...pos }], edges });
    select(id);
    link(false);
  }
  function clearSelection() {
    select(undefined);
    link(false);
  }
  function remove() {
    commit({
      nodes: nodes.filter((n) => n.id !== selected),
      edges: edges.filter((e) => e.from !== selected && e.to !== selected),
    });
    clearSelection();
  }
  function activate(id: number) {
    if (linking && selected !== undefined && selected !== id) {
      const exists = edges.some((e) => e.from === selected && e.to === id);
      commit({
        nodes,
        edges: exists
          ? edges.filter((e) => e.from !== selected || e.to !== id)
          : [...edges, { from: selected, to: id }],
      });
      link(false);
    } else select(id);
  }
  return (
    <div>
      <div className="ap-row">
        <div className="ap-tag">Laboratório</div>
        {scenario && (
          <a
            className="ap-link"
            href={ongoing ? "#caso/" + scenario.id : "#progresso"}
          >
            <ArrowLeft />
            {ongoing ? "Retomar simulado" : "Meu progresso"}
          </a>
        )}
      </div>
      <h1>{scenario?.title ?? "Editor de arquitetura"}</h1>
      <p>
        {scenario?.brief ??
          "Arraste os componentes para montar sua solução. Selecione um bloco para renomear ou conectar."}
      </p>
      <div className="ap-tools">
        {palette.map((name) => (
          <button
            className="ap-btn"
            key={name}
            disabled={nodes.length >= config.editorLimit}
            onClick={() => add(name)}
          >
            <Plus />
            {name}
          </button>
        ))}
      </div>
      <div className="ap-board">
        <svg
          ref={svg}
          viewBox="0 0 720 460"
          xmlns="http://www.w3.org/2000/svg"
          onPointerMove={(e) => {
            const d = drag.current,
              matrix = svg.current?.getScreenCTM();
            if (!d || !matrix) return;
            const updated = nodes.map((n) =>
              n.id === d.id
                ? {
                    ...n,
                    x: Math.min(644, Math.max(76, d.x + e.clientX / matrix.a)),
                    y: Math.min(427, Math.max(33, d.y + e.clientY / matrix.d)),
                  }
                : n,
            );
            store({ nodes: updated, edges });
          }}
          onPointerUp={() => {
            if (drag.current && drag.current.initial !== graph)
              setUndo([...undo.slice(-29), drag.current.initial]);
            drag.current = null;
          }}
          onPointerCancel={() => {
            drag.current = null;
          }}
        >
          <defs>
            <marker
              id="end"
              markerWidth="8"
              markerHeight="8"
              refX="7"
              refY="4"
              orient="auto"
            >
              <path d="M0 0L8 4L0 8Z" fill="#3058ed" />
            </marker>
          </defs>
          <rect
            width="720"
            height="460"
            fill="white"
            fillOpacity=".01"
            onPointerDown={clearSelection}
          />
          {edges.map(({ from, to }) => {
            const a = nodes.find((n) => n.id === from),
              b = nodes.find((n) => n.id === to);
            if (!a || !b) return null;
            const dx = b.x - a.x,
              dy = b.y - a.y;
            const ratio = Math.min(
              1,
              1 / Math.max(Math.abs(dx) / 75, Math.abs(dy) / 32),
            );
            return (
              <line
                key={from + "-" + to}
                x1={a.x}
                y1={a.y}
                x2={b.x - dx * ratio}
                y2={b.y - dy * ratio}
                stroke="#3058ed"
                strokeWidth="2"
                markerEnd="url(#end)"
              />
            );
          })}
          {nodes.map((n) => (
            <g
              key={n.id}
              tabIndex={0}
              aria-label={n.name}
              role="button"
              style={{ cursor: "grab", touchAction: "none" }}
              transform={`translate(${n.x} ${n.y})`}
              onKeyDown={(e) => {
                if (e.key === "Enter") activate(n.id);
              }}
              onPointerDown={(e) => {
                activate(n.id);
                const matrix = svg.current?.getScreenCTM();
                if (!matrix || linking) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                drag.current = {
                  id: n.id,
                  initial: graph,
                  x: n.x - e.clientX / matrix.a,
                  y: n.y - e.clientY / matrix.d,
                };
              }}
            >
              <rect
                x="-71"
                y="-28"
                width="142"
                height="56"
                rx="10"
                fill={selected === n.id ? "#3155ee" : "#f2f6ff"}
                stroke="#3155ee"
                strokeWidth="2"
              />
              <text
                textAnchor="middle"
                y="6"
                fontSize="16"
                fontWeight="600"
                fontFamily="Arial,sans-serif"
                fill={selected === n.id ? "white" : "#142453"}
              >
                {n.name}
              </text>
            </g>
          ))}
        </svg>
      </div>
      {block && (
        <div className="ap-tools">
          <input
            aria-label="Nome do componente"
            maxLength={14}
            value={block.name}
            onChange={(e) =>
              commit({
                nodes: nodes.map((n) =>
                  n === block ? { ...n, name: e.target.value } : n,
                ),
                edges,
              })
            }
          />
          <button className="ap-btn blue" onClick={() => link(!linking)}>
            <Link2 />
            {linking ? "Cancelar" : "Conectar"}
          </button>
          <button className="ap-btn" onClick={remove}>
            <Trash2 />
            Remover
          </button>
        </div>
      )}
      <p aria-live="polite">
        {linking
          ? "Selecione o destino. Repetir uma conexão remove a seta."
          : "Salvo neste navegador · " +
            nodes.length +
            " de " +
            config.editorLimit +
            " blocos"}
      </p>
      <div className="ap-actions">
        <button
          className="ap-btn"
          disabled={!undo.length}
          onClick={() => {
            store(undo[undo.length - 1]);
            setUndo(undo.slice(0, -1));
            clearSelection();
          }}
        >
          <Undo2 />
          Desfazer
        </button>
        <button
          className="ap-btn"
          onClick={() => {
            commit({ nodes: [], edges: [] });
            clearSelection();
          }}
        >
          Limpar
        </button>
        <button
          className="ap-btn blue"
          onClick={() => {
            if (svg.current)
              download(
                (scenario?.id ?? "archpull") + ".svg",
                new XMLSerializer().serializeToString(svg.current),
                "image/svg+xml",
              );
          }}
        >
          <Download />
          Exportar SVG
        </button>
      </div>
      <Capacity id={scenario?.id ?? "free"} />
    </div>
  );
}
