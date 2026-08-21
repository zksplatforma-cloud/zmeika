import type { ReactNode } from "react";
import type { SnakeGame } from "../game/useSnakeGame";
import { ChevronIcon, PauseIcon, PlayIcon, RestartIcon } from "./icons";

function PadButton({
  onPress,
  label,
  children,
  className = "",
}: {
  onPress: () => void;
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onPointerDown={(e) => {
        e.preventDefault();
        onPress();
      }}
      onContextMenu={(e) => e.preventDefault()}
      className={`flex h-14 w-14 touch-manipulation select-none items-center justify-center rounded-xl border border-mint/20 bg-pine-800/90 text-mint shadow-[0_4px_0_rgba(0,0,0,0.4)] transition-all duration-100 active:translate-y-[3px] active:border-lime/60 active:bg-lime active:text-pine-950 active:shadow-none ${className}`}
    >
      {children}
    </button>
  );
}

export function TouchControls({ game }: { game: SnakeGame }) {
  return (
    <div className="animate-rise mt-5 flex items-center justify-center gap-8 lg:hidden">
      {/* крестовина */}
      <div className="grid grid-cols-3 gap-1.5">
        <span />
        <PadButton label="Вверх" onPress={() => game.pushDir({ x: 0, y: -1 })}>
          <ChevronIcon className="h-6 w-6" />
        </PadButton>
        <span />
        <PadButton label="Влево" onPress={() => game.pushDir({ x: -1, y: 0 })}>
          <ChevronIcon className="h-6 w-6 -rotate-90" />
        </PadButton>
        <span className="flex items-center justify-center">
          <span className="h-2 w-2 rounded-full bg-mint/30" />
        </span>
        <PadButton label="Вправо" onPress={() => game.pushDir({ x: 1, y: 0 })}>
          <ChevronIcon className="h-6 w-6 rotate-90" />
        </PadButton>
        <span />
        <PadButton label="Вниз" onPress={() => game.pushDir({ x: 0, y: 1 })}>
          <ChevronIcon className="h-6 w-6 rotate-180" />
        </PadButton>
        <span />
      </div>

      {/* действия */}
      <div className="flex flex-col gap-3">
        <PadButton label="Пауза" onPress={game.togglePause} className="h-[68px] w-[68px]">
          {game.phase === "paused" ? (
            <PlayIcon className="h-6 w-6" />
          ) : (
            <PauseIcon className="h-6 w-6" />
          )}
        </PadButton>
        <PadButton label="Заново" onPress={game.start} className="h-[68px] w-[68px]">
          <RestartIcon className="h-6 w-6" />
        </PadButton>
      </div>
    </div>
  );
}
