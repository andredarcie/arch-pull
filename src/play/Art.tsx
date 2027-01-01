import { useId } from "react";
import {
  Zap,
  Database,
  Layers3,
  Cloud,
  Shuffle,
  ShieldCheck,
  Clock3,
  Radio,
  Package,
  Mail,
  Network,
  KeyRound,
  Search,
  CodeXml,
  ChartNoAxesColumn,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

const INK = "#191b1b";
const PAPER = "#f8f8f5";
const SURFACE = "#fefefc";
const SIDE = "#e0e2dc";
const RULER = "#a1a6a2";
const HAIR = "#c0c4bf";
const VERMILION = "#ff5825";
const EMBER = "#f24812";
const OXIDE = "#c0370b";
const OXIDE_LINE = "#722909";

type Accent = { top: string; left: string; right: string; ink: string };

const accents: Record<string, Accent> = {
  vermilion: { top: VERMILION, left: EMBER, right: OXIDE, ink: "#fefefc" },
  blueprint: { top: "#2b72ab", left: "#1d5b8c", right: "#144268", ink: "#fefefc" },
  ochre: { top: "#e39422", left: "#c97a16", right: "#9c5908", ink: "#191b1b" },
  pine: { top: "#28846e", left: "#1c6b58", right: "#134d3f", ink: "#fefefc" },
  slate: { top: "#6c58a3", left: "#53447a", right: "#3c305c", ink: "#fefefc" },
};

const parts: Record<string, [Accent, LucideIcon]> = {
  API: [accents.blueprint, CodeXml],
  Cache: [accents.ochre, Zap],
  Fila: [accents.slate, Layers3],
  Worker: [accents.pine, Package],
  Pedidos: [accents.vermilion, Package],
  Banco: [accents.vermilion, Database],
  CDN: [accents.blueprint, Cloud],
  Índice: [accents.ochre, Search],
  Balanceador: [accents.pine, Shuffle],
  Gateway: [accents.vermilion, ShieldCheck],
  Token: [accents.ochre, KeyRound],
  Timeout: [accents.vermilion, Clock3],
  Eventos: [accents.slate, Radio],
  Métricas: [accents.blueprint, ChartNoAxesColumn],
  Email: [accents.vermilion, Mail],
  Réplica: [accents.pine, Database],
  DNS: [accents.blueprint, Network],
};

function pt(ox: number, oy: number, u: number, v: number, z = 0): [number, number] {
  return [+(ox + u - v).toFixed(1), +(oy + 0.38 * (u + v) - z).toFixed(1)];
}

function pts(list: [number, number][]) {
  return list.map(([x, y]) => `${x},${y}`).join(" ");
}

function IsoBox({
  ox,
  oy,
  x,
  y,
  w,
  d,
  h,
  z = 0,
  top = SURFACE,
  left = SIDE,
  right,
  stroke = INK,
  strokeWidth = 2,
}: {
  ox: number;
  oy: number;
  x: number;
  y: number;
  w: number;
  d: number;
  h: number;
  z?: number;
  top?: string;
  left?: string;
  right: string;
  stroke?: string;
  strokeWidth?: number;
}) {
  const p = (u: number, v: number, k: number) => pt(ox, oy, x + u, y + v, z + k);
  return (
    <g stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round">
      <polygon points={pts([p(0, d, 0), p(w, d, 0), p(w, d, h), p(0, d, h)])} fill={left} />
      <polygon points={pts([p(w, d, 0), p(w, 0, 0), p(w, 0, h), p(w, d, h)])} fill={right} />
      <polygon points={pts([p(0, 0, h), p(w, 0, h), p(w, d, h), p(0, d, h)])} fill={top} />
    </g>
  );
}

function HatchPattern({ id, scale = 1 }: { id: string; scale?: number }) {
  const s = 4 * scale;
  return (
    <pattern id={id} width={s} height={s} patternUnits="userSpaceOnUse">
      <rect width={s} height={s} fill={PAPER} />
      <path
        d={`M${-scale} ${scale}l${2 * scale} ${-2 * scale}M0 ${s}l${s} ${-s}M${3 * scale} ${5 * scale}l${2 * scale} ${-2 * scale}`}
        stroke={INK}
        strokeWidth={0.9 * scale}
      />
    </pattern>
  );
}

function FineLinesPattern({ id }: { id: string }) {
  return (
    <pattern id={id} width="4" height="4" patternUnits="userSpaceOnUse">
      <rect width="4" height="4" fill={INK} />
      <path d="M0 0v4" stroke={PAPER} strokeWidth="1.4" />
    </pattern>
  );
}

export function Machine({ name }: { name: string }) {
  const uid = useId().replace(/:/g, "");
  const hatch = `h-${uid}`;
  const hatchUrl = `url(#${hatch})`;
  const [accent, Icon] = parts[name] ?? parts.API;

  if (name === "Banco") {
    return (
      <svg className="machine" viewBox="0 0 120 128" aria-hidden="true">
        <defs>
          <HatchPattern id={hatch} scale={1.15} />
        </defs>
        <IsoBox ox={60} oy={101} x={-40} y={-40} w={80} d={80} h={8} right={hatchUrl} />
        {[79, 55, 31].map((y, idx) => (
          <g key={y} transform={`translate(60 ${y})`}>
            <path
              d="M-34 0v14a34 13 0 0 0 68 0V0"
              fill={SIDE}
              stroke={INK}
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            <path
              d="M0 13a34 13 0 0 0 34-13v14a34 13 0 0 1-34 13Z"
              fill={hatchUrl}
              stroke={INK}
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <ellipse
              cy="0"
              rx="34"
              ry="13"
              fill={idx === 2 ? SURFACE : PAPER}
              stroke={INK}
              strokeWidth="2.1"
            />
            {idx === 2 && (
              <>
                <ellipse
                  cy="0"
                  rx="20"
                  ry="7.5"
                  fill={VERMILION}
                  stroke={INK}
                  strokeWidth="1.6"
                />
                <ellipse cy="0" rx="8" ry="3" fill={SURFACE} />
              </>
            )}
            <circle cx="-18" cy="14" r="2.7" fill={idx === 2 ? VERMILION : INK} />
          </g>
        ))}
      </svg>
    );
  }

  if (name === "Pedidos") {
    return (
      <svg className="machine" viewBox="0 0 120 128" aria-hidden="true">
        <defs>
          <HatchPattern id={hatch} scale={1.15} />
        </defs>
        <IsoBox ox={60} oy={102} x={-42} y={-42} w={84} d={84} h={9} right={hatchUrl} />
        <IsoBox
          ox={60}
          oy={93}
          x={-30}
          y={-30}
          w={60}
          d={60}
          h={48}
          top={VERMILION}
          left={EMBER}
          right={OXIDE}
          strokeWidth={2.2}
        />
        {[0, 1, 2, 3, 4].map((k) => {
          const [x1, y1] = pt(60, 93, 30, -18 + k * 9, 10);
          const [x2, y2] = pt(60, 93, 30, -18 + k * 9, 34);
          return (
            <line
              key={k}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={OXIDE_LINE}
              strokeWidth="1.8"
            />
          );
        })}
        <rect
          x="43"
          y="29"
          width="34"
          height="24"
          rx="4"
          fill={SURFACE}
          stroke={INK}
          strokeWidth="2"
        />
        <Package x="49" y="32" width="22" height="18" color={INK} strokeWidth="2.1" />
      </svg>
    );
  }

  if (name === "API") {
    return (
      <svg className="machine" viewBox="0 0 120 128" aria-hidden="true">
        <defs>
          <HatchPattern id={hatch} scale={1.15} />
        </defs>
        <IsoBox ox={60} oy={102} x={-42} y={-42} w={84} d={84} h={10} right={hatchUrl} />
        <IsoBox
          ox={60}
          oy={92}
          x={-34}
          y={-34}
          w={68}
          d={18}
          h={18}
          top={SURFACE}
          left={SIDE}
          right={hatchUrl}
        />
        {[-26, -12, 2, 16].map((u) => {
          const [x1, y1] = pt(60, 92, u, -16, 4);
          const [x2, y2] = pt(60, 92, u, -16, 13);
          return <line key={u} x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK} strokeWidth="2" />;
        })}
        <IsoBox
          ox={60}
          oy={92}
          x={-34}
          y={-6}
          w={30}
          d={38}
          h={30}
          top={accent.top}
          left={accent.left}
          right={accent.right}
        />
        <IsoBox
          ox={60}
          oy={92}
          x={4}
          y={-6}
          w={30}
          d={38}
          h={30}
          top={SURFACE}
          left={SIDE}
          right={hatchUrl}
        />
        <line
          x1={pt(60, 92, 12, 32, 20)[0]}
          y1={pt(60, 92, 12, 32, 20)[1]}
          x2={pt(60, 92, 26, 32, 20)[0]}
          y2={pt(60, 92, 26, 32, 20)[1]}
          stroke={VERMILION}
          strokeWidth="3.2"
        />
        <rect
          x="42"
          y="22"
          width="36"
          height="26"
          rx="4"
          fill={SURFACE}
          stroke={INK}
          strokeWidth="2"
        />
        <CodeXml x="49" y="25" width="22" height="20" color={accent.left} strokeWidth="2.3" />
      </svg>
    );
  }

  if (name === "Cache") {
    return (
      <svg className="machine" viewBox="0 0 120 128" aria-hidden="true">
        <defs>
          <HatchPattern id={hatch} scale={1.15} />
        </defs>
        <IsoBox ox={60} oy={104} x={-40} y={-40} w={80} d={80} h={8} right={hatchUrl} />
        <IsoBox ox={60} oy={88} x={-34} y={-34} w={68} d={68} h={10} right={hatchUrl} />
        <IsoBox
          ox={60}
          oy={70}
          x={-34}
          y={-34}
          w={68}
          d={68}
          h={14}
          top={accent.top}
          left={accent.left}
          right={accent.right}
          strokeWidth={2.2}
        />
        <rect
          x="43"
          y="24"
          width="34"
          height="26"
          rx="4"
          fill={SURFACE}
          stroke={INK}
          strokeWidth="2"
        />
        <Zap
          x="50"
          y="27"
          width="20"
          height="20"
          color={accent.right}
          fill={accent.top}
          strokeWidth="2.1"
        />
      </svg>
    );
  }

  if (name === "Fila") {
    return (
      <svg className="machine" viewBox="0 0 120 128" aria-hidden="true">
        <defs>
          <HatchPattern id={hatch} scale={1.15} />
        </defs>
        <IsoBox ox={60} oy={103} x={-42} y={-40} w={84} d={80} h={8} right={hatchUrl} />
        {[-30, -9, 12].map((u, idx) => (
          <IsoBox
            key={u}
            ox={60}
            oy={94}
            x={u}
            y={-28}
            w={16}
            d={56}
            h={26 + idx * 5}
            top={idx === 2 ? accent.top : SURFACE}
            left={idx === 2 ? accent.left : SIDE}
            right={idx === 2 ? accent.right : hatchUrl}
            strokeWidth={2}
          />
        ))}
        <rect
          x="43"
          y="22"
          width="34"
          height="25"
          rx="4"
          fill={SURFACE}
          stroke={INK}
          strokeWidth="2"
        />
        <Layers3 x="50" y="25" width="20" height="19" color={accent.left} strokeWidth="2.2" />
      </svg>
    );
  }

  if (name === "Worker") {
    return (
      <svg className="machine" viewBox="0 0 120 128" aria-hidden="true">
        <defs>
          <HatchPattern id={hatch} scale={1.15} />
        </defs>
        <IsoBox ox={60} oy={102} x={-42} y={-42} w={84} d={84} h={8} right={hatchUrl} />
        <IsoBox
          ox={60}
          oy={94}
          x={-34}
          y={-26}
          w={30}
          d={54}
          h={44}
          top={SURFACE}
          left={SIDE}
          right={hatchUrl}
        />
        <IsoBox
          ox={60}
          oy={94}
          x={4}
          y={-26}
          w={30}
          d={54}
          h={44}
          top={accent.top}
          left={accent.left}
          right={accent.right}
        />
        {[12, 22, 32].map((z) => {
          const [x1, y1] = pt(60, 94, -30, 28, z);
          const [x2, y2] = pt(60, 94, -8, 28, z);
          return <line key={z} x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK} strokeWidth="1.8" />;
        })}
        <rect
          x="43"
          y="21"
          width="34"
          height="25"
          rx="4"
          fill={SURFACE}
          stroke={INK}
          strokeWidth="2"
        />
        <Package x="50" y="24" width="20" height="19" color={accent.left} strokeWidth="2.2" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 120 128" aria-hidden="true" className="machine">
      <defs>
        <HatchPattern id={hatch} scale={1.15} />
      </defs>
      <path
        d="M12 88 108 118M12 118 108 88"
        stroke={HAIR}
        strokeWidth="1"
        strokeDasharray="3 4"
      />
      <IsoBox ox={60} oy={101} x={-42} y={-42} w={84} d={84} h={9} right={hatchUrl} />
      <IsoBox
        ox={60}
        oy={92}
        x={-30}
        y={-30}
        w={60}
        d={60}
        h={36}
        top={SURFACE}
        left={SIDE}
        right={hatchUrl}
      />
      <IsoBox
        ox={60}
        oy={56}
        x={-30}
        y={-30}
        w={60}
        d={60}
        h={8}
        top={accent.top}
        left={accent.left}
        right={accent.right}
      />
      <rect
        x="40"
        y="22"
        width="40"
        height="30"
        rx="4"
        fill={SURFACE}
        stroke={INK}
        strokeWidth="2"
      />
      <Icon x="48" y="26" width="24" height="22" color={accent.left} strokeWidth="2.2" />
    </svg>
  );
}

export function Robot({ happy = false }: { happy?: boolean }) {
  const uid = useId().replace(/:/g, "");
  const hatch = `rh-${uid}`;
  const hatchUrl = `url(#${hatch})`;
  return (
    <svg className="bot" viewBox="0 0 160 156" aria-hidden="true">
      <defs>
        <HatchPattern id={hatch} scale={1.1} />
      </defs>
      <g stroke={RULER} strokeWidth="0.9" strokeDasharray="3 4" fill="none">
        <path d="M18 108L142 58M18 58L142 108M80 12V148" />
      </g>
      <g stroke={INK} strokeWidth="1.2">
        <path d="M74 18h12m-6-6v12M18 83h10m-5-5v10M132 83h10m-5-5v10" />
      </g>
      <IsoBox ox={80} oy={118} x={-42} y={-42} w={84} d={84} h={9} right={hatchUrl} strokeWidth={1.6} />
      <g className={happy ? "floating" : ""}>
        <IsoBox
          ox={80}
          oy={happy ? 98 : 103}
          x={-30}
          y={-30}
          w={60}
          d={60}
          h={28}
          top={VERMILION}
          left={EMBER}
          right={OXIDE}
          strokeWidth={1.8}
        />
        <IsoBox
          ox={80}
          oy={happy ? 56 : 64}
          x={-36}
          y={-36}
          w={72}
          d={72}
          h={8}
          top={SURFACE}
          left={SIDE}
          right={hatchUrl}
          strokeWidth={1.6}
        />
        <circle cx="80" cy={happy ? 48 : 56} r="4.5" fill={happy ? "#1c6b58" : VERMILION} stroke={INK} strokeWidth="1.5" />
      </g>
    </svg>
  );
}

export function Scene({ arena = false }: { arena?: boolean }) {
  const uid = useId().replace(/:/g, "");
  const hatch = `sh-${uid}`;
  const fine = `sf-${uid}`;
  const hatchUrl = `url(#${hatch})`;
  const fineUrl = `url(#${fine})`;

  if (arena) {
    const node = (u: number, v: number) => (
      <g key={`${u}-${v}`}>
        <IsoBox ox={220} oy={118} x={u - 20} y={v - 20} w={40} d={40} h={8} right={hatchUrl} strokeWidth={1.4} />
        <IsoBox ox={220} oy={110} x={u - 16} y={v - 16} w={32} d={32} h={22} right={hatchUrl} strokeWidth={1.4} />
        <line
          x1={pt(220, 110, u - 9, v + 16, 15)[0]}
          y1={pt(220, 110, u - 9, v + 16, 15)[1]}
          x2={pt(220, 110, u - 1, v + 16, 15)[0]}
          y2={pt(220, 110, u - 1, v + 16, 15)[1]}
          stroke={INK}
          strokeWidth="2.6"
        />
      </g>
    );
    return (
      <div className="scene study-plate">
        <svg viewBox="20 0 400 220" aria-hidden="true">
          <defs>
            <HatchPattern id={hatch} />
            <FineLinesPattern id={fine} />
          </defs>
          <path
            d="M46 48 394 180M46 180 394 48M220 12V208"
            stroke={RULER}
            strokeDasharray="4 5"
            strokeWidth="0.9"
            fill="none"
          />
          <g transform="matrix(1 .38 -1 .38 220 118)" fill="none" stroke={INK}>
            <path d="M-74 -74H74V74H-74Z" strokeDasharray="4 4" strokeWidth="1.2" />
            <path d="M-74 -74V0H74V74M-74 74V0M74 0V-74" strokeWidth="2.8" />
            <circle cx="-74" cy="0" r="5" fill={VERMILION} strokeWidth="1.4" />
            <circle cx="74" cy="0" r="5" fill={VERMILION} strokeWidth="1.4" />
            <circle cx="0" cy="-74" r="3.5" fill={SURFACE} strokeWidth="1.4" />
          </g>
          {node(-74, -74)}
          {node(74, -74)}
          {node(-74, 74)}
          <IsoBox ox={220} oy={118} x={-32} y={-32} w={64} d={64} h={8} right={hatchUrl} strokeWidth={1.4} />
          <IsoBox
            ox={220}
            oy={110}
            x={-24}
            y={-24}
            w={48}
            d={48}
            h={38}
            top={VERMILION}
            left={EMBER}
            right={OXIDE}
            strokeWidth={1.5}
          />
          {node(74, 74)}
        </svg>
        <span className="plate-tag">FIG. 02 / TOPOLOGIA</span>
      </div>
    );
  }

  return (
    <div className="scene study-plate">
      <svg viewBox="20 0 400 232" aria-hidden="true">
        <defs>
          <HatchPattern id={hatch} />
          <FineLinesPattern id={fine} />
        </defs>
        <path
          d="M52 44 388 172M52 172 388 44M210 12V216"
          stroke={RULER}
          strokeDasharray="4 5"
          strokeWidth="0.9"
          fill="none"
        />
        <g stroke={INK} strokeWidth="1.1">
          <path d="M58 46h10m-5-5v10M358 164h10m-5-5v10" />
        </g>
        <IsoBox ox={210} oy={160} x={-72} y={-72} w={144} d={144} h={10} top={PAPER} left={hatchUrl} right={fineUrl} strokeWidth={1.3} />
        <IsoBox ox={210} oy={125} x={-64} y={-64} w={128} d={128} h={9} top={SURFACE} left={SIDE} right={hatchUrl} strokeWidth={1.3} />
        <IsoBox
          ox={210}
          oy={116}
          x={-40}
          y={-40}
          w={80}
          d={80}
          h={28}
          top={VERMILION}
          left={EMBER}
          right={OXIDE}
          strokeWidth={1.4}
        />
        <IsoBox ox={210} oy={66} x={-64} y={-64} w={128} d={128} h={9} top={SURFACE} left={SIDE} right={hatchUrl} strokeWidth={1.3} />
        {[-44, -8, 28].map((u, idx) => (
          <IsoBox
            key={u}
            ox={210}
            oy={57}
            x={u}
            y={-22}
            w={24}
            d={44}
            h={16}
            top={idx === 1 ? VERMILION : SURFACE}
            left={idx === 1 ? EMBER : SIDE}
            right={idx === 1 ? OXIDE : hatchUrl}
            strokeWidth={1.3}
          />
        ))}
        <g fill="none" stroke={OXIDE} strokeWidth="1.2">
          <path d="M250 98h34l14-14h18" />
          <circle cx="250" cy="98" r="3.4" fill={PAPER} />
        </g>
        <text
          x="322"
          y="88"
          fill={OXIDE}
          fontSize="11.5"
          fontWeight="600"
          fontFamily="var(--mono)"
        >
          3/DIA
        </text>
      </svg>
      <span className="plate-tag">FIG. 01 / CAMADAS</span>
    </div>
  );
}
