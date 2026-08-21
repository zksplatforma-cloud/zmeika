import type { ButtonHTMLAttributes, ReactNode } from "react";
import { DIFFICULTIES, DIFFICULTY_ORDER, type DifficultyKey } from "../game/types";

/* ---------------- Кнопки ---------------- */

type Variant = "primary" | "ghost" | "coral";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

export function Button({
  variant = "primary",
  className = "",
  children,
  ...rest
}: ButtonProps) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-lg font-display uppercase tracking-wider transition-all duration-150 select-none focus-visible:outline-2 focus-visible:outline-lime/70 focus-visible:outline-offset-2 disabled:opacity-40 disabled:pointer-events-none";
  const variants: Record<Variant, string> = {
    primary:
      "bg-lime text-pine-950 shadow-[0_4px_0_#7ba32c] hover:bg-[#d6f970] hover:-translate-y-0.5 hover:shadow-[0_6px_0_#7ba32c,0_10px_24px_rgba(198,242,78,0.25)] active:translate-y-[3px] active:shadow-[0_1px_0_#7ba32c]",
    ghost:
      "border border-mint/25 bg-mint/5 text-mist-dim hover:text-mist hover:border-mint/60 hover:bg-mint/10 active:scale-[0.97]",
    coral:
      "bg-coral/15 border border-coral/40 text-coral hover:bg-coral/25 hover:border-coral/70 active:scale-[0.97]",
  };
  return (
    <button type="button" className={`${base} ${variants[variant]} ${className}`} {...rest}>
      {children}
    </button>
  );
}

/* ---------------- Клавиша-кейкап ---------------- */

export function Kbd({ children }: { children: ReactNode }) {
  return <span className="kbd">{children}</span>;
}

/* ---------------- Панель ---------------- */

export function Panel({
  title,
  icon,
  children,
  className = "",
}: {
  title?: string;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-xl border border-white/[0.07] bg-pine-900/80 shadow-[0_10px_30px_rgba(0,0,0,0.35)] ${className}`}
    >
      {title && (
        <header className="flex items-center gap-2 border-b border-white/[0.06] px-4 py-2.5">
          {icon && <span className="text-mint/80 [&>svg]:h-4 [&>svg]:w-4">{icon}</span>}
          <h2 className="font-display text-[11px] uppercase tracking-[0.22em] text-mist-faint">
            {title}
          </h2>
        </header>
      )}
      <div className="p-4">{children}</div>
    </section>
  );
}

/* ---------------- Выбор сложности ---------------- */

export function DifficultyPicker({
  value,
  onChange,
  compact = false,
}: {
  value: DifficultyKey;
  onChange: (k: DifficultyKey) => void;
  compact?: boolean;
}) {
  return (
    <div>
      <div className="grid grid-cols-3 gap-1 rounded-lg border border-white/[0.08] bg-pine-950/60 p-1">
        {DIFFICULTY_ORDER.map((key, i) => {
          const d = DIFFICULTIES[key];
          const active = key === value;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onChange(key)}
              className={`group relative rounded-md px-2 py-2 font-display text-[11px] uppercase tracking-wider transition-all duration-150 focus-visible:outline-2 focus-visible:outline-lime/70 ${
                active
                  ? "bg-lime text-pine-950 shadow-[0_0_18px_rgba(198,242,78,0.35)]"
                  : "text-mist-dim hover:bg-mint/10 hover:text-mist"
              }`}
            >
              <span className="block">{d.label}</span>
              <span
                className={`mt-0.5 block text-[9px] font-body font-semibold tracking-normal ${
                  active ? "text-pine-800/80" : "text-mist-faint"
                }`}
              >
                {i + 1} · ×{d.points / 10}
              </span>
            </button>
          );
        })}
      </div>
      {!compact && (
        <p className="mt-2 text-center text-[11px] text-mist-faint">
          {DIFFICULTIES[value].speedNote} · яблоко ={" "}
          <span className="font-semibold text-mint">{DIFFICULTIES[value].points}</span>, золото ={" "}
          <span className="font-semibold text-amber">{DIFFICULTIES[value].points * 5}</span>
        </p>
      )}
    </div>
  );
}

/* ---------------- Шкала скорости ---------------- */

export function SpeedMeter({ level }: { level: number }) {
  return (
    <div className="flex items-end gap-[3px]" aria-label={`Скорость ${level} из 10`}>
      {Array.from({ length: 10 }, (_, i) => {
        const on = i < level;
        const hot = i >= 7;
        return (
          <span
            key={i}
            style={{ height: `${7 + i * 1.1}px` }}
            className={`w-[7px] rounded-[2px] transition-all duration-300 ${
              on
                ? hot
                  ? "bg-amber shadow-[0_0_8px_rgba(255,207,63,0.5)]"
                  : "bg-lime shadow-[0_0_6px_rgba(198,242,78,0.35)]"
                : "bg-white/[0.08]"
            }`}
          />
        );
      })}
    </div>
  );
}
