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
  Star,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

const blue = ["#54c8ff", "#148cf5", "#1251b2"];
const mint = ["#78f4c9", "#11b78c", "#04726b"];
const purple = ["#d4afff", "#965aea", "#5832ac"];
const gold = ["#ffdf71", "#ff9c29", "#ba5915"];
const pink = ["#ffa6b2", "#fa5575", "#bf2759"];
const parts: Record<string, [string[], LucideIcon]> = {
  API: [blue, CodeXml],
  Cache: [gold, Zap],
  Fila: [purple, Layers3],
  Worker: [mint, Package],
  Pedidos: [pink, Package],
  Banco: [purple, Database],
  CDN: [blue, Cloud],
  Índice: [gold, Search],
  Balanceador: [mint, Shuffle],
  Gateway: [purple, ShieldCheck],
  Token: [gold, KeyRound],
  Timeout: [pink, Clock3],
  Eventos: [purple, Radio],
  Métricas: [blue, ChartNoAxesColumn],
  Email: [pink, Mail],
  Réplica: [mint, Database],
  DNS: [mint, Network],
};
export function Machine({ name }: { name: string }) {
  if (name === "Banco")
    return (
      <svg className="machine" viewBox="0 0 120 128" aria-hidden="true">
        <ellipse cx="60" cy="110" rx="49" ry="12" fill="#14286942" />
        {[70, 42, 14].map((y) => (
          <g key={y} transform={`translate(0 ${y})`}>
            <path d="M15 8v20a45 16 0 0 0 90 0V8Z" fill="#432183" />
            <path d="M15 8v14a45 16 0 0 0 90 0V8Z" fill="#8651db" />
            <path d="M23 10v20l13 5V14Z" fill="#ad79fc" />
            <ellipse cx="60" cy="9" rx="45" ry="16" fill="#d5b4ff" />
            <ellipse cx="60" cy="8" rx="35" ry="11" fill="#ab72fe" />
            <circle cx="86" cy="26" r="4" fill="#86ffea" />
          </g>
        ))}
      </svg>
    );
  const [[light, color, dark], Icon] = parts[name] ?? parts.API;
  return (
    <svg viewBox="0 0 120 128" aria-hidden="true" className="machine">
      <ellipse cx="60" cy="111" rx="52" ry="13" fill="#123b77" opacity=".18" />
      <path d="M10 91 27 76H94L110 91V106L94 117H26L10 106Z" fill="#233976" />
      <path d="M10 91 27 76H94L110 91 94 104H26Z" fill="#607eb9" />
      <path d="M26 105H94" stroke={light} strokeWidth="5" />
      {[79, 58].map((y) => (
        <g key={y} transform={`translate(0 ${y})`}>
          <rect x="23" width="74" height="22" rx="7" fill={dark} />
          <rect x="23" width="58" height="18" rx="6" fill={color} />
          <path
            d="M32 9H54"
            stroke="#1f3769"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <circle cx="69" cy="9" r="4" fill="#e2ff79" />
        </g>
      ))}
      <path d="M26 19 46 8H90L103 21V53L87 67H22Z" fill={dark} />
      <rect x="14" y="14" width="81" height="52" rx="14" fill={color} />
      <path
        d="M15 27Q15 15 28 14L43 6H86Q95 6 99 15L92 23Q89 19 78 19H26Z"
        fill={light}
      />
      <rect x="23" y="22" width="62" height="37" rx="10" fill="#152957" />
      <Icon
        x="38"
        y="24"
        width="33"
        height="33"
        color={light}
        strokeWidth="2.8"
      />
      <path
        d="M29 16H58"
        stroke="white"
        opacity=".65"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Robot({ happy = false }: { happy?: boolean }) {
  return (
    <svg className="bot" viewBox="0 0 220 210" aria-hidden="true">
      <ellipse cx="106" cy="191" rx="67" ry="10" fill="#18539b" opacity=".18" />
      <g className="floating">
        <path
          d="M87 162 72 181M133 162 146 181"
          stroke="#184487"
          strokeWidth="18"
        />
        <path
          d="M55 181Q77 164 87 184M133 184Q146 166 165 181"
          fill="none"
          stroke="#138ff8"
          strokeWidth="18"
          strokeLinecap="round"
        />
        <path
          d="M69 123Q43 131 38 154M148 125Q180 134 191 100"
          stroke="#2352a0"
          strokeWidth="17"
          fill="none"
        />
        <circle cx="38" cy="155" r="16" fill="#1685ee" />
        <path
          d="M187 106 179 92M188 103 190 83M191 103 201 87"
          stroke="#1685ee"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <circle cx="190" cy="105" r="14" fill="#1685ee" />
        <rect x="63" y="100" width="92" height="72" rx="32" fill="#1265c8" />
        <rect x="70" y="98" width="78" height="66" rx="29" fill="#f6fcff" />
        <path
          d="M94 133 110 125 126 133 110 141ZM95 143 110 151 125 143"
          fill="none"
          stroke="#168df5"
          strokeWidth="6"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <g transform="rotate(-7 110 75)">
          <path d="M110 38V13" stroke="#194687" strokeWidth="8" />
          <circle cx="110" cy="13" r="11" fill="#ffb820" />
          <circle cx="107" cy="10" r="4" fill="#fff4a2" />
          <rect x="28" y="50" width="164" height="47" rx="17" fill="#1574d8" />
          <rect x="40" y="27" width="140" height="95" rx="39" fill="#219bff" />
          <rect x="41" y="24" width="138" height="90" rx="38" fill="#fff" />
          <rect x="52" y="36" width="116" height="68" rx="29" fill="#102e69" />
          <path
            d="M64 57Q68 44 86 44H115"
            fill="none"
            stroke="#284e90"
            strokeWidth="6"
            strokeLinecap="round"
          />
          {happy ? (
            <path
              d="M72 73q9-18 18 0M130 73q9-18 18 0"
              stroke="#70f8ff"
              fill="none"
              strokeWidth="7"
              strokeLinecap="round"
            />
          ) : (
            [81, 139].map((x) => (
              <rect
                key={x}
                x={x - 7}
                y="54"
                width="14"
                height="24"
                rx="7"
                fill="#63f6ff"
              />
            ))
          )}
          <path
            d="M99 79Q110 96 121 79"
            fill="#ff8696"
            stroke="#fff"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M69 84H79M140 84H150"
            stroke="#ff96ae"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </g>
      </g>
    </svg>
  );
}

function Sky({ night }: { night: boolean }) {
  return (
    <svg
      viewBox="0 0 420 210"
      preserveAspectRatio="xMidYMax slice"
      className="sky"
    >
      {night ? (
        <>
          <circle cx="340" cy="54" r="30" fill="#8f9dff" />
          <circle cx="328" cy="44" r="29" fill="#4946bb" />
          {Array.from({ length: 22 }, (_, i) => (
            <circle
              key={i}
              cx={(i * 73) % 420}
              cy={(i * 41) % 145}
              r={1 + (i % 2)}
              fill="white"
              opacity=".65"
            />
          ))}
          {Array.from({ length: 14 }, (_, i) => (
            <g
              key={i}
              transform={`translate(${i * 32} ${84 + ((i * 29) % 67)})`}
            >
              <rect
                width="29"
                height="130"
                rx="4"
                fill={i % 2 ? "#27268b" : "#312e9d"}
              />
              <path
                d="M8 9v48M20 9v48"
                stroke="#8694ff"
                strokeDasharray="5 6"
                strokeWidth="5"
              />
            </g>
          ))}
          <path d="M0 167 210 136 420 167V210H0Z" fill="#212472" />
          <path
            d="M0 188 420 188M50 210 160 146M370 210 260 146"
            stroke="#4546b6"
            strokeWidth="3"
          />
        </>
      ) : (
        <>
          <circle cx="82" cy="65" r="39" fill="#fff3ac" />
          <circle cx="82" cy="65" r="32" fill="#ffda51" />
          {[
            [15, 83],
            [280, 64],
            [326, 107],
          ].map(([x, y]) => (
            <path
              key={x}
              transform={`translate(${x} ${y})`}
              d="M0 20Q-3 3 21 6C28-20 62-21 72 5Q102 0 104 20Z"
              fill="white"
              opacity=".87"
            />
          ))}
          <path
            d="M0 155 84 110 141 154 276 125 420 147V210H0"
            fill="#7ddcf6"
          />
          <path
            d="M0 179Q65 111 170 171Q300 107 420 146V210H0"
            fill="#56cbb6"
          />
          <path
            d="M0 166Q77 138 177 176Q334 152 420 174V210H0"
            fill="#99e577"
          />
          <path d="M0 194Q172 166 420 187V210H0" fill="#78d661" />
        </>
      )}
    </svg>
  );
}
export function Scene({ arena = false }: { arena?: boolean }) {
  return (
    <div className={arena ? "scene night" : "scene"}>
      <Sky night={arena} />
      {arena ? (
        <>
          <div className="mainTower">
            <Machine name="API" />
          </div>
          <div className="miniTower">
            <Machine name="Cache" />
          </div>
          <svg className="beam" viewBox="0 0 420 210">
            <path
              d="M213 85 322 144"
              stroke="#33e9ff"
              strokeWidth="12"
              strokeLinecap="round"
            />
            <path d="M213 85 322 144" stroke="white" strokeWidth="5" />
          </svg>
          <div className="badbot">GET</div>
          <div className="badbot post">POST</div>
        </>
      ) : (
        <>
          <Robot />
          <Star className="spark s1" />
          <Star className="spark s2" />
        </>
      )}
    </div>
  );
}
