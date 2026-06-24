import React from 'react';
import clsx from 'clsx';
import { Link2, BarChart3, QrCode, Code2, Globe, Tag } from 'lucide-react';

interface Feature {
  icon: React.ReactNode;
  title: string;
  description: string;
  span?: string;
}

const features: Feature[] = [
  {
    icon: <Link2 size={24} aria-hidden="true" />,
    title: 'Link Shortening',
    description:
      'Create clean, branded short links in seconds. Custom aliases, expiration dates, and bulk creation.',
    span: 'md:col-span-2',
  },
  {
    icon: <BarChart3 size={24} aria-hidden="true" />,
    title: 'Real-time Analytics',
    description:
      'Track every click with live dashboards. See referrers, devices, countries, and trends as they happen.',
    span: 'md:col-span-1',
  },
  {
    icon: <QrCode size={24} aria-hidden="true" />,
    title: 'QR Codes',
    description:
      'Generate QR codes for any link instantly. Download in multiple formats for print and digital.',
    span: 'md:col-span-1',
  },
  {
    icon: <Code2 size={24} aria-hidden="true" />,
    title: 'API Access',
    description:
      'Full REST API with key-based auth. Integrate link shortening into your apps and workflows.',
    span: 'md:col-span-2',
  },
  {
    icon: <Globe size={24} aria-hidden="true" />,
    title: 'Custom Domains',
    description:
      'Use your own domain for branded short links. Full DNS setup guide and SSL included.',
    span: 'md:col-span-1',
  },
  {
    icon: <Tag size={24} aria-hidden="true" />,
    title: 'Tags & Organization',
    description:
      'Organize links with tags and filters. Search, sort, and manage thousands of links effortlessly.',
    span: 'md:col-span-1',
  },
];

export const FeaturesSection: React.FC = () => {
  return (
    <section
      id="features"
      className="px-4 sm:px-6 lg:px-8 py-24 max-w-6xl mx-auto"
    >
      <div className="text-center mb-16 scroll-reveal">
        <h2 className="gradient-text inline-block mb-4">
          Everything you need
        </h2>
        <p className="text-[var(--color-foreground-muted)] text-lg max-w-xl mx-auto">
          Powerful features to shorten, track, and optimize every link.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6">
        {features.map((feature) => (
          <div
            key={feature.title}
            className={clsx(
              'scroll-reveal group relative rounded-2xl p-6 lg:p-8',
              'bg-[var(--color-surface)] border border-[var(--color-border)]',
              'shadow-lg transition-all duration-200 ease-out',
              'hover:shadow-xl hover:-translate-y-0.5',
              'motion-reduce:transition-none motion-reduce:hover:transform-none',
              feature.span,
            )}
          >
            {/* Icon chip */}
            <div
              className={clsx(
                'inline-flex items-center justify-center w-12 h-12 rounded-xl mb-4',
                'bg-gradient-to-br from-cyan-500/15 to-blue-500/15',
                'text-cyan-400',
              )}
            >
              {feature.icon}
            </div>

            <h3 className="text-lg font-semibold text-[var(--color-foreground)] mb-2">
              {feature.title}
            </h3>
            <p className="text-sm text-[var(--color-foreground-muted)] leading-relaxed">
              {feature.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
};
