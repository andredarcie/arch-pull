import { useState } from "react";
import {
  Layers,
  Database,
  Server,
  CodeXml,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const layers = [
  {
    title: "API Gateway",
    icon: CodeXml,
    info: "Recebe as requisições e escolhe o serviço de destino.",
  },
  {
    title: "Serviços",
    icon: Server,
    info: "Executam as regras de negócio e coordenam as operações.",
  },
  {
    title: "Banco de dados",
    icon: Database,
    info: "Mantém os registros mesmo depois de uma reinicialização.",
  },
];

export function Stack() {
  const [active, setActive] = useState(0);
  const [details, show] = useState(false);
  function select(i: number) {
    setActive((i + layers.length) % layers.length);
    show(true);
  }
  const top =
    "M -154 -7 L -13 -83 Q 0 -90 13 -83 L 154 -7 Q 167 0 154 7 L 13 83 Q 0 90 -13 83 L -154 7 Q -167 0 -154 -7Z";
  return (
    <div className="ap-stack">
      <svg
        viewBox="0 0 600 490"
        aria-label="Diagrama interativo de arquitetura em três camadas"
        role="img"
      >
        <defs>
          <linearGradient id="face">
            <stop stopColor="#102abc" />
            <stop offset=".49" stopColor="#325aff" />
            <stop offset=".51" stopColor="#0f26a2" />
            <stop offset="1" stopColor="#284dff" />
          </linearGradient>
          <linearGradient id="blue" x2="1" y2="1">
            <stop stopColor="#769eff" />
            <stop offset=".5" stopColor="#355fff" />
            <stop offset="1" stopColor="#1530dc" />
          </linearGradient>
          <linearGradient id="white" x2="0.6" y2="1">
            <stop stopColor="#d9e3ff" />
            <stop offset="1" stopColor="#fafcff" />
          </linearGradient>
          <linearGradient id="edge">
            <stop stopColor="#edf3ff" />
            <stop offset=".49" stopColor="#bdccff" />
            <stop offset=".51" stopColor="#91a9fb" />
            <stop offset="1" stopColor="#e3edff" />
          </linearGradient>
          <pattern
            id="iso"
            width="64"
            height="34"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M0 17 32 0 64 17 32 34Z"
              fill="none"
              stroke="#6384e7"
              strokeWidth=".6"
              opacity=".38"
            />
          </pattern>
          <filter id="blur" x="-50%" width="200%" height="200%" y="-50%">
            <feGaussianBlur stdDeviation="14" />
          </filter>
        </defs>
        <g transform="translate(300 0)">
          <path
            d="M-292 283 0 126 292 283 0 440Z"
            fill="url(#iso)"
            opacity=".55"
          />
          {[-1, 1].map((s) => (
            <g key={s} transform={`scale(${s} 1)`} fill="none" stroke="#96aefd">
              {[0, 1, 2].map((i) => (
                <g key={i} transform={`translate(${-i * 20} ${i * 11})`}>
                  <path d="M114 315 190 356 250 324" />
                  <circle cx="250" cy="324" r="3" fill="#456afe" />
                </g>
              ))}
              <path d="M100 238 219 174 219 121" strokeDasharray="4 5" />
              <circle cx="219" cy="121" r="4" />
              <path d="M124 253 258 181" />
              <circle cx="258" cy="181" r="3" fill="#4366fc" />
              <path d="M92 292 92 88" strokeDasharray="3 4" />
            </g>
          ))}
          <path
            d={top}
            transform="translate(0 377)"
            filter="url(#blur)"
            fill="#2c52ee"
            opacity=".32"
          />
          {[2, 1, 0].map((i) => {
            const selected = i === active;
            const Icon = layers[i].icon;
            return (
              <g
                key={i}
                className="ap-slab"
                style={{
                  transform: `translateY(${135 + i * 100 - (selected ? 10 : 0)}px)`,
                }}
                onClick={() => select(i)}
              >
                <path
                  d="M-160 0V24Q-160 28 -154 31L-13 107Q0 114 13 107L154 31Q160 28 160 24V0Z"
                  fill={selected ? "url(#face)" : "url(#edge)"}
                  stroke={selected ? "#203ad9" : "#839fea"}
                />
                <path
                  d="M-160 18 -12 98Q0 105 12 98L160 18"
                  fill="none"
                  stroke="#fff"
                  opacity=".6"
                />
                <path
                  d={top}
                  fill={selected ? "url(#blue)" : "url(#white)"}
                  stroke={selected ? "#1c43ef" : "#8da8f9"}
                  strokeWidth="1.4"
                />
                <path
                  d={top}
                  fill="none"
                  stroke="white"
                  opacity=".72"
                  transform="scale(.975)"
                />
                <path d={top} fill="url(#iso)" opacity=".48" />
                {[0.84, 0.65].map((n) => (
                  <path
                    key={n}
                    d={top}
                    fill="none"
                    stroke={selected ? "white" : "#9bb0ff"}
                    opacity=".55"
                    transform={`scale(${n})`}
                    strokeDasharray={n === 0.65 ? "4 4" : undefined}
                  />
                ))}
                <g transform="matrix(.95 .51 -.95 .51 0 0)">
                  <rect
                    x="-42"
                    y="-42"
                    width="84"
                    height="84"
                    rx="15"
                    stroke={selected ? "white" : "#527aff"}
                    strokeWidth="2"
                    fill={selected ? "#345dff" : "#eef3ff"}
                  />
                  <Icon
                    x="-28"
                    y="-28"
                    width="56"
                    height="56"
                    color={selected ? "white" : "#416aff"}
                    strokeWidth={2.4}
                  />
                </g>
                {[0, 1, 2].map((n) => (
                  <circle
                    key={n}
                    cx={-137 + n * 10}
                    cy={29 + n * 5.3}
                    r="2.6"
                    fill={selected ? "white" : "#3155fa"}
                  />
                ))}
                {Array.from({ length: 14 }, (_, j) => (
                  <path
                    key={j}
                    d={`M${70 + j * 5} ${60 - j * 2.7}v8`}
                    stroke={selected ? "#9ab8ff" : "#6789e3"}
                    strokeWidth="2"
                  />
                ))}
              </g>
            );
          })}
        </g>
        {layers.map(({ title }, i) => {
          const left = i === 1;
          return (
            <g
              key={title}
              className="ap-call"
              onClick={() => select(i)}
              transform={`translate(${left ? 185 : 415},${140 + i * 101})`}
            >
              <path
                d={left ? "M0 0H-39L-66-27H-150" : "M0 0H37L64-27H158"}
                stroke="#5475d6"
                fill="none"
              />
              <circle r="5" fill="#315bff" stroke="white" strokeWidth="2" />
              <text
                x={left ? -150 : 158}
                y="-36"
                textAnchor={left ? "start" : "end"}
                fill={active === i ? "#2248e7" : "#48587a"}
                fontSize="14"
              >
                {title}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="ap-controls">
        <button aria-label="Camada anterior" onClick={() => select(active - 1)}>
          <ChevronLeft />
        </button>
        <button className="ap-caption" onClick={() => show(!details)}>
          <Layers size={15} /> 0{active + 1} / 03 · {layers[active].title}
        </button>
        <button aria-label="Próxima camada" onClick={() => select(active + 1)}>
          <ChevronRight />
        </button>
      </div>
      {details && (
        <button className="ap-tip" onClick={() => show(false)}>
          {layers[active].info} ×
        </button>
      )}
    </div>
  );
}
