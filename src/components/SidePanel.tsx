import {
  GaugeIcon,
  KeyboardIcon,
  LengthIcon,
  PauseIcon,
  PlayIcon,
  RestartIcon,
  TrophyIcon,
} from "./icons";
import type { SnakeGame } from "../game/useSnakeGame";
import { Button, DifficultyPicker, Kbd, Panel, SpeedMeter } from "./ui";

export function SidePanel({ game }: { game: SnakeGame }) {
  const canPause = game.phase === "playing" || game.phase === "paused";
  const canRestart = game.phase !== "menu";

  return (
    <div className="flex flex-col gap-4">
      {/* Счёт и рекорд */}
      <Panel className="animate-rise" >
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-mist-faint">
              Счёт
            </p>
            <p
              key={game.score}
              className="animate-num-pop mt-1 font-display text-5xl leading-none text-mist"
            >
              {game.score}
            </p>
          </div>
          <div className="text-right">
            <p className="flex items-center justify-end gap-1 text-[10px] font-semibold uppercase tracking-[0.28em] text-mist-faint">
              <TrophyIcon className="h-3.5 w-3.5 text-amber" />
              Рекорд
            </p>
            <p className="mt-1 font-display text-2xl leading-none text-amber">
              {Math.max(game.best, game.score)}
            </p>
          </div>
        </div>
        {game.isNewRecord && game.score > 0 && (
          <p className="animate-glow-pulse mt-3 rounded-md border border-amber/40 bg-amber/10 px-2.5 py-1.5 text-center font-display text-[10px] uppercase tracking-[0.22em] text-amber">
            Побит предыдущий рекорд!
          </p>
        )}
      </Panel>

      {/* Телеметрия */}
      <Panel title="Телеметрия" icon={<GaugeIcon />} className="animate-rise" >
        <div className="flex items-center justify-between">
          <div>
            <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.24em] text-mist-faint">
              <LengthIcon className="h-3.5 w-3.5 text-mint" />
              Длина
            </p>
            <p className="mt-1 font-display text-2xl leading-none text-mint">
              {game.snakeLen}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-mist-faint">
              Скорость · {game.speedLevel}/10
            </p>
            <div className="mt-2 flex justify-end">
              <SpeedMeter level={game.speedLevel} />
            </div>
          </div>
        </div>
      </Panel>

      {/* Сложность */}
      <Panel title="Сложность" icon={<KeyboardIcon />} className="animate-rise">
        <DifficultyPicker value={game.difficulty} onChange={game.changeDifficulty} />
      </Panel>

      {/* Действия */}
      <div className="animate-rise grid grid-cols-2 gap-3">
        <Button
          variant="ghost"
          onClick={game.togglePause}
          disabled={!canPause}
          className="py-3 text-xs"
        >
          {game.phase === "paused" ? (
            <>
              <PlayIcon className="h-4 w-4" />
              Дальше
            </>
          ) : (
            <>
              <PauseIcon className="h-4 w-4" />
              Пауза
            </>
          )}
        </Button>
        <Button
          variant="coral"
          onClick={game.start}
          disabled={!canRestart}
          className="py-3 text-xs"
        >
          <RestartIcon className="h-4 w-4" />
          Заново
        </Button>
      </div>

      {/* Управление */}
      <Panel title="Управление" icon={<KeyboardIcon />} className="animate-rise">
        <ul className="space-y-2.5 text-[13px] text-mist-dim">
          <li className="flex items-center justify-between gap-2">
            <span>Движение</span>
            <span className="flex items-center gap-1">
              <Kbd>W</Kbd>
              <Kbd>A</Kbd>
              <Kbd>S</Kbd>
              <Kbd>D</Kbd>
              <span className="px-0.5 text-mist-faint">/</span>
              <Kbd>←↑↓→</Kbd>
            </span>
          </li>
          <li className="flex items-center justify-between gap-2">
            <span>Пауза</span>
            <span className="flex items-center gap-1">
              <Kbd>Пробел</Kbd>
              <Kbd>Esc</Kbd>
            </span>
          </li>
          <li className="flex items-center justify-between gap-2">
            <span>Рестарт</span>
            <Kbd>R</Kbd>
          </li>
          <li className="flex items-center justify-between gap-2">
            <span>Сложность</span>
            <span className="flex items-center gap-1">
              <Kbd>1</Kbd>
              <Kbd>2</Kbd>
              <Kbd>3</Kbd>
            </span>
          </li>
          <li className="flex items-center justify-between gap-2">
            <span>Звук</span>
            <Kbd>M</Kbd>
          </li>
        </ul>
      </Panel>
    </div>
  );
}
