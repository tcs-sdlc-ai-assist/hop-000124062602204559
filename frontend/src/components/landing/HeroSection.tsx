import React from 'react';
import clsx from 'clsx';
import { DemoBar } from './DemoBar';

export const HeroSection: React.FC = () => {
  return (
    <section
      className={clsx(
        'relative min-h-[90vh] flex flex-col items-center justify-center',
        'px-4 sm:px-6 lg:px-8 py-20 overflow-hidden',
      )}
    >
      {/* Background gradient mesh / glow */}
      <div
        className="absolute inset-0 -z-10 overflow-hidden motion-reduce:hidden"
        aria-hidden="true"
      >
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-cyan-500/10 blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full bg-blue-500/10 blur-[100px]" />
        <div className="absolute top-1/3 left-1/4 w-[300px] h-[300px] rounded-full bg-cyan-400/5 blur-[80px]" />
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto text-center">
        <h1
          className={clsx(
            'font-extrabold tracking-tight',
            'text-5xl sm:text-6xl md:text-7xl lg:text-8xl',
            'gradient-text mb-6',
          )}
          style={{
            fontSize: 'clamp(2.5rem, 8vw, 5.5rem)',
            lineHeight: 1.05,
          }}
        >
          Shorten. Track. Grow.
        </h1>

        <p className="text-lg sm:text-xl md:text-2xl text-[var(--color-foreground-muted)] max-w-2xl mx-auto mb-12 leading-relaxed">
          Modern link shortener with real-time analytics
        </p>

        <DemoBar className="mb-8" />

        <p className="text-xs text-[var(--color-foreground-muted)]/60 mt-4">
          No signup required — try it free, right now.
        </p>
      </div>
    </section>
  );
};
