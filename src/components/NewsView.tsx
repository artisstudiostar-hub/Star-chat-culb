import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  Newspaper,
  Share2,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { NEWS_ARTICLES } from '../data/appData';
import { NewsArticle } from '../types';
import { ResilientImage } from './ResilientImage';

interface NewsViewProps {
  onShareText: (title: string, text: string) => void;
  onQuoteFromNews: (headline: string) => void;
}

const NEWS_CATEGORIES = [
  'All',
  'Festival',
  'Business',
  'India',
  'Tech',
  'Sports',
] as const;

export const NewsView: React.FC<NewsViewProps> = ({
  onShareText,
  onQuoteFromNews,
}) => {
  const [selectedCategory, setSelectedCategory] =
    useState<(typeof NEWS_CATEGORIES)[number]>('All');
  const [activeArticle, setActiveArticle] = useState<NewsArticle | null>(null);
  const [savedMap, setSavedMap] = useState<Record<string, boolean>>({});
  const [isSpeaking, setIsSpeaking] = useState(false);

  const filtered = NEWS_ARTICLES.filter(
    (a) => selectedCategory === 'All' || a.category === selectedCategory
  );

  const leadArticle = filtered[0];
  const secondaryArticles = filtered.slice(1);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const toggleSpeech = (article: NewsArticle) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    const text = `${article.headline}. ${article.summary} ${article.fullStory.join(' ')}`;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-IN';
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const closeModal = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setActiveArticle(null);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-medium text-blue-600 tracking-wide">
            Top Stories from Across India
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
            Daily News Updates
          </h1>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar p-1 bg-slate-200/70 rounded-xl">
          {NEWS_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Lead Story */}
      {leadArticle && (
        <article className="bg-white rounded-3xl border border-slate-200 overflow-hidden mb-6 grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 relative min-h-[240px] sm:min-h-[320px] bg-slate-900">
            <ResilientImage
              src={leadArticle.imageUrl}
              alt={leadArticle.headline}
              fallbackGradient="from-blue-700 via-indigo-800 to-slate-950"
              fallbackTitle={leadArticle.source}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-3">
                <span className="font-semibold text-blue-600">{leadArticle.source}</span>
                <span aria-hidden="true">·</span>
                <span>{leadArticle.category}</span>
                <span aria-hidden="true">·</span>
                <span>{leadArticle.city}</span>
                <span aria-hidden="true">·</span>
                <span>{leadArticle.timeAgo}</span>
              </div>

              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 leading-snug mb-3 text-balance">
                {leadArticle.headline}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                {leadArticle.summary}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setActiveArticle(leadArticle)}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Read Full Story
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setSavedMap((p) => ({ ...p, [leadArticle.id]: !p[leadArticle.id] }))
                  }
                  aria-label="Bookmark story"
                  className="min-h-[44px] min-w-[44px] rounded-xl border border-slate-200 hover:bg-slate-50 flex items-center justify-center cursor-pointer"
                >
                  <Bookmark
                    className={`w-4 h-4 ${
                      savedMap[leadArticle.id]
                        ? 'fill-blue-600 text-blue-600'
                        : 'text-slate-600'
                    }`}
                  />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onShareText(
                      leadArticle.headline,
                      `${leadArticle.headline} — via ${leadArticle.source} on Star chat culb`
                    )
                  }
                  aria-label="Share story"
                  className="min-h-[44px] min-w-[44px] rounded-xl border border-slate-200 hover:bg-slate-50 flex items-center justify-center cursor-pointer"
                >
                  <Share2 className="w-4 h-4 text-slate-600" />
                </button>
              </div>
            </div>
          </div>
        </article>
      )}

      {/* Secondary Stories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {secondaryArticles.map((article) => (
          <article
            key={article.id}
            className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col sm:flex-row items-stretch"
          >
            {article.imageUrl ? (
              <div className="sm:w-44 h-44 sm:h-auto shrink-0 bg-slate-100">
                <ResilientImage
                  src={article.imageUrl}
                  alt={article.headline}
                  fallbackGradient="from-slate-700 to-slate-900"
                  fallbackTitle={article.source}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div
                className="sm:w-36 h-32 sm:h-auto shrink-0 flex flex-col items-center justify-center p-4 text-white"
                style={{ backgroundColor: article.accentColor }}
              >
                <Newspaper className="w-7 h-7 opacity-90 mb-1.5" />
                <span className="text-xs font-semibold text-center leading-tight">
                  {article.source}
                </span>
              </div>
            )}

            <div className="p-5 flex flex-col justify-between flex-1">
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                  <span className="font-semibold text-slate-800">{article.source}</span>
                  <span aria-hidden="true">·</span>
                  <span>{article.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{article.timeAgo}</span>
                </div>

                <h3 className="font-display font-bold text-base text-slate-900 leading-snug mb-2 line-clamp-2">
                  {article.headline}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed line-clamp-2 mb-4">
                  {article.summary}
                </p>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setActiveArticle(article)}
                  className="min-h-[40px] text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
                >
                  Read Story ({article.readTime})
                </button>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onQuoteFromNews(article.headline)}
                    title="Turn into Photo Status"
                    className="min-h-[40px] px-2.5 rounded-lg hover:bg-slate-100 text-xs font-medium text-slate-700 flex items-center gap-1 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-rose-600" />
                    <span>Make Card</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onShareText(
                        article.headline,
                        `${article.headline} — Read on Star chat culb`
                      )
                    }
                    aria-label="Share news"
                    className="min-h-[40px] min-w-[40px] rounded-lg hover:bg-slate-100 flex items-center justify-center cursor-pointer"
                  >
                    <Share2 className="w-4 h-4 text-slate-600" />
                  </button>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Article Reader Modal */}
      {activeArticle && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={activeArticle.headline}
        >
          <div className="w-full sm:max-w-2xl max-h-[90vh] bg-white rounded-t-3xl sm:rounded-3xl overflow-hidden flex flex-col border border-slate-200">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
              <div className="text-xs text-slate-500 truncate">
                <span className="font-semibold text-blue-600">{activeArticle.source}</span>
                <span className="mx-1.5">·</span>
                <span>{activeArticle.city}</span>
                <span className="mx-1.5">·</span>
                <span>{activeArticle.readTime}</span>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close article"
                className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-5 h-5 text-slate-600" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              {activeArticle.imageUrl && (
                <div className="rounded-2xl overflow-hidden aspect-[16/9] bg-slate-100">
                  <ResilientImage
                    src={activeArticle.imageUrl}
                    alt={activeArticle.headline}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <h2 className="text-2xl font-bold text-slate-900 leading-tight text-balance">
                {activeArticle.headline}
              </h2>

              <p className="text-sm font-medium text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-200">
                {activeArticle.summary}
              </p>

              <div className="space-y-3 text-sm sm:text-base text-slate-700 leading-relaxed">
                {activeArticle.fullStory.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </div>

            <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => toggleSpeech(activeArticle)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-sm font-medium text-slate-800 flex items-center gap-2 cursor-pointer"
              >
                {isSpeaking ? (
                  <>
                    <VolumeX className="w-4 h-4 text-rose-600" />
                    <span>Stop Audio</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4 text-blue-600" />
                    <span>Listen</span>
                  </>
                )}
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const hl = activeArticle.headline;
                    closeModal();
                    onQuoteFromNews(hl);
                  }}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold flex items-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Create Status Card</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
