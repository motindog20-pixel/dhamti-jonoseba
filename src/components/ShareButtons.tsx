import React from 'react';
import { Share2 } from 'lucide-react';
import { Language } from '../types';

export const SITE_URL = 'https://dhamti-jonoseba.vercel.app/';

/** সাইট অন্যদের পাঠানোর বাটন: ফোনের নিজস্ব শেয়ার তালিকা, না থাকলে হোয়াটসঅ্যাপ। */
export const ShareButton: React.FC<{ language: Language; className?: string }> = ({ language, className = '' }) => {
  const bn = language === 'bn';
  const text = bn ? 'ধামতী জনসেবা: অভিযোগ, পরামর্শ ও মতামত জানান।' : 'Dhamti Jonoseba: send a complaint, advice or opinion.';

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: 'ধামতী জনসেবা', text, url: SITE_URL });
        return;
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return; // ব্যবহারকারী বন্ধ করেছেন
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(`${text}\n${SITE_URL}`)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <button
      type="button"
      onClick={share}
      className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-bold cursor-pointer ${className}`}
    >
      <Share2 className="w-4 h-4" />
      <span>{bn ? 'অন্যদের সাথে শেয়ার করুন' : 'Share with others'}</span>
    </button>
  );
};
