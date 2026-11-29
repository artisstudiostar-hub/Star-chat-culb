import React, { useState } from 'react';
import {
  Bookmark,
  Check,
  Download,
  Edit3,
  Heart,
  MapPin,
  MessageSquare,
  PlusSquare,
  Share2,
  Trash2,
} from 'lucide-react';
import { FeedPost, MainTab, UserProfile } from '../types';
import { ResilientImage } from './ResilientImage';

interface ProfileViewProps {
  profile: UserProfile;
  onUpdateProfile: (next: UserProfile) => void;
  posts: FeedPost[];
  likedPostIds: Record<string, boolean>;
  savedPostIds: Record<string, boolean>;
  onToggleSave: (postId: string) => void;
  onDeletePost: (postId: string) => void;
  onSharePost: (post: FeedPost) => void;
  onNavigateTab: (tab: MainTab) => void;
}

type ProfileSection = 'saved' | 'created';

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  onUpdateProfile,
  posts,
  likedPostIds,
  savedPostIds,
  onToggleSave,
  onDeletePost,
  onSharePost,
  onNavigateTab,
}) => {
  const [activeSection, setActiveSection] = useState<ProfileSection>('saved');
  const [isEditing, setIsEditing] = useState(false);
  const [draftName, setDraftName] = useState(profile.name);
  const [draftCity, setDraftCity] = useState(profile.city);
  const [draftBio, setDraftBio] = useState(profile.bio);

  const createdPosts = posts.filter((p) => p.id.startsWith('user-post-'));
  const savedPosts = posts.filter((p) => !!savedPostIds[p.id]);
  const likedCount = Object.values(likedPostIds).filter(Boolean).length;
  const userCommentsCount = posts.reduce(
    (sum, p) => sum + p.comments.filter((c) => c.author === 'You').length,
    0
  );

  const displayedPosts = activeSection === 'saved' ? savedPosts : createdPosts;

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = draftName.trim() || 'Guest Creator';
    const cleanHandle = `@${cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'creator'}`;
    onUpdateProfile({
      name: cleanName,
      handle: cleanHandle,
      city: draftCity.trim() || 'India',
      bio: draftBio.trim() || 'Creating & sharing statuses on Star chat culb.',
    });
    setIsEditing(false);
  };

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
    }
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Profile Identity Header */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-rose-600 text-white font-display font-bold text-2xl sm:text-3xl flex items-center justify-center shrink-0">
              {(profile.name[0] || 'S').toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 truncate">
                  {profile.name}
                </h1>
                <span className="text-xs font-mono text-slate-500">
                  {profile.handle}
                </span>
              </div>
              <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                <span>{profile.city}</span>
              </p>
              <p className="text-sm text-slate-600 mt-2 max-w-xl leading-relaxed">
                {profile.bio}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setDraftName(profile.name);
                setDraftCity(profile.city);
                setDraftBio(profile.bio);
                setIsEditing(!isEditing);
              }}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-800 text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Edit3 className="w-4 h-4" />
              <span>{isEditing ? 'Cancel' : 'Edit Profile'}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('create')}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer"
            >
              <PlusSquare className="w-4 h-4" />
              <span>Create Status</span>
            </button>
          </div>
        </div>

        {/* Inline Edit Profile Form */}
        {isEditing && (
          <form
            onSubmit={handleSaveProfile}
            className="mt-6 pt-6 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-4"
          >
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Display Name
              </label>
              <input
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                maxLength={28}
                className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                City
              </label>
              <input
                type="text"
                value={draftCity}
                onChange={(e) => setDraftCity(e.target.value)}
                maxLength={24}
                className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Bio
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={draftBio}
                  onChange={(e) => setDraftBio(e.target.value)}
                  maxLength={90}
                  className="flex-1 h-11 px-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
                <button
                  type="submit"
                  className="min-h-[44px] px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Check className="w-4 h-4" />
                  <span>Save</span>
                </button>
              </div>
            </div>
          </form>
        )}
      </div>

      {/* User Statistics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 mb-2">
            <span>Posts Created</span>
            <PlusSquare className="w-4 h-4 text-rose-600" />
          </div>
          <p className="text-3xl font-bold text-slate-900 font-mono tabular-nums">
            {createdPosts.length}
          </p>
          <p className="text-xs text-slate-500 mt-1">Published to feed</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 mb-2">
            <span>Saved Posts</span>
            <Bookmark className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-3xl font-bold text-slate-900 font-mono tabular-nums">
            {savedPosts.length}
          </p>
          <p className="text-xs text-slate-500 mt-1">Bookmarked statuses</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 mb-2">
            <span>Posts Liked</span>
            <Heart className="w-4 h-4 text-rose-500" />
          </div>
          <p className="text-3xl font-bold text-slate-900 font-mono tabular-nums">
            {likedCount}
          </p>
          <p className="text-xs text-slate-500 mt-1">Across all languages</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 mb-2">
            <span>Comments</span>
            <MessageSquare className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-3xl font-bold text-slate-900 font-mono tabular-nums">
            {userCommentsCount}
          </p>
          <p className="text-xs text-slate-500 mt-1">Community replies</p>
        </div>
      </div>

      {/* Saved / Created Posts Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 p-1 bg-slate-200/70 rounded-xl self-start">
          <button
            type="button"
            onClick={() => setActiveSection('saved')}
            className={`min-h-[40px] px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              activeSection === 'saved'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            Saved Posts ({savedPosts.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('created')}
            className={`min-h-[40px] px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              activeSection === 'created'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            My Created Posts ({createdPosts.length})
          </button>
        </div>

        <span className="text-xs text-slate-500">
          {activeSection === 'saved'
            ? 'Statuses you bookmarked from the feed'
            : 'Quote cards you published from Quote Studio'}
        </span>
      </div>

      {/* Posts List */}
      {displayedPosts.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
          <p className="font-display font-bold text-lg text-slate-900 mb-1">
            {activeSection === 'saved'
              ? 'No saved posts yet'
              : 'You have not published any quote cards yet'}
          </p>
          <p className="text-sm text-slate-600 mb-5 max-w-md mx-auto">
            {activeSection === 'saved'
              ? 'Tap the bookmark icon on any status in the Feed to save it here for quick access.'
              : 'Design a Good Morning, Shayari, Bhakti, or Tiranga card with your photo and post it to the feed.'}
          </p>
          <button
            type="button"
            onClick={() =>
              onNavigateTab(activeSection === 'saved' ? 'feed' : 'create')
            }
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            {activeSection === 'saved' ? 'Browse Status Feed' : 'Open Quote Studio'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {displayedPosts.map((post) => (
            <article
              key={post.id}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between"
            >
              {/* Visual Preview */}
              {post.customDataUrl ? (
                <div className="aspect-[3/4] bg-slate-900">
                  <img
                    src={post.customDataUrl}
                    alt={post.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : post.imageUrl ? (
                <div className="relative aspect-[4/3] bg-slate-900">
                  <ResilientImage
                    src={post.imageUrl}
                    alt={post.title}
                    fallbackGradient={post.accentGradient}
                    fallbackTitle={post.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <p className="absolute bottom-3 left-3.5 right-3.5 text-white font-display font-semibold text-sm line-clamp-2">
                    {post.quoteText || post.title}
                  </p>
                </div>
              ) : (
                <div
                  className={`aspect-[4/3] bg-gradient-to-br ${post.accentGradient} p-5 flex flex-col justify-center text-center ${
                    post.category === 'Patriotic' ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  <p className="font-display font-bold text-base leading-snug line-clamp-4">
                    “{post.quoteText || post.title}”
                  </p>
                </div>
              )}

              {/* Details & Controls */}
              <div className="p-4 space-y-3">
                <div>
                  <h3 className="font-display font-bold text-sm text-slate-900 truncate">
                    {post.title}
                  </h3>
                  <p className="text-xs text-slate-500 truncate mt-0.5">
                    {post.authorName} · {post.language} · {post.category} · {post.timeAgo}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2.5 border-t border-slate-100">
                  <div className="flex items-center gap-1">
                    {(post.customDataUrl || post.imageUrl) && (
                      <button
                        type="button"
                        onClick={() => handleDownloadPost(post)}
                        aria-label="Download post"
                        className="min-h-[40px] min-w-[40px] rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onSharePost(post)}
                      aria-label="Share post"
                      className="min-h-[40px] min-w-[40px] rounded-lg hover:bg-slate-100 flex items-center justify-center text-rose-600 cursor-pointer"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                  </div>

                  {activeSection === 'saved' ? (
                    <button
                      type="button"
                      onClick={() => onToggleSave(post.id)}
                      className="min-h-[40px] px-3 rounded-lg hover:bg-amber-50 text-xs font-semibold text-amber-700 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Bookmark className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                      <span>Remove</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onDeletePost(post.id)}
                      className="min-h-[40px] px-3 rounded-lg hover:bg-rose-50 text-xs font-semibold text-rose-600 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};
