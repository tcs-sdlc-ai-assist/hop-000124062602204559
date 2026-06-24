import React from 'react';
import clsx from 'clsx';
import { TrendingUp, Globe, Users } from 'lucide-react';

const SPARKLINE_PATH =
  'M0,40 C20,38 40,35 60,30 C80,25 100,28 120,20 C140,12 160,15 180,10 C200,5 220,8 240,3 C260,6 280,12 300,8';

interface StatItem {
  icon: React.ReactNode;
  label: string;
  value: string;
  trend: string;
}

const stats: StatItem[] = [
  {
    icon: <TrendingUp size={18} aria-hidden="true" />,
    label: 'Total Clicks',
    value: '12.4K',
    trend: '+23%',
  },
  {
    icon: <Globe size={18} aria-hidden="true" />,
    label: 'Countries',
    value: '89',
    trend: '+12',
  },
  {
    icon: <Users size={18} aria-hidden="true" />,
    label: 'Referrers',
    value: '3.2K',
    trend: '+18%',
  },
];

export const AnalyticsPreview: React.FC = () => {
  return (
    <section className="px-4 sm:px-6 lg:px-8 py-24 max-w-5xl mx-auto">
      <div className="text-center mb-12 scroll-reveal">
        <h2 className="gradient-text inline-block mb-4">
          Analytics that matter
        </h2>
        <p className="text-[var(--color-foreground-muted)] text-lg max-w-xl mx-auto">
          See exactly how your links perform — in real time.
        </p>
      </div>

      <div
        className={clsx(
          'scroll-reveal relative rounded-2xl p-6 lg:p-8',
          'glass border border-[var(--color-border)]',
          'shadow-xl',
        )}
      >
        {/* Sparkline chart */}
        <div className="mb-8">
          <p className="text-xs font-medium text-[var(--color-foreground-muted)] uppercase tracking-wider mb-3">
            Clicks — Last 30 days
          </p>
          <svg
            viewBox="0 0 300 50"
            className="w-full h-20"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient
                id="sparkline-gradient"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="0%"
              >
                <stop offset="0%" stopColor="#06B6D4" />
                <stop offset="100%" stopColor="#3B82F6" />
              </linearGradient>
              <linearGradient
                id="sparkline-fill"
                x1="0%"
                y1="0%"
                x2="0%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#06B6D4" stopOpacity="0" />
              </linearGradient>
            </defs>
            {/* Fill area */}
            <path
              d={`${SPARKLINE_PATH} L300,50 L0,50 Z`}
              fill="url(#sparkline-fill)"
            />
            {/* Line */}
            <path
              d={SPARKLINE_PATH}
              fill="none"
              stroke="url(#sparkline-gradient)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className={clsx(
                'flex items-center gap-3 rounded-xl p-4',
                'bg-[var(--color-surface-raised)]/60 border border-[var(--color-border)]',
              )}
            >
              <div className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-cyan-500/10 text-cyan-400 shrink-0">
                {stat.icon}
              </div>
              <div className="min-w-0">
                <p className="text-xs text-[var(--color-foreground-muted)]">
                  {stat.label}
                </p>
                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-bold text-[var(--color-foreground)]">
                    {stat.value}
                  </span>
                  <span className="text-xs font-medium text-green-400">
                    {stat.trend}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
