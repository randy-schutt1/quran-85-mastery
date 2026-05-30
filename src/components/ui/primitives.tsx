import type { ReactNode } from 'react';

export function Card({
  children,
  className = '',
  hover = false,
}: {
  children: ReactNode;
  className?: string;
  hover?: boolean;
}) {
  return (
    <div className={`card ${hover ? 'card-hover' : ''} ${className}`}>
      {children}
    </div>
  );
}

export function SectionTitle({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <h2
      className={`text-lg font-semibold tracking-tight text-forest-800 ${className}`}
    >
      {children}
    </h2>
  );
}

type BadgeTone = 'neutral' | 'green' | 'gold' | 'blue' | 'turquoise' | 'amber' | 'rose';

const TONES: Record<BadgeTone, string> = {
  neutral: 'bg-parchment-200 text-forest-700',
  green: 'bg-forest-100 text-forest-700',
  gold: 'bg-gold-300/40 text-gold-600',
  blue: 'bg-stage-blue/15 text-stage-blue',
  turquoise: 'bg-stage-turquoise/15 text-stage-turquoise',
  amber: 'bg-stage-amber/15 text-stage-amber',
  rose: 'bg-rose-100 text-rose-700',
};

export function Badge({
  children,
  tone = 'neutral',
  className = '',
}: {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return <span className={`pill ${TONES[tone]} ${className}`}>{children}</span>;
}

export function ProgressBar({
  value,
  tone = 'green',
  className = '',
}: {
  value: number; // 0..1
  tone?: 'green' | 'blue' | 'turquoise' | 'amber';
  className?: string;
}) {
  const pct = Math.round(Math.min(1, Math.max(0, value)) * 100);
  const bar =
    tone === 'blue'
      ? 'bg-stage-blue'
      : tone === 'turquoise'
        ? 'bg-stage-turquoise'
        : tone === 'amber'
          ? 'bg-stage-amber'
          : 'bg-forest-600';
  return (
    <div
      className={`h-2 w-full overflow-hidden rounded-full bg-parchment-200 ${className}`}
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={`h-full rounded-full transition-[width] ${bar}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export function Stat({
  label,
  value,
  sub,
}: {
  label: ReactNode;
  value: ReactNode;
  sub?: ReactNode;
}) {
  return (
    <div className="rounded-xl bg-parchment-100/70 p-3">
      <div className="text-2xl font-semibold tabular-nums text-forest-800">
        {value}
      </div>
      <div className="mt-0.5 text-xs font-medium text-forest-500">{label}</div>
      {sub && <div className="mt-1 text-[0.7rem] text-parchment-400">{sub}</div>}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  children,
  action,
}: {
  icon?: ReactNode;
  title: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-parchment-300 bg-parchment-50/60 px-6 py-12 text-center">
      {icon && <div className="mb-3 text-forest-400">{icon}</div>}
      <h3 className="text-base font-semibold text-forest-800">{title}</h3>
      {children && (
        <p className="mt-1.5 max-w-sm text-sm text-forest-500">{children}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
