import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FaqItem } from '../types';
import { RevealOnScroll } from './RevealOnScroll';

interface FaqAccordionProps {
  items: FaqItem[];
  defaultOpenId?: string;
}

export const FaqAccordion: React.FC<FaqAccordionProps> = ({ items, defaultOpenId }) => {
  const [openId, setOpenId] = useState<string | null>(defaultOpenId ?? items[0]?.id ?? null);

  return (
    <div className="space-y-3">
      {items.map((item, idx) => {
        const isOpen = openId === item.id;
        return (
          <RevealOnScroll key={item.id} intensity="subtle" delayMs={(idx % 6) * 45}>
            <div
              className={`border rounded-2xl bg-white transition-all duration-300 ${
                isOpen
                  ? 'border-[#064B3B]/30 shadow-md'
                  : 'border-gray-200 hover:border-[#F39A35]/60 hover:shadow-sm'
              }`}
            >
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? null : item.id)}
                aria-expanded={isOpen}
                className="w-full p-4 sm:p-5 flex justify-between items-center gap-4 text-left cursor-pointer group"
              >
                <span
                  className={`text-xs sm:text-sm transition-colors ${
                    isOpen
                      ? 'font-bold text-[#064B3B]'
                      : 'font-semibold text-gray-800 group-hover:text-[#064B3B]'
                  }`}
                >
                  {item.question}
                </span>
                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ${
                    isOpen
                      ? 'bg-orange-100 text-[#F39A35] rotate-180'
                      : 'bg-gray-50 text-gray-500 group-hover:bg-amber-50 group-hover:text-[#F39A35]'
                  }`}
                >
                  <ChevronDown className="w-4 h-4" />
                </span>
              </button>
              {isOpen && (
                <div className="animate-panel-in px-4 sm:px-5 pb-5 text-xs sm:text-sm text-gray-600 leading-relaxed pt-2 border-t border-gray-50">
                  {item.answer}
                </div>
              )}
            </div>
          </RevealOnScroll>
        );
      })}
    </div>
  );
};
