import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  ChevronRight,
  Heart,
  Pause,
  Play,
  Share2,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { SHORT_SERIES_LIST } from '../data/appData';
import { ShortSeries } from '../types';
import { ResilientImage } from './ResilientImage';

interface ShortSeriesViewProps {
  onShareText: (title: string, text: string) => void;
}

const GENRES = ['All', 'Mythology', 'Romance', 'Drama', 'Comedy', 'Thriller'] as const;

export const ShortSeriesView: React.FC<ShortSeriesViewProps> = ({ onShareText }) => {
  const [selectedGenre, setSelectedGenre] = useState<(typeof GENRES)[number]>('All');
  const [activeSeries, setActiveSeries] = useState<ShortSeries | null>(null);
  const [activeEpisodeIdx, setActiveEpisodeIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});

  const featured = SHORT_SERIES_LIST.find((s) => s.isFeatured) || SHORT_SERIES_LIST[0];

  const filteredSeries = SHORT_SERIES_LIST.filter(
    (s) => selectedGenre === 'All' || s.genre === selectedGenre
  );

  const openPlayer = (series: ShortSeries, epIdx = 0) => {
    setActiveSeries(series);
    setActiveEpisodeIdx(epIdx);
    setProgress(0);
    setIsPlaying(true);
  };

  useEffect(() => {
    if (!activeSeries || !isPlaying) return;
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          if (activeEpisodeIdx < activeSeries.episodes.length - 1) {
            setActiveEpisodeIdx((idx) => idx + 1);
            return 0;
          }
          setIsPlaying(false);
          return 100;
        }
        return prev + 1.25;
      });
    }, 180);
    return () => clearInterval(timer);
  }, [activeSeries, isPlaying, activeEpisodeIdx]);

  const currentEpisode = activeSeries?.episodes[activeEpisodeIdx];
  const currentDialogue =
    currentEpisode && currentEpisode.dialogueLines.length > 0
      ? currentEpisode.dialogueLines[
          Math.min(
            currentEpisode.dialogueLines.length - 1,
            Math.floor((progress / 100) * currentEpisode.dialogueLines.length)
          )
        ]
      : null;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      {/* Header & Genre Tabs */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-medium text-amber-600 tracking-wide">
            Drama · Romance · Entertainment
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
            Watch Short Series
          </h1>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar p-1 bg-slate-200/70 rounded-xl">
          {GENRES.map((genre) => (
            <button
              key={genre}
              type="button"
              onClick={() => setSelectedGenre(genre)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                selectedGenre === genre
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              {genre}
            </button>
          ))}
        </div>
      </div>

      {/* Featured Spotlight Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-[#0E0F13] text-white border border-slate-800 mb-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 relative min-h-[240px] sm:min-h-[320px]">
            <ResilientImage
              src={featured.posterUrl}
              alt={featured.title}
              fallbackGradient={featured.posterPalette}
              fallbackTitle={featured.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-[#0E0F13] via-[#0E0F13]/40 to-transparent" />
          </div>

          <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-center">
            <div className="flex items-center gap-2 text-xs text-amber-400 font-medium mb-2">
              <span>Featured Series</span>
              <span aria-hidden="true">·</span>
              <span>{featured.language}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{featured.episodeCount} Episodes</span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white mb-3">
              {featured.title}
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed mb-6">
              {featured.tagline}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => openPlayer(featured, 0)}
                className="min-h-[46px] px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Watch Now</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setSavedIds((prev) => ({ ...prev, [featured.id]: !prev[featured.id] }))
                }
                className="min-h-[46px] px-4 py-2.5 rounded-xl border border-slate-700 hover:bg-slate-800 text-slate-200 text-sm font-medium flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Bookmark
                  className={`w-4 h-4 ${savedIds[featured.id] ? 'fill-amber-400 text-amber-400' : ''}`}
                />
                <span>{savedIds[featured.id] ? 'Saved' : 'Watchlist'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Trending Series Grid */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-slate-900">Trending Short Series</h2>
        <span className="text-xs text-slate-500 font-mono tabular-nums">
          {filteredSeries.length} titles
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {filteredSeries.map((series) => (
          <button
            key={series.id}
            type="button"
            onClick={() => openPlayer(series, 0)}
            className="group text-left rounded-2xl overflow-hidden bg-slate-950 border border-slate-200 hover:border-slate-400 transition-all cursor-pointer flex flex-col"
          >
            <div className="relative aspect-[3/4] w-full overflow-hidden">
              <ResilientImage
                src={series.posterUrl}
                alt={series.title}
                fallbackGradient={series.posterPalette}
                fallbackTitle={series.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />

              <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between text-[11px] font-medium text-amber-300">
                <span>{series.isNew ? 'New Episode' : series.genre}</span>
                <span className="font-mono tabular-nums text-white/90">{series.rating} ★</span>
              </div>

              <div className="absolute bottom-3 left-3 right-3 text-white">
                <p className="font-display font-bold text-base leading-tight line-clamp-2 mb-1">
                  {series.title}
                </p>
                <p className="text-[11px] text-slate-300 font-mono tabular-nums">
                  {series.episodeCount} Ep · {series.language}
                </p>
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Interactive Vertical Episode Theater Modal */}
      {activeSeries && currentEpisode && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-0 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`Playing ${activeSeries.title}`}
        >
          <div className="w-full h-full sm:h-auto sm:max-h-[90vh] sm:max-w-4xl bg-[#0E0F13] text-white sm:rounded-3xl overflow-hidden border border-slate-800 grid grid-cols-1 md:grid-cols-12">
            {/* Left: 9:16 Vertical Stage */}
            <div className="md:col-span-6 relative bg-black flex flex-col justify-between min-h-[420px] sm:min-h-[560px]">
              <ResilientImage
                src={activeSeries.posterUrl}
                alt={activeSeries.title}
                fallbackGradient={activeSeries.posterPalette}
                fallbackTitle={activeSeries.title}
                className={`absolute inset-0 w-full h-full object-cover transition-transform duration-700 ${
                  isPlaying ? 'scale-105' : 'scale-100'
                }`}
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/25 to-black/90" />

              {/* Top Controls */}
              <div className="relative z-10 p-4 flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs text-amber-400 font-medium">
                    Episode {currentEpisode.number} of {activeSeries.episodes.length} ·{' '}
                    {activeSeries.language}
                  </p>
                  <h3 className="font-display font-bold text-lg leading-tight">
                    {activeSeries.title}
                  </h3>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setIsMuted(!isMuted)}
                    aria-label={isMuted ? 'Unmute' : 'Mute'}
                    className="w-10 h-10 rounded-full bg-black/50 hover:bg-black/70 flex items-center justify-center cursor-pointer"
                  >
                    {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSeries(null)}
                    aria-label="Close player"
                    className="w-10 h-10 rounded-full bg-black/50 hover:bg-black/70 flex items-center justify-center cursor-pointer md:hidden"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Center Play Trigger & Dialogue Subtitle Box */}
              <div className="relative z-10 px-5 flex flex-col items-center justify-center my-auto">
                <button
                  type="button"
                  onClick={() => setIsPlaying(!isPlaying)}
                  aria-label={isPlaying ? 'Pause episode' : 'Play episode'}
                  className="w-16 h-16 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-md border border-white/30 flex items-center justify-center transition-transform active:scale-95 cursor-pointer mb-6"
                >
                  {isPlaying ? (
                    <Pause className="w-7 h-7 fill-white text-white" />
                  ) : (
                    <Play className="w-7 h-7 fill-white text-white ml-0.5" />
                  )}
                </button>

                {currentDialogue && (
                  <div className="w-full bg-black/70 backdrop-blur-md border border-white/10 rounded-2xl p-3.5 text-center">
                    <p className="text-[11px] font-semibold text-amber-400 mb-1">
                      {currentDialogue.speaker}
                    </p>
                    <p className="text-sm text-white leading-snug">
                      “{currentDialogue.line}”
                    </p>
                  </div>
                )}
              </div>

              {/* Bottom Progress & Actions */}
              <div className="relative z-10 p-4 space-y-3">
                <div className="w-full h-1.5 bg-white/20 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-400 transition-all duration-150"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span className="font-medium truncate pr-2">{currentEpisode.title}</span>
                  <span className="font-mono tabular-nums shrink-0">
                    {currentEpisode.duration}
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Episodes & Actions */}
            <div className="md:col-span-6 p-5 sm:p-6 flex flex-col justify-between overflow-y-auto max-h-[50vh] md:max-h-[580px]">
              <div>
                <div className="hidden md:flex items-center justify-between mb-4">
                  <span className="text-xs font-medium text-slate-400">
                    {activeSeries.genre} · {activeSeries.viewsLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveSeries(null)}
                    aria-label="Close theater"
                    className="w-9 h-9 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <h4 className="text-lg font-bold text-white mb-1">
                  Ep {currentEpisode.number}: {currentEpisode.title}
                </h4>
                <p className="text-sm text-slate-400 leading-relaxed mb-5">
                  {currentEpisode.synopsis}
                </p>

                {/* Engagement Bar */}
                <div className="flex items-center gap-2.5 pb-5 mb-5 border-b border-slate-800">
                  <button
                    type="button"
                    onClick={() =>
                      setLikedIds((prev) => ({
                        ...prev,
                        [activeSeries.id]: !prev[activeSeries.id],
                      }))
                    }
                    className="min-h-[42px] px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium flex items-center gap-2 cursor-pointer"
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        likedIds[activeSeries.id] ? 'fill-rose-500 text-rose-500' : 'text-slate-300'
                      }`}
                    />
                    <span>{likedIds[activeSeries.id] ? 'Liked' : 'Like'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setSavedIds((prev) => ({
                        ...prev,
                        [activeSeries.id]: !prev[activeSeries.id],
                      }))
                    }
                    className="min-h-[42px] px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium flex items-center gap-2 cursor-pointer"
                  >
                    <Bookmark
                      className={`w-4 h-4 ${
                        savedIds[activeSeries.id]
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-300'
                      }`}
                    />
                    <span>{savedIds[activeSeries.id] ? 'Saved' : 'Save'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onShareText(
                        activeSeries.title,
                        `Watching "${activeSeries.title}" (${currentEpisode.title}) on Star chat culb!`
                      )
                    }
                    className="min-h-[42px] px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium flex items-center gap-2 cursor-pointer"
                  >
                    <Share2 className="w-4 h-4 text-slate-300" />
                    <span>Share</span>
                  </button>
                </div>

                {/* Episode List */}
                <p className="text-xs font-semibold text-slate-400 mb-3">
                  Episodes ({activeSeries.episodes.length} available)
                </p>
                <div className="space-y-2">
                  {activeSeries.episodes.map((ep, idx) => {
                    const isActive = idx === activeEpisodeIdx;
                    return (
                      <button
                        key={ep.number}
                        type="button"
                        onClick={() => {
                          setActiveEpisodeIdx(idx);
                          setProgress(0);
                          setIsPlaying(true);
                        }}
                        className={`w-full text-left p-3 rounded-xl border transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                          isActive
                            ? 'bg-amber-500/15 border-amber-500/50 text-white'
                            : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold truncate">
                            {ep.number}. {ep.title}
                          </p>
                          <p className="text-[11px] text-slate-400 truncate mt-0.5">
                            {ep.synopsis}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0 text-xs font-mono tabular-nums text-slate-400">
                          <span>{ep.duration}</span>
                          <ChevronRight className="w-4 h-4" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {activeEpisodeIdx < activeSeries.episodes.length - 1 && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveEpisodeIdx((idx) => idx + 1);
                    setProgress(0);
                    setIsPlaying(true);
                  }}
                  className="mt-4 w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <SkipForward className="w-4 h-4" />
                  <span>Next Episode</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
