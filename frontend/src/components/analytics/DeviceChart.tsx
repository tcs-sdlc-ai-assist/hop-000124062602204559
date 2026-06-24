import React, { useMemo } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import type { DeviceData } from '../../types/index';
import { Card } from '../ui/Card';
import { Skeleton } from '../ui/Skeleton';

export interface DeviceChartProps {
  data: DeviceData[];
  isLoading: boolean;
}

const DEVICE_COLORS = ['#22d3ee', '#3b82f6', '#10b981', '#f59e0b'];

const CustomTooltip: React.FC<{
  active?: boolean;
  payload?: Array<{ value: number; name: string; payload: DeviceData }>;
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

export const DeviceChart: React.FC<DeviceChartProps> = ({
  data,
  isLoading,
}) => {
  const total = useMemo(
    () => data.reduce((sum, d) => sum + d.count, 0),
    [data],
  );

  if (isLoading) {
    return (
      <Card className="p-6">
        <Skeleton variant="text" className="h-5 w-36 mb-4" />
        <Skeleton variant="circular" className="h-56 w-56 mx-auto" />
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <h3 className="text-sm font-semibold text-[var(--color-foreground)] mb-4">
        Devices
      </h3>
      {data.length === 0 ? (
        <div className="h-64 flex items-center justify-center text-sm text-[var(--color-foreground-muted)]">
          No device data yet
        </div>
      ) : (
        <div className="h-64 relative">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="count"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius="55%"
                outerRadius="80%"
                paddingAngle={3}
                strokeWidth={0}
              >
                {data.map((_entry, index) => (
                  <Cell
                    key={`device-${index}`}
                    fill={DEVICE_COLORS[index % DEVICE_COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          {/* Center label */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-2xl font-bold text-[var(--color-foreground)]">
              {total.toLocaleString()}
            </span>
            <span className="text-xs text-[var(--color-foreground-muted)]">
              total
            </span>
          </div>
        </div>
      )}
      {/* Legend */}
      {data.length > 0 && (
        <div className="flex items-center justify-center gap-4 mt-3 flex-wrap">
          {data.map((d, index) => (
            <div key={d.name} className="flex items-center gap-1.5 text-xs">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{
                  backgroundColor:
                    DEVICE_COLORS[index % DEVICE_COLORS.length],
                }}
                aria-hidden="true"
              />
              <span className="text-[var(--color-foreground-muted)]">
                {d.name}
              </span>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};
