import {
  dbPosition,
  paths,
  position,
  pads,
  range,
  type ArenaState,
  type RequestType,
  type Resource,
} from "./engine";
type Pen = CanvasRenderingContext2D;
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
function tree(c: Pen, x: number, y: number, size: number) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  circle(c, 7, 2, 20, "#58b759");
  rect(c, -6, -23, 12, 27, 3, "#a76431");
  for (const [y, r] of [
    [-22, 22],
    [-38, 17],
    [-50, 12],
  ]) {
    circle(c, 0, y, r, "#19804f");
    circle(c, -2, y - 4, r - 2, "#24a659");
    circle(c, -5, y - 8, r * 0.65, "#52cb58");
  }
  circle(c, -9, -60, 4, "#a1ea61");
  c.restore();
}
export function landscape(c: Pen) {
  c.fillStyle = "#8bda60";
  c.fillRect(0, 0, 800, 540);
  for (let i = 0; i < 175; i++) {
    const x = (i * 157) % 813,
      y = (i * i * 73) % 547;
    circle(c, x, y, 8 + (i % 33), i % 2 ? "#91de651f" : "#71c94c35");
    rect(c, x, y, 4, 9, 2, "#6fc353");
    rect(c, x + 6, y + 2, 4, 6, 2, "#6fc353");
    if (i % 8 === 2) {
      circle(c, x + 3, y, 5, "#fffbc6");
      circle(c, x + 3, y, 2, "#ffbd39");
    }
  }
  c.lineJoin = "round";
  c.lineCap = "round";
  for (const [w, color] of [
    [82, "#67bf55"],
    [72, "#c9904c"],
    [63, "#ffdc8e"],
    [49, "#f6c778"],
  ] as const) {
    c.beginPath();
    paths.forEach(([x, y]) => c.lineTo(x, y));
    c.strokeStyle = color;
    c.lineWidth = w;
    c.stroke();
  }
  for (let i = 0; i < 112; i++) {
    const p = position(i * 16);
    circle(
      c,
      p.x + ((i * 13) % 33) - 16,
      p.y + ((i * 23) % 35) - 17,
      2 + (i % 3),
      "#e4ae60",
    );
  }
  c.setLineDash([7, 21]);
  c.strokeStyle = "#ffe6aa";
  c.lineWidth = 5;
  c.beginPath();
  paths.forEach(([x, y]) => c.lineTo(x, y));
  c.stroke();
  c.setLineDash([]);
  for (const [x, y] of [
    [2, 84],
    [56, 62],
    [119, 39],
    [171, 36],
    [387, 41],
    [792, 90],
    [23, 369],
    [14, 433],
    [61, 527],
    [172, 520],
    [405, 529],
    [525, 512],
    [584, 524],
    [799, 513],
    [754, 46],
    [341, 43],
    [674, 45],
    [764, 260],
    [7, 240],
    [33, 308],
    [221, 53],
    [790, 297],
    [634, 514],
    [277, 19],
  ]) {
    tree(c, x, y, 0.78 + (x % 4) * 0.12);
  }
  for (const [x, y] of [
    [50, 136],
    [182, 272],
    [384, 399],
    [548, 135],
    [622, 279],
    [713, 359],
  ]) {
    c.save();
    c.translate(x, y);
    c.rotate(x === 182 || x === 622 ? Math.PI / 2 : 0);
    c.strokeStyle = "#d49444";
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(-5, -10);
    c.lineTo(5, 0);
    c.lineTo(-5, 10);
    c.stroke();
    c.restore();
  }
  for (const [x, y] of [
    [0, 135],
    [788, 359],
  ]) {
    circle(c, x, y, 50, "#436285");
    circle(c, x, y - 4, 45, "#273d66");
    circle(c, x, y - 4, 35, x ? "#79f2ff" : "#ff9c98");
    circle(c, x, y - 4, 26, x ? "#1482e7" : "#c83865");
  }
}
const colors = { GET: "#1387f6", POST: "#e33468", JOB: "#8a4dea" };
const sheet = new Path2D(
  "M-14 -23 H5 L19 -9 V17 Q19 22 14 22 H-14 Q-19 22 -19 17 V-18 Q-19 -23 -14 -23 Z",
);
const fold = new Path2D("M5 -23 V-9 H19 Z");
const parcel = new Path2D(
  "M-22 -12 L-15 -21 H15 L22 -12 V16 Q22 21 17 21 H-17 Q-22 21 -22 16 Z",
);
const ink = "#172d60";

export function drawRead(c: Pen, x: number, y: number, resource: Resource) {
  c.save();
  c.translate(x, y);
  c.lineJoin = "round";
  c.lineWidth = 4;
  c.strokeStyle = ink;
  c.textAlign = "center";
  c.textBaseline = "middle";
  if (resource === "file") {
    c.fillStyle = "#edfff9";
    c.fill(sheet);
    c.stroke(sheet);
    c.fillStyle = "#38e7bc";
    c.fill(fold);
    c.stroke(fold);
    rect(c, -14, -5, 28, 13, 6, "#006854");
    for (const dx of [-6, 6]) circle(c, dx, 1, 3, "white");
    rect(c, -12, 12, 20, 5, 2, "#009579");
  } else if (resource === "balance") {
    circle(c, 0, 0, 25, ink);
    circle(c, 0, -1, 21, "#80e6ff");
    circle(c, 0, -1, 17, "#0861cf");
    c.fillStyle = "white";
    c.font = "900 32px Arial, sans-serif";
    c.fillText("$", 0, 0);
  } else {
    c.fillStyle = "#ff9c27";
    c.fill(parcel);
    c.stroke(parcel);
    rect(c, -20, -13, 40, 4, 1, ink);
    rect(c, -5, -19, 10, 10, 1, "#fff1a8");
    rect(c, -14, -7, 28, 25, 5, "#fff6d9");
    c.fillStyle = ink;
    c.font = "900 26px Arial, sans-serif";
    c.fillText(resource, 0, 7);
  }
  c.restore();
}
function packet(
  c: Pen,
  x: number,
  y: number,
  type: RequestType,
  resource?: Resource,
) {
  if (type === "GET") {
    drawRead(c, x, y, resource ?? "A");
    return;
  }
  rect(c, x - 23, y - 19, 46, 43, 12, "#172d60");
  rect(c, x - 21, y - 19, 42, 39, 10, colors[type]);
  rect(c, x - 16, y - 14, 32, 14, 6, "#17274b");
  for (const dx of [-7, 7]) circle(c, x + dx, y - 7, 3.2, "white");
  c.font = "900 14px Nunito Variable, sans-serif";
  c.textAlign = "center";
  c.fillStyle = "white";
  c.fillText(type, x, y + 15, 39);
}
export function paint(
  c: Pen,
  base: HTMLCanvasElement,
  s: ArenaState,
  selected: number,
) {
  c.drawImage(base, 0, 0, 800, 540);
  for (const query of s.db.queries) {
    const [x, y] = pads[query.source];
    const [dx, dy] = dbPosition;
    const f = 1 - query.remaining / query.duration;
    c.save();
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(dx, dy);
    c.lineWidth = 7;
    c.strokeStyle = "#35217575";
    c.stroke();
    c.lineWidth = 3;
    c.strokeStyle = "#f5eaff";
    c.setLineDash([6, 8]);
    c.stroke();
    circle(c, x + (dx - x) * f, y + (dy - y) * f, 10, colors[query.type]);
    circle(c, x + (dx - x) * f, y + (dy - y) * f, 5, "white");
    c.restore();
  }
  if (selected >= 0 && selected < pads.length) {
    const [x, y] = pads[selected],
      block = s.blocks[selected];
    const r = block ? range(block) : 156;
    circle(c, x, y, r, "#ffffff3b");
    c.strokeStyle = "#ffffffda";
    c.lineWidth = 3;
    c.stroke();
  }
  for (const r of s.traffic) {
    const { x, y } = position(r.distance);
    packet(c, x, y + Math.sin(s.clock * 10 + r.id) * 3, r.type, r.resource);
  }
  for (const e of s.effects) {
    const a = Math.min(1, e.age / 0.33);
    if (e.status && !e.lost) {
      c.save();
      c.globalAlpha = Math.min(1, Math.max(0, (0.64 - e.age) * 4));
      const cx = Math.max(
          39,
          Math.min(761, e.sx === dbPosition[0] ? e.sx + 62 : e.sx),
        ),
        cy = Math.max(22, e.sy - 20 - e.age * 72);
      c.textAlign = "center";
      c.font = '1000 21px "Nunito Variable",sans-serif';
      c.lineWidth = 5;
      c.strokeStyle = "#065951";
      c.fillStyle = "#eaff92";
      c.strokeText(String(e.status), cx, cy);
      c.fillText(String(e.status), cx, cy);
      c.restore();
    }
    if (e.lost) {
      c.save();
      c.globalAlpha = 1 - a;
      c.beginPath();
      c.arc(e.sx, e.sy, 10 + 70 * a, 0, Math.PI * 2);
      c.strokeStyle = "#ff3856";
      c.lineWidth = 14 * (1 - a);
      c.stroke();
      c.restore();
    }
    const x = e.sx + (e.tx - e.sx) * a,
      y = e.sy + (e.ty - e.sy) * a;
    c.globalAlpha = Math.max(0, 1 - a);
    if (!e.lost) {
      c.save();
      c.shadowBlur = 14;
      c.shadowColor = colors[e.type];
      c.strokeStyle = colors[e.type];
      c.lineWidth = 10;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(e.tx, e.ty);
      c.stroke();
      c.strokeStyle = "white";
      c.lineWidth = 4;
      c.stroke();
      circle(c, x, y, 11, "#ffffff");
      c.restore();
    }
    for (let j = 0; j < 7; j++)
      circle(
        c,
        x + Math.cos((j * 6.28) / 7) * 34 * a,
        y + Math.sin((j * 6.28) / 7) * 34 * a,
        5,
        e.lost ? "#ff3c5f" : "#fff892",
      );
    c.globalAlpha = 1;
  }
}
