import { type CSSProperties, useEffect, useRef } from 'react';

interface CoinSpec {
  left: string;
  delay: string;
  duration: string;
  drift: string;
  size: number;
}

function getCardCoins(seed: number): CoinSpec[] {
  const s = Math.abs(seed) || 1;
  return [
    {
      left: `${10 + (s * 7) % 14}%`,
      delay: `${-((s % 5) * 0.55)}s`,
      duration: '2.7s',
      drift: '10px',
      size: 16,
    },
    {
      left: `${28 + (s * 11) % 16}%`,
      delay: `${-(((s + 2) % 5) * 0.62)}s`,
      duration: '3.1s',
      drift: '-8px',
      size: 14,
    },
    {
      left: `${52 + (s * 13) % 14}%`,
      delay: `${-(((s + 4) % 5) * 0.48)}s`,
      duration: '2.5s',
      drift: '12px',
      size: 17,
    },
    {
      left: `${74 + (s * 17) % 16}%`,
      delay: `${-(((s + 1) % 5) * 0.7)}s`,
      duration: '2.9s',
      drift: '-10px',
      size: 15,
    },
    {
      left: `${40 + (s * 5) % 20}%`,
      delay: `${-(((s + 3) % 5) * 0.58)}s`,
      duration: '3.3s',
      drift: '6px',
      size: 13,
    },
  ];
}

interface JackpotCanvasProps {
  intensity?: 'card' | 'modal';
}

export function JackpotCanvas({ intensity = 'card' }: JackpotCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const coinCount = intensity === 'modal' ? 28 : 20;
    const sparkCount = intensity === 'modal' ? 24 : 14;

    interface Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      r: number;
      spin: number;
      spinSpeed: number;
      phase: number;
    }

    const coins: Particle[] = Array.from({ length: coinCount }, (_, i) => ({
      x: Math.random() * 260,
      y: Math.random() * 260 - 260,
      vx: (Math.random() - 0.5) * 0.9,
      vy: 1.6 + Math.random() * 1.9,
      r: (intensity === 'modal' ? 8 : 6.5) + (i % 3) * 1.6,
      spin: Math.random() * Math.PI * 2,
      spinSpeed: 0.08 + Math.random() * 0.09,
      phase: Math.random() * Math.PI * 2,
    }));

    const sparks = Array.from({ length: sparkCount }, () => ({
      x: Math.random(),
      y: Math.random(),
      size: 2 + Math.random() * 2.8,
      speed: 0.03 + Math.random() * 0.04,
      phase: Math.random() * Math.PI * 2,
    }));

    let t = 0;

    const drawCoin = (c: Particle) => {
      const scaleX = Math.max(0.22, Math.abs(Math.cos(c.spin)));
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.scale(scaleX, 1);

      // Outer coin rim
      const grad = ctx.createRadialGradient(-c.r * 0.25, -c.r * 0.25, c.r * 0.1, 0, 0, c.r);
      grad.addColorStop(0, '#FFF7CC');
      grad.addColorStop(0.45, '#FACC15');
      grad.addColorStop(0.85, '#D97706');
      grad.addColorStop(1, '#92400E');

      ctx.beginPath();
      ctx.arc(0, 0, c.r, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.85)';
      ctx.stroke();

      // Inner ring
      ctx.beginPath();
      ctx.arc(0, 0, c.r * 0.66, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(146, 64, 14, 0.45)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.restore();
    };

    const tick = () => {
      t += 0.02;
      if (width > 0 && height > 0) {
        ctx.clearRect(0, 0, width, height);

        // Rotating sunburst rays
        ctx.save();
        ctx.translate(width * 0.5, height * 0.45);
        ctx.rotate(t * 0.35);
        const rays = 10;
        const maxRad = Math.max(width, height) * 0.85;
        for (let i = 0; i < rays; i++) {
          const angle = (i / rays) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.arc(0, 0, maxRad, angle, angle + 0.14);
          ctx.closePath();
          const rayGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, maxRad);
          rayGrad.addColorStop(0, 'rgba(250, 204, 21, 0.22)');
          rayGrad.addColorStop(1, 'rgba(250, 204, 21, 0)');
          ctx.fillStyle = rayGrad;
          ctx.fill();
        }
        ctx.restore();

        // Twinkling star sparks
        for (const s of sparks) {
          s.phase += s.speed;
          const alpha = Math.max(0, Math.sin(s.phase)) * 0.9;
          if (alpha > 0.05) {
            const px = s.x * width;
            const py = s.y * height;
            ctx.save();
            ctx.translate(px, py);
            ctx.fillStyle = `rgba(254, 240, 138, ${alpha})`;
            ctx.beginPath();
            ctx.moveTo(0, -s.size * 1.8);
            ctx.lineTo(s.size * 0.45, -s.size * 0.45);
            ctx.lineTo(s.size * 1.8, 0);
            ctx.lineTo(s.size * 0.45, s.size * 0.45);
            ctx.lineTo(0, s.size * 1.8);
            ctx.lineTo(-s.size * 0.45, s.size * 0.45);
            ctx.lineTo(-s.size * 1.8, 0);
            ctx.lineTo(-s.size * 0.45, -s.size * 0.45);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
        }

        // Tumbling gold coins
        for (const c of coins) {
          c.x += c.vx + Math.sin(t + c.phase) * 0.3;
          c.y += c.vy;
          c.spin += c.spinSpeed;
          if (c.y > height + c.r * 2) {
            c.y = -c.r * 2 - Math.random() * 40;
            c.x = Math.random() * width;
          }
          if (c.x < -c.r) c.x = width + c.r;
          if (c.x > width + c.r) c.x = -c.r;
          drawCoin(c);
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [intensity]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full z-10"
    />
  );
}

interface JackpotCardOverlayProps {
  seed: number;
  hovered?: boolean;
}

export function JackpotCardOverlay({ seed, hovered = false }: JackpotCardOverlayProps) {
  const coins = getCardCoins(seed);
  const sweepDelay = `${-((seed % 7) * 0.55)}s`;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden z-10"
    >
      {/* Glossy diagonal jackpot light sweep */}
      <div
        className="animate-jackpot-sweep absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-amber-200/30 to-transparent"
        style={{ animationDelay: sweepDelay }}
      />

      {/* Full 60fps canvas celebration when hovered, lightweight GPU coin rain always active */}
      {hovered ? (
        <JackpotCanvas intensity="card" />
      ) : (
        <>
          {coins.map((coin, idx) => (
            <span
              key={idx}
              className="animate-coin-fall absolute top-0 rounded-full border border-yellow-200/90 shadow-[0_2px_4px_rgba(0,0,0,0.55)]"
              style={
                {
                  left: coin.left,
                  width: `${coin.size}px`,
                  height: `${coin.size}px`,
                  background:
                    'radial-gradient(circle at 35% 30%, #fef9c3 0%, #facc15 45%, #b45309 100%)',
                  boxShadow:
                    'inset 0 0 0 2px rgba(146,64,14,0.35), 0 2px 4px rgba(0,0,0,0.5)',
                  animationDelay: coin.delay,
                  '--coin-dur': coin.duration,
                  '--coin-drift': coin.drift,
                } as CSSProperties
              }
            />
          ))}

          {/* Twinkling jackpot glints */}
          <svg
            viewBox="0 0 16 16"
            className="animate-sparkle-pop absolute top-3 right-3 w-3.5 h-3.5 text-yellow-200 drop-shadow-[0_0_6px_rgba(250,204,21,0.9)]"
            style={{ animationDelay: `${-((seed % 4) * 0.5)}s` }}
          >
            <path
              fill="currentColor"
              d="M8 0l1.8 6.2L16 8l-6.2 1.8L8 16l-1.8-6.2L0 8l6.2-1.8z"
            />
          </svg>
          <svg
            viewBox="0 0 16 16"
            className="animate-sparkle-pop absolute bottom-10 left-3 w-3 h-3 text-amber-200 drop-shadow-[0_0_6px_rgba(251,191,36,0.9)]"
            style={{ animationDelay: `${-((seed % 5) * 0.4 + 0.8)}s` }}
          >
            <path
              fill="currentColor"
              d="M8 0l1.8 6.2L16 8l-6.2 1.8L8 16l-1.8-6.2L0 8l6.2-1.8z"
            />
          </svg>
        </>
      )}

      {/* Subtle animated JACKPOT shimmer label at top-right */}
      <div className="animate-jackpot-pulse absolute top-1.5 right-1.5 flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-950/55 backdrop-blur-[2px] border border-amber-300/35 shadow-sm">
        <svg viewBox="0 0 16 16" className="w-2.5 h-2.5 text-yellow-300 shrink-0" aria-hidden="true">
          <path fill="currentColor" d="M8 0l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" />
        </svg>
        <span className="font-mono text-[9px] font-extrabold tracking-wider uppercase bg-gradient-to-r from-yellow-200 via-amber-300 to-yellow-100 bg-clip-text text-transparent">
          JACKPOT
        </span>
      </div>
    </div>
  );
}
