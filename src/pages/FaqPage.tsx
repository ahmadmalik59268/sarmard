import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, HelpCircle, Search } from 'lucide-react';
import { CtaBanner } from '../components/CtaBanner';
import { FaqAccordion } from '../components/FaqAccordion';
import { RevealOnScroll } from '../components/RevealOnScroll';
import { useApp } from '../context/AppContext';
import { FaqCategory } from '../types';

const CATEGORIES: ('All' | FaqCategory)[] = [
  'All',
  'Airport Transfers',
  'Ziyarat',
  'Booking',
  'Payments',
  'Cancellations',
];

export const FaqPage: React.FC = () => {
  const { faqs } = useApp();
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'All' | FaqCategory>('All');

  const filteredFaqs = faqs.filter((item) => {
    const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
    const q = query.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.question.toLowerCase().includes(q) ||
      item.answer.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  return (
    <div>
      {/* Header & Search */}
      <section className="bg-gradient-to-b from-[#F4F8F5] to-[#FAFCF8] pt-12 pb-10 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <span className="animate-hero-in inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100/80 border border-emerald-200 text-[#064B3B] text-xs font-bold uppercase tracking-widest mb-4">
            <HelpCircle className="w-3.5 h-3.5 text-[#F39A35]" />
            <span>Help &amp; Travel Policies</span>
          </span>
          <h1 className="animate-hero-in-delay text-3xl sm:text-5xl font-extrabold text-[#064B3B] mb-4 text-balance">
            Frequently Asked <span className="text-[#F39A35]">Questions</span>
          </h1>
          <p className="animate-hero-in-delay-2 text-sm sm:text-base text-gray-600 max-w-xl mx-auto mb-8">
            Find quick answers about Jeddah Airport pickups, Ziyarat schedules, payments, luggage limits, and cancellations.
          </p>

          {/* Search Input */}
          <div className="animate-hero-in-delay-2 max-w-xl mx-auto relative mb-6">
            <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search questions (e.g., airport, delayed flight, Miqat, cancel)..."
              aria-label="Search FAQs"
              className="w-full pl-11 pr-4 py-3.5 rounded-full border border-gray-200 bg-white shadow-sm text-sm focus:border-[#064B3B] focus:outline-none"
            />
          </div>

          {/* Category Filter Tabs */}
          <div className="animate-hero-in-delay-2 flex flex-wrap justify-center gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
                  activeCategory === cat
                    ? 'bg-[#064B3B] text-white shadow-sm'
                    : 'bg-white border border-gray-200 text-gray-700 hover:border-[#064B3B]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Accordion Results */}
      <section className="py-10 px-4 max-w-4xl mx-auto">
        {filteredFaqs.length === 0 ? (
          <div className="bg-white rounded-3xl border border-gray-200 p-10 text-center">
            <h2 className="text-lg font-bold text-[#064B3B] mb-2">No matching questions found</h2>
            <p className="text-xs text-gray-500 mb-5">
              Try another keyword or clear your filters to see all questions.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setActiveCategory('All');
              }}
              className="bg-[#F39A35] hover:bg-[#df8724] text-white font-bold text-xs px-5 py-2.5 rounded-full transition cursor-pointer"
            >
              Show All FAQs
            </button>
          </div>
        ) : (
          <FaqAccordion items={filteredFaqs} defaultOpenId={filteredFaqs[0].id} />
        )}

        <RevealOnScroll intensity="normal" delayMs={80}>
          <div className="mt-10 bg-[#FAF8EF] border border-amber-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-extrabold text-[#064B3B]">Still have a specific question?</h3>
              <p className="text-xs text-gray-600">
                Reach our support desk directly for custom group routes or special assistance.
              </p>
            </div>
            <Link
              to="/contact"
              className="bg-[#064B3B] hover:bg-[#032F27] text-white font-bold text-xs px-5 py-2.5 rounded-full shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 inline-flex items-center gap-2 self-start sm:self-auto"
            >
              <span>Contact Us</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </RevealOnScroll>
      </section>

      <CtaBanner />
    </div>
  );
};
