import React from 'react';
import { Link2, MousePointerClick, Activity, TrendingUp } from 'lucide-react';
import { Card } from '../ui/Card';
import type { Link } from '../../types';

// ── Types ──────────────────────────────────────────────────────────────────

interface StatsCardsProps {
  links: Link[];
  total: number;
}

interface StatCardData {
  label: string;
  value: number;
  icon: React.ReactNode;
  gradient: string;
}

// ── Component ──────────────────────────────────────────────────────────────

export const StatsCards: React.FC<StatsCardsProps> = ({ links, total }) => {
  const totalClicks = links.reduce((sum, l) => sum + l.clickCount, 0);
  const activeLinks = links.filter((l) => l.active).length;

  const stats: StatCardData[] = [
    {
      label: 'Total Links',
      value: total,
      icon: <Link2 size={24} aria-hidden="true" />,
      gradient: 'from-cyan-500 to-blue-500',
    },
    {
      label: 'Total Clicks',
      value: totalClicks,
      icon: <MousePointerClick size={24} aria-hidden="true" />,
      gradient: 'from-violet-500 to-purple-500',
    },
    {
      label: 'Active Links',
      value: activeLinks,
      icon: <Activity size={24} aria-hidden="true" />,
      gradient: 'from-emerald-500 to-teal-500',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {stats.map((stat) => (
        <Card key={stat.label} className="relative overflow-hidden">
          {/* Gradient accent top border */}
          <div
            className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${stat.gradient}`}
            aria-hidden="true"
          />
          <div className="p-5 pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[var(--color-foreground-muted)]">
                  {stat.label}
                </p>
                <p className="mt-1.5 text-3xl font-bold text-[var(--color-foreground)]">
                  {stat.value.toLocaleString()}
                </p>
              </div>
              <div
                className={`flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br ${stat.gradient} text-white shadow-lg`}
              >
                {stat.icon}
              </div>
            </div>
            {/* Trend indicator */}
            <div className="mt-3 flex items-center gap-1 text-xs font-medium text-emerald-400">
              <TrendingUp size={14} aria-hidden="true" />
              <span>Trending up</span>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
};
