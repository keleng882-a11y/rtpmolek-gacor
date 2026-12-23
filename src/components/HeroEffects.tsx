import { type CSSProperties } from 'react';

const EMBER_PARTICLES: {
  left: string;
  bottom: string;
  size: number;
  delay: string;
  duration: string;
  color: string;
}[] = [
  { left: '8%', bottom: '10%', size: 4, delay: '0s', duration: '4.8s', color: '#38BDF8' },
  { left: '19%', bottom: '14%', size: 3, delay: '-1.4s', duration: '5.4s', color: '#FDE047' },
  { left: '34%', bottom: '8%', size: 4, delay: '-2.6s', duration: '4.4s', color: '#7DD3FC' },
  { left: '47%', bottom: '12%', size: 5, delay: '-0.8s', duration: '5.1s', color: '#FACC15' },
  { left: '61%', bottom: '6%', size: 4, delay: '-3.1s', duration: '4.7s', color: '#FDE047' },
  { left: '72%', bottom: '16%', size: 3, delay: '-1.9s', duration: '5.2s', color: '#60A5FA' },
  { left: '84%', bottom: '10%', size: 5, delay: '-2.2s', duration: '4.5s', color: '#FBBF24' },
  { left: '93%', bottom: '18%', size: 4, delay: '-0.4s', duration: '5.6s', color: '#FDE047' },
];

const STAR_GLINTS: {
  top: string;
  left: string;
  size: string;
  delay: string;
  tint: string;
}[] = [
  { top: '14%', left: '63%', size: 'w-4 h-4', delay: '0s', tint: 'text-sky-200' },
  { top: '18%', left: '90%', size: 'w-5 h-5', delay: '-0.9s', tint: 'text-yellow-200' },
  { top: '46%', left: '54%', size: 'w-3.5 h-3.5', delay: '-1.6s', tint: 'text-amber-200' },
  { top: '68%', left: '75%', size: 'w-4 h-4', delay: '-2.2s', tint: 'text-yellow-200' },
  { top: '28%', left: '22%', size: 'w-3.5 h-3.5', delay: '-1.1s', tint: 'text-cyan-200' },
  { top: '76%', left: '38%', size: 'w-3 h-3', delay: '-0.5s', tint: 'text-amber-300' },
];

export function HeroEffectsOverlay() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden z-[5]"
    >
      {/* Ambient sky lightning flash glow */}
      <div className="animate-hero-flash absolute inset-0 bg-[radial-gradient(ellipse_at_68%_22%,rgba(56,189,248,0.42),rgba(0,112,240,0.16)_38%,transparent_72%)] mix-blend-screen" />

      {/* Secondary warm golden aura drifting near bottom treasures */}
      <div className="animate-hero-aura absolute inset-x-0 bottom-0 h-1/2 bg-[radial-gradient(ellipse_at_72%_95%,rgba(255,176,0,0.28),rgba(255,128,0,0.08)_42%,transparent_74%)] mix-blend-screen" />

      {/* Smooth glossy diagonal shimmer sweep across the banner */}
      <div className="animate-hero-sweep absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-sky-200/15 to-transparent" />

      {/* Animated electric lightning bolts (SVG) */}
      <svg
        viewBox="0 0 1200 400"
        preserveAspectRatio="xMaxYMid slice"
        className="absolute inset-0 w-full h-full mix-blend-screen"
      >
        <defs>
          <filter id="boltGlowCyan" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="4.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="boltGlowGold" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Left storm sky lightning strike */}
        <g className="animate-lightning-a" filter="url(#boltGlowCyan)">
          <path
            d="M210 -8 L242 52 L218 68 L272 138 L248 156 L305 245"
            fill="none"
            stroke="#0096FF"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.7"
          />
          <path
            d="M210 -8 L242 52 L218 68 L272 138 L248 156 L305 245"
            fill="none"
            stroke="#E0F7FF"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M242 52 L286 82 L274 102 L316 128"
            fill="none"
            stroke="#7DD3FC"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.85"
          />
        </g>

        {/* Zeus hand energy arc lightning */}
        <g className="animate-lightning-b" filter="url(#boltGlowCyan)">
          <path
            d="M620 -10 L658 38 L636 58 L692 98 L722 72 L772 86"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.72"
          />
          <path
            d="M620 -10 L658 38 L636 58 L692 98 L722 72 L772 86"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M692 98 L674 142 L646 164 L612 204"
            fill="none"
            stroke="#60A5FA"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>

        {/* Far-right subtle golden-purple arc */}
        <g className="animate-lightning-c" filter="url(#boltGlowGold)">
          <path
            d="M1045 -6 L1018 46 L1042 62 L1006 118 L1032 136 L996 188"
            fill="none"
            stroke="#FACC15"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.6"
          />
          <path
            d="M1045 -6 L1018 46 L1042 62 L1006 118 L1032 136 L996 188"
            fill="none"
            stroke="#FFF7D6"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </svg>

      {/* Soft rising golden & cyan energy motes */}
      {EMBER_PARTICLES.map((mote, i) => (
        <span
          key={i}
          className="animate-hero-mote absolute rounded-full"
          style={
            {
              left: mote.left,
              bottom: mote.bottom,
              width: `${mote.size}px`,
              height: `${mote.size}px`,
              backgroundColor: mote.color,
              boxShadow: `0 0 10px 2px ${mote.color}`,
              animationDelay: mote.delay,
              '--mote-dur': mote.duration,
            } as CSSProperties
          }
        />
      ))}

      {/* Twinkling star glints over Zeus, wand, and golden dragon */}
      {STAR_GLINTS.map((g, i) => (
        <svg
          key={i}
          viewBox="0 0 20 20"
          className={`animate-sparkle-pop absolute ${g.size} ${g.tint} drop-shadow-[0_0_8px_rgba(255,220,100,0.85)]`}
          style={{ top: g.top, left: g.left, animationDelay: g.delay }}
        >
          <path
            fill="currentColor"
            d="M10 0l2.2 7.8L20 10l-7.8 2.2L10 20l-2.2-7.8L0 10l7.8-2.2z"
          />
        </svg>
      ))}
    </div>
  );
}
