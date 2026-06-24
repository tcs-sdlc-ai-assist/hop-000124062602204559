import React, { useEffect, useRef } from 'react';
import { Header } from '../components/layout/Header';
import { SEOMetadata } from '../components/landing/SEOMetadata';
import { HeroSection } from '../components/landing/HeroSection';
import { FeaturesSection } from '../components/landing/FeaturesSection';
import { AnalyticsPreview } from '../components/landing/AnalyticsPreview';
import { PricingSection } from '../components/landing/PricingSection';
import { CTABand } from '../components/landing/CTABand';

const LandingPage: React.FC = () => {
  const mainRef = useRef<HTMLElement>(null);

  // Scroll-reveal: add 'visible' class when sections enter viewport
  useEffect(() => {
    const el = mainRef.current;
    if (!el) return;

    // Respect reduced motion preference
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    if (prefersReducedMotion) {
      // Make all scroll-reveal elements visible immediately
      el.querySelectorAll('.scroll-reveal').forEach((node) => {
        node.classList.add('visible');
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -40px 0px',
      },
    );

    const targets = el.querySelectorAll('.scroll-reveal');
    targets.forEach((target) => observer.observe(target));

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <>
      <SEOMetadata />
      <Header />
      <main ref={mainRef} className="min-h-screen bg-[var(--color-background)]">
        <HeroSection />
        <FeaturesSection />
        <AnalyticsPreview />
        <PricingSection />
        <CTABand />

        {/* Footer */}
        <footer className="border-t border-[var(--color-border)] py-8 px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-[var(--color-foreground-muted)]">
              &copy; {new Date().getFullYear()} Hop. All rights reserved.
            </p>
            <div className="flex items-center gap-6">
              <a
                href="/#features"
                className="text-sm text-[var(--color-foreground-muted)] hover:text-[var(--color-foreground)] transition-colors duration-150"
              >
                Features
              </a>
              <a
                href="/#pricing"
                className="text-sm text-[var(--color-foreground-muted)] hover:text-[var(--color-foreground)] transition-colors duration-150"
              >
                Pricing
              </a>
            </div>
          </div>
        </footer>
      </main>
    </>
  );
};

export default LandingPage;
