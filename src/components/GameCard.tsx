import { memo, useState } from 'react';
import { Check, Copy, Play, SlidersHorizontal } from 'lucide-react';
import { EnrichedSlotGame, formatPatternForCopy } from '../utils/rtpEngine';
import { GameThumbnail } from './GameThumbnail';
import { JackpotCardOverlay } from './JackpotEffect';

interface GameCardProps {
  game: EnrichedSlotGame;
  playUrl: string;
  onSelect: (game: EnrichedSlotGame) => void;
  onCopySuccess?: (gameName: string) => void;
}

export const GameCard = memo(function GameCard({ game, playUrl, onSelect, onCopySuccess }: GameCardProps) {
  const [copied, setCopied] = useState(false);
  const [hovered, setHovered] = useState(false);

  const rtpBarGradient =
    game.level === 'high'
      ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
      : game.level === 'medium'
      ? 'bg-gradient-to-r from-amber-500 to-yellow-400'
      : 'bg-gradient-to-r from-rose-500 to-pink-400';

  const rtpTextColor =
    game.level === 'high'
      ? 'text-emerald-300'
      : game.level === 'medium'
      ? 'text-amber-300'
      : 'text-rose-300';

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(formatPatternForCopy(game));
      setCopied(true);
      onCopySuccess?.(game.name);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      onSelect(game);
    }
  };

  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="@container game-card-cv group relative flex flex-col rounded-2xl bg-[#081D42] soft-grid-surface border border-[#0090F0]/30 hover:border-[#FFB020]/85 shadow-[inset_0_1px_0_0_rgba(56,189,248,0.14),0_10px_24px_-12px_rgba(0,0,0,0.45)] hover:shadow-[inset_0_1px_0_0_rgba(255,200,80,0.28),0_16px_32px_-12px_rgba(255,152,0,0.3)] overflow-hidden transition-all duration-200 hover:-translate-y-0.5"
    >
      {/* Subtle top-left and bottom-right corner accent ticks */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1.5 left-1.5 w-2 h-2 border-t border-l border-[#FFA800]/70 rounded-tl-sm"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-1.5 right-1.5 w-2 h-2 border-b border-r border-[#FFA800]/70 rounded-br-sm"
      />

      <button
        type="button"
        onClick={() => onSelect(game)}
        className="text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFA800] flex-1 flex flex-col min-w-0"
      >
        {/* Framed Artwork Window */}
        <div className="p-2 @[210px]:p-2.5 pb-0 @[210px]:pb-0">
          <div className="relative w-full aspect-square rounded-xl overflow-hidden bg-[#041229] ring-1 ring-[#0090F0]/35 group-hover:ring-[#FFB020]/85 transition-all">
            <GameThumbnail
              src={game.image}
              alt={game.name}
              className="w-full h-full transition-transform duration-300 group-hover:scale-[1.05]"
            />
            <JackpotCardOverlay seed={game.id} hovered={hovered} />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-20 @[210px]:h-24 bg-gradient-to-t from-[#020B1C]/95 via-[#020B1C]/70 to-transparent z-20"
            />
            <div className="absolute bottom-1.5 @[210px]:bottom-2 inset-x-2 @[210px]:inset-x-2.5 flex items-baseline justify-between gap-1.5 z-30">
              <span className={`font-mono text-[11px] @[210px]:text-sm font-bold tabular-nums drop-shadow truncate ${rtpTextColor}`}>
                {game.rtp}% · {game.levelLabel}
              </span>
              <span className="font-mono text-[10px] @[210px]:text-[11px] font-medium text-sky-100 tabular-nums drop-shadow shrink-0 hidden @[175px]:inline">
                {game.hotHours.replace(' WIB', '')}
              </span>
            </div>
          </div>
        </div>

        {/* Info Area */}
        <div className="p-2.5 @[210px]:p-3.5 pt-2.5 @[210px]:pt-3 flex-1 flex flex-col gap-2 @[210px]:gap-2.5 min-w-0">
          <div className="min-w-0">
            <h3 className="font-display text-xs @[210px]:text-sm font-bold text-white leading-snug line-clamp-1 group-hover:text-[#FFC145] transition-colors">
              {game.name}
            </h3>
            <p className="mt-0.5 text-[11px] @[210px]:text-xs text-sky-200/75 truncate">
              {game.provider} <span aria-hidden="true">·</span> {game.genreLabel}
            </p>
          </div>

          {/* RTP Progress Track */}
          <div className="h-1.5 @[210px]:h-2 w-full rounded-full bg-[#041229] border border-[#0080E0]/30 p-[1px] overflow-hidden">
            <div
              className={`h-full rounded-full ${rtpBarGradient} transition-all duration-300`}
              style={{ width: `${game.rtp}%` }}
            />
          </div>

          {/* Inset Pattern & Stake Readout */}
          <div className="rounded-lg bg-[#05132B] border border-[#0080E0]/30 shadow-[inset_0_1px_0_0_rgba(56,189,248,0.08)] px-2 @[210px]:px-2.5 py-1.5 @[210px]:py-2 space-y-0.5 @[210px]:space-y-1">
            <p className="text-[10px] @[210px]:text-[11px] font-mono font-semibold text-sky-50 leading-snug line-clamp-1">
              {game.patternSummary}
            </p>
            <p className="text-[10px] font-mono text-[#FFC145]/90 tabular-nums truncate">
              Min Bet {game.stakeRange}
            </p>
          </div>
        </div>
      </button>

      {/* Action Bar: fluid container-responsive sizing so buttons never clip */}
      <div className="px-2.5 pb-2.5 @[210px]:px-3.5 @[210px]:pb-3.5 flex items-center gap-1 @[210px]:gap-1.5">
        <a
          href={playUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 min-w-0 inline-flex items-center justify-center gap-1 @[210px]:gap-1.5 h-8 @[210px]:h-[34px] px-1.5 @[210px]:px-2.5 rounded-lg bg-gradient-to-r from-[#FFB000] via-[#FF9900] to-[#EE6D00] hover:from-[#FFC033] hover:to-[#FF8000] text-slate-950 text-[11px] @[210px]:text-xs font-bold whitespace-nowrap shadow-sm border border-[#FFC450]/60 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFA800]"
        >
          <Play className="w-3 h-3 @[210px]:w-3.5 @[210px]:h-3.5 fill-current shrink-0 hidden @[150px]:inline" />
          <span className="truncate">Main</span>
        </a>
        <button
          type="button"
          onClick={() => onSelect(game)}
          className="flex-1 min-w-0 inline-flex items-center justify-center gap-1 @[210px]:gap-1.5 h-8 @[210px]:h-[34px] px-1.5 @[210px]:px-2.5 rounded-lg bg-[#0D2E66] hover:bg-[#13408C] text-sky-50 border border-[#0090F0]/45 hover:border-[#FFA800]/75 text-[11px] @[210px]:text-xs font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFA800]"
        >
          <SlidersHorizontal className="w-3 h-3 @[210px]:w-3.5 @[210px]:h-3.5 shrink-0 text-[#38BDF8] hidden @[150px]:inline" />
          <span className="truncate">Pola</span>
        </button>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={`Salin pola ${game.name}`}
          title="Salin pola"
          className="inline-flex items-center justify-center w-8 h-8 @[210px]:w-[34px] @[210px]:h-[34px] rounded-lg bg-[#0D2E66] hover:bg-[#13408C] text-sky-200 hover:text-[#FFC145] border border-[#0090F0]/45 hover:border-[#FFA800]/75 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFA800] shrink-0"
        >
          {copied ? (
            <Check className="w-3.5 h-3.5 text-emerald-400" />
          ) : (
            <Copy className="w-3.5 h-3.5" />
          )}
        </button>
      </div>
    </article>
  );
});
