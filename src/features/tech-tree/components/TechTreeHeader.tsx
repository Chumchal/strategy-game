"use client";

import { useRouter } from "next/navigation";

interface TechTreeHeaderProps {
  panelOpen?: boolean;
}

export function TechTreeHeader({ panelOpen = false }: TechTreeHeaderProps) {
  const router = useRouter();

  return (
    <div className="flex items-center justify-between px-6 py-3 bg-roman-dark-lighter border-b-2 border-roman-stone-dark shrink-0 transition-all duration-200" style={{ paddingRight: panelOpen ? "calc(1.5rem + 24rem)" : undefined }}>
      <div className="flex items-center gap-3">
        <svg
          className="w-5 h-5 text-roman-gold"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z" />
        </svg>
        <h1 className="text-xl font-bold text-roman-gold tracking-widest uppercase">
          Strom budov
        </h1>
        <span className="text-roman-stone-dark hidden sm:inline">|</span>
        <span className="text-roman-stone/60 text-sm hidden sm:inline">
          Roma Aeterna
        </span>
      </div>

      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium border border-roman-stone-dark/50 text-roman-stone/70 hover:border-roman-gold/60 hover:text-roman-gold transition-colors"
      >
        <svg
          className="w-4 h-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
        </svg>
        Zpět
      </button>
    </div>
  );
}
