import React, { useState } from 'react';
import { ExternalLink, Play, Share2 } from 'lucide-react';
import { Language } from '../types';
import { parseVideoUrl, SiteVideo, VIDEO_CATEGORIES, VideoCategory } from '../services/video';

interface Props {
  language: Language;
  videos: SiteVideo[];
}

const VideoCard: React.FC<{ video: SiteVideo; language: Language; playing: boolean; onPlay: () => void }> = ({ video, language, playing, onPlay }) => {
  const [shared, setShared] = useState(false);
  const info = parseVideoUrl(video.url);
  if (!info) return null;
  const bn = language === 'bn';
  const category = VIDEO_CATEGORIES.find((c) => c.id === video.category);
  const thumb = video.hasThumb ? `/api/videos/${video.id}/thumb` : info.thumbnail;

  const share = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: video.title, url: video.url });
      } else {
        await navigator.clipboard.writeText(video.url);
        setShared(true);
      }
    } catch {
      // ব্যবহারকারী শেয়ার বাতিল করলে কিছু করার নেই
    }
  };

  const face = (
    <>
      {thumb && <img src={thumb} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />}
      <span className="relative flex flex-col items-center gap-3">
        <span className="w-16 h-16 rounded-full bg-white/95 shadow-lg flex items-center justify-center">
          <Play className="w-7 h-7 text-emerald-800 fill-emerald-800 ml-1" />
        </span>
        <span className="rounded-full bg-amber-400 text-emerald-950 font-bold text-base px-5 py-1">{bn ? 'ভিডিও দেখুন' : 'Watch video'}</span>
      </span>
      {!info.embed && (
        <span className="absolute bottom-2 right-2 flex items-center gap-1 rounded-full bg-black/70 text-white text-sm px-3">
          <ExternalLink className="w-3.5 h-3.5" />
          {info.source === 'facebook' ? (bn ? 'ফেসবুকে দেখুন' : 'Watch on Facebook') : bn ? 'ইউটিউবে দেখুন' : 'Watch on YouTube'}
        </span>
      )}
    </>
  );
  const faceClass = 'relative w-full aspect-video flex items-center justify-center bg-gradient-to-br from-emerald-700 to-emerald-950 cursor-pointer';

  return (
    <article className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden">
      <div className="p-3">
        <span className="inline-block text-sm font-semibold text-amber-900 bg-amber-100 rounded-full px-3">{bn ? category?.bn : category?.en}</span>
        <h2 className="text-lg font-bold text-emerald-950 text-center mt-1 break-words whitespace-pre-line">{video.title}</h2>
      </div>
      {playing && info.embed ? (
        <div className={info.vertical ? 'aspect-[9/16] max-h-[75vh] mx-auto bg-black' : 'aspect-video bg-black'}>
          <iframe
            src={info.embed}
            title={video.title}
            className="w-full h-full border-0"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        </div>
      ) : info.embed ? (
        <button type="button" onClick={onPlay} className={faceClass} aria-label={`${bn ? 'ভিডিও চালান' : 'Play'}: ${video.title}`}>
          {face}
        </button>
      ) : (
        <a href={info.url} target="_blank" rel="noopener noreferrer" className={faceClass} aria-label={video.title}>
          {face}
        </a>
      )}
      <div className="px-3 py-2">
        <button type="button" onClick={share} className="flex items-center gap-1.5 text-base text-emerald-800 font-semibold mt-1 py-1 cursor-pointer">
          <Share2 className="w-4 h-4" />
          {shared ? (bn ? 'লিংক কপি হয়েছে' : 'Link copied') : bn ? 'শেয়ার করুন' : 'Share'}
        </button>
      </div>
    </article>
  );
};

/** "আমাদের ভাবনা" পাতা: ভিডিওতে চাপ দিলে তবেই ফেসবুক/ইউটিউব থেকে লোড হয় (মোবাইল ডাটা বাঁচে) */
export const VideosSection: React.FC<Props> = ({ language, videos }) => {
  const [filter, setFilter] = useState<'all' | VideoCategory>('all');
  const [playingId, setPlayingId] = useState('');
  const bn = language === 'bn';
  const shown = filter === 'all' ? videos : videos.filter((v) => v.category === filter);
  const tabs = [{ id: 'all' as const, bn: 'সব ভিডিও', en: 'All videos' }, ...VIDEO_CATEGORIES];

  return (
    <section className="max-w-5xl mx-auto px-3 py-5 sm:py-8">
      <h1 className="text-2xl sm:text-3xl font-bold text-emerald-950 text-center">{bn ? 'আমাদের ভাবনা' : 'Our Thoughts'}</h1>
      <p className="text-center text-base text-neutral-600 mt-1">{bn ? 'ভিডিওতে আমাদের কথা' : 'Our message in video'}</p>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4 max-w-2xl mx-auto">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={filter === t.id}
            onClick={() => {
              setFilter(t.id);
              setPlayingId('');
            }}
            className={`rounded-full border text-base font-semibold py-2 cursor-pointer ${filter === t.id ? 'bg-emerald-800 text-white border-emerald-800' : 'bg-white text-emerald-950 border-emerald-200'}`}
          >
            {bn ? t.bn : t.en}
          </button>
        ))}
      </div>
      {shown.length === 0 ? (
        <p className="mt-8 text-center text-lg text-neutral-600">{bn ? 'শীঘ্রই ভিডিও আসছে।' : 'Videos are coming soon.'}</p>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 items-start">
          {shown.map((v) => (
            <VideoCard key={v.id} video={v} language={language} playing={playingId === v.id} onPlay={() => setPlayingId(v.id)} />
          ))}
        </div>
      )}
    </section>
  );
};
