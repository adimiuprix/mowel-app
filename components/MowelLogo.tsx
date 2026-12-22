import Link from "next/link";

export default function MowelLogo({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/"
      className={`inline-flex items-center gap-2.5 no-underline group whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C5F154] ${className}`}
    >
      <span className="w-7 h-7 rounded-lg bg-[#C5F154] flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105">
        <svg
          viewBox="0 0 24 24"
          className="w-4 h-4 text-[#0B0D09]"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M5.5 18V10.5C5.5 7.186 8.186 4.5 11.5 4.5H12.5C15.814 4.5 18.5 7.186 18.5 10.5V18"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M9.5 18V11.5C9.5 10.119 10.619 9 12 9C13.381 9 14.5 10.119 14.5 11.5V18"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className="text-[13px] font-extrabold tracking-[0.09em] text-white uppercase">
        Mowel AI
      </span>
    </Link>
  );
}
