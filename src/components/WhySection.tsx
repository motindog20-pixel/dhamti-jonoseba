import React from 'react';
import { MessageSquareText, ShieldCheck, ClipboardCheck, Users } from 'lucide-react';
import { Language } from '../types';

// মূল খসড়া প্রার্থীর (২০২৬-১২-২৯)। তিনি এখনো চেয়ারম্যান নন, তাই পরিষদ-সংক্রান্ত কথা
// "নির্বাচিত হলে" হিসেবে লেখা; সাইট যা করে না (প্রবাসী নম্বর, পরিষদের হিসাব) তা দাবি করা হয় না।
const TEXT = {
  bn: {
    title: 'কেন এই ওয়েবসাইট?',
    subtitle: 'নাগরিকের কথা শোনা ও জবাবদিহির নতুন সেতুবন্ধন',
    intro: [
      'ইউনিয়ন পরিষদের সেবা নিতে গিয়ে সাধারণ মানুষ অনেক সময় ভোগান্তিতে পড়েন, অথচ নিজের অভিযোগ, মতামত বা পরামর্শ জানানোর কার্যকর জায়গা থাকে না। জনগণের কর ও অবদানে চলা পরিষদে জনগণের কণ্ঠই অনেক সময় গুরুত্ব পায় না।',
      'এই বাস্তবতা বদলানোর প্রত্যয়েই এই ওয়েবসাইট। এখানে আপনার কথা কোনো মধ্যস্থতাকারী ছাড়া সরাসরি আমার কাছে পৌঁছায়।',
    ],
    points: [
      ['সরাসরি সংযোগ', 'অভিযোগ, পরামর্শ বা মতামত সরাসরি জানানোর একটি নিয়মতান্ত্রিক মাধ্যম।'],
      ['নিরাপদ অংশগ্রহণ', 'আপনার নাম, নম্বর ও লেখা অন্য নাগরিকদের দেখানো হয় না। সবাই দেখেন শুধু সংখ্যার হিসাব।'],
      ['জবাবদিহি', 'রেফারেন্স কোড দিয়ে নিজের আবেদনের অবস্থা দেখতে পারবেন। নির্বাচিত হলে পরিষদের কাজেও স্বচ্ছতা ও দায়বদ্ধতা প্রতিষ্ঠা করাই আমার লক্ষ্য।'],
      ['প্রবাসী ও স্থানীয় সমন্বয়', 'দূর প্রবাসে থাকা ধামতীর সন্তানদেরও ইউনিয়নের উন্নয়ন ভাবনায় যুক্ত করতে চাই।'],
    ],
  },
  en: {
    title: 'Why this website?',
    subtitle: 'A new bridge for listening to citizens and answering to them',
    intro: [
      'People often face trouble getting services from the Union Parishad, yet have no effective place to report a complaint, opinion or suggestion. The Parishad runs on the public’s taxes and contributions, but the public’s voice is often not given weight.',
      'This website was made to change that. What you write here reaches me directly, with no middleman.',
    ],
    points: [
      ['Direct connection', 'An organised way to send complaints, suggestions and opinions directly.'],
      ['Safe participation', 'Your name, number and words are not shown to other citizens. The public sees only counts.'],
      ['Accountability', 'Check the status of your submission with its reference code. If elected, my aim is openness and responsibility in the Parishad’s work too.'],
      ['Expatriates and locals together', 'I want the sons and daughters of Dhamti living abroad to be part of thinking about the union’s development.'],
    ],
  },
};
const ICONS = [MessageSquareText, ShieldCheck, ClipboardCheck, Users];

export const WhySection: React.FC<{ language: Language }> = ({ language }) => {
  const t = TEXT[language === 'bn' ? 'bn' : 'en'];
  return (
    <section id="why" className="py-8 sm:py-12 bg-neutral-50 border-t border-neutral-200 scroll-mt-28">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <h2 className="text-2xl sm:text-3xl font-bold text-emerald-900 font-serif-bangla leading-[1.3]">{t.title}</h2>
        <p className="mt-1 text-base sm:text-lg font-bold text-neutral-800">{t.subtitle}</p>
        {t.intro.map((p) => (
          <p key={p} className="mt-3 text-base text-neutral-800 leading-relaxed">{p}</p>
        ))}
        <ul className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {t.points.map(([label, text], i) => {
            const Icon = ICONS[i];
            return (
              <li key={label} className="rounded-2xl border border-neutral-200 bg-white p-4">
                <span className="flex items-center gap-2 font-bold text-emerald-800">
                  <Icon className="w-5 h-5 shrink-0" aria-hidden={true} />
                  {label}
                </span>
                <span className="mt-1.5 block text-base text-neutral-800 leading-relaxed">{text}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};
