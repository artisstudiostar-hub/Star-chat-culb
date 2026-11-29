import React, { useState } from 'react';
import {
  Bookmark,
  Camera,
  ChevronRight,
  Download,
  Film,
  Heart,
  MessageSquare,
  Newspaper,
  Play,
  Radio,
  Search,
  Send,
  Share2,
  X,
} from 'lucide-react';
import { LANGUAGES, LIVE_ROOMS, NEWS_ARTICLES, SHORT_SERIES_LIST } from '../data/appData';
import { FeedCategory, FeedPost, LanguageOption, MainTab } from '../types';
import { ResilientImage } from './ResilientImage';

interface FeedViewProps {
  posts: FeedPost[];
  selectedLanguage: LanguageOption;
  onSelectLanguage: (lang: LanguageOption) => void;
  onToggleLike: (postId: string) => void;
  likedPostIds: Record<string, boolean>;
  savedPostIds: Record<string, boolean>;
  onToggleSave: (postId: string) => void;
  onAddComment: (postId: string, text: string) => void;
  onSharePost: (post: FeedPost) => void;
  onNavigateTab: (tab: MainTab) => void;
}

const FEED_CATEGORIES: FeedCategory[] = [
  'Trending',
  'Quotes',
  'Videos',
  'Bhakti',
  'Patriotic',
  'Comedy',
];

export const FeedView: React.FC<FeedViewProps> = ({
  posts,
  selectedLanguage,
  onSelectLanguage,
  onToggleLike,
  likedPostIds,
  savedPostIds,
  onToggleSave,
  onAddComment,
  onSharePost,
  onNavigateTab,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<FeedCategory>('Trending');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCommentPost, setActiveCommentPost] = useState<FeedPost | null>(null);
  const [commentDraft, setCommentDraft] = useState('');
  const [activeVideoPost, setActiveVideoPost] = useState<FeedPost | null>(null);

  const filteredPosts = posts.filter((p) => {
    const matchesLang = selectedLanguage === 'All' || p.language === selectedLanguage;
    const matchesCat = selectedCategory === 'Trending' || p.category === selectedCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.caption.toLowerCase().includes(q) ||
      p.authorName.toLowerCase().includes(q) ||
      (p.quoteText && p.quoteText.toLowerCase().includes(q));
    return matchesLang && matchesCat && matchesSearch;
  });

  const handleDownloadPost = (post: FeedPost) => {
    if (post.customDataUrl) {
      const link = document.createElement('a');
      link.href = post.customDataUrl;
      link.download = `star-chat-culb-${post.id}.png`;
      link.click();
      return;
    }
    if (post.imageUrl) {
      const link = document.createElement('a');
      link.href = post.imageUrl;
      link.download = `star-chat-culb-${post.id}.jpg`;
      link.click();
      return;
    }
    // Render quote card to quick PNG for text statuses
    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 1000;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const grad = ctx.createLinearGradient(0, 0, 800, 1000);
    grad.addColorStop(0, '#E11D48');
    grad.addColorStop(1, '#1E1B4B');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 800, 1000);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 42px sans-serif';
    ctx.textAlign = 'center';
    const text = post.quoteText || post.title;
    const words = text.split(' ');
    let line = '';
    let y = 360;
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > 640) {
        ctx.fillText(line, 400, y);
        line = w;
        y += 58;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, 400, y);
    ctx.font = '600 28px sans-serif';
    ctx.fillText(`— ${post.authorName} · Star chat culb`, 400, 880);
    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/png');
    link.download = `star-chat-culb-${post.id}.png`;
    link.click();
  };

  const submitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCommentPost || !commentDraft.trim()) return;
    onAddComment(activeCommentPost.id, commentDraft.trim());
    setCommentDraft('');
  };

  const liveActiveCommentPost = activeCommentPost
    ? posts.find((p) => p.id === activeCommentPost.id) || activeCommentPost
    : null;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-5">
      {/* Workspace Toolbar: Search + Language Filter + Category Tabs */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-6 space-y-3.5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Shayari, Good Morning, Bhakti, or creators..."
              className="w-full h-11 pl-10 pr-4 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:bg-white"
            />
          </div>

          {/* Language Selector */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {LANGUAGES.map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => onSelectLanguage(lang)}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  selectedLanguage === lang
                    ? 'bg-rose-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-2 border-t border-slate-100">
          {FEED_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Main 2-Zone Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Status & Video Cards */}
        <div className="lg:col-span-8">
          {filteredPosts.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
              <p className="font-display font-bold text-lg text-slate-900 mb-1">
                No statuses matched your filter
              </p>
              <p className="text-sm text-slate-600 mb-4">
                Try switching back to All languages or create your own photo quote.
              </p>
              <button
                type="button"
                onClick={() => {
                  onSelectLanguage('All');
                  setSelectedCategory('Trending');
                  setSearchQuery('');
                }}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {filteredPosts.map((post) => {
                const isLiked = !!likedPostIds[post.id];
                const isSaved = !!savedPostIds[post.id];
                const displayLikes = post.likes + (isLiked ? 1 : 0);

                return (
                  <article
                    key={post.id}
                    className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between"
                  >
                    {/* Author Row */}
                    <div className="px-4 py-3.5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0"
                          style={{ backgroundColor: post.authorColor }}
                        >
                          {post.authorName[0]}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 truncate">
                            {post.authorName}
                          </p>
                          <p className="text-xs text-slate-500 truncate">
                            {post.authorCity} · {post.language} · {post.timeAgo}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-medium text-slate-500 shrink-0">
                        {post.category}
                      </span>
                    </div>

                    {/* Visual Card Body */}
                    {post.customDataUrl ? (
                      <div className="relative aspect-[3/4] bg-slate-900">
                        <img
                          src={post.customDataUrl}
                          alt={post.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : post.imageUrl ? (
                      <div className="relative aspect-[4/5] bg-slate-900 group">
                        <ResilientImage
                          src={post.imageUrl}
                          alt={post.title}
                          fallbackGradient={post.accentGradient}
                          fallbackTitle={post.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

                        {post.isVideo && (
                          <button
                            type="button"
                            onClick={() => setActiveVideoPost(post)}
                            aria-label={`Play video ${post.title}`}
                            className="absolute inset-0 flex items-center justify-center cursor-pointer"
                          >
                            <span className="w-14 h-14 rounded-full bg-white/25 backdrop-blur-md border border-white/40 flex items-center justify-center group-hover:scale-105 transition-transform">
                              <Play className="w-6 h-6 fill-white text-white ml-0.5" />
                            </span>
                          </button>
                        )}

                        <div className="absolute bottom-3.5 left-4 right-4 text-white pointer-events-none">
                          {post.quoteText && (
                            <p className="font-display font-semibold text-base leading-snug mb-1.5">
                              “{post.quoteText}”
                            </p>
                          )}
                          <p className="text-xs text-slate-200 font-mono tabular-nums">
                            {post.isVideo && post.videoDuration
                              ? `${post.videoDuration} · `
                              : ''}
                            {post.viewsLabel}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div
                        className={`relative aspect-[4/5] bg-gradient-to-br ${post.accentGradient} p-6 flex flex-col justify-between ${
                          post.category === 'Patriotic' ? 'text-slate-900' : 'text-white'
                        }`}
                      >
                        <p className="text-xs font-medium opacity-80">
                          {post.category} · {post.language}
                        </p>
                        <p className="font-display font-bold text-xl leading-snug text-center my-auto px-2">
                          “{post.quoteText || post.title}”
                        </p>
                        <div className="flex items-center justify-between text-xs opacity-85 font-mono tabular-nums">
                          <span>— {post.authorName}</span>
                          <span>{post.viewsLabel}</span>
                        </div>
                      </div>
                    )}

                    {/* Caption + Action Bar */}
                    <div className="p-4 space-y-3">
                      <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                        {post.caption}
                      </p>

                      <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onToggleLike(post.id)}
                            className="min-h-[40px] px-2.5 rounded-lg hover:bg-slate-100 flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
                          >
                            <Heart
                              className={`w-4 h-4 ${
                                isLiked ? 'fill-rose-600 text-rose-600' : 'text-slate-600'
                              }`}
                            />
                            <span className="font-mono tabular-nums">
                              {displayLikes.toLocaleString()}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setActiveCommentPost(post)}
                            className="min-h-[40px] px-2.5 rounded-lg hover:bg-slate-100 flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
                          >
                            <MessageSquare className="w-4 h-4 text-slate-600" />
                            <span className="font-mono tabular-nums">
                              {post.comments.length}
                            </span>
                          </button>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleDownloadPost(post)}
                            aria-label="Download status card"
                            className="min-h-[40px] min-w-[40px] rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleSave(post.id)}
                            aria-label="Save status"
                            className="min-h-[40px] min-w-[40px] rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer"
                          >
                            <Bookmark
                              className={`w-4 h-4 ${
                                isSaved ? 'fill-amber-500 text-amber-500' : ''
                              }`}
                            />
                          </button>
                          <button
                            type="button"
                            onClick={() => onSharePost(post)}
                            aria-label="Share status"
                            className="min-h-[40px] min-w-[40px] rounded-lg hover:bg-slate-100 flex items-center justify-center text-rose-600 cursor-pointer"
                          >
                            <Share2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Discovery Rail */}
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-20">
          {/* Quote Studio Launcher */}
          <div className="bg-slate-900 text-white rounded-2xl p-5">
            <div className="flex items-center gap-2 text-xs text-amber-400 font-medium mb-2">
              <Camera className="w-4 h-4" />
              <span>Photo Quote Maker</span>
            </div>
            <h2 className="font-display font-bold text-xl leading-snug mb-2">
              Make Your Own Good Morning or Shayari Status
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed mb-4">
              Add your photo, write your name, and export a ready-to-share status card in seconds.
            </p>
            <button
              type="button"
              onClick={() => onNavigateTab('create')}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>Open Quote Studio</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Short Series Quick Picks */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <div className="flex items-center justify-between mb-3.5">
              <h3 className="font-display font-bold text-base text-slate-900 flex items-center gap-2">
                <Film className="w-4 h-4 text-amber-600" />
                <span>Trending Short Series</span>
              </h3>
              <button
                type="button"
                onClick={() => onNavigateTab('series')}
                className="text-xs font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
              >
                See All
              </button>
            </div>
            <div className="space-y-3">
              {SHORT_SERIES_LIST.slice(0, 3).map((series) => (
                <button
                  key={series.id}
                  type="button"
                  onClick={() => onNavigateTab('series')}
                  className="w-full text-left flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <div className="w-12 h-16 rounded-lg overflow-hidden shrink-0 bg-slate-900">
                    <ResilientImage
                      src={series.posterUrl}
                      alt={series.title}
                      fallbackGradient={series.posterPalette}
                      fallbackTitle={series.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {series.title}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {series.genre} · {series.episodeCount} Episodes · {series.language}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              ))}
            </div>
          </div>

          {/* Daily News & Live Rooms Digest */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base text-slate-900 flex items-center gap-2">
                <Newspaper className="w-4 h-4 text-blue-600" />
                <span>Top India News</span>
              </h3>
              <button
                type="button"
                onClick={() => onNavigateTab('news')}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
              >
                More News
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {NEWS_ARTICLES.slice(0, 3).map((news) => (
                <button
                  key={news.id}
                  type="button"
                  onClick={() => onNavigateTab('news')}
                  className="w-full text-left py-2.5 first:pt-0 last:pb-0 hover:text-blue-700 transition-colors cursor-pointer"
                >
                  <p className="text-xs font-semibold text-slate-800 line-clamp-2 leading-snug">
                    {news.headline}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    {news.source} · {news.timeAgo}
                  </p>
                </button>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs text-slate-700 font-medium">
                <Radio className="w-4 h-4 text-rose-600" />
                <span>{LIVE_ROOMS.length} Live Audio Rooms active</span>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('live')}
                className="text-xs font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
              >
                Listen
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* Comments Drawer / Modal */}
      {liveActiveCommentPost && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Comments"
        >
          <div className="w-full sm:max-w-lg max-h-[85vh] bg-white rounded-t-3xl sm:rounded-3xl border border-slate-200 flex flex-col overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-display font-bold text-base text-slate-900">
                  Comments ({liveActiveCommentPost.comments.length})
                </h3>
                <p className="text-xs text-slate-500 truncate max-w-[260px]">
                  {liveActiveCommentPost.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveCommentPost(null)}
                aria-label="Close comments"
                className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5 text-slate-600" />
              </button>
            </div>

            <div className="p-5 flex-1 overflow-y-auto space-y-3 min-h-[180px]">
              {liveActiveCommentPost.comments.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-8">
                  No comments yet. Be the first to reply!
                </p>
              ) : (
                liveActiveCommentPost.comments.map((c) => (
                  <div
                    key={c.id}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-100"
                  >
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold text-slate-900">{c.author}</span>
                      <span className="text-slate-400">{c.timeAgo}</span>
                    </div>
                    <p className="text-sm text-slate-700">{c.text}</p>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={submitComment}
              className="p-4 border-t border-slate-100 bg-slate-50 flex items-center gap-2"
            >
              <input
                type="text"
                value={commentDraft}
                onChange={(e) => setCommentDraft(e.target.value)}
                placeholder="Write a comment..."
                className="flex-1 h-11 px-4 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
              <button
                type="submit"
                aria-label="Post comment"
                className="min-h-[44px] min-w-[44px] rounded-xl bg-rose-600 hover:bg-rose-700 text-white flex items-center justify-center cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Video Reel Preview Modal */}
      {activeVideoPost && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activeVideoPost.title}
        >
          <div className="w-full max-w-sm bg-slate-950 rounded-3xl overflow-hidden border border-slate-800 text-white">
            <div className="relative aspect-[9/16] bg-black">
              <ResilientImage
                src={activeVideoPost.imageUrl}
                alt={activeVideoPost.title}
                fallbackGradient={activeVideoPost.accentGradient}
                fallbackTitle={activeVideoPost.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-black/60" />

              <button
                type="button"
                onClick={() => setActiveVideoPost(null)}
                aria-label="Close video"
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/50 hover:bg-black/70 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="absolute bottom-5 left-5 right-5 space-y-2">
                <p className="text-xs text-amber-400 font-medium">
                  {activeVideoPost.authorName} · {activeVideoPost.language} ·{' '}
                  {activeVideoPost.videoDuration || '0:30'}
                </p>
                <p className="font-display font-bold text-lg leading-snug">
                  {activeVideoPost.quoteText || activeVideoPost.title}
                </p>
                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => onToggleLike(activeVideoPost.id)}
                    className="min-h-[40px] px-3.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        likedPostIds[activeVideoPost.id]
                          ? 'fill-rose-500 text-rose-500'
                          : ''
                      }`}
                    />
                    <span>Like</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const p = activeVideoPost;
                      setActiveVideoPost(null);
                      onSharePost(p);
                    }}
                    className="min-h-[40px] px-3.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Share2 className="w-4 h-4" />
                    <span>Share Status</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
