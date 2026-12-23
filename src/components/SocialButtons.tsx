import React from 'react';
import { ThumbsUp, Video } from 'lucide-react';
import { Language } from '../types';
import { SOCIAL_ITEMS, SocialLinks } from '../data/socialData';

const ICONS = { facebook: ThumbsUp, tiktok: Video };
const COLORS = {
  facebook: 'bg-blue-700 hover:bg-blue-800',
  tiktok: 'bg-neutral-900 hover:bg-neutral-700 border border-neutral-700',
};

/** ফেসবুক/টিকটক বাটন (নতুন ট্যাবে খোলে)। কোনো লিংক না থাকলে কিছুই দেখায় না। */
export const SocialButtons: React.FC<{ language: Language; links: SocialLinks; className?: string }> = ({
  language,
  links,
  className = '',
}) => {
  const items = SOCIAL_ITEMS.filter((item) => links[item.id]);
  if (items.length === 0) return null;
  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {items.map((item) => {
        const Icon = ICONS[item.id];
        return (
          <a
            key={item.id}
            href={links[item.id]}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex-1 min-w-[8rem] flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-white text-sm font-bold transition-colors ${COLORS[item.id]}`}
          >
            <Icon className="w-4 h-4" />
            <span>{language === 'bn' ? item.bn : item.en}</span>
          </a>
        );
      })}
    </div>
  );
};
