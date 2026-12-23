import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Flame, Layers } from 'lucide-react';
import { ProviderInfo } from '../data/providers';
import { ProviderLogo } from './GameThumbnail';

interface ProviderSidebarProps {
  providers: ProviderInfo[];
  selectedProvider: string;
  onSelectProvider: (providerName: string) => void;
}

export function ProviderSidebar({
  providers,
  selectedProvider,
  onSelectProvider,
}: ProviderSidebarProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const updateScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateScrollState();
    window.addEventListener('resize', updateScrollState);
    return () => window.removeEventListener('resize', updateScrollState);
  }, [updateScrollState, providers.length]);

  const scrollByAmount = (direction: -1 | 1) => {
    const el = scrollRef.current;
    if (!el) return;
    const distance = Math.max(260, Math.floor(el.clientWidth * 0.65));
    el.scrollBy({ left: direction * distance, behavior: 'smooth' });
  };

  return (
    <section
      aria-label="Daftar Provider Slot"
      className="relative w-full bg-[#081D42] soft-grid-surface border border-[#0090F0]/35 shadow-[inset_0_1px_0_0_rgba(56,189,248,0.16),0_12px_28px_-12px_rgba(0,0,0,0.45)] rounded-2xl p-3 sm:px-4 sm:py-3"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1.5 left-1.5 w-2 h-2 border-t border-l border-[#FFA800]/75 rounded-tl-sm"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-1.5 right-1.5 w-2 h-2 border-b border-r border-[#FFA800]/75 rounded-br-sm"
      />

      {/* Single compact horizontal row: quick filters + scrollable provider strip + arrows */}
      <div className="flex items-center gap-2">
        {/* Pinned left quick filters */}
        <div className="flex items-center gap-1.5 shrink-0 pr-2 border-r border-[#0090F0]/25">
          <button
            type="button"
            onClick={() => onSelectProvider('all')}
            className={`inline-flex items-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-lg text-xs font-semibold whitespace-nowrap border transition-colors shrink-0 ${
              selectedProvider === 'all'
                ? 'bg-gradient-to-r from-[#FFB000] via-[#FFA000] to-[#F07800] text-slate-950 border-[#FFC040]/70 shadow-sm'
                : 'bg-[#051530] text-sky-100 border-[#0080E0]/35 hover:border-[#FFA800]/75 hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5 shrink-0" />
            <span>Semua</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectProvider('top-gacor')}
            className={`inline-flex items-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-lg text-xs font-semibold whitespace-nowrap border transition-colors shrink-0 ${
              selectedProvider === 'top-gacor'
                ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-sm'
                : 'bg-[#051530] text-sky-100 border-[#0080E0]/35 hover:border-emerald-400/75 hover:text-emerald-200'
            }`}
          >
            <Flame className="w-3.5 h-3.5 shrink-0" />
            <span>Top Gacor</span>
          </button>
        </div>

        {/* Left scroll button */}
        <button
          type="button"
          onClick={() => scrollByAmount(-1)}
          disabled={!canScrollLeft}
          aria-label="Geser provider ke kiri"
          className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#051530] border border-[#0080E0]/35 text-sky-100 hover:border-[#FFA800]/75 hover:text-white disabled:opacity-35 disabled:cursor-not-allowed transition-colors shrink-0"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {/* Scrollable 1-row provider strip */}
        <div
          ref={scrollRef}
          onScroll={updateScrollState}
          className="flex-1 min-w-0 flex items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth py-0.5"
        >
          {providers.map((provider) => {
            const active = selectedProvider === provider.name;
            return (
              <button
                key={provider.name}
                type="button"
                onClick={() => onSelectProvider(provider.name)}
                className={`inline-flex items-center gap-2 h-9 px-3 rounded-lg text-xs font-semibold border transition-all whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-gradient-to-r from-[#006BD6] to-[#0095F2] text-white border-[#FFB020] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.28),0_0_14px_-4px_rgba(255,160,0,0.45)] ring-1 ring-[#FFB020]/60'
                    : 'bg-[#071D44] hover:bg-[#0E2F69] text-sky-100 hover:text-white border-[#0080E0]/30 hover:border-[#FFA800]/65'
                }`}
              >
                <span className="w-7 h-5 flex items-center justify-center shrink-0">
                  <ProviderLogo
                    src={provider.logo}
                    name={provider.name}
                    className="max-w-full max-h-full w-auto h-4"
                    eager
                  />
                </span>
                <span>{provider.name}</span>
              </button>
            );
          })}
        </div>

        {/* Right scroll button */}
        <button
          type="button"
          onClick={() => scrollByAmount(1)}
          disabled={!canScrollRight}
          aria-label="Geser provider ke kanan"
          className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#051530] border border-[#0080E0]/35 text-sky-100 hover:border-[#FFA800]/75 hover:text-white disabled:opacity-35 disabled:cursor-not-allowed transition-colors shrink-0"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
}
