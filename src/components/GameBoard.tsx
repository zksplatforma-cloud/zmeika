import { useRef, type ReactNode } from "react";
import { DIFFICULTIES } from "../game/types";
import type { SnakeGame } from "../game/useSnakeGame";
import {
  CrownIcon,
  PauseIcon,
  PlayIcon,
  RestartIcon,
  HomeIcon,
  SlitherSnake,
  SwipeIcon,
  TrophyIcon,
} from "./icons";
import { Button, DifficultyPicker, Kbd } from "./ui";

function Overlay({ children }: { children: ReactNode }) {
  return (
    <div className="animate-overlay-in absolute inset-0 z-20 flex items-center justify-center bg-[rgba(5,14,9,0.8)] p-4 backdrop-blur-[3px]">
      {children}
    </div>
  );
}

function OverlayPanel({ children }: { children: ReactNode }) {
  return (
    <div className="animate-panel-in w-full max-w-[300px] rounded-xl border border-mint/15 bg-pine-900/90 p-5 text-center shadow-[0_24px_60px_rgba(0,0,0,0.6)]">
      {children}
    </div>
  );
}

export function GameBoard({ game }: { game: SnakeGame }) {
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const { phase } = game;
  const diff = DIFFICULTIES[game.difficulty];

  return (
    <div className="animate-rise rounded-xl border border-white/10 bg-gradient-to-b from-pine-800 to-pine-900 p-2.5 shadow-[0_30px_80px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.06)]">
      {/* верхняя планка «кабинета» */}
      <div className="flex items-center justify-between px-2 pb-2">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-coral shadow-[0_0_8px_rgba(255,107,87,0.8)]" />
          <span className="h-2 w-2 rounded-full bg-amber shadow-[0_0_8px_rgba(255,207,63,0.8)]" />
          <span className="h-2 w-2 rounded-full bg-mint shadow-[0_0_8px_rgba(111,227,165,0.8)]" />
        </div>
        <span className="font-display text-[9px] uppercase tracking-[0.34em] text-mist-faint">
          Snake·OS 2.1
        </span>
        <span className="flex items-center gap-1.5">
          <span
            className={`h-2 w-2 rounded-full ${
              phase === "playing"
                ? "animate-pulse bg-lime shadow-[0_0_10px_rgba(198,242,78,0.9)]"
                : "bg-white/15"
            }`}
          />
          <span className="font-display text-[9px] uppercase tracking-[0.2em] text-mist-faint">
            {phase === "playing" ? "Live" : "Idle"}
          </span>
        </span>
      </div>

      {/* экран */}
      <div
        ref={game.wrapRef}
        onTouchStart={(e) => {
          const t = e.touches[0];
          touchStart.current = { x: t.clientX, y: t.clientY };
        }}
        onTouchEnd={(e) => {
          const s = touchStart.current;
          touchStart.current = null;
          if (!s) return;
          const t = e.changedTouches[0];
          const dx = t.clientX - s.x;
          const dy = t.clientY - s.y;
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
          game.pushDir(
            Math.abs(dx) > Math.abs(dy)
              ? { x: Math.sign(dx), y: 0 }
              : { x: 0, y: Math.sign(dy) }
          );
        }}
        onContextMenu={(e) => e.preventDefault()}
        className="relative aspect-square w-full touch-none overflow-hidden rounded-lg border border-black/60 bg-pine-950 select-none"
      >
        <canvas ref={game.canvasRef} className="absolute inset-0 m-auto" />
        <div className="scanlines absolute inset-0" />
        <div className="crt-vignette absolute inset-0" />

        {/* мобильные live-чипы */}
        {(phase === "playing" || phase === "paused" || phase === "countdown" || phase === "dying") && (
          <div className="pointer-events-none absolute inset-x-2 top-2 z-10 flex items-start justify-between lg:hidden">
            <span className="rounded-md border border-lime/25 bg-pine-950/80 px-2.5 py-1 font-display text-sm text-lime">
              {game.score}
            </span>
            <span className="flex items-center gap-1 rounded-md border border-amber/25 bg-pine-950/80 px-2.5 py-1 font-display text-sm text-amber">
              <CrownIcon className="h-3.5 w-3.5" />
              {Math.max(game.best, game.score)}
            </span>
          </div>
        )}

        {/* меню */}
        {phase === "menu" && (
          <Overlay>
            <OverlayPanel>
              <SlitherSnake className="mx-auto mb-1 h-10 w-36" />
              <h2 className="font-display text-3xl tracking-[0.14em] text-mist sm:text-4xl">
                ЗМЕЙКА
              </h2>
              <p className="mt-2 text-[13px] leading-relaxed text-mist-dim">
                Собирайте яблоки, отращивайте хвост и не врезайтесь в стены и себя.
              </p>
              <div className="mt-4">
                <DifficultyPicker value={game.difficulty} onChange={game.changeDifficulty} />
              </div>
              <Button onClick={game.start} className="mt-4 w-full py-3 text-sm">
                <PlayIcon className="h-4 w-4" />
                Играть
              </Button>
              <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-[11px] text-mist-faint">
                <span className="hidden items-center gap-1.5 sm:flex">
                  <Kbd>Пробел</Kbd> старт
                </span>
                <span className="flex items-center gap-1.5">
                  <SwipeIcon className="h-3.5 w-3.5 text-mint/70" />
                  свайп по полю — поворот
                </span>
              </div>
            </OverlayPanel>
          </Overlay>
        )}

        {/* отсчёт */}
        {phase === "countdown" && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[rgba(5,14,9,0.45)]">
            <span
              key={game.countdown}
              className="animate-count-pop font-display text-7xl text-lime drop-shadow-[0_0_28px_rgba(198,242,78,0.55)] sm:text-8xl"
            >
              {game.countdown}
            </span>
            <span className="mt-2 font-display text-[11px] uppercase tracking-[0.3em] text-mist-dim">
              Приготовьтесь
            </span>
          </div>
        )}

        {/* пауза */}
        {phase === "paused" && (
          <Overlay>
            <OverlayPanel>
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-mint/30 bg-mint/10">
                <PauseIcon className="h-5 w-5 text-mint" />
              </span>
              <h2 className="mt-3 font-display text-2xl tracking-[0.14em] text-mist">ПАУЗА</h2>
              <p className="mt-1.5 text-[13px] text-mist-dim">
                Змейка замерла. Счёт: <span className="font-semibold text-lime">{game.score}</span>
              </p>
              <Button onClick={game.togglePause} className="mt-4 w-full py-2.5 text-sm">
                <PlayIcon className="h-4 w-4" />
                Продолжить
              </Button>
              <Button variant="ghost" onClick={game.toMenu} className="mt-2 w-full py-2.5 text-xs">
                <HomeIcon className="h-4 w-4" />В меню
              </Button>
              <p className="mt-3 text-[11px] text-mist-faint">
                <Kbd>Пробел</Kbd> — продолжить
              </p>
            </OverlayPanel>
          </Overlay>
        )}

        {/* финал */}
        {phase === "over" && (
          <Overlay>
            <OverlayPanel>
              <h2 className="font-display text-2xl tracking-[0.1em] text-coral">
                ИГРА ОКОНЧЕНА
              </h2>
              {game.isNewRecord && (
                <span className="animate-glow-pulse mt-3 inline-flex items-center gap-1.5 rounded-full border border-amber/50 bg-amber/15 px-3 py-1 font-display text-[11px] uppercase tracking-[0.18em] text-amber">
                  <span className="animate-wiggle inline-flex">
                    <CrownIcon className="h-3.5 w-3.5" />
                  </span>
                  Новый рекорд!
                </span>
              )}
              <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.28em] text-mist-faint">
                Счёт
              </p>
              <p
                key={game.score}
                className="animate-num-pop font-display text-5xl leading-tight text-mist"
              >
                {game.score}
              </p>
              <p className="mt-1 flex items-center justify-center gap-1.5 text-[13px] text-mist-dim">
                <TrophyIcon className="h-4 w-4 text-amber" />
                Рекорд на «{diff.label.toLowerCase()}»:{" "}
                <span className="font-semibold text-amber">{game.best}</span>
              </p>
              <Button onClick={game.start} className="mt-4 w-full py-2.5 text-sm">
                <RestartIcon className="h-4 w-4" />Ещё раз
              </Button>
              <Button variant="ghost" onClick={game.toMenu} className="mt-2 w-full py-2.5 text-xs">
                <HomeIcon className="h-4 w-4" />
                Сменить сложность
              </Button>
              <p className="mt-3 text-[11px] text-mist-faint">
                <Kbd>R</Kbd> или <Kbd>Пробел</Kbd> — сразу реванш
              </p>
            </OverlayPanel>
          </Overlay>
        )}
      </div>

      {/* нижняя планка */}
      <div className="flex items-center justify-between px-2 pt-2">
        <span className="font-display text-[9px] uppercase tracking-[0.24em] text-mist-faint">
          Поле 21×21
        </span>
        <span className="font-display text-[9px] uppercase tracking-[0.24em] text-mist-faint">
          Режим: <span className="text-mint/80">{diff.label}</span>
        </span>
      </div>
    </div>
  );
}
