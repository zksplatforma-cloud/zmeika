import {
  COLS,
  ROWS,
  GOLDEN_MS,
  type GameData,
  type Phase,
  type Vec,
} from "./types";

const BOARD_BG = "#0b1c13";
const CELL_LIGHT = "rgba(140, 238, 192, 0.03)";
const GRID_LINE = "rgba(140, 238, 192, 0.045)";
const WALL = "#2a5540";

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpVec(a: Vec, b: Vec, t: number): Vec {
  return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) };
}

/** Отрисовка одного кадра. size — CSS-размер квадратного канваса. */
export function renderGame(
  ctx: CanvasRenderingContext2D,
  size: number,
  g: GameData,
  phase: Phase,
  now: number
): void {
  const cell = size / COLS;
  ctx.save();
  ctx.clearRect(0, 0, size, size);

  /* --- тряска экрана при гибели --- */
  if (now < g.shakeUntil) {
    const k = (g.shakeUntil - now) / 420;
    const mag = 7 * k;
    ctx.translate(
      (Math.random() - 0.5) * 2 * mag,
      (Math.random() - 0.5) * 2 * mag
    );
  }

  /* --- подложка --- */
  ctx.fillStyle = BOARD_BG;
  ctx.fillRect(-8, -8, size + 16, size + 16);

  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      if ((x + y) % 2 === 0) {
        ctx.fillStyle = CELL_LIGHT;
        ctx.fillRect(x * cell, y * cell, cell, cell);
      }
    }
  }

  ctx.strokeStyle = GRID_LINE;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 1; i < COLS; i++) {
    ctx.moveTo(i * cell, 0);
    ctx.lineTo(i * cell, size);
  }
  for (let i = 1; i < ROWS; i++) {
    ctx.moveTo(0, i * cell);
    ctx.lineTo(size, i * cell);
  }
  ctx.stroke();

  /* --- рамка поля --- */
  ctx.strokeStyle = WALL;
  ctx.lineWidth = Math.max(2, cell * 0.12);
  ctx.strokeRect(0, 0, size, size);
  ctx.strokeStyle = "rgba(198, 242, 78, 0.28)";
  ctx.lineWidth = Math.max(1.5, cell * 0.06);
  const cl = cell * 0.9;
  const corners: Array<[number, number, number, number]> = [
    [2, 2, 1, 1],
    [size - 2, 2, -1, 1],
    [2, size - 2, 1, -1],
    [size - 2, size - 2, -1, -1],
  ];
  ctx.beginPath();
  for (const [cx, cy, sx, sy] of corners) {
    ctx.moveTo(cx + sx * cl, cy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx, cy + sy * cl);
  }
  ctx.stroke();

  /* --- обычное яблоко --- */
  drawApple(ctx, g.food, cell, now, false);

  /* --- золотое яблоко --- */
  if (g.golden) {
    drawApple(ctx, g.golden.pos, cell, now, true);
    const remain = Math.max(0, (g.golden.expiresAt - now) / GOLDEN_MS);
    const cx = (g.golden.pos.x + 0.5) * cell;
    const cy = (g.golden.pos.y + 0.5) * cell;
    ctx.strokeStyle = "rgba(255, 207, 63, 0.85)";
    ctx.lineWidth = Math.max(2, cell * 0.09);
    ctx.beginPath();
    ctx.arc(cx, cy, cell * 0.47, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * remain);
    ctx.stroke();
  }

  /* --- змейка --- */
  drawSnake(ctx, g, cell, now, phase);

  /* --- частицы --- */
  for (const p of g.particles) {
    const a = Math.max(0, p.life / p.max);
    const px = p.x * cell;
    const py = p.y * cell;
    if (p.text) {
      ctx.globalAlpha = a;
      ctx.font = `${Math.round((p.textSize ?? 0.5) * cell)}px "Russo One", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 8 * a;
      ctx.fillText(p.text, px, py);
      ctx.shadowBlur = 0;
    } else {
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(px, py, Math.max(0.5, p.size * cell * a), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;

  /* --- вспышка --- */
  if (now < g.flashUntil) {
    const k = (g.flashUntil - now) / 380;
    ctx.globalAlpha = 0.5 * k;
    ctx.fillStyle = g.flashColor;
    ctx.fillRect(-8, -8, size + 16, size + 16);
    ctx.globalAlpha = 1;
  }

  ctx.restore();
}

function drawApple(
  ctx: CanvasRenderingContext2D,
  pos: Vec,
  cell: number,
  now: number,
  golden: boolean
): void {
  const cx = (pos.x + 0.5) * cell;
  const cy = (pos.y + 0.5) * cell;
  const pulse = 1 + 0.09 * Math.sin(now / (golden ? 130 : 210));
  const r = cell * 0.33 * pulse;

  /* тень */
  ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
  ctx.beginPath();
  ctx.ellipse(cx, cy + r * 0.85, r * 0.8, r * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();

  /* свечение золотого */
  if (golden) {
    const glow = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, cell * 0.95);
    glow.addColorStop(0, "rgba(255, 207, 63, 0.4)");
    glow.addColorStop(1, "rgba(255, 207, 63, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(cx - cell, cy - cell, cell * 2, cell * 2);
  }

  const body = ctx.createRadialGradient(
    cx - r * 0.35,
    cy - r * 0.4,
    r * 0.15,
    cx,
    cy,
    r * 1.15
  );
  if (golden) {
    body.addColorStop(0, "#fff3c4");
    body.addColorStop(0.45, "#ffcf3f");
    body.addColorStop(1, "#d99a12");
  } else {
    body.addColorStop(0, "#ff9a80");
    body.addColorStop(0.5, "#ff5d47");
    body.addColorStop(1, "#c9331f");
  }
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  /* блик */
  ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
  ctx.beginPath();
  ctx.ellipse(cx - r * 0.35, cy - r * 0.38, r * 0.22, r * 0.14, -0.7, 0, Math.PI * 2);
  ctx.fill();

  /* стебель и лист */
  ctx.strokeStyle = golden ? "#8a5a10" : "#7a4a2a";
  ctx.lineWidth = Math.max(1.5, cell * 0.07);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx, cy - r * 0.9);
  ctx.quadraticCurveTo(cx + r * 0.15, cy - r * 1.25, cx + r * 0.3, cy - r * 1.35);
  ctx.stroke();

  ctx.fillStyle = golden ? "#ffe27a" : "#7bd94a";
  ctx.save();
  ctx.translate(cx + r * 0.55, cy - r * 1.15);
  ctx.rotate(-0.5);
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.34, r * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  /* искры золотого */
  if (golden) {
    const spark = (now / 500) % 1;
    ctx.strokeStyle = `rgba(255, 240, 180, ${0.9 * (1 - spark)})`;
    ctx.lineWidth = Math.max(1.2, cell * 0.05);
    const sr = r * (0.5 + spark * 1.1);
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (Math.PI / 2) * i + now / 900;
      ctx.moveTo(cx + Math.cos(a) * sr * 0.55, cy + Math.sin(a) * sr * 0.55);
      ctx.lineTo(cx + Math.cos(a) * sr, cy + Math.sin(a) * sr);
    }
    ctx.stroke();
  }
}

function drawSnake(
  ctx: CanvasRenderingContext2D,
  g: GameData,
  cell: number,
  now: number,
  phase: Phase
): void {
  const t = Math.min(1, Math.max(0, g.acc / g.interval));
  const pts: Vec[] = g.snake.map((seg, i) => {
    const from = g.prev[i] ?? g.prev[g.prev.length - 1] ?? seg;
    return lerpVec(from, seg, t);
  });
  if (pts.length === 0) return;

  const dead = phase === "over" || phase === "dying";
  const toPx = (v: Vec): Vec => ({ x: (v.x + 0.5) * cell, y: (v.y + 0.5) * cell });

  /* тело — толстая скруглённая ломаная с градиентом от головы к хвосту */
  const head = toPx(pts[0]);
  const tail = toPx(pts[pts.length - 1]);
  const grad = ctx.createLinearGradient(head.x, head.y, tail.x, tail.y);
  if (dead) {
    grad.addColorStop(0, "#9aa88f");
    grad.addColorStop(1, "#4c5a4c");
  } else {
    grad.addColorStop(0, "#d3f96a");
    grad.addColorStop(0.45, "#8fd63c");
    grad.addColorStop(1, "#2f7d46");
  }

  ctx.strokeStyle = grad;
  ctx.lineWidth = cell * 0.74;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  const hp = toPx(pts[0]);
  ctx.moveTo(hp.x, hp.y);
  for (let i = 1; i < pts.length; i++) {
    const p = toPx(pts[i]);
    ctx.lineTo(p.x, p.y);
  }
  ctx.stroke();

  /* чешуйки-насечки */
  ctx.strokeStyle = dead ? "rgba(20, 30, 22, 0.35)" : "rgba(10, 40, 20, 0.28)";
  ctx.lineWidth = Math.max(1.2, cell * 0.07);
  for (let i = 1; i < pts.length - 1; i++) {
    const p = toPx(pts[i]);
    const q = toPx(pts[i + 1]);
    const dx = q.x - p.x;
    const dy = q.y - p.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = (-dy / len) * cell * 0.28;
    const ny = (dx / len) * cell * 0.28;
    ctx.beginPath();
    ctx.moveTo(p.x - nx, p.y - ny);
    ctx.lineTo(p.x + nx, p.y + ny);
    ctx.stroke();
  }

  /* голова */
  const dir = g.dir;
  const hr = cell * 0.46;
  ctx.fillStyle = dead ? "#b9c4ad" : "#dcfb7e";
  ctx.beginPath();
  ctx.arc(head.x, head.y, hr, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = dead ? "rgba(60,70,60,0.5)" : "rgba(20, 60, 25, 0.45)";
  ctx.lineWidth = Math.max(1.2, cell * 0.05);
  ctx.stroke();

  /* язычок */
  if (!dead && phase === "playing" && (now / 900) % 1 < 0.28) {
    const mx = head.x + dir.x * hr;
    const my = head.y + dir.y * hr;
    ctx.strokeStyle = "#ff6b57";
    ctx.lineWidth = Math.max(1.5, cell * 0.07);
    ctx.beginPath();
    ctx.moveTo(mx, my);
    ctx.lineTo(mx + dir.x * cell * 0.34, my + dir.y * cell * 0.34);
    ctx.stroke();
  }

  /* глаза */
  const px = -dir.y;
  const py = dir.x;
  for (const s of [1, -1]) {
    const ex = head.x + dir.x * cell * 0.13 + px * s * cell * 0.18;
    const ey = head.y + dir.y * cell * 0.13 + py * s * cell * 0.18;
    ctx.fillStyle = "#f6fff0";
    ctx.beginPath();
    ctx.arc(ex, ey, cell * 0.13, 0, Math.PI * 2);
    ctx.fill();
    if (dead) {
      ctx.strokeStyle = "#223425";
      ctx.lineWidth = Math.max(1.4, cell * 0.06);
      const kr = cell * 0.08;
      ctx.beginPath();
      ctx.moveTo(ex - kr, ey - kr);
      ctx.lineTo(ex + kr, ey + kr);
      ctx.moveTo(ex + kr, ey - kr);
      ctx.lineTo(ex - kr, ey + kr);
      ctx.stroke();
    } else {
      ctx.fillStyle = "#1c2f1f";
      ctx.beginPath();
      ctx.arc(ex + dir.x * cell * 0.05, ey + dir.y * cell * 0.05, cell * 0.065, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
