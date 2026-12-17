import type { ReactNode } from 'react';

interface MetricCardProps {
  label: string;
  value: string;
  sublabel?: string;
  highlight?: 'emerald' | 'neutral';
  badge?: string;
  icon?: ReactNode;
}

export function MetricCard({
  label,
  value,
  sublabel,
  highlight = 'neutral',
  badge,
  icon,
}: MetricCardProps) {
  const isEmerald = highlight === 'emerald';

  return (
    <div
      className={`rounded-[14px] border p-5 shadow-2xs ${
        isEmerald
          ? 'border-emerald-200 bg-emerald-50/40'
          : 'border-gray-200 bg-white'
      }`}
    >
      <div className="flex items-center justify-between">
        <span
          className={`text-xs font-medium ${
            isEmerald ? 'text-emerald-800' : 'text-gray-500'
          }`}
        >
          {label}
        </span>
        {icon}
      </div>

      <div className="mt-2.5 flex items-baseline gap-2.5">
        <span
          className={`text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl ${
            isEmerald ? 'text-emerald-700' : 'text-[#111827]'
          }`}
        >
          {value}
        </span>
        {badge && (
          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">
            {badge}
          </span>
        )}
      </div>

      {sublabel && (
        <p className="mt-1.5 text-xs text-gray-500">{sublabel}</p>
      )}
    </div>
  );
}
