import React, { useEffect, useRef, useState } from 'react';
import { Heart, Moon, Search, Sun, X } from 'lucide-react';

/** Crisp theme toggle with subtle spring feedback */
export const ThemeToggleSquash: React.FC<{ dark: boolean; onToggle: () => void }> = ({
  dark,
  onToggle,
}) => {
  const [anim, setAnim] = useState(false);
  const handle = () => {
    setAnim(false);
    requestAnimationFrame(() => setAnim(true));
    onToggle();
  };
  return (
    <button
      type="button"
      onClick={handle}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={dark ? 'Light mode' : 'Dark mode'}
      className={`eh-surface-2 h-9 w-9 rounded-lg flex items-center justify-center cursor-pointer transition-colors hover:border-[var(--eh-border-strong)] ${
        anim ? 'eh-animate-squash' : ''
      }`}
    >
      {dark ? <Sun size={16} className="eh-accent-text" /> : <Moon size={16} />}
    </button>
  );
};

/** Press & hold destructive confirmation button */
export const HoldToConfirmButton: React.FC<{
  label: string;
  holdingLabel?: string;
  durationMs?: number;
  onConfirm: () => void;
  className?: string;
}> = ({
  label,
  holdingLabel = 'Keep holding…',
  durationMs = 1100,
  onConfirm,
  className = '',
}) => {
  const [progress, setProgress] = useState(0);
  const [holding, setHolding] = useState(false);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);

  const stop = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    setHolding(false);
    setProgress(0);
  };

  const start = () => {
    setHolding(true);
    startRef.current = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - startRef.current) / durationMs);
      setProgress(p);
      if (p >= 1) {
        stop();
        onConfirm();
      } else {
        rafRef.current = requestAnimationFrame(tick);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  useEffect(
    () => () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    },
    []
  );

  return (
    <button
      type="button"
      onPointerDown={start}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && !holding) start();
      }}
      onKeyUp={stop}
      className={`relative overflow-hidden select-none h-10 px-4 rounded-lg text-sm font-medium border border-red-600/35 text-red-700 dark:text-red-400 hover:bg-red-600/8 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${className}`}
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-red-600/15 origin-left transition-none"
        style={{ transform: `scaleX(${progress})` }}
      />
      <span className="relative z-10">{holding ? holdingLabel : label}</span>
    </button>
  );
};

/** Clean tactile primary action button */
export const MagneticButton: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & { strength?: number }
> = ({ children, className = '', ...rest }) => (
  <button
    {...rest}
    className={`transition-colors duration-150 ease-out active:scale-[0.985] cursor-pointer whitespace-nowrap ${className}`}
  >
    {children}
  </button>
);

/** Clean segmented control with sliding active plate */
export function TabPillGlide<T extends string>({
  options,
  value,
  onChange,
  className = '',
}: {
  options: { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
  className?: string;
}) {
  const activeIdx = Math.max(0, options.findIndex((o) => o.id === value));
  return (
    <div
      role="tablist"
      className={`relative grid p-1 rounded-lg eh-surface-2 ${className}`}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      <div
        aria-hidden="true"
        className="absolute top-1 bottom-1 left-1 rounded-md bg-[var(--eh-surface)] border eh-border shadow-sm transition-transform duration-180 ease-out pointer-events-none"
        style={{
          width: `calc((100% - 8px) / ${Math.max(1, options.length)})`,
          transform: `translateX(${activeIdx * 100}%)`,
        }}
      />
      {options.map((o) => {
        const active = o.id === value;
        return (
          <button
            key={o.id}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(o.id)}
            className={`relative z-10 min-h-[34px] px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap truncate cursor-pointer transition-colors ${
              active
                ? 'text-[var(--eh-text)] font-semibold'
                : 'eh-muted hover:text-[var(--eh-text)]'
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/** Fast, subtle tab handoff fade-in */
export const SkeletonHandoff: React.FC<{
  triggerKey: string;
  children: React.ReactNode;
}> = ({ triggerKey, children }) => (
  <div key={triggerKey} className="eh-animate-fade">
    {children}
  </div>
);

/** Action button with subtle progress fill */
export const ProgressActionButton: React.FC<{
  label: string;
  workingLabel?: string;
  doneLabel?: string;
  onAction: () => void | Promise<void>;
  className?: string;
  disabled?: boolean;
}> = ({
  label,
  workingLabel = 'Working…',
  doneLabel = 'Done',
  onAction,
  className = '',
  disabled,
}) => {
  const [phase, setPhase] = useState<'idle' | 'working' | 'done'>('idle');
  const [pct, setPct] = useState(0);

  const run = async () => {
    if (phase !== 'idle' || disabled) return;
    setPhase('working');
    setPct(25);
    const step1 = window.setTimeout(() => setPct(70), 120);
    try {
      await Promise.resolve(onAction());
      setPct(100);
      setPhase('done');
    } catch {
      setPct(0);
      setPhase('idle');
    } finally {
      window.clearTimeout(step1);
      window.setTimeout(() => {
        setPhase('idle');
        setPct(0);
      }, 850);
    }
  };

  return (
    <button
      type="button"
      onClick={run}
      disabled={disabled || phase === 'working'}
      className={`relative overflow-hidden h-10 px-4 rounded-lg text-sm font-medium eh-accent-bg disabled:opacity-45 cursor-pointer transition-colors active:scale-[0.985] ${className}`}
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-black/15 origin-left transition-transform duration-180 ease-out"
        style={{ transform: `scaleX(${phase === 'idle' ? 0 : pct / 100})` }}
      />
      <span className="relative z-10 whitespace-nowrap">
        {phase === 'working' ? workingLabel : phase === 'done' ? doneLabel : label}
      </span>
    </button>
  );
};

/** Contextual dropdown menu */
export const OriginMenu: React.FC<{
  trigger: React.ReactNode;
  items: { label: string; onClick: () => void; danger?: boolean }[];
  align?: 'right' | 'left';
  ariaLabel?: string;
}> = ({ trigger, items, align = 'right', ariaLabel = 'More options' }) => {
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={boxRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={ariaLabel}
        className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-[var(--eh-surface-2)] cursor-pointer transition-colors"
      >
        {trigger}
      </button>
      {open && (
        <div
          role="menu"
          className={`absolute top-full mt-1.5 z-40 min-w-[168px] rounded-xl eh-card shadow-lg p-1 eh-animate-menu ${
            align === 'right' ? 'right-0 origin-top-right' : 'left-0 origin-top-left'
          }`}
        >
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                item.onClick();
              }}
              className={`w-full text-left px-3 py-2 text-xs font-medium rounded-lg cursor-pointer transition-colors ${
                item.danger
                  ? 'text-red-700 dark:text-red-400 hover:bg-red-500/10'
                  : 'hover:bg-[var(--eh-surface-2)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

/** Expandable top-bar search input */
export const SearchExpand: React.FC<{
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
}> = ({ value, onChange, placeholder = 'Search hub…' }) => {
  const [open, setOpen] = useState(Boolean(value));
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Search hub"
        className="eh-surface-2 h-9 px-3 rounded-lg flex items-center gap-2 text-xs eh-muted hover:text-[var(--eh-text)] hover:border-[var(--eh-border-strong)] cursor-pointer transition-colors"
      >
        <Search size={15} />
        <span className="hidden sm:inline whitespace-nowrap">Search…</span>
      </button>
    );
  }

  return (
    <div className="flex items-center gap-2 eh-surface-2 rounded-lg px-3 h-9 w-44 sm:w-64 transition-colors focus-within:border-[var(--eh-accent)]">
      <Search size={14} className="eh-muted shrink-0" />
      <input
        ref={inputRef}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label="Search hub"
        className="w-full bg-transparent text-xs outline-none"
      />
      <button
        type="button"
        aria-label="Clear search"
        onClick={() => {
          onChange('');
          setOpen(false);
        }}
        className="eh-muted hover:text-[var(--eh-text)] cursor-pointer p-0.5"
      >
        <X size={14} />
      </button>
    </div>
  );
};

/** Clean single-elevation architectural card (no wobbly 3D tilt) */
export const VelocityTiltCard: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <div className={`eh-card rounded-xl ${className}`}>{children}</div>
);

/** Crisp favorite/bookmark heart button */
export const LiquidHeartButton: React.FC<{
  saved: boolean;
  onToggle: () => void;
  label?: string;
}> = ({ saved, onToggle, label = 'item' }) => {
  const [burst, setBurst] = useState(0);
  const handle = () => {
    if (!saved) setBurst((b) => b + 1);
    onToggle();
  };
  return (
    <button
      type="button"
      onClick={handle}
      aria-label={saved ? `Remove ${label} from saved` : `Save ${label}`}
      aria-pressed={saved}
      className="relative h-8 w-8 rounded-lg flex items-center justify-center hover:bg-[var(--eh-surface-2)] cursor-pointer transition-colors shrink-0"
    >
      {burst > 0 && (
        <span
          key={burst}
          aria-hidden="true"
          className="absolute inset-1 rounded-full border border-[var(--eh-accent)] eh-animate-heart-ring pointer-events-none"
        />
      )}
      <Heart
        size={16}
        key={saved ? `on-${burst}` : 'off'}
        className={
          saved
            ? 'fill-[var(--eh-accent)] eh-accent-text eh-animate-heart'
            : 'eh-muted'
        }
      />
    </button>
  );
};
