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
    help: "Serve arquivos locais e consulta o BD para produtos e saldo.",
  },
  Cache: {
    price: 60,
    radius: 152,
    delay: 0.28,
    help: "Guarda A e B separadamente por 8 s. Cada pedido invalida o produto afetado.",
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
    pattern: "DSASBS",
    amount: 9,
    interval: 1.18,
    speed: 93,
    tip: "A API entrega arquivos sem usar o banco.",
  },
  {
    name: "Produto viral",
    pattern: "AAAAABAAAAAS",
    amount: 21,
    interval: 0.52,
    speed: 111,
    tip: "Use cache para repetir A e B sem consultar o BD.",
  },
  {
    name: "Compras",
    pattern: "PPDPP",
    amount: 24,
    interval: 0.53,
    speed: 112,
    tip: "Pedidos grava no BD. Saldo exige leitura atual.",
  },
  {
    name: "Envio de recibos",
    pattern: "JJJJS",
    amount: 23,
    interval: 0.52,
    speed: 122,
    tip: "Combine Fila e Worker para os JOBs.",
  },
  {
    name: "Promoção",
    pattern: "ABPJADJP",
    amount: 36,
    interval: 0.36,
    speed: 142,
    tip: "Distribua o tráfego entre especialistas.",
  },
  {
    name: "Pico de pedidos",
    pattern: "PPPSPJP",
    amount: 40,
    interval: 0.33,
    speed: 148,
    tip: "Amplie o banco para gravar em paralelo.",
  },
  {
    name: "Lote de tarefas",
    pattern: "JJJDJJJP",
    amount: 44,
    interval: 0.32,
    speed: 157,
    tip: "Mais Workers drenam a fila em paralelo.",
  },
  {
    name: "Black Friday",
    pattern: "APJJBPDPSJ",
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
export type Resource = "file" | "balance" | "A" | "B";
export type Unit = {
  id: number;
  type: RequestType;
  distance: number;
  resource?: Resource;
};
type Product = "A" | "B";
export function product(resource?: Resource): Product | undefined {
  if (resource === "file" || resource === "balance") return undefined;
  return resource ?? "A";
}
function newEntry() {
  return { expires: 0, revision: 0 };
}
export function createReads() {
  return {
    entries: { A: newEntry(), B: newEntry() },
    files: 0,
    balances: 0,
    waits: 0,
    timeouts: 0,
    pending: [] as { source: number; resource: Resource; until: number }[],
  };
}
export function cached(s: ArenaState, key: Product) {
  return s.reads.entries[key].expires > s.clock;
}
export function restoreReads(s: ArenaState & { warm?: boolean }) {
  if (!s.reads) {
    s.reads = createReads();
    if (s.warm) s.reads.entries.A.expires = s.clock + config.reads.ttl;
  }
  delete s.warm;
}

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
  resource?: Resource;
  revision?: number;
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
  reads: ReturnType<typeof createReads>;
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
    reads: createReads(),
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
    s.reads.pending.some((q) => q.source === i) ||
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
  if (t.kind === "Cache" && !s.blocks.some((b) => b?.kind === "Cache")) {
    for (const entry of Object.values(s.reads.entries)) entry.expires = 0;
  }
}
export function start(s: ArenaState) {
  if (s.mode !== "ready" || !s.blocks.some((t) => t?.kind === "API")) return;
  s.mode = "running";
  s.spawned = 0;
  s.timer = 0;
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
    case "Cache": {
      const key = product(r.resource);
      return r.type === "GET" && key !== undefined && cached(s, key);
    }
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
function serve(s: ArenaState, t: Tower) {
  s.served++;
  s.coins += 1;
  t.handled++;
}
function reject(s: ArenaState, type: RequestType, x: number, y: number) {
  s.missed[type]++;
  s.errors++;
  s.effects.push({
    sx: x,
    sy: y,
    tx: x,
    ty: y,
    age: 0,
    type,
    lost: true,
    status: 503,
  });
  if (s.errors >= failureLimit) s.mode = "lost";
}
function query(
  s: ArenaState,
  source: number,
  type: "GET" | "POST",
  resource: Resource,
) {
  const duration =
    type === "GET" ? config.database.readSeconds : config.database.writeSeconds;
  const key = product(resource);
  s.db.queries.push({
    source,
    type,
    resource,
    revision: key ? s.reads.entries[key].revision : undefined,
    duration,
    remaining: duration,
  });
}
function processQueries(s: ArenaState, dt: number) {
  const db = s.db;
  db.blocked = Math.max(0, db.blocked - dt);
  db.queries = db.queries.filter((q) => {
    q.remaining -= dt;
    if (q.remaining > 0) return true;
    const tower = s.blocks[q.source];
    if (!tower) throw new Error("Consulta sem serviço");
    const key = product(q.resource);
    if (q.type === "GET") {
      db.reads++;
      if (q.resource === "balance") s.reads.balances++;
      if (key && s.blocks.some((b) => b?.kind === "Cache")) {
        const entry = s.reads.entries[key];
        // An older read must not repopulate a product after a concurrent write.
        if (entry.revision === (q.revision ?? 0))
          entry.expires = s.clock + config.reads.ttl;
      }
    } else {
      db.writes++;
      if (key) {
        const entry = s.reads.entries[key];
        entry.revision++;
        entry.expires = 0;
      }
    }
    serve(s, tower);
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
  const pending = s.reads.pending;
  while (pending.length) {
    const first = pending[0];
    if (first.until <= s.clock) {
      pending.shift();
      s.reads.timeouts++;
      reject(s, "GET", pads[first.source][0], pads[first.source][1]);
      if (s.mode === "lost") return;
    } else if (db.queries.length < db.level) {
      pending.shift();
      query(s, first.source, "GET", first.resource);
    } else break;
  }
}
export function step(s: ArenaState, dt: number) {
  if (s.mode !== "running") return;
  s.clock += dt;
  const wave = waves[s.wave];
  s.timer -= dt;
  if (s.timer <= 0 && s.spawned < wave.amount) {
    const tag = wave.pattern[s.spawned % wave.pattern.length];
    const id = s.spawned++;
    s.traffic.push({
      distance: 0,
      id,
      type: tag === "P" ? "POST" : tag === "J" ? "JOB" : "GET",
      resource:
        tag === "S"
          ? "file"
          : tag === "D"
            ? "balance"
            : tag === "B"
              ? "B"
              : tag === "P"
                ? id % 2
                  ? "B"
                  : "A"
                : tag === "J"
                  ? undefined
                  : "A",
    });
    s.timer += wave.interval;
  }
  s.effects = s.effects.filter((e) => (e.age += dt) < (e.lost ? 1 : 0.64));
  processQueries(s, dt);
  if (s.mode !== "running") return;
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
          serve(s, t);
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
          r.resource !== "file" &&
          kind !== "Cache" &&
          s.db.queries.length >= s.db.level
        ) {
          s.db.blocked = config.database.alertSeconds;
          return (
            r.type === "GET" &&
            s.reads.pending.length < config.reads.waitingSlots
          );
        }
        return true;
      });
      if (index < 0) return;
      const [r] = s.traffic.splice(index, 1);
      const { x: sx, y: sy } = position(r.distance);
      if (r.type !== "JOB" && kind !== "Cache" && r.resource !== "file") {
        if (s.db.queries.length >= s.db.level) {
          s.reads.pending.push({
            source: i,
            resource: r.resource ?? "A",
            until: s.clock + config.reads.maxWait,
          });
          s.reads.waits++;
        } else query(s, i, r.type, r.resource ?? "A");
        t.cool = Math.max(
          r.type === "GET"
            ? config.database.readSeconds
            : config.database.writeSeconds,
          delay,
        );
        s.effects.push({ sx, sy, tx, ty, age: 0, type: r.type, lost: false });
        return;
      }
      if (kind === "Cache") s.db.hits++;
      if (r.resource === "file") s.reads.files++;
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
      t.cool =
        r.resource === "file"
          ? config.reads.staticDelay
          : delay * (kind === "API" && r.type === "JOB" ? 1.9 : 1);
      if (kind === "Fila") {
        t.queued++;
        t.handled++;
      } else serve(s, t);
    });
  }
  while (s.traffic.length && s.traffic[0].distance >= end) {
    const r = s.traffic.shift();
    if (!r) break;
    reject(s, r.type, 771, 359);
    if (s.mode !== "running") return;
  }
  if (
    s.spawned === wave.amount &&
    !s.traffic.length &&
    !waiting(s) &&
    !s.db.queries.length &&
    !s.reads.pending.length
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
