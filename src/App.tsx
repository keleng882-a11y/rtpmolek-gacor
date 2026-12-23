import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  LayoutGrid,
  Layers,
  Link2,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { RAW_GAMES } from './data/games';
import { PROVIDERS } from './data/providers';
import { GameCard } from './components/GameCard';
import { getProviderLogoWellClass, ProviderLogo } from './components/GameThumbnail';
import { HeroEffectsOverlay } from './components/HeroEffects';
import { PatternModal } from './components/PatternModal';
import { ProviderSidebar } from './components/ProviderSidebar';
import {
  EnrichedSlotGame,
  formatCycleTimeWib,
  formatTodayIndonesian,
  GameGenre,
  GENRE_OPTIONS,
  getRtpCycleSeed,
  RtpLevel,
  enrichGame,
} from './utils/rtpEngine';

type ViewMode = 'grouped' | 'grid';
type SortOption = 'rtp-desc' | 'rtp-asc' | 'az' | 'za' | 'default';

const PAGE_SIZE = 48;
const DEFAULT_PLAY_URL = 'https://molektoto01a.com/';
const PLAY_URL_STORAGE_KEY = 'rtp-live:play-url:v2';

function readStoredPlayUrl(): string {
  try {
    const saved = window.localStorage.getItem(PLAY_URL_STORAGE_KEY);
    if (saved && /^https?:\/\//i.test(saved)) return saved;
  } catch {
    // ignore storage errors
  }
  return DEFAULT_PLAY_URL;
}

export function App() {
  const [cycleSeed, setCycleSeed] = useState<number>(() => getRtpCycleSeed());

  // Auto-update RTP percentages and patterns every 15-minute slot without page reload
  useEffect(() => {
    const intervalId = window.setInterval(() => {
      const nextSeed = getRtpCycleSeed();
      setCycleSeed((prev) => (prev !== nextSeed ? nextSeed : prev));
    }, 30_000);
    return () => window.clearInterval(intervalId);
  }, []);

  const [playUrl, setPlayUrl] = useState<string>(readStoredPlayUrl);
  const [editingLink, setEditingLink] = useState(false);
  const [linkDraft, setLinkDraft] = useState(playUrl);
  const [selectedProvider, setSelectedProvider] = useState<string>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('grouped');
  const [genreFilter, setGenreFilter] = useState<GameGenre>('all');
  const [levelFilter, setLevelFilter] = useState<'all' | RtpLevel>('all');
  const [sortBy, setSortBy] = useState<SortOption>('default');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [activeGame, setActiveGame] = useState<EnrichedSlotGame | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [logoFailed, setLogoFailed] = useState(false);

  const handleSavePlayUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = linkDraft.trim();
    if (!/^https?:\/\//i.test(trimmed)) {
      showToast('Masukkan link yang valid (diawali https://)');
      return;
    }
    setPlayUrl(trimmed);
    try {
      window.localStorage.setItem(PLAY_URL_STORAGE_KEY, trimmed);
    } catch {
      // ignore storage errors
    }
    setEditingLink(false);
    showToast('Link tombol Main berhasil diperbarui');
  };

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2400);
  }, []);

  const handleCopySuccess = useCallback(
    (name: string) => {
      showToast(`Pola ${name} disalin ke clipboard`);
    },
    [showToast]
  );

  // Enrich games once per RTP cycle
  const enrichedGames = useMemo<EnrichedSlotGame[]>(() => {
    return RAW_GAMES.map((g) => enrichGame(g, cycleSeed));
  }, [cycleSeed]);

  // Filtered and sorted games
  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = enrichedGames.filter((g) => {
      if (selectedProvider === 'top-gacor') {
        if (g.rtp < 85) return false;
      } else if (selectedProvider !== 'all' && g.provider !== selectedProvider) {
        return false;
      }
      if (genreFilter !== 'all' && g.genre !== genreFilter) return false;
      if (levelFilter !== 'all' && g.level !== levelFilter) return false;
      if (q && !`${g.name} ${g.provider}`.toLowerCase().includes(q)) return false;
      return true;
    });

    if (sortBy === 'rtp-desc') {
      list.sort((a, b) => b.rtp - a.rtp || a.name.localeCompare(b.name, 'id'));
    } else if (sortBy === 'rtp-asc') {
      list.sort((a, b) => a.rtp - b.rtp || a.name.localeCompare(b.name, 'id'));
    } else if (sortBy === 'az') {
      list.sort((a, b) => a.name.localeCompare(b.name, 'id'));
    } else if (sortBy === 'za') {
      list.sort((a, b) => b.name.localeCompare(a.name, 'id'));
    }
    return list;
  }, [enrichedGames, selectedProvider, genreFilter, levelFilter, searchQuery, sortBy]);

  // Grouped by Provider for "Susun Per Provider" view
  const groupedByProvider = useMemo(() => {
    const map = new Map<string, EnrichedSlotGame[]>();
    for (const p of PROVIDERS) {
      map.set(p.name, []);
    }
    for (const g of filteredGames) {
      const bucket = map.get(g.provider);
      if (bucket) {
        bucket.push(g);
      } else {
        map.set(g.provider, [g]);
      }
    }

    return PROVIDERS.map((provider) => {
      const games = map.get(provider.name) ?? [];
      const avgRtp =
        games.length > 0
          ? Math.round(games.reduce((acc, item) => acc + item.rtp, 0) / games.length)
          : 0;
      return {
        provider,
        games,
        avgRtp,
      };
    }).filter((group) => group.games.length > 0);
  }, [filteredGames]);

  const isGroupedActive =
    viewMode === 'grouped' && selectedProvider === 'all' && searchQuery.trim() === '';

  const showAllGrid = selectedProvider !== 'all';

  const visibleGridGames = useMemo(
    () => (showAllGrid ? filteredGames : filteredGames.slice(0, visibleCount)),
    [filteredGames, showAllGrid, visibleCount]
  );

  const handleSelectProvider = (providerName: string) => {
    setSelectedProvider(providerName);
    setVisibleCount(PAGE_SIZE);
    document.getElementById('katalog-slot')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleResetFilters = () => {
    setSelectedProvider('all');
    setGenreFilter('all');
    setLevelFilter('all');
    setSortBy('default');
    setSearchQuery('');
    setVisibleCount(PAGE_SIZE);
    setViewMode('grouped');
  };

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const hasActiveFilters =
    selectedProvider !== 'all' ||
    genreFilter !== 'all' ||
    levelFilter !== 'all' ||
    searchQuery.trim() !== '';

  return (
    <div className="min-h-screen flex flex-col soft-pearl-canvas text-sky-50">
      {/* Top Bar: Full-width 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 border-b border-[#0090F0]/35 bg-[#051633]/92 backdrop-blur-md shadow-[0_8px_28px_-12px_rgba(0,0,0,0.6)]">
        <div className="w-full px-3 sm:px-5 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Logo */}
          <a
            href={playUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Kunjungi situs utama MOLEKTOTO"
            className="inline-flex items-center shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFA800] rounded-lg transition-opacity hover:opacity-90"
          >
            {logoFailed ? (
              <span className="font-display text-lg font-bold tracking-tight whitespace-nowrap">
                <span className="text-[#29A8FF]">MOLEK</span>
                <span className="text-[#FFA800]">TOTO</span>
              </span>
            ) : (
              <img
                src="https://molektoto01a.com/images/logoweb.png"
                alt="MOLEKTOTO"
                referrerPolicy="no-referrer"
                onError={() => setLogoFailed(true)}
                className="h-9 sm:h-10 w-auto object-contain select-none drop-shadow-[0_2px_10px_rgba(0,144,240,0.35)]"
              />
            )}
          </a>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-sky-100/90"
          >
            <button
              type="button"
              onClick={() => {
                setSelectedProvider('all');
                setViewMode('grouped');
                scrollToSection('katalog-slot');
              }}
              className="hover:text-[#FFC145] transition-colors whitespace-nowrap shrink-0"
            >
              Semua Provider
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedProvider('top-gacor');
                scrollToSection('katalog-slot');
              }}
              className="hover:text-[#FFC145] transition-colors whitespace-nowrap shrink-0"
            >
              Top Gacor
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedProvider('all');
                setViewMode('grid');
                scrollToSection('katalog-slot');
              }}
              className="hover:text-[#FFC145] transition-colors whitespace-nowrap shrink-0"
            >
              Semua Game
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('panduan-pola')}
              className="hover:text-[#FFC145] transition-colors whitespace-nowrap shrink-0"
            >
              Panduan Pola
            </button>
          </nav>

          {/* Zone 3: Login & Daftar actions */}
          <div className="flex items-center gap-2.5 shrink-0">
            <a
              href={playUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-lg bg-[#0A2658] hover:bg-[#0F3578] border border-[#0090F0]/55 hover:border-[#38BDF8] text-sky-50 font-semibold text-xs whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
            >
              LOGIN
            </a>
            <a
              href={playUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#FFB000] via-[#FF9900] to-[#EE6D00] hover:from-[#FFC033] hover:to-[#FF8000] text-slate-950 font-bold text-xs whitespace-nowrap shrink-0 shadow-sm border border-[#FFC450]/65 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFA800]"
            >
              DAFTAR
            </a>
          </div>
        </div>
      </header>

      {/* Main Content (Full-width edge-to-edge) */}
      <main id="top" className="flex-1 w-full px-3 sm:px-5 py-4 sm:py-5">
        {/* Hero Overview with Compact Uncropped Banner Artwork & Lightning Effects */}
        <section className="relative overflow-hidden rounded-2xl border border-[#00A2FF]/50 bg-[#020A26] shadow-[0_20px_50px_-14px_rgba(0,136,255,0.48)] md:h-[290px] lg:h-[330px]">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-2 left-2 z-20 w-3 h-3 border-t-2 border-l-2 border-[#FFB020]/90 rounded-tl-sm"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2 right-2 z-20 w-3 h-3 border-b-2 border-r-2 border-[#FFB020]/90 rounded-br-sm"
          />
          {/* Right-aligned full-height 3:1 image with seamless left-edge feather */}
          <div className="relative md:h-full md:w-fit md:ml-auto">
            <img
              src="/assets/aistudio/image_96ba3324.png"
              alt="RTP Game Lengkap & Panduan Pola Semua Provider"
              className="w-full h-auto md:h-full md:w-auto block select-none"
            />
            <div
              aria-hidden="true"
              className="hidden md:block pointer-events-none absolute inset-y-0 left-0 w-52 bg-gradient-to-r from-[#020A26] via-[#020A26]/78 to-transparent"
            />
            <div
              aria-hidden="true"
              className="md:hidden pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#020A26] to-transparent"
            />
          </div>

          {/* Animated Lightning Bolts, Ambient Glow & Golden Shimmer Overlay */}
          <HeroEffectsOverlay />

          <div className="relative md:absolute md:inset-y-0 md:left-0 md:flex md:items-center z-20 px-5 py-5 sm:px-8 md:px-10 md:py-5 md:max-w-[54%] bg-[#020A26] md:bg-transparent border-t border-[#0090F0]/25 md:border-t-0">
            <div>
              <p className="text-xs font-semibold text-[#FFD166] drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]">
                Update RTP Otomatis · {formatTodayIndonesian()} · {formatCycleTimeWib(cycleSeed)}
              </p>
              <h1 className="mt-1.5 font-display text-xl sm:text-2xl lg:text-[2rem] font-bold tracking-wide text-white leading-[1.18] text-balance drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]">
                RTP Game Lengkap &amp; Panduan Pola Semua Provider
              </h1>
              <p className="mt-2 text-sm text-sky-100/95 leading-relaxed drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]">
                Jelajahi seluruh koleksi game yang disusun rapi berdasarkan provider resmi, lengkap dengan tampilan asli, persentase RTP terkini, jam aktif, dan urutan pola siap pakai.
              </p>

              <ul className="mt-3.5 pt-3.5 border-t border-sky-300/25 grid grid-cols-2 gap-x-6 gap-y-2 max-w-md">
                {['Bebas Ribet', 'Tampilan Jelas', 'Mudah Dipilih', 'Rapi & Cepat'].map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#FFD166] whitespace-nowrap drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]"
                  >
                    <ArrowRight className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Running Text Bar */}
        <div className="mt-5 border border-[#FFA800]/55 rounded-xl bg-gradient-to-r from-[#07204D] via-[#0D3476] to-[#07204D] shadow-[inset_0_1px_0_0_rgba(56,189,248,0.18)] marquee-wrap overflow-hidden">
          <div className="animate-marquee py-2.5 text-xs font-semibold text-[#FFD166] whitespace-nowrap">
            <span className="pr-16">
              🔥 LIVE UPDATE: Direktori game resmi terlengkap dengan info persentase RTP real-time &amp; panduan pola siap pakai untuk semua provider!
            </span>
            <span className="pr-16" aria-hidden="true">
              🔥 LIVE UPDATE: Direktori game resmi terlengkap dengan info persentase RTP real-time &amp; panduan pola siap pakai untuk semua provider!
            </span>
          </div>
        </div>

        {/* Workspace: Top Provider Selector + Full-Width Catalog */}
        <section id="katalog-slot" className="pt-5 space-y-5">
          {/* Unified Top Provider Grid */}
          <ProviderSidebar
            providers={PROVIDERS}
            selectedProvider={selectedProvider}
            onSelectProvider={handleSelectProvider}
          />

          {/* Full-Width Main Catalog Viewport */}
          <div className="w-full space-y-5">
              {/* Filter & Search Toolbar */}
              <div className="relative bg-[#081D42] soft-grid-surface border border-[#0090F0]/35 shadow-[inset_0_1px_0_0_rgba(56,189,248,0.14),0_12px_28px_-12px_rgba(0,0,0,0.45)] rounded-2xl p-4 space-y-3">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1.5 left-1.5 w-2 h-2 border-t border-l border-[#FFA800]/75 rounded-tl-sm"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-1.5 right-1.5 w-2 h-2 border-b border-r border-[#FFA800]/75 rounded-br-sm"
                />
                <div className="flex flex-col md:flex-row gap-3">
                  {/* Search Input */}
                  <label className="relative flex-1 block">
                    <span className="sr-only">Cari nama game atau provider</span>
                    <Search className="w-4 h-4 text-sky-300/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setVisibleCount(PAGE_SIZE);
                      }}
                      placeholder="Cari nama game atau provider (mis. Gates of Olympus, Mahjong)..."
                      className="w-full pl-10 pr-9 py-2.5 rounded-lg bg-[#05132B] border border-[#0080E0]/35 text-sm text-white placeholder:text-sky-200/45 shadow-[inset_0_1px_0_0_rgba(56,189,248,0.08)] focus:outline-none focus:border-[#FFA800] transition-colors"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        aria-label="Hapus pencarian"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-sky-300 hover:text-white"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </label>

                  {/* View Mode Switcher */}
                  <div
                    role="group"
                    aria-label="Mode tampilan katalog"
                    className="inline-flex items-center p-1 rounded-lg bg-[#05132B] border border-[#0080E0]/35 shrink-0 self-start md:self-auto"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setViewMode('grouped');
                        setSelectedProvider('all');
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${
                        viewMode === 'grouped' && selectedProvider === 'all'
                          ? 'bg-gradient-to-r from-[#FFB000] to-[#F07800] text-slate-950 shadow-sm'
                          : 'text-sky-100/80 hover:text-white'
                      }`}
                    >
                      <Layers className="w-3.5 h-3.5" />
                      <span>Per Provider</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('grid')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${
                        viewMode === 'grid' || selectedProvider !== 'all'
                          ? 'bg-gradient-to-r from-[#FFB000] to-[#F07800] text-slate-950 shadow-sm'
                          : 'text-sky-100/80 hover:text-white'
                      }`}
                    >
                      <LayoutGrid className="w-3.5 h-3.5" />
                      <span>Semua Grid</span>
                    </button>
                  </div>
                </div>

                {/* Secondary Row: Genre Chips + RTP Level + Sort */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#0090F0]/22">
                  {/* Genre Filter Buttons */}
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 max-w-full">
                    {GENRE_OPTIONS.map((genre) => {
                      const active = genreFilter === genre.id;
                      return (
                        <button
                          key={genre.id}
                          type="button"
                          onClick={() => {
                            setGenreFilter(genre.id);
                            setVisibleCount(PAGE_SIZE);
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                            active
                              ? 'bg-[#007BE0] text-white border border-[#38BDF8]/80 shadow-xs'
                              : 'bg-[#05132B] text-sky-100/85 border border-[#0080E0]/30 hover:border-[#FFA800]/70 hover:text-white'
                          }`}
                        >
                          {genre.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Level & Sort Selects */}
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="relative">
                      <select
                        aria-label="Filter tingkat RTP"
                        value={levelFilter}
                        onChange={(e) => {
                          setLevelFilter(e.target.value as 'all' | RtpLevel);
                          setVisibleCount(PAGE_SIZE);
                        }}
                        className="appearance-none pl-3 pr-8 py-1.5 rounded-lg bg-[#05132B] border border-[#0080E0]/35 text-xs font-medium text-sky-50 focus:outline-none focus:border-[#FFA800]"
                      >
                        <option value="all" className="bg-[#081D42]">Semua RTP</option>
                        <option value="high" className="bg-[#081D42]">Gacor (≥ 78%)</option>
                        <option value="medium" className="bg-[#081D42]">Stabil (60–77%)</option>
                        <option value="low" className="bg-[#081D42]">Rendah (&lt; 60%)</option>
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-sky-300 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>

                    <div className="relative">
                      <select
                        aria-label="Urutkan daftar game"
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as SortOption)}
                        className="appearance-none pl-3 pr-8 py-1.5 rounded-lg bg-[#05132B] border border-[#0080E0]/35 text-xs font-medium text-sky-50 focus:outline-none focus:border-[#FFA800]"
                      >
                        <option value="rtp-desc" className="bg-[#081D42]">RTP Tertinggi</option>
                        <option value="rtp-asc" className="bg-[#081D42]">RTP Terendah</option>
                        <option value="az" className="bg-[#081D42]">Nama A–Z</option>
                        <option value="za" className="bg-[#081D42]">Nama Z–A</option>
                        <option value="default" className="bg-[#081D42]">Urutan Provider</option>
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-sky-300 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Active Results Summary Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-sky-200/80">
                <div>
                  Menampilkan{' '}
                  {selectedProvider === 'top-gacor'
                    ? 'daftar game kategori Top Gacor (≥ 85%)'
                    : selectedProvider !== 'all'
                    ? `daftar game dari provider ${selectedProvider}`
                    : 'daftar game dari seluruh provider'}
                </div>

                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      setLinkDraft(playUrl);
                      setEditingLink((prev) => !prev);
                    }}
                    className="inline-flex items-center gap-1.5 text-sky-100 hover:text-[#FFC145] font-medium whitespace-nowrap transition-colors"
                  >
                    <Link2 className="w-3.5 h-3.5" />
                    <span>Atur Link Main</span>
                  </button>

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="inline-flex items-center gap-1.5 text-[#FFC145] hover:text-[#FFD670] font-semibold whitespace-nowrap transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset Filter</span>
                    </button>
                  )}
                </div>
              </div>

              {editingLink && (
                <form
                  onSubmit={handleSavePlayUrl}
                  className="bg-[#081D42] border border-[#FFA800]/55 rounded-xl p-3.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shadow-md"
                >
                  <label className="flex-1 flex items-center gap-2 min-w-0">
                    <span className="text-xs font-medium text-sky-100 whitespace-nowrap shrink-0">
                      Link Tujuan Tombol Main:
                    </span>
                    <input
                      type="url"
                      value={linkDraft}
                      onChange={(e) => setLinkDraft(e.target.value)}
                      placeholder="https://..."
                      required
                      className="flex-1 min-w-0 px-3 py-1.5 rounded-lg bg-[#05132B] border border-[#0080E0]/40 text-xs text-white focus:outline-none focus:border-[#FFA800]"
                    />
                  </label>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="submit"
                      className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-[#FFB000] to-[#F07800] hover:from-[#FFC033] hover:to-[#FF8000] text-slate-950 font-bold text-xs whitespace-nowrap transition-colors"
                    >
                      Simpan
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingLink(false)}
                      className="px-3 py-1.5 rounded-lg bg-[#0D2E66] hover:bg-[#13408C] text-sky-100 text-xs font-medium whitespace-nowrap transition-colors"
                    >
                      Batal
                    </button>
                  </div>
                </form>
              )}

              {/* Empty State */}
              {filteredGames.length === 0 ? (
                <div className="bg-[#081D42] soft-grid-surface border border-[#0090F0]/35 rounded-2xl p-10 text-center space-y-3">
                  <p className="font-display text-lg font-bold text-white">
                    Tidak ada game yang cocok dengan filter Anda
                  </p>
                  <p className="text-sm text-sky-200/80 max-w-md mx-auto">
                    Coba ubah kata kunci pencarian, pilih jenis slot lain, atau reset semua filter untuk melihat seluruh katalog.
                  </p>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-[#FFB000] to-[#F07800] hover:from-[#FFC033] hover:to-[#FF8000] text-slate-950 font-bold text-xs transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Tampilkan Semua Game</span>
                  </button>
                </div>
              ) : isGroupedActive ? (
                /* Grouped By Provider View */
                <div className="space-y-10">
                  {groupedByProvider.map(({ provider, games, avgRtp }) => {
                    return (
                      <section
                        key={provider.name}
                        aria-labelledby={`provider-heading-${provider.name}`}
                        className="space-y-4"
                      >
                        <div className="relative flex flex-wrap items-center justify-between gap-4 px-4 py-3 rounded-xl bg-gradient-to-r from-[#0A2557] via-[#0E316E] to-[#081D42] soft-grid-surface border border-[#0090F0]/40 shadow-[inset_0_1px_0_0_rgba(56,189,248,0.16),0_8px_20px_-12px_rgba(0,0,0,0.45)]">
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute top-1 left-1 w-2 h-2 border-t border-l border-[#FFA800]/75 rounded-tl-sm"
                          />
                          <div className="flex items-center gap-3.5 min-w-0">
                            <div className={`w-12 h-9 rounded-lg border flex items-center justify-center p-1 shrink-0 shadow-xs ${getProviderLogoWellClass(provider.name)}`}>
                              <ProviderLogo
                                src={provider.logo}
                                name={provider.name}
                                className="w-full h-full"
                              />
                            </div>
                            <div className="min-w-0">
                              <h2
                                id={`provider-heading-${provider.name}`}
                                className="font-display text-lg font-bold text-white truncate"
                              >
                                {provider.name}
                              </h2>
                              <p className="text-xs text-[#FFC145] font-mono font-semibold tabular-nums">
                                Rata-rata RTP {avgRtp}%
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleSelectProvider(provider.name)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#051530] hover:bg-[#007BE0] border border-[#0090F0]/50 hover:border-[#38BDF8] text-xs font-semibold text-sky-100 hover:text-white whitespace-nowrap transition-colors"
                          >
                            <span>Fokus Provider</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-3.5">
                          {games.map((game) => (
                            <GameCard
                              key={game.id}
                              game={game}
                              playUrl={playUrl}
                              onSelect={setActiveGame}
                              onCopySuccess={handleCopySuccess}
                            />
                          ))}
                        </div>
                      </section>
                    );
                  })}
                </div>
              ) : (
                /* Flat / Single-Provider Grid View */
                <div className="space-y-6">
                  {selectedProvider !== 'all' && selectedProvider !== 'top-gacor' && (
                    <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-3 rounded-xl bg-gradient-to-r from-[#0A2557] to-[#081D42] soft-grid-surface border border-[#0090F0]/40 shadow-sm">
                      <div className="flex items-center gap-3.5">
                        {(() => {
                          const pInfo = PROVIDERS.find((p) => p.name === selectedProvider);
                          return pInfo ? (
                            <div className={`w-12 h-9 rounded-lg border flex items-center justify-center p-1 shrink-0 shadow-xs ${getProviderLogoWellClass(pInfo.name)}`}>
                              <ProviderLogo
                                src={pInfo.logo}
                                name={pInfo.name}
                                className="w-full h-full"
                              />
                            </div>
                          ) : null;
                        })()}
                        <div>
                          <h2 className="font-display text-xl font-bold text-white">
                            {selectedProvider}
                          </h2>
                          <p className="text-xs text-sky-200/80">
                            Klik kartu game untuk melihat pola lengkap
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedProvider('all')}
                        className="px-3.5 py-2 rounded-lg bg-[#051530] hover:bg-[#007BE0] border border-[#0090F0]/50 hover:border-[#38BDF8] text-xs font-semibold text-sky-100 hover:text-white whitespace-nowrap transition-colors"
                      >
                        Kembali ke Semua Provider
                      </button>
                    </div>
                  )}

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-3.5">
                    {visibleGridGames.map((game) => (
                      <GameCard
                        key={game.id}
                        game={game}
                        playUrl={playUrl}
                        onSelect={setActiveGame}
                        onCopySuccess={handleCopySuccess}
                      />
                    ))}
                  </div>

                  {!showAllGrid && visibleCount < filteredGames.length && (
                    <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                        className="px-6 py-2.5 rounded-lg bg-gradient-to-r from-[#FFB000] via-[#FF9900] to-[#EE6D00] hover:from-[#FFC033] hover:to-[#FF8000] text-slate-950 font-bold text-xs whitespace-nowrap shadow-sm border border-[#FFC450]/60 transition-all"
                      >
                        Tampilkan Lebih Banyak
                      </button>
                      <button
                        type="button"
                        onClick={() => setVisibleCount(filteredGames.length)}
                        className="px-5 py-2.5 rounded-lg bg-[#0D2E66] hover:bg-[#13408C] border border-[#0090F0]/45 hover:border-[#FFA800]/75 text-sky-50 font-semibold text-xs whitespace-nowrap transition-colors"
                      >
                        Tampilkan Semua
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
        </section>

        {/* Guide Section */}
        <section
          id="panduan-pola"
          className="mt-16 pt-10 border-t border-[#0090F0]/28"
        >
          <div className="max-w-2xl mb-6">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
              Cara Membaca RTP Live &amp; Menggunakan Pola Spin
            </h2>
            <p className="mt-1.5 text-sm text-sky-200/80">
              Gunakan kombinasi indikator persentase RTP, jam aktif, dan urutan pola spin sebagai panduan memilih permainan yang sesuai dengan strategi Anda.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="relative bg-[#081D42] soft-grid-surface border border-[#0090F0]/35 shadow-[inset_0_1px_0_0_rgba(56,189,248,0.12),0_10px_24px_-12px_rgba(0,0,0,0.45)] rounded-2xl p-5 space-y-2">
              <p className="font-mono text-xs font-bold text-emerald-400">01. Indikator RTP</p>
              <h3 className="font-display text-base font-bold text-white">
                Prioritaskan RTP ≥ 78%
              </h3>
              <p className="text-xs text-sky-200/80 leading-relaxed">
                Game berstatus Gacor (78%–98%) sedang berada pada performa terbaiknya. Anda dapat memfilter kategori Gacor langsung dari bilah filter di atas.
              </p>
            </div>

            <div className="relative bg-[#081D42] soft-grid-surface border border-[#0090F0]/35 shadow-[inset_0_1px_0_0_rgba(56,189,248,0.12),0_10px_24px_-12px_rgba(0,0,0,0.45)] rounded-2xl p-5 space-y-2">
              <p className="font-mono text-xs font-bold text-[#FFC145]">02. Pola Bertahap</p>
              <h3 className="font-display text-base font-bold text-white">
                Manual, Turbo &amp; Quick Spin
              </h3>
              <p className="text-xs text-sky-200/80 leading-relaxed">
                Klik tombol Pola pada setiap game untuk melihat kombinasi jumlah spin, status Turbo/Quick, dan Double Chance (DC) yang direkomendasikan.
              </p>
            </div>

            <div className="relative bg-[#081D42] soft-grid-surface border border-[#0090F0]/35 shadow-[inset_0_1px_0_0_rgba(56,189,248,0.12),0_10px_24px_-12px_rgba(0,0,0,0.45)] rounded-2xl p-5 space-y-2">
              <p className="font-mono text-xs font-bold text-[#38BDF8]">03. Jam Aktif</p>
              <h3 className="font-display text-base font-bold text-white">
                Sesuaikan Stake &amp; Batas Sesi
              </h3>
              <p className="text-xs text-sky-200/80 leading-relaxed">
                Mulai dari nominal Min Bet pada jam aktif yang tertera. Gunakan tombol Salin Pola untuk menyimpan catatan urutan spin sebelum bermain.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Clean Minimal Footer */}
      <footer className="mt-14 border-t border-[#0080E0]/30 bg-[#041229]">
        <div className="w-full px-3 sm:px-5 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-sky-200/75">
          <p>MOLEKTOTO · Direktori game lengkap &amp; panduan pola semua provider.</p>
          <p>Informasi RTP &amp; pola merupakan panduan referensi harian.</p>
        </div>
      </footer>

      {/* Pattern Detail Modal */}
      <PatternModal
        game={activeGame}
        playUrl={playUrl}
        onClose={() => setActiveGame(null)}
        onCopySuccess={(name) => showToast(`Pola ${name} disalin ke clipboard`)}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-lg bg-[#07204D] border border-[#FFB020]/70 text-xs font-semibold text-[#FFD166] shadow-lg"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default App;
