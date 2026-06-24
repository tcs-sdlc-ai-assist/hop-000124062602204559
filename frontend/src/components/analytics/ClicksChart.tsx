import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import type { ClickDataPoint } from '../../types/index';
import { Card } from '../ui/Card';
import { Skeleton } from '../ui/Skeleton';

export interface ClicksChartProps {
  data: ClickDataPoint[];
  isLoading: boolean;
}

const CustomTooltip: React.FC<{
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
}> = ({ active, payload, label }) => {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-xl bg-[var(--color-surface-raised)] border border-[var(--color-border)] shadow-xl px-3 py-2">
      <p className="text-xs text-[var(--color-foreground-muted)] mb-0.5">
        {label}
      </p>
      <p className="text-sm font-semibold text-[var(--color-foreground)]">
        {payload[0].value.toLocaleString()} clicks
      </p>
    </div>
  );
};

export const ClicksChart: React.FC<ClicksChartProps> = ({
  data,
  isLoading,
}) => {
  if (isLoading) {
    return (
      <Card className="p-6">
        <Skeleton variant="text" className="h-5 w-36 mb-4" />
        <Skeleton variant="rectangular" className="h-64 w-full" />
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <h3 className="text-sm font-semibold text-[var(--color-foreground)] mb-4">
        Clicks Over Time
      </h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 4, right: 4, left: -12, bottom: 0 }}
          >
            <defs>
              <linearGradient id="clicksGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="var(--color-border)"
              vertical={false}
            />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 11, fill: 'var(--color-foreground-muted)' }}
              axisLine={false}
              tickLine={false}
              dy={8}
            />
            <YAxis
              tick={{ fontSize: 11, fill: 'var(--color-foreground-muted)' }}
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="count"
              stroke="#22d3ee"
              strokeWidth={2}
              fill="url(#clicksGradient)"
              dot={false}
              activeDot={{
                r: 5,
                fill: '#22d3ee',
                stroke: 'var(--color-surface)',
                strokeWidth: 2,
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};
