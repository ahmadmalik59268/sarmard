import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { RevealOnScroll } from './RevealOnScroll';

interface CtaBannerProps {
  title?: string;
  subtitle?: string;
  primaryLabel?: string;
  secondaryLabel?: string;
}

export const CtaBanner: React.FC<CtaBannerProps> = ({
  title = 'Ready to book your ride?',
  subtitle = 'Choose your route, send your trip details and confirm your private ride in minutes.',
  primaryLabel = 'Book a car',
  secondaryLabel = 'WhatsApp us',
}) => {
  const { siteSettings } = useApp();

  return (
    <section className="py-12 px-4 bg-[#FAFCF8]">
      <RevealOnScroll direction="up">
        <div className="max-w-6xl mx-auto relative overflow-hidden rounded-3xl p-8 sm:p-12 text-white shadow-xl bg-gradient-to-br from-[#032F27] via-[#064B3B] to-[#174a35] flex flex-col md:flex-row items-start md:items-center justify-between gap-6 group transition-all duration-500 hover:shadow-2xl">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-12 w-64 h-64 rounded-full bg-[#F39A35]/15 blur-3xl group-hover:scale-125 transition-transform duration-700"
          />
          <div className="relative z-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold mb-2 text-balance">{title}</h2>
            <p className="text-xs sm:text-sm text-gray-200 max-w-lg leading-relaxed">{subtitle}</p>
          </div>
          <div className="relative z-10 flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/booking"
              className="bg-[#F39A35] hover:bg-[#df8724] text-white font-bold text-xs sm:text-sm py-3 px-6 rounded-full shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex items-center gap-2 whitespace-nowrap"
            >
              <span>{primaryLabel}</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
            <a
              href={siteSettings.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#25D366] hover:bg-[#1fb857] text-white font-bold text-xs sm:text-sm py-3 px-6 rounded-full shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex items-center gap-2 whitespace-nowrap"
            >
              <span>{secondaryLabel}</span>
            </a>
          </div>
        </div>
      </RevealOnScroll>
    </section>
  );
};
