import React from 'react';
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
import type { CountryData } from '../../types/index';
import { Card } from '../ui/Card';
import { Skeleton } from '../ui/Skeleton';

export interface CountryChartProps {
  data: CountryData[];
  isLoading: boolean;
}

const BRAND_COLORS = [
  '#22d3ee',
  '#3b82f6',
  '#10b981',
  '#f59e0b',
  '#8b5cf6',
  '#ec4899',
  '#06b6d4',
  '#6366f1',
  '#14b8a6',
  '#f97316',
];

const CustomTooltip: React.FC<{
  active?: boolean;
  payload?: Array<{ value: number; payload: CountryData }>;
}> = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-xl bg-[var(--color-surface-raised)] border border-[var(--color-border)] shadow-xl px-3 py-2">
      <p className="text-xs text-[var(--color-foreground-muted)] mb-0.5">
        {payload[0].payload.name}
      </p>
      <p className="text-sm font-semibold text-[var(--color-foreground)]">
        {payload[0].value.toLocaleString()} visits
      </p>
    </div>
  );
};

export const CountryChart: React.FC<CountryChartProps> = ({
  data,
  isLoading,
}) => {
  const top10 = data.slice(0, 10);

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
        Top Countries
      </h3>
      {top10.length === 0 ? (
        <div className="h-64 flex items-center justify-center text-sm text-[var(--color-foreground-muted)]">
          No country data yet
        </div>
      ) : (
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={top10}
              layout="vertical"
              margin={{ top: 4, right: 16, left: 0, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--color-border)"
                horizontal={false}
              />
              <XAxis
                type="number"
                tick={{ fontSize: 11, fill: 'var(--color-foreground-muted)' }}
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
              />
              <YAxis
                type="category"
                dataKey="name"
                tick={{ fontSize: 11, fill: 'var(--color-foreground-muted)' }}
                axisLine={false}
                tickLine={false}
                width={100}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" radius={[0, 6, 6, 0]} barSize={20}>
                {top10.map((_entry, index) => (
                  <Cell
                    key={`country-${index}`}
                    fill={BRAND_COLORS[index % BRAND_COLORS.length]}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
};
