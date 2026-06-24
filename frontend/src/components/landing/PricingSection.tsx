import React from 'react';
import clsx from 'clsx';
import { Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../ui/Button';

interface PricingTier {
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  cta: string;
  highlighted: boolean;
}

const tiers: PricingTier[] = [
  {
    name: 'Free',
    price: '$0',
    period: '/month',
    description: 'Perfect for getting started',
    features: [
      '5 links per month',
      'Basic click analytics',
      'QR code generation',
      'Standard short URLs',
      'Community support',
    ],
    cta: 'Get Started Free',
    highlighted: false,
  },
  {
    name: 'Pro',
    price: '$9',
    period: '/month',
    description: 'For power users and teams',
    features: [
      'Unlimited links',
      'Advanced analytics & exports',
      'Full API access',
      'Custom domains',
      'Tags & organization',
      'Priority support',
    ],
    cta: 'Start Pro Trial',
    highlighted: true,
  },
];

export const PricingSection: React.FC = () => {
  const navigate = useNavigate();

  return (
    <section
      id="pricing"
      className="px-4 sm:px-6 lg:px-8 py-24 max-w-5xl mx-auto"
    >
      <div className="text-center mb-16 scroll-reveal">
        <h2 className="gradient-text inline-block mb-4">
          Simple, transparent pricing
        </h2>
        <p className="text-[var(--color-foreground-muted)] text-lg max-w-xl mx-auto">
          Start free. Upgrade when you need more.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 max-w-3xl mx-auto">
        {tiers.map((tier) => (
          <div
            key={tier.name}
            className={clsx(
              'scroll-reveal relative rounded-2xl p-6 lg:p-8',
              'transition-all duration-200 ease-out',
              'motion-reduce:transition-none',
              tier.highlighted
                ? 'bg-[var(--color-surface)] shadow-xl'
                : 'bg-[var(--color-surface)] border border-[var(--color-border)] shadow-lg',
            )}
          >
            {/* Gradient border for highlighted card */}
            {tier.highlighted && (
              <div
                className="absolute -inset-px rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-500 -z-10"
                aria-hidden="true"
              />
            )}

            {/* Badge */}
            {tier.highlighted && (
              <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-cyan-500 to-blue-500 text-white mb-4">
                Most Popular
              </span>
            )}

            <h3 className="text-xl font-bold text-[var(--color-foreground)] mb-1">
              {tier.name}
            </h3>
            <p className="text-sm text-[var(--color-foreground-muted)] mb-4">
              {tier.description}
            </p>

            <div className="flex items-baseline gap-1 mb-6">
              <span className="text-4xl font-extrabold text-[var(--color-foreground)]">
                {tier.price}
              </span>
              <span className="text-sm text-[var(--color-foreground-muted)]">
                {tier.period}
              </span>
            </div>

            <ul className="space-y-3 mb-8" role="list">
              {tier.features.map((feature) => (
                <li
                  key={feature}
                  className="flex items-start gap-2.5 text-sm text-[var(--color-foreground-muted)]"
                >
                  <Check
                    size={16}
                    className="shrink-0 mt-0.5 text-cyan-400"
                    aria-hidden="true"
                  />
                  {feature}
                </li>
              ))}
            </ul>

            <Button
              variant={tier.highlighted ? 'primary' : 'secondary'}
              size="lg"
              className="w-full"
              onClick={() => navigate('/register')}
            >
              {tier.cta}
            </Button>
          </div>
        ))}
      </div>
    </section>
  );
};
