/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Film, Flame, Newspaper, PlusSquare, Radio, User } from 'lucide-react';
import { BrandMark } from './components/BrandMark';
import { FeedView } from './components/FeedView';
import { LiveRoomsView } from './components/LiveRoomsView';
import { NewsView } from './components/NewsView';
import { ProfileView } from './components/ProfileView';
import { QuoteStudio } from './components/QuoteStudio';
import { ShareModal } from './components/ShareModal';
import { ShortSeriesView } from './components/ShortSeriesView';
import { INITIAL_FEED_POSTS } from './data/appData';
import { FeedPost, LanguageOption, MainTab, UserProfile } from './types';

const STORAGE_KEY = 'sharemela_app_state_v1';

interface PersistedState {
  posts: FeedPost[];
  likedPostIds: Record<string, boolean>;
  savedPostIds: Record<string, boolean>;
  profile?: UserProfile;
}

const DEFAULT_PROFILE: UserProfile = {
  name: 'Neha Sharma',
  handle: '@neha_creator',
  city: 'Jaipur',
  bio: 'Sharing Good Morning quotes, Shayari & short stories on Star chat culb.',
};

const NAV_ITEMS: { id: MainTab; label: string; mobileLabel: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'feed', label: 'Feed', mobileLabel: 'Feed', icon: Flame },
  { id: 'series', label: 'Short Series', mobileLabel: 'Series', icon: Film },
  { id: 'create', label: 'Quote Studio', mobileLabel: 'Create', icon: PlusSquare },
  { id: 'news', label: 'Daily News', mobileLabel: 'News', icon: Newspaper },
  { id: 'live', label: 'Live Rooms', mobileLabel: 'Live', icon: Radio },
  { id: 'profile', label: 'Profile', mobileLabel: 'Profile', icon: User },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<MainTab>('feed');
  const [selectedLanguage, setSelectedLanguage] = useState<LanguageOption>('All');
  const [prefillQuote, setPrefillQuote] = useState<string | undefined>(undefined);
  const [sharePayload, setSharePayload] = useState<{ title: string; text: string } | null>(null);

  const [posts, setPosts] = useState<FeedPost[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PersistedState;
        if (Array.isArray(parsed.posts) && parsed.posts.length > 0) {
          return parsed.posts;
        }
      }
    } catch {
      // Ignore storage errors
    }
    return INITIAL_FEED_POSTS;
  });

  const [likedPostIds, setLikedPostIds] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PersistedState;
        return parsed.likedPostIds || {};
      }
    } catch {
      // Ignore storage errors
    }
    return {};
  });

  const [savedPostIds, setSavedPostIds] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PersistedState;
        return parsed.savedPostIds || {};
      }
    } catch {
      // Ignore storage errors
    }
    return {};
  });

  const [profile, setProfile] = useState<UserProfile>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PersistedState;
        if (parsed.profile) {
          return parsed.profile;
        }
      }
    } catch {
      // Ignore storage errors
    }
    return DEFAULT_PROFILE;
  });

  useEffect(() => {
    try {
      const payload: PersistedState = { posts, likedPostIds, savedPostIds, profile };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota exceeded
    }
  }, [posts, likedPostIds, savedPostIds, profile]);

  const handleToggleLike = (postId: string) => {
    setLikedPostIds((prev) => ({ ...prev, [postId]: !prev[postId] }));
  };

  const handleToggleSave = (postId: string) => {
    setSavedPostIds((prev) => ({ ...prev, [postId]: !prev[postId] }));
  };

  const handleDeletePost = (postId: string) => {
    setPosts((prev) => prev.filter((p) => p.id !== postId));
    setSavedPostIds((prev) => {
      const next = { ...prev };
      delete next[postId];
      return next;
    });
  };

  const handleAddComment = (postId: string, text: string) => {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId
          ? {
              ...post,
              comments: [
                ...post.comments,
                {
                  id: `c-${Date.now()}`,
                  author: 'You',
                  text,
                  timeAgo: 'Just now',
                },
              ],
            }
          : post
      )
    );
  };

  const handlePublishQuotePost = (newPost: FeedPost) => {
    setPosts((prev) => [newPost, ...prev]);
    setActiveTab('feed');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuoteFromNews = (headline: string) => {
    setPrefillQuote(headline);
    setActiveTab('create');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateTab = (tab: MainTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F9] text-slate-900 pb-16 md:pb-0">
      {/* Three-Zone Top Bar */}
      <header className="sticky top-0 z-30 h-12 md:h-16 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleNavigateTab('feed')}
            className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BrandMark className="w-7 h-7 md:w-8 md:h-8 shrink-0" />
            <span className="font-display">Star chat culb</span>
          </button>

          {/* Zone 2: Concise Single-Line Nav Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-5 lg:gap-7 text-sm font-medium text-slate-600"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigateTab(item.id)}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                    isActive
                      ? 'text-slate-950 font-semibold border-rose-600'
                      : 'border-transparent hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => handleNavigateTab('create')}
              className="min-h-[36px] md:min-h-[40px] px-3.5 md:px-4 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs md:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              Create Status
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {activeTab === 'feed' && (
          <FeedView
            posts={posts}
            selectedLanguage={selectedLanguage}
            onSelectLanguage={setSelectedLanguage}
            onToggleLike={handleToggleLike}
            likedPostIds={likedPostIds}
            savedPostIds={savedPostIds}
            onToggleSave={handleToggleSave}
            onAddComment={handleAddComment}
            onSharePost={(post) =>
              setSharePayload({
                title: post.title,
                text: post.quoteText || post.caption,
              })
            }
            onNavigateTab={handleNavigateTab}
          />
        )}

        {activeTab === 'series' && (
          <ShortSeriesView
            onShareText={(title, text) => setSharePayload({ title, text })}
          />
        )}

        {activeTab === 'create' && (
          <QuoteStudio
            onPublishPost={handlePublishQuotePost}
            initialQuoteText={prefillQuote}
            onClearInitialQuote={() => setPrefillQuote(undefined)}
          />
        )}

        {activeTab === 'news' && (
          <NewsView
            onShareText={(title, text) => setSharePayload({ title, text })}
            onQuoteFromNews={handleQuoteFromNews}
          />
        )}

        {activeTab === 'live' && <LiveRoomsView />}

        {activeTab === 'profile' && (
          <ProfileView
            profile={profile}
            onUpdateProfile={setProfile}
            posts={posts}
            likedPostIds={likedPostIds}
            savedPostIds={savedPostIds}
            onToggleSave={handleToggleSave}
            onDeletePost={handleDeletePost}
            onSharePost={(post) =>
              setSharePayload({
                title: post.title,
                text: post.quoteText || post.caption,
              })
            }
            onNavigateTab={handleNavigateTab}
          />
        )}
      </main>

      {/* Desktop Footer */}
      <footer className="hidden md:block border-t border-slate-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-6 py-6 flex items-center justify-between text-xs text-slate-500">
          <span>Star chat culb · Status, Short Series, Daily News &amp; Live</span>
          <span>Hindi · Hinglish · Marathi · Tamil · Telugu · Punjabi · Bengali</span>
        </div>
      </footer>

      {/* Mobile Fixed Bottom Tab Bar (Thumb Zone, Compact 56px height) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-6 items-center"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavigateTab(item.id)}
              className={`h-full flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                isActive ? 'text-rose-600' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-semibold tracking-tight whitespace-nowrap">
                {item.mobileLabel}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Share Sheet Modal */}
      <ShareModal
        sharePayload={sharePayload}
        onClose={() => setSharePayload(null)}
      />
    </div>
  );
}
