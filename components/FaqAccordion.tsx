"use client";

import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMinus, faPlus } from "@fortawesome/free-solid-svg-icons";

export interface FaqItem {
  question: string;
  answer: string;
}

export default function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="divide-y divide-white/[0.07] border-t border-b border-white/[0.07]">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item.question} className="py-5">
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="w-full flex items-center justify-between gap-6 text-left cursor-pointer group"
            >
              <span className="text-sm sm:text-[15px] font-semibold text-white group-hover:text-[#C5F154] transition-colors">
                {item.question}
              </span>
              <span className="w-7 h-7 rounded-full border border-white/10 bg-[#121510] flex items-center justify-center shrink-0 text-[#9FA696] group-hover:border-white/25 group-hover:text-white transition-colors">
                <FontAwesomeIcon
                  icon={isOpen ? faMinus : faPlus}
                  className="w-3 h-3"
                />
              </span>
            </button>

            {isOpen && (
              <p className="mt-3 pr-10 text-xs sm:text-[13px] leading-relaxed text-[#9FA696]">
                {item.answer}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
