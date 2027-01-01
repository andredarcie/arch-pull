import {
  dbPosition,
  paths,
  position,
  pads,
  range,
  type ArenaState,
  type RequestType,
  type Resource,
  type HttpMethod,
  type Mutation,
} from "./engine";

type Pen = CanvasRenderingContext2D;

const PAPER = "#f4f4ef";
const SURFACE = "#fefefc";
const SIDE = "#e6e7e1";
const LINE = "#d3d5d0";
const GRID = "#e5e6e0";
const HAIR = "#c0c4bf";
const RULER = "#999e99";
const INK = "#191b1b";
const VERMILION = "#ff5825";
const OXIDE = "#c5390b";
const PINE = "#1c6b58";
const OCHRE = "#c97a16";
const BLUEPRINT = "#1d5b8c";
const SLATE = "#53447a";
const CRIMSON = "#b8252a";
const MONO = '"IBM Plex Mono", "SFMono-Regular", Consolas, monospace';

function circle(c: Pen, x: number, y: number, r: number, color: string) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}

function rect(
  c: Pen,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  color: string,
) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = color;
  c.fill();
}

function crosshair(c: Pen, x: number, y: number, size = 6, color = INK) {
  c.save();
  c.strokeStyle = color;
  c.lineWidth = 1.2;
  c.beginPath();
  c.moveTo(x - size, y);
  c.lineTo(x + size, y);
  c.moveTo(x, y - size);
  c.lineTo(x, y + size);
  c.stroke();
  c.restore();
}

export function landscape(c: Pen) {
  // Uncoated warm drafting paper
  c.fillStyle = PAPER;
  c.fillRect(0, 0, 800, 540);

  // Subtle major engineering gridlines (80px)
  c.strokeStyle = GRID;
  c.lineWidth = 1;
  c.beginPath();
  for (let x = 80; x < 800; x += 80) {
    c.moveTo(x + 0.5, 14);
    c.lineTo(x + 0.5, 526);
  }
  for (let y = 80; y < 540; y += 80) {
    c.moveTo(14, y + 0.5);
    c.lineTo(786, y + 0.5);
  }
  c.stroke();

  // Signature dot-matrix grid (20px)
  c.fillStyle = HAIR;
  for (let x = 20; x < 800; x += 20) {
    for (let y = 20; y < 540; y += 20) {
      c.fillRect(x - 0.6, y - 0.6, 1.3, 1.3);
    }
  }

  // Drafting sheet border & corner registration marks
  c.strokeStyle = LINE;
  c.lineWidth = 1;
  c.strokeRect(14.5, 14.5, 771, 511);
  for (const [x, y] of [
    [14, 14],
    [786, 14],
    [14, 526],
    [786, 526],
    [400, 14],
    [400, 526],
  ]) {
    crosshair(c, x, y, 5, INK);
  }

  // Subtle dashed construction guides anchoring the DB and pad alignment
  c.save();
  c.strokeStyle = HAIR;
  c.lineWidth = 1;
  c.setLineDash([3, 5]);
  c.beginPath();
  c.moveTo(dbPosition[0], 14);
  c.lineTo(dbPosition[0], 135);
  c.moveTo(14, dbPosition[1]);
  c.lineTo(440, dbPosition[1]);
  c.stroke();
  c.restore();

  // Blueprint corner caption
  c.save();
  c.font = `600 12.5px ${MONO}`;
  c.fillStyle = RULER;
  c.textAlign = "left";
  c.textBaseline = "bottom";
  c.fillText("FIG. 03 / TOPOLOGIA HTTP", 26, 517);
  c.restore();

  // Schematic request conduit (double-rail architectural bus)
  c.save();
  c.lineJoin = "round";
  c.lineCap = "round";
  for (const [w, color] of [
    [64, SIDE],
    [54, INK],
    [50, SURFACE],
  ] as const) {
    c.beginPath();
    paths.forEach(([x, y]) => c.lineTo(x, y));
    c.strokeStyle = color;
    c.lineWidth = w;
    c.stroke();
  }
  c.setLineDash([6, 10]);
  c.strokeStyle = HAIR;
  c.lineWidth = 1.6;
  c.beginPath();
  paths.forEach(([x, y]) => c.lineTo(x, y));
  c.stroke();
  c.restore();

  // Directional chevrons centered along each bus segment
  const arrows: [number, number, number][] = [
    [92, 135, 0],
    [184, 267, Math.PI / 2],
    [291, 399, 0],
    [398, 268, -Math.PI / 2],
    [510, 137, 0],
    [622, 248, Math.PI / 2],
    [702, 359, 0],
  ];
  for (const [x, y, angle] of arrows) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.strokeStyle = RULER;
    c.lineWidth = 2.4;
    c.lineCap = "round";
    c.lineJoin = "round";
    c.beginPath();
    c.moveTo(-4, -7);
    c.lineTo(4, 0);
    c.lineTo(-4, 7);
    c.stroke();
    c.restore();
  }

  // Ingress terminal [0, 135] & Overflow sink [782, 359]
  // Left ingress
  circle(c, 8, 135, 34, INK);
  circle(c, 8, 135, 30, SURFACE);
  circle(c, 8, 135, 19, VERMILION);
  circle(c, 8, 135, 8, SURFACE);

  // Right overflow / 503 termination
  circle(c, 788, 359, 34, INK);
  circle(c, 788, 359, 30, SURFACE);
  circle(c, 788, 359, 20, OXIDE);
  circle(c, 788, 359, 8, PAPER);

  // Port labels
  c.save();
  c.font = `600 13px ${MONO}`;
  c.textBaseline = "middle";
  c.fillStyle = INK;
  c.textAlign = "left";
  c.fillText("IN · HTTP", 24, 90);
  c.fillStyle = OXIDE;
  c.textAlign = "right";
  c.fillText("OUT · 503", 774, 312);
  c.restore();
}

const mutationColors = {
  PUT: BLUEPRINT,
  PATCH: OCHRE,
  DELETE: CRIMSON,
};

const colors = {
  ...mutationColors,
  GET: BLUEPRINT,
  POST: VERMILION,
  JOB: SLATE,
};

const sheet = new Path2D(
  "M-14 -21 H5 L18 -8 V17 Q18 21 14 21 H-14 Q-18 21 -18 17 V-17 Q-18 -21 -14 -21 Z",
);
const fold = new Path2D("M5 -21 V-8 H18 Z");
const parcel = new Path2D(
  "M-20 -11 L-14 -19 H14 L20 -11 V15 Q20 19 16 19 H-16 Q-20 19 -20 15 Z",
);

function drawRead(c: Pen, x: number, y: number, resource: Resource) {
  c.save();
  c.translate(x, y);
  c.lineJoin = "round";
  c.lineWidth = 2.6;
  c.strokeStyle = INK;
  c.textAlign = "center";
  c.textBaseline = "middle";

  if (resource === "file") {
    // Hard print offset shadow
    c.save();
    c.translate(2.5, 3);
    c.fillStyle = INK;
    c.fill(sheet);
    c.restore();

    c.fillStyle = SURFACE;
    c.fill(sheet);
    c.stroke(sheet);
    c.fillStyle = PINE;
    c.fill(fold);
    c.stroke(fold);
    rect(c, -11, -3, 18, 3.5, 1, INK);
    rect(c, -11, 4, 22, 3.5, 1, PINE);
    rect(c, -11, 11, 14, 3.5, 1, RULER);
  } else if (resource === "balance") {
    circle(c, 2, 3, 21, INK);
    circle(c, 0, 0, 21, INK);
    circle(c, 0, 0, 18.5, SURFACE);
    circle(c, 0, 0, 15, BLUEPRINT);
    c.fillStyle = SURFACE;
    c.font = `700 22px ${MONO}`;
    c.fillText("$", 0, 1);
  } else {
    c.save();
    c.translate(2.5, 3);
    c.fillStyle = INK;
    c.fill(parcel);
    c.restore();

    c.fillStyle = OCHRE;
    c.fill(parcel);
    c.stroke(parcel);
    rect(c, -18, -12, 36, 3, 0, INK);
    rect(c, -13, -6, 26, 22, 3, SURFACE);
    c.fillStyle = INK;
    c.font = `700 20px ${MONO}`;
    c.fillText(resource, 0, 6);
  }
  c.restore();
}

const symbols = {
  PUT: new Path2D("M-10 -5 H9 L3 -11 M10 5 H-9 L-3 11"),
  PATCH: new Path2D("M-11 11 L-9 4 L5 -10 L11 -4 L-3 10 Z M1 -6 L7 0"),
  DELETE: new Path2D("M-11 -7 H11 M-4 -11 H4 M-8 -2 L-7 10 H7 L8 -2 M0 -2 V5"),
};

function drawMutation(
  c: Pen,
  x: number,
  y: number,
  type: Mutation,
  resource: Resource,
) {
  c.save();
  c.translate(x, y);
  rect(c, -18, -17, 40, 38, 6, INK);
  rect(c, -20, -19, 40, 38, 6, INK);
  rect(c, -17.5, -16.5, 35, 33, 4, mutationColors[type]);
  c.strokeStyle = SURFACE;
  c.lineWidth = 3;
  c.lineCap = "round";
  c.lineJoin = "round";
  c.stroke(symbols[type]);

  circle(c, 16, 14, 11, INK);
  circle(c, 16, 14, 8.8, SURFACE);
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = `700 13px ${MONO}`;
  c.fillStyle = INK;
  c.fillText(resource, 16, 15);
  c.restore();
}

function methodTag(c: Pen, x: number, y: number, method: HttpMethod) {
  const width = Math.min(62, method.length * 8.5 + 14);
  const left = x - width / 2;
  c.save();
  rect(c, left - 1.5, y - 39.5, width + 3, 21, 5, SURFACE);
  rect(
    c,
    left,
    y - 38,
    width,
    18,
    4,
    method === "GET"
      ? INK
      : method === "POST"
        ? OXIDE
        : mutationColors[method],
  );
  c.font = `600 12px ${MONO}`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillStyle = SURFACE;
  c.fillText(method, left + width / 2, y - 28.5, width - 6);
  c.restore();
}

export function drawPacket(
  c: Pen,
  x: number,
  y: number,
  type: RequestType,
  resource?: Resource,
) {
  if (type === "GET") {
    drawRead(c, x, y, resource ?? "A");
    methodTag(c, x, y, type);
    return;
  }
  if (type !== "POST" && type !== "JOB") {
    drawMutation(c, x, y, type, resource ?? "A");
    methodTag(c, x, y, type);
    return;
  }

  // Offset stamp shadow + crisp ink frame
  rect(c, x - 18, y - 16, 40, 38, 6, INK);
  rect(c, x - 20, y - 19, 40, 38, 6, INK);
  rect(c, x - 17.5, y - 16.5, 35, 33, 4, colors[type]);

  if (type === "POST") {
    rect(c, x - 9, y - 2, 18, 4, 1, SURFACE);
    rect(c, x - 2, y - 9, 4, 18, 1, SURFACE);
    methodTag(c, x, y, type);
    return;
  }

  // JOB async ticket token
  rect(c, x - 12, y - 11, 24, 3, 1, SURFACE);
  rect(c, x - 12, y - 6, 15, 2.5, 1, "#d5cce8");
  c.font = `700 12px ${MONO}`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillStyle = SURFACE;
  c.fillText("JOB", x, y + 7, 34);
}

export function paint(
  c: Pen,
  base: HTMLCanvasElement,
  s: ArenaState,
  selected: number,
) {
  c.drawImage(base, 0, 0, 800, 540);

  // Active DB query traces
  for (const query of s.db.queries) {
    const [x, y] = pads[query.source];
    const [dx, dy] = dbPosition;
    const f = 1 - query.remaining / query.duration;
    c.save();
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(dx, dy);
    c.lineWidth = 5;
    c.strokeStyle = SURFACE;
    c.stroke();
    c.lineWidth = 2;
    c.strokeStyle = INK;
    c.setLineDash([5, 6]);
    c.stroke();
    c.setLineDash([]);
    const px = x + (dx - x) * f;
    const py = y + (dy - y) * f;
    circle(c, px, py, 8, INK);
    circle(c, px, py, 6, colors[query.type]);
    circle(c, px, py, 2.5, SURFACE);
    c.restore();
  }

  // Selected pad range compass
  if (selected >= 0 && selected < pads.length) {
    const [x, y] = pads[selected],
      block = s.blocks[selected];
    const r = block ? range(block) : 156;
    c.save();
    circle(c, x, y, r, "#ff582514");
    c.strokeStyle = OXIDE;
    c.lineWidth = 1.6;
    c.setLineDash([6, 5]);
    c.stroke();
    c.setLineDash([]);
    for (const [dx, dy] of [
      [r, 0],
      [-r, 0],
      [0, r],
      [0, -r],
    ]) {
      crosshair(c, x + dx, y + dy, 4, OXIDE);
    }
    c.restore();
  }

  // Moving HTTP / JOB packets
  for (const r of s.traffic) {
    const { x, y } = position(r.distance);
    drawPacket(c, x, y + Math.sin(s.clock * 8 + r.id) * 2, r.type, r.resource);
  }

  // Signal beams, status codes & 503 overload rings
  for (const e of s.effects) {
    const a = Math.min(1, e.age / 0.33);
    if (e.status && !e.lost) {
      c.save();
      c.globalAlpha = Math.min(1, Math.max(0, (0.64 - e.age) * 4));
      const cx = Math.max(
          39,
          Math.min(761, e.sx === dbPosition[0] ? e.sx + 62 : e.sx),
        ),
        cy = Math.max(22, e.sy - 20 - e.age * 70);
      c.textAlign = "center";
      c.font = `700 17px ${MONO}`;
      c.lineWidth = 5;
      c.lineJoin = "round";
      c.strokeStyle = SURFACE;
      c.fillStyle = e.status === 404 ? OCHRE : PINE;
      c.strokeText(String(e.status), cx, cy);
      c.fillText(String(e.status), cx, cy);
      c.restore();
    }
    if (e.lost) {
      c.save();
      c.globalAlpha = 1 - a;
      c.beginPath();
      c.arc(e.sx, e.sy, 10 + 62 * a, 0, Math.PI * 2);
      c.strokeStyle = OXIDE;
      c.lineWidth = 6 * (1 - a) + 1;
      c.stroke();
      c.restore();
    }
    const x = e.sx + (e.tx - e.sx) * a,
      y = e.sy + (e.ty - e.sy) * a;
    c.globalAlpha = Math.max(0, 1 - a);
    if (!e.lost) {
      c.save();
      c.strokeStyle = SURFACE;
      c.lineWidth = 6;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(e.tx, e.ty);
      c.stroke();
      c.strokeStyle = colors[e.type];
      c.lineWidth = 2.6;
      c.stroke();
      circle(c, x, y, 6.5, INK);
      circle(c, x, y, 4.5, colors[e.type]);
      circle(c, x, y, 2, SURFACE);
      c.restore();
    }
    for (let j = 0; j < 6; j++) {
      circle(
        c,
        x + Math.cos((j * Math.PI * 2) / 6) * 26 * a,
        y + Math.sin((j * Math.PI * 2) / 6) * 26 * a,
        3.2,
        e.lost ? OXIDE : colors[e.type],
      );
    }
    c.globalAlpha = 1;
  }
}
