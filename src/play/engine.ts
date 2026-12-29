import { config } from "../config";
export const failureLimit = config.failureLimit;
export const paths = [
  [0, 135],
  [184, 135],
  [184, 399],
  [398, 399],
  [398, 137],
  [622, 137],
  [622, 359],
  [782, 359],
];
export const pads = [
  [89, 232],
  [280, 170],
  [283, 308],
  [95, 411],
  [302, 489],
  [497, 388],
  [501, 231],
  [506, 56],
  [716, 162],
  [713, 460],
];
export const towers = {
  API: {
    price: 70,
    radius: 156,
    delay: 1.62,
    help: "Atende todos os tipos, um por vez.",
  },
  Cache: {
    price: 60,
    radius: 152,
    delay: 0.28,
    help: "GET rápido após a API atender a primeira leitura. POST invalida.",
  },
  Pedidos: {
    price: 85,
    radius: 163,
    delay: 0.5,
    help: "Microsserviço dedicado a POST.",
  },
  Fila: {
    price: 45,
    radius: 150,
    delay: 0.15,
    help: "Guarda 6 tarefas por nível. Precisa de Worker.",
  },
  Worker: {
    price: 75,
    radius: 144,
    delay: 1.15,
    help: "Processa JOB da fila global ou do caminho.",
  },
};
export type Kind = keyof typeof towers;
export const kinds = Object.keys(towers) as Kind[];
export type RequestType = "GET" | "POST" | "JOB";
export const waves = [
  {
    name: "Catálogo",
    pattern: "GGGG",
    amount: 9,
    interval: 1.18,
    speed: 93,
    tip: "Coloque uma API perto da curva.",
  },
  {
    name: "Produto viral",
    pattern: "GGGGGG",
    amount: 21,
    interval: 0.52,
    speed: 111,
    tip: "Cache acelera leituras repetidas.",
  },
  {
    name: "Compras",
    pattern: "PPGPP",
    amount: 24,
    interval: 0.53,
    speed: 112,
    tip: "Pedidos assume as escritas POST.",
  },
  {
    name: "Envio de recibos",
    pattern: "JJJJG",
    amount: 23,
    interval: 0.52,
    speed: 122,
    tip: "Combine Fila e Worker para os JOBs.",
  },
  {
    name: "Promoção",
    pattern: "GGPJGGJP",
    amount: 36,
    interval: 0.36,
    speed: 142,
    tip: "Distribua o tráfego entre especialistas.",
  },
  {
    name: "Pico de pedidos",
    pattern: "PPPGPJP",
    amount: 40,
    interval: 0.33,
    speed: 148,
    tip: "Amplie o banco para gravar em paralelo.",
  },
  {
    name: "Lote de tarefas",
    pattern: "JJJGJJJP",
    amount: 44,
    interval: 0.32,
    speed: 157,
    tip: "Mais Workers drenam a fila em paralelo.",
  },
  {
    name: "Black Friday",
    pattern: "GPJJGPGPGJ",
    amount: 68,
    interval: 0.225,
    speed: 177,
    tip: "Proteja a última curva com APIs.",
  },
];
export type Tower = {
  kind: Kind;
  level: number;
  cool: number;
  spent: number;
  handled: number;
  queued: number;
};
export type Unit = { id: number; type: RequestType; distance: number };
export type Effect = {
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  age: number;
  type: RequestType;
  status?: 200 | 201 | 202 | 503;
  lost: boolean;
};
export const dbPosition = [292, 66] as const;
type Query = {
  source: number;
  type: "GET" | "POST";
  remaining: number;
  duration: number;
};
export function createDatabase() {
  return {
    level: 1,
    queries: [] as Query[],
    reads: 0,
    writes: 0,
    hits: 0,
    blocked: 0,
  };
}
export type ArenaState = {
  db: ReturnType<typeof createDatabase>;
  mode: "ready" | "running" | "paused" | "lost" | "won";
  wave: number;
  coins: number;
  errors: number;
  served: number;
  spawned: number;
  warm: boolean;
  timer: number;
  clock: number;
  blocks: (Tower | null)[];
  traffic: Unit[];
  effects: Effect[];
  missed: Record<RequestType, number>;
};
export function fresh(): ArenaState {
  return {
    db: createDatabase(),
    mode: "ready",
    wave: 0,
    coins: 145,
    errors: 0,
    served: 0,
    spawned: 0,
    warm: false,
    timer: 0,
    clock: 0,
    blocks: pads.map(() => null),
    traffic: [],
    effects: [],
    missed: { GET: 0, POST: 0, JOB: 0 },
  };
}
export const range = (t: Tower) => towers[t.kind].radius + 12 * (t.level - 1);
export const price = (t: Tower) =>
  Math.ceil(towers[t.kind].price * 0.75 * t.level);
export const refund = (t: Tower) => Math.floor(t.spent * 0.7);
export function build(s: ArenaState, i: number, kind: Kind) {
  const cost = towers[kind].price;
  if (kind !== "API" && !s.blocks.some((t) => t?.kind === "API")) return;
  if (!pads[i] || s.blocks[i] || s.coins < cost) return;
  s.coins -= cost;
  s.blocks[i] = { kind, level: 1, cool: 0, spent: cost, handled: 0, queued: 0 };
}
export function upgrade(s: ArenaState, i: number) {
  const t = s.blocks[i];
  if (!t || t.level >= 3 || s.coins < price(t)) return;
  s.coins -= price(t);
  t.spent += price(t);
  t.level++;
}
export const dbPrice = (s: ArenaState) =>
  config.database.prices[s.db.level - 1] ?? null;
export function scaleDatabase(s: ArenaState) {
  const cost = dbPrice(s);
  if (
    cost === null ||
    s.coins < cost ||
    !s.blocks.some((t) => t?.kind === "API")
  )
    return;
  s.coins -= cost;
  s.db.level++;
  s.db.blocked = 0;
}
export function sell(s: ArenaState, i: number) {
  const t = s.blocks[i];
  if (
    !t ||
    s.db.queries.some((q) => q.source === i) ||
    (t.kind === "API" &&
      s.blocks.filter((b) => b?.kind === "API").length === 1) ||
    t.queued ||
    (t.kind === "Worker" &&
      waiting(s) &&
      s.blocks.filter((b) => b?.kind === "Worker").length === 1)
  )
    return;
  s.coins += refund(t);
  s.blocks[i] = null;
}
export function start(s: ArenaState) {
  if (s.mode !== "ready" || !s.blocks.some((t) => t?.kind === "API")) return;
  s.mode = "running";
  s.spawned = 0;
  s.timer = 0;
  s.warm = false;
}
const lengths = paths
  .slice(1)
  .map(([x, y], i) => Math.hypot(x - paths[i][0], y - paths[i][1]));
const end = lengths.reduce((a, b) => a + b, 0);
export function position(distance: number) {
  for (let i = 0; i < lengths.length; i++) {
    if (distance <= lengths[i])
      return {
        x:
          paths[i][0] +
          ((paths[i + 1][0] - paths[i][0]) * distance) / lengths[i],
        y:
          paths[i][1] +
          ((paths[i + 1][1] - paths[i][1]) * distance) / lengths[i],
      };
    distance -= lengths[i];
  }
  return { x: 782, y: 359 };
}
export function waiting(s: ArenaState) {
  return s.blocks.reduce((n, t) => n + (t?.queued ?? 0), 0);
}
function eligible(s: ArenaState, t: Tower, r: Unit) {
  switch (t.kind) {
    case "API":
      return true;
    case "Cache":
      return r.type === "GET" && s.warm;
    case "Pedidos":
      return r.type === "POST";
    case "Fila":
      return (
        r.type === "JOB" &&
        t.queued < 6 * t.level &&
        s.blocks.some((b) => b?.kind === "Worker")
      );
    case "Worker":
      return r.type === "JOB";
  }
}
function serve(s: ArenaState, t: Tower, type: RequestType) {
  s.served++;
  s.coins += 1;
  t.handled++;
  if (type !== "JOB") s.warm = type === "GET";
}
function processQueries(s: ArenaState, dt: number) {
  const db = s.db;
  db.blocked = Math.max(0, db.blocked - dt);
  db.queries = db.queries.filter((q) => {
    q.remaining -= dt;
    if (q.remaining > 0) return true;
    const tower = s.blocks[q.source];
    if (!tower) throw new Error("Consulta sem serviço");
    if (q.type === "GET") db.reads++;
    else db.writes++;
    serve(s, tower, q.type);
    const [tx, ty] = pads[q.source];
    s.effects.push({
      sx: dbPosition[0],
      sy: dbPosition[1],
      tx,
      ty,
      type: q.type,
      age: 0,
      lost: false,
      status: q.type === "GET" ? 200 : 201,
    });
    return false;
  });
}
export function step(s: ArenaState, dt: number) {
  if (s.mode !== "running") return;
  s.clock += dt;
  const wave = waves[s.wave];
  s.timer -= dt;
  if (s.timer <= 0 && s.spawned < wave.amount) {
    const tag = wave.pattern[s.spawned % wave.pattern.length];
    s.traffic.push({
      distance: 0,
      id: s.spawned++,
      type: tag === "G" ? "GET" : tag === "P" ? "POST" : "JOB",
    });
    s.timer += wave.interval;
  }
  s.effects = s.effects.filter((e) => (e.age += dt) < (e.lost ? 1 : 0.64));
  processQueries(s, dt);
  for (const r of s.traffic) r.distance += dt * wave.speed;
  for (const kind of ["Worker", "Cache", "Pedidos", "Fila", "API"] as const) {
    s.blocks.forEach((t, i) => {
      if (!t || t.kind !== kind) return;
      t.cool = Math.max(0, t.cool - dt);
      if (t.cool > 0) return;
      const [tx, ty] = pads[i];
      const delay = towers[kind].delay / Math.pow(1.65, t.level - 1);
      if (kind === "Worker") {
        const source = s.blocks.findIndex((b) => b && b.queued > 0);
        const queue = s.blocks[source];
        if (queue) {
          queue.queued--;
          t.cool = delay;
          serve(s, t, "JOB");
          s.effects.push({
            sx: pads[source][0],
            sy: pads[source][1],
            tx,
            ty,
            type: "JOB",
            age: 0,
            lost: false,
          });
          return;
        }
      }
      const index = s.traffic.findIndex((r) => {
        if (!eligible(s, t, r)) return false;
        const p = position(r.distance);
        if (Math.hypot(p.x - tx, p.y - ty) > range(t)) return false;
        if (
          r.type !== "JOB" &&
          kind !== "Cache" &&
          s.db.queries.length >= s.db.level
        ) {
          s.db.blocked = config.database.alertSeconds;
          return false;
        }
        return true;
      });
      if (index < 0) return;
      const [r] = s.traffic.splice(index, 1);
      const { x: sx, y: sy } = position(r.distance);
      if (r.type !== "JOB" && kind !== "Cache") {
        const duration =
          r.type === "GET"
            ? config.database.readSeconds
            : config.database.writeSeconds;
        s.db.queries.push({
          source: i,
          type: r.type,
          duration,
          remaining: duration,
        });
        t.cool = Math.max(duration, delay);
        s.effects.push({ sx, sy, tx, ty, age: 0, type: r.type, lost: false });
        return;
      }
      if (kind === "Cache") s.db.hits++;
      s.effects.push({
        sx,
        sy,
        tx,
        ty,
        age: 0,
        type: r.type,
        lost: false,
        status: r.type === "GET" ? 200 : 202,
      });
      t.cool = delay * (kind === "API" && r.type === "JOB" ? 1.9 : 1);
      if (kind === "Fila") {
        t.queued++;
        t.handled++;
      } else serve(s, t, r.type);
    });
  }
  while (s.traffic.length && s.traffic[0].distance >= end) {
    const r = s.traffic.shift();
    if (!r) break;
    s.missed[r.type]++;
    s.errors++;
    s.effects.push({
      sx: 771,
      sy: 359,
      tx: 771,
      ty: 359,
      age: 0,
      type: r.type,
      lost: true,
      status: 503,
    });
    if (s.errors >= failureLimit) {
      s.mode = "lost";
      return;
    }
  }
  if (
    s.spawned === wave.amount &&
    !s.traffic.length &&
    !waiting(s) &&
    !s.db.queries.length
  ) {
    s.db.blocked = 0;
    if (s.wave === waves.length - 1) s.mode = "won";
    else {
      s.wave++;
      s.coins += 48;
      s.mode = "ready";
      s.spawned = 0;
      s.effects = [];
      s.blocks.forEach((t) => {
        if (t) t.cool = 0;
      });
    }
  }
}
