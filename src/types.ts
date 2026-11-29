export type MainTab = 'feed' | 'series' | 'create' | 'news' | 'live' | 'profile';

export interface UserProfile {
  name: string;
  handle: string;
  city: string;
  bio: string;
}

export type LanguageOption =
  | 'All'
  | 'Hindi'
  | 'Hinglish'
  | 'Marathi'
  | 'Tamil'
  | 'Telugu'
  | 'Punjabi'
  | 'Bengali';

export type FeedCategory =
  | 'Trending'
  | 'Quotes'
  | 'Videos'
  | 'Bhakti'
  | 'Patriotic'
  | 'Comedy';

export interface CommentItem {
  id: string;
  author: string;
  text: string;
  timeAgo: string;
}

export interface FeedPost {
  id: string;
  authorName: string;
  authorHandle: string;
  authorCity: string;
  authorColor: string;
  language: Exclude<LanguageOption, 'All'>;
  category: Exclude<FeedCategory, 'Trending'>;
  title: string;
  quoteText?: string;
  caption: string;
  imageUrl?: string;
  customDataUrl?: string;
  accentGradient: string;
  isVideo?: boolean;
  videoDuration?: string;
  viewsLabel: string;
  likes: number;
  shares: number;
  timeAgo: string;
  comments: CommentItem[];
}

export interface Episode {
  number: number;
  title: string;
  duration: string;
  synopsis: string;
  dialogueLines: { speaker: string; line: string }[];
}

export interface ShortSeries {
  id: string;
  title: string;
  genre: 'Romance' | 'Drama' | 'Mythology' | 'Comedy' | 'Thriller';
  language: Exclude<LanguageOption, 'All'>;
  episodeCount: number;
  viewsLabel: string;
  rating: string;
  posterUrl?: string;
  posterPalette: string;
  tagline: string;
  isFeatured?: boolean;
  isNew?: boolean;
  episodes: Episode[];
}

export interface NewsArticle {
  id: string;
  source: string;
  category: 'Top Stories' | 'India' | 'Business' | 'Festival' | 'Sports' | 'Tech';
  headline: string;
  summary: string;
  fullStory: string[];
  city: string;
  timeAgo: string;
  readTime: string;
  imageUrl?: string;
  accentColor: string;
  viewsLabel: string;
}

export interface LiveChatMessage {
  id: string;
  sender: string;
  text: string;
  time: string;
}

export interface LiveRoom {
  id: string;
  title: string;
  hostName: string;
  hostCity: string;
  topic: 'Shayari' | 'Bhakti' | 'Cricket' | 'Comedy' | 'Music';
  language: Exclude<LanguageOption, 'All'>;
  listeners: number;
  speakers: { name: string; role: string; color: string; speaking: boolean }[];
  coverGradient: string;
  initialMessages: LiveChatMessage[];
}

export interface QuoteTemplate {
  id: string;
  name: string;
  category: 'Good Morning' | 'Motivation' | 'Bhakti' | 'Patriotic' | 'Festival' | 'Love';
  imageUrl?: string;
  gradientBg: string;
  tricolorMode?: boolean;
  defaultQuote: string;
  presetQuotes: string[];
  accentHex: string;
  textColor: string;
}
