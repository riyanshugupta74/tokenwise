import { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import type { OptimizationBreakdownData } from '../types';
import { formatCurrency } from '../utils/calculator';

interface SavingsChartProps {
  breakdown: OptimizationBreakdownData;
  currentSpend: number;
  optimizedSpend: number;
}

export function SavingsChart({
  breakdown,
  currentSpend,
  optimizedSpend,
}: SavingsChartProps) {
  const [view, setView] = useState<'levers' | 'comparison'>('levers');

  const leverData = [
    { name: 'Model Downgrade', value: Math.round(breakdown.modelDowngrade), color: '#059669' },
    { name: 'Prompt Caching', value: Math.round(breakdown.promptCaching), color: '#10B981' },
    { name: 'Batch Processing', value: Math.round(breakdown.batchPricing), color: '#34D399' },
    { name: 'Committed (20%)', value: Math.round(breakdown.committedCapacity), color: '#2563EB' },
  ];

  const comparisonData = [
    { name: 'Current Spend', value: Math.round(currentSpend), color: '#6B7280' },
    { name: 'Optimized Spend', value: Math.round(optimizedSpend), color: '#059669' },
  ];

  const data = view === 'levers' ? leverData : comparisonData;

  return (
    <div className="rounded-[14px] border border-gray-200 bg-white p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-base font-semibold text-[#111827]">
            Optimization Impact Chart
          </h3>
          <p className="text-xs text-gray-500">
            Illustrative values only until the live pricing engine is connected
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-gray-200 bg-[#FAFAFA] p-0.5">
          <button
            type="button"
            onClick={() => setView('levers')}
            className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
              view === 'levers'
                ? 'bg-white text-[#111827] shadow-2xs'
                : 'text-gray-500 hover:text-gray-800'
            }`}
          >
            By Lever
          </button>
          <button
            type="button"
            onClick={() => setView('comparison')}
            className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
              view === 'comparison'
                ? 'bg-white text-[#111827] shadow-2xs'
                : 'text-gray-500 hover:text-gray-800'
            }`}
          >
            Before vs After
          </button>
        </div>
      </div>

      <div className="mt-6 h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 12, fill: '#6B7280' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 12, fill: '#6B7280' }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `$${v}`}
            />
            <Tooltip
              cursor={{ fill: '#F9FAFB' }}
              formatter={(val) => [formatCurrency(Number(val)), 'Monthly USD']}
              contentStyle={{
                borderRadius: '10px',
                border: '1px solid #E5E7EB',
                fontSize: '12px',
              }}
            />
            <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={56}>
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
