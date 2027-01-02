/** ভিডিওর লিংক (ফেসবুক/ইউটিউব) যাচাই ও সাইটের ভেতরে চালানোর ঠিকানা। সার্ভার ও ব্রাউজার দুটোই ব্যবহার করে। */
export type VideoCategory = 'campaign' | 'development' | 'social';

export interface SiteVideo {
  id: string;
  url: string;
  title: string;
  category: VideoCategory;
  createdAt: string;
  hasThumb: boolean;
  /** সাইটের সাথে রাখা ছবি (শুধু ডিফল্ট ভিডিওর জন্য) */
  thumbPath?: string;
}

export const VIDEO_CATEGORIES: { id: VideoCategory; bn: string; en: string }[] = [
  { id: 'campaign', bn: 'প্রচারণা', en: 'Campaign' },
  { id: 'development', bn: 'উন্নয়ন ভাবনা', en: 'Development ideas' },
  { id: 'social', bn: 'সামাজিক সমস্যা', en: 'Social issues' },
];

const FB_HOSTS = ['facebook.com', 'www.facebook.com', 'm.facebook.com', 'web.facebook.com', 'fb.watch'];
const YT_HOSTS = ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be'];

export interface VideoInfo {
  url: string;
  source: 'facebook' | 'youtube';
  /** সাইটের ভেতরে চালানোর ঠিকানা; null হলে লিংকটি ফেসবুকে/ইউটিউবে খুলবে */
  embed: string | null;
  /** খাড়া (রিল/শর্টস) ভিডিও কিনা */
  vertical: boolean;
  thumbnail: string | null;
}

export function parseVideoUrl(input: unknown): VideoInfo | null {
  if (typeof input !== 'string') return null;
  const text = input.trim();
  if (!text || text.length > 400) return null;
  let u: URL;
  try {
    u = new URL(text);
  } catch {
    return null;
  }
  if (u.protocol !== 'https:' || u.username || u.password || u.port) return null;
  const path = u.pathname;

  if (YT_HOSTS.includes(u.hostname)) {
    const id =
      u.hostname === 'youtu.be'
        ? path.slice(1)
        : path === '/watch'
          ? u.searchParams.get('v') || ''
          : /^\/(?:shorts|live|embed)\/([^/]+)/.exec(path)?.[1] || '';
    if (!/^[A-Za-z0-9_-]{11}$/.test(id)) return null;
    return {
      url: u.href,
      source: 'youtube',
      embed: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`,
      vertical: path.startsWith('/shorts/'),
      thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    };
  }

  if (FB_HOSTS.includes(u.hostname)) {
    if (path === '/' && u.hostname !== 'fb.watch') return null;
    // "share/..." ধরনের ছোট লিংক ফেসবুকের প্লেয়ারে চলে না; শুধু পূর্ণ লিংক ভেতরে চালাই
    const playable =
      /\/videos\/(?:[^/]+\/)?\d+/.test(path) ||
      /^\/reel\/\d+/.test(path) ||
      (/^\/watch\/?$/.test(path) && /^\d+$/.test(u.searchParams.get('v') || ''));
    return {
      url: u.href,
      source: 'facebook',
      embed: playable
        ? `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(u.href)}&show_text=false&autoplay=true`
        : null,
      vertical: path.startsWith('/reel/'),
      thumbnail: null,
    };
  }
  return null;
}
