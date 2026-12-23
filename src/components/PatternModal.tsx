import { useEffect, useState } from 'react';
import { Check, Copy, Play, Star, X } from 'lucide-react';
import { EnrichedSlotGame, formatPatternForCopy, formatTodayIndonesian } from '../utils/rtpEngine';
import { GameThumbnail } from './GameThumbnail';
import { JackpotCanvas } from './JackpotEffect';

interface PatternModalProps {
  game: EnrichedSlotGame | null;
  playUrl: string;
  onClose: () => void;
  onCopySuccess?: (gameName: string) => void;
}

export function PatternModal({ game, playUrl, onClose, onCopySuccess }: PatternModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!game) return;
    setCopied(false);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [game, onClose]);

  if (!game) return null;

  const rtpColor =
    game.level === 'high'
      ? 'text-emerald-400'
      : game.level === 'medium'
      ? 'text-[#FFC145]'
      : 'text-rose-400';

  const rtpBarColor =
    game.level === 'high'
      ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
      : game.level === 'medium'
      ? 'bg-gradient-to-r from-amber-500 to-yellow-400'
      : 'bg-gradient-to-r from-rose-500 to-pink-400';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formatPatternForCopy(game));
      setCopied(true);
      onCopySuccess?.(game.name);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard permission unavailable
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#020A19]/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pattern-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-[#081D42] soft-grid-surface border border-[#0090F0]/45 rounded-2xl shadow-[inset_0_1px_0_0_rgba(56,189,248,0.18),0_28px_72px_-16px_rgba(0,0,0,0.75)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[#0090F0]/25">
          <div>
            <p className="text-xs font-semibold text-[#FFC145]">
              Pola Spin &amp; Analisis RTP · {formatTodayIndonesian()}
            </p>
            <h2
              id="pattern-modal-title"
              className="mt-1 font-display text-xl sm:text-2xl font-bold text-white leading-tight"
            >
              {game.name}
            </h2>
            <p className="mt-0.5 text-sm font-medium text-sky-200/80">
              {game.provider} <span aria-hidden="true">·</span> {game.genreLabel}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail pola"
            className="p-2 rounded-lg text-sky-200 hover:text-white hover:bg-[#0F316E] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFA800] shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Left: Game visual + Key metrics */}
          <div className="md:col-span-5 space-y-4">
            <div className="relative aspect-square w-full max-w-[260px] mx-auto md:max-w-none rounded-xl overflow-hidden border border-[#FFB020]/65 bg-[#041229] shadow-sm">
              <GameThumbnail
                src={game.image}
                alt={game.name}
                className="w-full h-full"
              />
              <JackpotCanvas intensity="modal" />
            </div>

            <div className="space-y-2.5 pt-1">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-semibold text-sky-200/85">RTP Live Saat Ini</span>
                <span className={`font-mono text-lg font-bold tabular-nums ${rtpColor}`}>
                  {game.rtp}% · {game.levelLabel}
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-[#041229] border border-[#0080E0]/35 overflow-hidden p-[1px]">
                <div
                  className={`h-full rounded-full ${rtpBarColor}`}
                  style={{ width: `${game.rtp}%` }}
                />
              </div>
            </div>

            <dl className="divide-y divide-[#0090F0]/22 border-t border-b border-[#0090F0]/22 text-xs">
              <div className="py-2.5 flex items-center justify-between gap-2">
                <dt className="font-medium text-sky-200/80">Jam Aktif</dt>
                <dd className="font-mono font-semibold text-white tabular-nums">{game.hotHours}</dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-2">
                <dt className="font-medium text-sky-200/80">Min Bet</dt>
                <dd className="font-mono font-semibold text-[#FFC145] tabular-nums">{game.stakeRange}</dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-2">
                <dt className="font-medium text-sky-200/80">Volatilitas</dt>
                <dd className="inline-flex items-center gap-0.5 text-[#FFB020]" aria-label={`Volatilitas ${game.volatility} dari 5`}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${i < game.volatility ? 'fill-[#FFB020] text-[#FFB020]' : 'text-sky-900'}`}
                    />
                  ))}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-2">
                <dt className="font-medium text-sky-200/80">Saran Fitur</dt>
                <dd className="font-semibold text-[#FFC145] text-right">{game.buySpinNote}</dd>
              </div>
            </dl>
          </div>

          {/* Right: 4-Step Pola Spin */}
          <div className="md:col-span-7 space-y-4">
            <div>
              <h3 className="font-display text-base font-bold text-white">
                Urutan Pola Spin Lengkap
              </h3>
              <p className="mt-1 text-xs text-sky-200/80">
                Ikuti urutan spin secara bertahap dengan menjaga nominal bet sesuai batas sesi Anda.
              </p>
            </div>

            <div className="divide-y divide-[#0080E0]/25 border border-[#0090F0]/35 rounded-xl overflow-hidden bg-[#05132B] shadow-[inset_0_1px_0_0_rgba(56,189,248,0.08)]">
              {game.steps.map((step) => (
                <div key={step.stepNumber} className="p-4 space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-mono text-xs font-bold text-[#FFB020] tabular-nums">
                        0{step.stepNumber}.
                      </span>
                      <span className="text-sm font-semibold text-white">
                        {step.title}
                      </span>
                    </div>
                    <span className="font-mono text-sm font-bold text-emerald-400 tabular-nums shrink-0">
                      {step.spinLabel}
                    </span>
                  </div>

                  <p className="text-xs text-sky-200/75 leading-relaxed">{step.note}</p>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 font-mono text-[11px] text-sky-100/85 tabular-nums">
                    <span>Mode: {step.mode}</span>
                    <span aria-hidden="true" className="text-sky-700">·</span>
                    <span>
                      Turbo:{' '}
                      <strong className={step.turbo === 'ON' ? 'text-emerald-400' : 'text-sky-400/55'}>
                        {step.turbo}
                      </strong>
                    </span>
                    <span aria-hidden="true" className="text-sky-700">·</span>
                    <span>
                      Quick Spin:{' '}
                      <strong className={step.quickSpin === 'ON' ? 'text-emerald-400' : 'text-sky-400/55'}>
                        {step.quickSpin}
                      </strong>
                    </span>
                    <span aria-hidden="true" className="text-sky-700">·</span>
                    <span>
                      DC:{' '}
                      <strong className={step.doubleChance === 'ON' ? 'text-[#FFC145]' : 'text-sky-400/55'}>
                        {step.doubleChance}
                      </strong>
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <p className="text-xs text-sky-200/70 leading-relaxed">
              Catatan: Data RTP dan pola adalah panduan referensi berbasis tren harian. Tetapkan batas modal bermain sebelum memulai sesi.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#0090F0]/25 flex flex-wrap items-center justify-end gap-3 bg-[#05142E] rounded-b-2xl">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0D2E66] hover:bg-[#13408C] border border-[#0090F0]/45 text-sky-50 font-semibold text-xs whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFA800]"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" />
                <span>Pola Tersalin</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-[#FFC145]" />
                <span>Salin Pola Lengkap</span>
              </>
            )}
          </button>
          <a
            href={playUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-[#FFB000] via-[#FF9900] to-[#EE6D00] hover:from-[#FFC033] hover:to-[#FF8000] text-slate-950 font-bold text-xs whitespace-nowrap shadow-sm border border-[#FFC450]/60 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFA800]"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Main Sekarang</span>
          </a>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-[#081F47] hover:bg-[#0F316E] border border-[#0080E0]/35 text-sky-100 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0090F0]"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
