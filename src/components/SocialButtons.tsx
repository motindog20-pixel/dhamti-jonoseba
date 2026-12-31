import React from 'react';
import { ThumbsUp, UserRound } from 'lucide-react';
import { Language } from '../types';
import { SOCIAL_ITEMS, SocialLinks } from '../data/socialData';

const ICONS = { facebook: ThumbsUp, facebookProfile: UserRound };
const COLORS = {
  facebook: 'bg-blue-700 hover:bg-blue-800',
  facebookProfile: 'bg-blue-600 hover:bg-blue-700',
};

/** ফেসবুক পেজ ও আইডির বাটন (নতুন ট্যাবে খোলে)। কোনো লিংক না থাকলে কিছুই দেখায় না। */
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
            className={`flex-1 min-w-[7rem] flex items-center justify-center gap-1.5 px-1.5 py-3 rounded-xl text-white text-[length:min(4vw,1rem)] font-bold whitespace-nowrap transition-colors ${COLORS[item.id]}`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{language === 'bn' ? item.bn : item.en}</span>
          </a>
        );
      })}
    </div>
  );
};
