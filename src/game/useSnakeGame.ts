import { useCallback, useEffect, useRef, useState } from "react";
import { sfx } from "./audio";
import { renderGame } from "./renderer";
import {
  COLS,
  ROWS,
  DIFFICULTIES,
  DIFFICULTY_ORDER,
  GOLDEN_EVERY,
  GOLDEN_MS,
  ZERO_BEST,
  type BestMap,
  type DifficultyKey,
  type GameData,
  type Particle,
  type Phase,
  type Vec,
} from "./types";

const BEST_KEY = "snake.best.v1";
const DIFF_KEY = "snake.difficulty.v1";
const MUTE_KEY = "snake.muted.v1";
const COUNT_STEP = 620;
const START_LEN = 3;

function loadBest(): BestMap {
  try {
    const raw = localStorage.getItem(BEST_KEY);
    if (!raw) return { ...ZERO_BEST };
    const parsed = JSON.parse(raw) as Partial<BestMap>;
    return {
      easy: Number(parsed.easy) || 0,
      normal: Number(parsed.normal) || 0,
      hard: Number(parsed.hard) || 0,
    };
  } catch {
    return { ...ZERO_BEST };
  }
}

function loadDifficulty(): DifficultyKey {
  try {
    const d = localStorage.getItem(DIFF_KEY);
    if (d === "easy" || d === "normal" || d === "hard") return d;
  } catch {
    /* noop */
  }
  return "normal";
}

function loadMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    return false;
  }
}

function randomFreeCell(occupied: Vec[]): Vec {
  const taken = new Set(occupied.map((v) => `${v.x},${v.y}`));
  const free: Vec[] = [];
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      if (!taken.has(`${x},${y}`)) free.push({ x, y });
    }
  }
  return free[Math.floor(Math.random() * free.length)] ?? { x: 0, y: 0 };
}

function createInitial(diffKey: DifficultyKey): GameData {
  const cx = Math.floor(COLS / 2);
  const cy = Math.floor(ROWS / 2);
  const snake: Vec[] = Array.from({ length: START_LEN }, (_, i) => ({
    x: cx - i,
    y: cy,
  }));
  const diff = DIFFICULTIES[diffKey];
  return {
    snake,
    prev: snake.map((s) => ({ ...s })),
    dir: { x: 1, y: 0 },
    queue: [],
    food: randomFreeCell(snake),
    golden: null,
    acc: 0,
    interval: diff.baseInterval,
    eaten: 0,
    pendingGrow: 0,
    particles: [],
    shakeUntil: 0,
    flashUntil: 0,
    flashColor: "#ff6b57",
  };
}

function burst(
  g: GameData,
  at: Vec,
  color: string,
  count: number,
  speed = 0.006
): void {
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count + Math.random() * 0.5;
    const v = speed * (0.6 + Math.random() * 0.9);
    g.particles.push({
      x: at.x + 0.5,
      y: at.y + 0.5,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      life: 420 + Math.random() * 260,
      max: 680,
      size: 0.09 + Math.random() * 0.1,
      color,
    });
  }
}

function floatText(g: GameData, at: Vec, text: string, color: string): void {
  g.particles.push({
    x: at.x + 0.5,
    y: at.y + 0.3,
    vx: 0,
    vy: -0.0011,
    life: 850,
    max: 850,
    size: 0,
    color,
    text,
    textSize: 0.55,
  });
}

export function useSnakeGame() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  const [phase, setPhase] = useState<Phase>("menu");
  const [score, setScore] = useState(0);
  const [bestMap, setBestMap] = useState<BestMap>(loadBest);
  const [difficulty, setDifficulty] = useState<DifficultyKey>(loadDifficulty);
  const [muted, setMutedState] = useState<boolean>(loadMuted);
  const [countdown, setCountdown] = useState(3);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const [snakeLen, setSnakeLen] = useState(START_LEN);
  const [speedLevel, setSpeedLevel] = useState(1);

  const phaseRef = useRef<Phase>("menu");
  const diffRef = useRef<DifficultyKey>(loadDifficulty());
  const dataRef = useRef<GameData>(createInitial(diffRef.current));
  const scoreRef = useRef(0);
  const countdownEndRef = useRef(0);
  const countValRef = useRef(3);
  const lastFrameRef = useRef(0);
  const sizeRef = useRef({ css: 320, dpr: 1 });
  const deathTimerRef = useRef<number | null>(null);

  const setPhaseBoth = useCallback((p: Phase) => {
    phaseRef.current = p;
    setPhase(p);
  }, []);

  sfx.muted = muted;

  /* ---------------- размеры канваса ---------------- */
  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const apply = () => {
      const rect = wrap.getBoundingClientRect();
      const css = Math.max(200, Math.floor(Math.min(rect.width, rect.height)));
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      sizeRef.current = { css, dpr };
      canvas.style.width = `${css}px`;
      canvas.style.height = `${css}px`;
      canvas.width = Math.round(css * dpr);
      canvas.height = Math.round(css * dpr);
    };
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, []);

  /* ---------------- игровой цикл ---------------- */
  useEffect(() => {
    let raf = 0;

    const doTick = (now: number) => {
      const g = dataRef.current;
      const diff = DIFFICULTIES[diffRef.current];

      if (g.queue.length > 0) {
        const next = g.queue.shift() as Vec;
        if (!(next.x === -g.dir.x && next.y === -g.dir.y)) {
          g.dir = next;
        }
      }

      g.prev = g.snake.map((s) => ({ ...s }));
      const head = { x: g.snake[0].x + g.dir.x, y: g.snake[0].y + g.dir.y };

      const die = () => {
        g.shakeUntil = now + 420;
        g.flashUntil = now + 380;
        g.flashColor = "#ff6b57";
        sfx.die();
        const finalScore = scoreRef.current;
        const key = diffRef.current;
        setBestMap((prev) => {
          if (finalScore > prev[key]) {
            const nextMap = { ...prev, [key]: finalScore };
            try {
              localStorage.setItem(BEST_KEY, JSON.stringify(nextMap));
            } catch {
              /* noop */
            }
            setIsNewRecord(finalScore > 0);
            return nextMap;
          }
          return prev;
        });
        setPhaseBoth("dying");
        deathTimerRef.current = window.setTimeout(() => {
          deathTimerRef.current = null;
          setPhaseBoth("over");
        }, 750);
      };

      /* стены */
      if (head.x < 0 || head.y < 0 || head.x >= COLS || head.y >= ROWS) {
        die();
        return;
      }

      const ateFood = head.x === g.food.x && head.y === g.food.y;
      const ateGold =
        g.golden !== null && head.x === g.golden.pos.x && head.y === g.golden.pos.y;
      const growNow = (ateFood ? 1 : 0) + (g.pendingGrow > 0 ? 1 : 0);
      if (g.pendingGrow > 0) g.pendingGrow -= 1;

      /* своё тело (хвост учитывается по правилам роста) */
      const bodyToCheck = g.snake.slice(0, g.snake.length - (growNow > 0 ? 0 : 1));
      if (bodyToCheck.some((s) => s.x === head.x && s.y === head.y)) {
        die();
        return;
      }

      g.snake.unshift(head);
      const targetLen = g.prev.length + growNow;
      while (g.snake.length > targetLen) g.snake.pop();

      /* еда */
      if (ateFood) {
        g.eaten += 1;
        g.interval = Math.max(
          diff.minInterval,
          diff.baseInterval - g.eaten * 2
        );
        scoreRef.current += diff.points;
        setScore(scoreRef.current);
        setSnakeLen(g.snake.length);
        setSpeedLevel(Math.min(10, 1 + Math.floor(g.eaten / 4)));
        burst(g, g.food, "#ff8a70", 10);
        burst(g, g.food, "#c6f24e", 6, 0.004);
        floatText(g, g.food, `+${diff.points}`, "#c6f24e");
        sfx.eat();
        g.food = randomFreeCell(g.snake);
        if (g.eaten % GOLDEN_EVERY === 0 && !g.golden) {
          g.golden = {
            pos: randomFreeCell([...g.snake, g.food]),
            expiresAt: now + GOLDEN_MS,
          };
        }
      }

      if (ateGold && g.golden) {
        const pts = diff.points * 5;
        g.pendingGrow += 2;
        scoreRef.current += pts;
        setScore(scoreRef.current);
        burst(g, g.golden.pos, "#ffcf3f", 16, 0.008);
        burst(g, g.golden.pos, "#fff3c4", 8, 0.005);
        floatText(g, g.golden.pos, `+${pts}`, "#ffcf3f");
        sfx.golden();
        g.golden = null;
      }
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(50, now - (lastFrameRef.current || now));
      lastFrameRef.current = now;
      const g = dataRef.current;
      const ph = phaseRef.current;

      if (ph === "countdown") {
        const remain = countdownEndRef.current - now;
        if (remain <= 0) {
          setPhaseBoth("playing");
          sfx.go();
        } else {
          const value = Math.min(3, Math.ceil(remain / COUNT_STEP));
          if (countValRef.current !== value) {
            countValRef.current = value;
            setCountdown(value);
            sfx.count();
          }
        }
      }

      if (ph === "playing") {
        g.acc += dt;
        let guard = 0;
        while (g.acc >= g.interval && guard < 4) {
          g.acc -= g.interval;
          guard += 1;
          doTick(now);
          if (phaseRef.current !== "playing") break;
        }
      } else if (ph !== "paused") {
        g.acc = 0;
      }

      /* золотое яблоко истекает */
      if (g.golden && now >= g.golden.expiresAt) {
        burst(g, g.golden.pos, "rgba(255, 207, 63, 0.7)", 5, 0.003);
        g.golden = null;
      }

      /* частицы */
      if (g.particles.length > 0) {
        for (const p of g.particles) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.life -= dt;
        }
        g.particles = g.particles.filter((p) => p.life > 0);
        if (g.particles.length > 160) {
          g.particles.splice(0, g.particles.length - 160);
        }
      }

      /* отрисовка */
      const canvas = canvasRef.current;
      const { css, dpr } = sizeRef.current;
      const ctx = canvas?.getContext("2d");
      if (canvas && ctx && css > 0) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        renderGame(ctx, css, g, phaseRef.current, now);
      }
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [setPhaseBoth]);

  /* ---------------- управление состоянием ---------------- */
  const start = useCallback(() => {
    sfx.ensure();
    if (deathTimerRef.current !== null) {
      window.clearTimeout(deathTimerRef.current);
      deathTimerRef.current = null;
    }
    const g = createInitial(diffRef.current);
    dataRef.current = g;
    scoreRef.current = 0;
    setScore(0);
    setSnakeLen(START_LEN);
    setSpeedLevel(1);
    setIsNewRecord(false);
    setCountdown(3);
    countValRef.current = 3;
    countdownEndRef.current = performance.now() + COUNT_STEP * 3;
    setPhaseBoth("countdown");
    sfx.start();
  }, [setPhaseBoth]);

  const toMenu = useCallback(() => {
    if (deathTimerRef.current !== null) {
      window.clearTimeout(deathTimerRef.current);
      deathTimerRef.current = null;
    }
    dataRef.current = createInitial(diffRef.current);
    scoreRef.current = 0;
    setScore(0);
    setSnakeLen(START_LEN);
    setSpeedLevel(1);
    setIsNewRecord(false);
    setPhaseBoth("menu");
    sfx.click();
  }, [setPhaseBoth]);

  const togglePause = useCallback(() => {
    const ph = phaseRef.current;
    if (ph === "playing") {
      setPhaseBoth("paused");
      sfx.pause();
    } else if (ph === "paused") {
      lastFrameRef.current = performance.now();
      setPhaseBoth("playing");
      sfx.resume();
    }
  }, [setPhaseBoth]);

  const pushDir = useCallback((v: Vec) => {
    const ph = phaseRef.current;
    if (ph !== "playing" && ph !== "countdown") return;
    const g = dataRef.current;
    const last = g.queue.length > 0 ? g.queue[g.queue.length - 1] : g.dir;
    if (v.x === -last.x && v.y === -last.y) return;
    if (v.x === last.x && v.y === last.y) return;
    if (g.queue.length < 3) g.queue.push(v);
  }, []);

  const changeDifficulty = useCallback(
    (key: DifficultyKey) => {
      if (key === diffRef.current) return;
      diffRef.current = key;
      setDifficulty(key);
      try {
        localStorage.setItem(DIFF_KEY, key);
      } catch {
        /* noop */
      }
      if (phaseRef.current !== "menu") {
        toMenu();
      } else {
        dataRef.current = createInitial(key);
        sfx.click();
      }
    },
    [toMenu]
  );

  const toggleMuted = useCallback(() => {
    setMutedState((m) => {
      const next = !m;
      sfx.muted = next;
      try {
        localStorage.setItem(MUTE_KEY, next ? "1" : "0");
      } catch {
        /* noop */
      }
      if (!next) {
        sfx.ensure();
        sfx.click();
      }
      return next;
    });
  }, []);

  /* ---------------- клавиатура ---------------- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const code = e.code;
      const dirKeys: Record<string, Vec> = {
        ArrowUp: { x: 0, y: -1 },
        KeyW: { x: 0, y: -1 },
        ArrowDown: { x: 0, y: 1 },
        KeyS: { x: 0, y: 1 },
        ArrowLeft: { x: -1, y: 0 },
        KeyA: { x: -1, y: 0 },
        ArrowRight: { x: 1, y: 0 },
        KeyD: { x: 1, y: 0 },
      };
      if (dirKeys[code]) {
        e.preventDefault();
        pushDir(dirKeys[code]);
        return;
      }
      if (code === "Space") {
        e.preventDefault();
        sfx.ensure();
        const ph = phaseRef.current;
        if (ph === "menu" || ph === "over") start();
        else togglePause();
        return;
      }
      if (code === "Enter") {
        e.preventDefault();
        const ph = phaseRef.current;
        if (ph === "menu" || ph === "over") start();
        return;
      }
      if (code === "KeyR") {
        e.preventDefault();
        const ph = phaseRef.current;
        if (ph !== "menu") start();
        return;
      }
      if (code === "Escape" || code === "KeyP") {
        e.preventDefault();
        togglePause();
        return;
      }
      if (code === "KeyM") {
        toggleMuted();
        return;
      }
      if (code === "Digit1" || code === "Digit2" || code === "Digit3") {
        const idx = Number(code.slice(-1)) - 1;
        changeDifficulty(DIFFICULTY_ORDER[idx]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pushDir, start, togglePause, toggleMuted, changeDifficulty]);

  /* ---------------- автопауза при уходе со вкладки ---------------- */
  useEffect(() => {
    const onVis = () => {
      if (document.hidden && phaseRef.current === "playing") {
        setPhaseBoth("paused");
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [setPhaseBoth]);

  useEffect(
    () => () => {
      if (deathTimerRef.current !== null) {
        window.clearTimeout(deathTimerRef.current);
      }
    },
    []
  );

  return {
    canvasRef,
    wrapRef,
    phase,
    score,
    best: bestMap[difficulty],
    bestMap,
    difficulty,
    muted,
    countdown,
    isNewRecord,
    snakeLen,
    speedLevel,
    start,
    toMenu,
    togglePause,
    pushDir,
    changeDifficulty,
    toggleMuted,
  };
}

export type SnakeGame = ReturnType<typeof useSnakeGame>;
