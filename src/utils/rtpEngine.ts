import { RawSlotGame } from '../data/games';

export type RtpLevel = 'high' | 'medium' | 'low';

export type GameGenre =
  | 'all'
  | 'olympus'
  | 'mahjong'
  | 'sweet'
  | 'oriental'
  | 'megaways'
  | 'classic';

export interface PatternStep {
  stepNumber: number;
  title: string;
  spins: number;
  spinLabel: string;
  mode: string;
  turbo: 'ON' | 'OFF';
  quickSpin: 'ON' | 'OFF';
  doubleChance: 'ON' | 'OFF';
  note: string;
}

export interface EnrichedSlotGame extends RawSlotGame {
  rtp: number;
  level: RtpLevel;
  levelLabel: string;
  volatility: number;
  stakeRange: string;
  hotHours: string;
  genre: Exclude<GameGenre, 'all'>;
  genreLabel: string;
  buySpinNote: string;
  patternSummary: string;
  steps: PatternStep[];
}

export const GENRE_OPTIONS: { id: GameGenre; label: string }[] = [
  { id: 'all', label: 'Semua Jenis' },
  { id: 'olympus', label: 'Mitologi & Dewa' },
  { id: 'mahjong', label: 'Mahjong & Kartu' },
  { id: 'sweet', label: 'Permen & Buah' },
  { id: 'oriental', label: 'Naga & Oriental' },
  { id: 'megaways', label: 'Megaways & 1000x' },
  { id: 'classic', label: 'Klasik & Petualangan' },
];

const GENRE_LABELS: Record<Exclude<GameGenre, 'all'>, string> = {
  olympus: 'Mitologi & Dewa',
  mahjong: 'Mahjong & Kartu',
  sweet: 'Permen & Buah',
  oriental: 'Naga & Oriental',
  megaways: 'Megaways & 1000x',
  classic: 'Klasik & Petualangan',
};

function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function detectGenre(name: string): Exclude<GameGenre, 'all'> {
  const lower = name.toLowerCase();
  if (/(mahjong|poker|ace|blackjack|baccarat|card|bingo|domino|tiles)/.test(lower)) {
    return 'mahjong';
  }
  if (/(olympus|zeus|athena|hades|poseidon|apollo|thor|valhalla|odin|anubis|egypt|pharaoh|ra|cleopatra|aztec|god|titan|vulcan|hercules|medusa|sparta)/.test(lower)) {
    return 'olympus';
  }
  if (/(sugar|sweet|candy|bonanza|fruit|berry|melon|cherry|banana|pinata|cake|donut|lollipop|jelly|peach|lemon)/.test(lower)) {
    return 'sweet';
  }
  if (/(dragon|tiger|panda|neko|fortune|cai|shen|caishen|lucky|lion|koi|jade|prosperity|fu|mei|emperor|dynasty|monkey|ox|rabbit|snake|zodiac|phoenix|bao)/.test(lower)) {
    return 'oriental';
  }
  if (/(megaways|1000|x1000|ways|maxways|infinity|hyper|ultra|xways|super)/.test(lower)) {
    return 'megaways';
  }
  return 'classic';
}

export function getRtpCycleSeed(timestampMs: number = Date.now()): number {
  return Math.floor(timestampMs / (15 * 60 * 1000));
}

export function formatCycleTimeWib(cycleSeed: number): string {
  const slotMs = cycleSeed * 15 * 60 * 1000;
  const formatted = new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Asia/Jakarta',
  }).format(new Date(slotMs));
  return `${formatted.replace('.', ':')} WIB`;
}

export function computeRtp(game: RawSlotGame, cycleSeed: number): number {
  const day = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
  }).format(new Date(cycleSeed * 15 * 60 * 1000));
  const hash = hashString(`${day}|${cycleSeed}|${game.provider}|${game.name}`);
  // Realistic RTP spread from 42% to 98%
  return 42 + (hash % 57);
}

export function getRtpLevel(rtp: number): RtpLevel {
  if (rtp >= 78) return 'high';
  if (rtp >= 60) return 'medium';
  return 'low';
}

export function getRtpLevelLabel(level: RtpLevel): string {
  if (level === 'high') return 'Gacor';
  if (level === 'medium') return 'Stabil';
  return 'Rendah';
}

export function buildPatternSteps(game: RawSlotGame, rtp: number, cycleSeed: number): PatternStep[] {
  const seed = hashString(`${cycleSeed}|${game.provider}|${game.name}|pattern`);
  const s1 = [10, 15, 20, 25][seed % 4];
  const s2 = [20, 30, 40, 50][(seed >>> 2) % 4];
  const s3 = [10, 15, 20, 30][(seed >>> 4) % 4];
  const s4 = [10, 15, 20, 25][(seed >>> 6) % 4];

  const dcPrimary: 'ON' | 'OFF' = rtp >= 75 ? 'ON' : 'OFF';
  const dcSecondary: 'ON' | 'OFF' = (seed & 1) === 1 ? 'ON' : 'OFF';

  return [
    {
      stepNumber: 1,
      title: 'Pemanasan Awal',
      spins: s1,
      spinLabel: `${s1}x Manual`,
      mode: 'Manual Spin',
      turbo: 'OFF',
      quickSpin: 'OFF',
      doubleChance: dcSecondary,
      note: 'Gunakan nominal bet dasar untuk membaca ritme simbol awal.',
    },
    {
      stepNumber: 2,
      title: 'Dorong Scatter',
      spins: s2,
      spinLabel: `${s2}x Turbo`,
      mode: 'Auto Spin',
      turbo: 'ON',
      quickSpin: 'OFF',
      doubleChance: dcPrimary,
      note: 'Aktifkan turbo untuk mempercepat putaran mengejar simbol scatter.',
    },
    {
      stepNumber: 3,
      title: 'Kunci Pola Tengah',
      spins: s3,
      spinLabel: `${s3}x Quick`,
      mode: 'Auto Spin',
      turbo: 'OFF',
      quickSpin: 'ON',
      doubleChance: dcPrimary === 'ON' ? 'OFF' : 'ON',
      note: 'Alihkan ke quick spin agar kombinasi perkalian lebih terjaga.',
    },
    {
      stepNumber: 4,
      title: 'Penutup / Evaluasi',
      spins: s4,
      spinLabel: `${s4}x Manual`,
      mode: 'Manual Spin',
      turbo: 'OFF',
      quickSpin: 'ON',
      doubleChance: dcPrimary,
      note: 'Naikkan bet 1 tingkat jika scatter mulai sering muncul, atau jeda sejenak.',
    },
  ];
}

export function enrichGame(game: RawSlotGame, cycleSeed: number): EnrichedSlotGame {
  const rtp = computeRtp(game, cycleSeed);
  const level = getRtpLevel(rtp);
  const levelLabel = getRtpLevelLabel(level);

  const volSeed = hashString(`${game.provider}|${game.name}|vol`);
  const volatility = rtp >= 86 ? 5 : rtp >= 74 ? 4 : rtp >= 60 ? 3 : 2 + (volSeed % 2);

  const stakeSeed = hashString(`${game.provider}|${game.name}|stake`);
  const minimums = [200, 400, 600, 800, 1000];
  const minBet = minimums[stakeSeed % minimums.length].toLocaleString('id-ID');
  const stakeRange = `Rp ${minBet}`;

  const hourSeed = hashString(`${cycleSeed}|${game.provider}|${game.name}|hours`);
  const startHour = (14 + (hourSeed % 10)) % 24;
  const startMin = (hourSeed % 2) === 0 ? '00' : '30';
  const endHour = (startHour + 2) % 24;
  const hotHours = `${String(startHour).padStart(2, '0')}:${startMin} - ${String(endHour).padStart(2, '0')}:${startMin} WIB`;

  const genre = detectGenre(game.name);
  const genreLabel = GENRE_LABELS[genre];
  const steps = buildPatternSteps(game, rtp, cycleSeed);
  const patternSummary = steps.map((s) => `${s.spins}x ${s.turbo === 'ON' ? 'Turbo' : s.quickSpin === 'ON' ? 'Quick' : 'Manual'}`).join(' · ');

  const buySpinNote = rtp >= 82
    ? 'Buy Free Spin atau Spin Murni Sama Kuat'
    : rtp >= 68
    ? 'Disarankan Spin Murni + DC ON'
    : 'Gunakan Bet Kecil Terlebih Dahulu';

  return {
    ...game,
    rtp,
    level,
    levelLabel,
    volatility,
    stakeRange,
    hotHours,
    genre,
    genreLabel,
    buySpinNote,
    patternSummary,
    steps,
  };
}

export function formatPatternForCopy(game: EnrichedSlotGame): string {
  const lines = [
    `POLA GACOR: ${game.name} (${game.provider})`,
    `RTP Live: ${game.rtp}% (${game.levelLabel}) | Jam Gacor: ${game.hotHours}`,
    `Min Bet: ${game.stakeRange} | Strategi: ${game.buySpinNote}`,
    `---`,
    ...game.steps.map(
      (s) =>
        `${s.stepNumber}. ${s.spinLabel} (${s.mode}) | Turbo: ${s.turbo} | Quick: ${s.quickSpin} | DC: ${s.doubleChance}`
    ),
  ];
  return lines.join('\n');
}

export function formatTodayIndonesian(): string {
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(new Date());
}
