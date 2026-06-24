import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../ui/Button';

export const CTABand: React.FC = () => {
  const navigate = useNavigate();

  return (
    <section className="scroll-reveal px-4 sm:px-6 lg:px-8 py-20">
      <div className="relative max-w-5xl mx-auto rounded-2xl overflow-hidden">
        {/* Gradient background */}
        <div
          className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-blue-500"
          aria-hidden="true"
        />

        {/* Subtle overlay pattern */}
        <div
          className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.1),transparent_60%)]"
          aria-hidden="true"
        />

        <div className="relative flex flex-col items-center text-center px-6 py-16 sm:py-20">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4 tracking-tight">
            Ready to get started?
          </h2>
          <p className="text-lg text-white/80 max-w-lg mb-8">
            Join thousands of marketers, developers, and creators who trust Hop
            to manage their links.
          </p>
          <Button
            variant="secondary"
            size="lg"
            onClick={() => navigate('/register')}
            className="bg-white text-blue-600 hover:bg-white/90 border-none shadow-lg hover:shadow-xl"
          >
            Create Free Account
          </Button>
        </div>
      </div>
    </section>
  );
};
