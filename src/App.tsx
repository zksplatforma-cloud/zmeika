import { useEffect, useState } from "react";
import { GameBoard } from "./components/GameBoard";
import { SidePanel } from "./components/SidePanel";
import { TouchControls } from "./components/TouchControls";
import {
  SnakeMark,
  SoundOffIcon,
  SoundOnIcon,
  SparkIcon,
  TrophyIcon,
  LengthIcon,
} from "./components/icons";
import { useSnakeGame, type SnakeGame } from "./game/useSnakeGame";
import type { Phase } from "./game/types";

const TIPS = [
  "Золотое яблоко даёт ×5 очков — но тает всего за 6 секунд.",
  "Каждые 5 съеденных яблок на поле выходит золотое. Держите темп!",
  "На телефоне ведите палец по полю — змейка повернёт за свайпом.",
  "Пробел — пауза, R — мгновенный реванш, M — звук.",
  "Скорость растёт с каждым яблоком: к 10-му уровню держитесь крепче.",
  "Клавиши 1–3 переключают сложность, даже во время партии.",
  "Хвост не прощает ошибок: планируйте маршрут на два хода вперёд.",
];

const STATUS: Record<Phase, { label: string; cls: string; dot: string }> = {
  menu: { label: "Готовность", cls: "border-mint/30 text-mint", dot: "bg-mint" },
  countdown: { label: "Отсчёт", cls: "border-amber/40 text-amber", dot: "bg-amber" },
  playing: { label: "Игра", cls: "border-lime/40 text-lime", dot: "bg-lime animate-pulse" },
  paused: { label: "Пауза", cls: "border-amber/40 text-amber", dot: "bg-amber" },
  dying: { label: "Финал", cls: "border-coral/40 text-coral", dot: "bg-coral" },
  over: { label: "Финал", cls: "border-coral/40 text-coral", dot: "bg-coral" },
};

const FIREFLIES = [
  { left: "8%", top: "24%", delay: "0s", dur: "11s", color: "#c6f24e" },
  { left: "16%", top: "70%", delay: "2.2s", dur: "13s", color: "#ffcf3f" },
  { left: "86%", top: "18%", delay: "1.1s", dur: "10s", color: "#6fe3a5" },
  { left: "92%", top: "62%", delay: "3.4s", dur: "14s", color: "#c6f24e" },
  { left: "70%", top: "86%", delay: "4.6s", dur: "12s", color: "#6fe3a5" },
  { left: "38%", top: "10%", delay: "5.8s", dur: "12s", color: "#ffcf3f" },
];

function MobileStats({ game }: { game: SnakeGame }) {
  return (
    <div className="mb-4 grid grid-cols-3 gap-2 lg:hidden">
      <div className="rounded-lg border border-lime/20 bg-pine-900/80 px-3 py-2 text-center">
        <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-mist-faint">Счёт</p>
        <p key={game.score} className="animate-num-pop font-display text-xl leading-tight text-lime">
          {game.score}
        </p>
      </div>
      <div className="rounded-lg border border-amber/20 bg-pine-900/80 px-3 py-2 text-center">
        <p className="flex items-center justify-center gap-1 text-[9px] font-semibold uppercase tracking-[0.22em] text-mist-faint">
          <TrophyIcon className="h-3 w-3 text-amber" />
          Рекорд
        </p>
        <p className="font-display text-xl leading-tight text-amber">
          {Math.max(game.best, game.score)}
        </p>
      </div>
      <div className="rounded-lg border border-mint/20 bg-pine-900/80 px-3 py-2 text-center">
        <p className="flex items-center justify-center gap-1 text-[9px] font-semibold uppercase tracking-[0.22em] text-mist-faint">
          <LengthIcon className="h-3 w-3 text-mint" />
          Длина
        </p>
        <p className="font-display text-xl leading-tight text-mint">{game.snakeLen}</p>
      </div>
    </div>
  );
}

export default function App() {
  const game = useSnakeGame();
  const [tipIdx, setTipIdx] = useState(0);

  useEffect(() => {
    const id = window.setInterval(
      () => setTipIdx((t) => (t + 1) % TIPS.length),
      5200
    );
    return () => window.clearInterval(id);
  }, []);

  const status = STATUS[game.phase];

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      {/* ---- атмосфера ---- */}
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute -top-40 -left-40 h-[34rem] w-[34rem] rounded-full bg-[radial-gradient(circle,rgba(198,242,78,0.09),transparent_65%)]" />
        <div className="absolute top-1/3 -right-48 h-[36rem] w-[36rem] rounded-full bg-[radial-gradient(circle,rgba(111,227,165,0.09),transparent_65%)]" />
        <div className="absolute -bottom-52 left-1/4 h-[30rem] w-[30rem] rounded-full bg-[radial-gradient(circle,rgba(255,207,63,0.06),transparent_65%)]" />
        <div className="bg-grid-pattern absolute inset-0" />
        <div className="bg-noise absolute inset-0" />
        {FIREFLIES.map((f, i) => (
          <span
            key={i}
            className="animate-firefly absolute h-1.5 w-1.5 rounded-full opacity-0"
            style={{
              left: f.left,
              top: f.top,
              backgroundColor: f.color,
              boxShadow: `0 0 12px 3px ${f.color}55`,
              animationDelay: f.delay,
              animationDuration: f.dur,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 flex min-h-screen flex-col">
        {/* ---- шапка ---- */}
        <header className="animate-rise border-b border-white/[0.06] bg-pine-950/70 backdrop-blur-sm">
          <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 py-3">
            <div className="flex items-center gap-3">
              <SnakeMark className="h-10 w-10 shrink-0" />
              <div>
                <p className="font-display text-lg leading-none tracking-[0.24em] text-mist">
                  ЗМЕЙКА
                </p>
                <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.3em] text-mist-faint">
                  Аркада · ретро-режим
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`flex items-center gap-2 rounded-full border bg-pine-900/70 px-3 py-1.5 font-display text-[10px] uppercase tracking-[0.22em] ${status.cls}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />
                {status.label}
              </span>
              <button
                type="button"
                onClick={game.toggleMuted}
                aria-label={game.muted ? "Включить звук" : "Выключить звук"}
                title={game.muted ? "Включить звук (M)" : "Выключить звук (M)"}
                className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-all duration-150 active:scale-90 ${
                  game.muted
                    ? "border-white/10 text-mist-faint hover:text-mist"
                    : "border-mint/30 bg-mint/10 text-mint hover:bg-mint/20"
                }`}
              >
                {game.muted ? (
                  <SoundOffIcon className="h-4.5 w-4.5" />
                ) : (
                  <SoundOnIcon className="h-4.5 w-4.5" />
                )}
              </button>
            </div>
          </div>
        </header>

        {/* ---- игра ---- */}
        <main className="mx-auto grid w-full max-w-5xl flex-1 gap-5 px-4 py-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-6 lg:py-8">
          <section className="min-w-0">
            <MobileStats game={game} />
            <GameBoard game={game} />
            <TouchControls game={game} />
          </section>
          <aside className="hidden lg:block">
            <SidePanel game={game} />
          </aside>
        </main>

        {/* ---- футер ---- */}
        <footer className="border-t border-white/[0.06] bg-pine-950/60 py-4">
          <div className="mx-auto flex w-full max-w-5xl flex-col items-center gap-2 px-4 text-center sm:flex-row sm:justify-between sm:text-left">
            <p
              key={tipIdx}
              className="animate-fade-swap flex items-center gap-2 text-[13px] text-mist-dim"
            >
              <SparkIcon className="h-3.5 w-3.5 shrink-0 text-amber" />
              {TIPS[tipIdx]}
            </p>
            <p className="text-[11px] text-mist-faint">
              Canvas · 60 fps · клавиатура и сенсор
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
