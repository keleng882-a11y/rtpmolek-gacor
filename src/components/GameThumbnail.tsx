import { useState } from 'react';
import { Gamepad2 } from 'lucide-react';

interface GameThumbnailProps {
  src: string;
  alt: string;
  className?: string;
}

export function GameThumbnail({ src, alt, className = '' }: GameThumbnailProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950 text-slate-400 p-3 text-center select-none ${className}`}
        aria-label={alt}
      >
        <Gamepad2 className="w-7 h-7 text-amber-400/70 mb-1.5" />
        <span className="text-[11px] font-medium text-slate-300 line-clamp-2 leading-tight">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover bg-slate-900 ${className}`}
    />
  );
}

const DARK_MONO_LOGOS = new Set(['Joker Gaming']);
const ROUNDED_ICON_LOGOS = new Set(['NoLimit City']);

export function getProviderLogoWellClass(_providerName?: string): string {
  return 'bg-[#041229] border-[#0090F0]/35';
}

interface ProviderLogoProps {
  src: string;
  name: string;
  className?: string;
  eager?: boolean;
}

export function ProviderLogo({ src, name, className = '', eager = false }: ProviderLogoProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <span
        className={`inline-flex items-center justify-center rounded bg-[#0A2557] text-[10px] font-mono font-semibold text-[#FFC145] px-1 ${className}`}
      >
        {name.slice(0, 3).toUpperCase()}
      </span>
    );
  }

  const filterClass = DARK_MONO_LOGOS.has(name)
    ? 'invert brightness-125'
    : 'drop-shadow-[0_1px_1px_rgba(0,0,0,0.45)]';
  const shapeClass = ROUNDED_ICON_LOGOS.has(name) ? 'rounded-sm' : '';

  return (
    <img
      src={src}
      alt={name}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-contain select-none ${filterClass} ${shapeClass} ${className}`}
    />
  );
}
