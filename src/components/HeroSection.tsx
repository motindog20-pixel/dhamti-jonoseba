import React, { useState } from 'react';
import { Language, LeaderProfile } from '../types';
import { UI_STRINGS, LEADER_PERMANENT_PHOTO_URL } from '../data/mockData';
import { 
  ArrowRight, 
  Search, 
  CheckCircle2, 
  MessageSquareText, 
  PhoneCall, 
  Clock, 
  ShieldCheck, 
  Maximize2,
  X,
  FileCheck2,
  Users
} from 'lucide-react';
import { SocialButtons } from './SocialButtons';
import { ShareButton } from './ShareButtons';
import type { SocialLinks } from '../data/socialData';

interface HeroSectionProps {
  language: Language;
  onOpenReportModal: () => void;
  onOpenTrackModal: () => void;
  totalProblemsCount: number;
  resolvedProblemsCount: number | null;
  leaderProfile: LeaderProfile;
  socialLinks: SocialLinks;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  language,
  onOpenReportModal,
  onOpenTrackModal,
  totalProblemsCount,
  resolvedProblemsCount,
  leaderProfile,
  socialLinks,
}) => {
  const strings = UI_STRINGS[language];
  const [isImageExpanded, setIsImageExpanded] = useState(false);

  // Split slogan into two parts to match the reference banner style ("আমাদের ধামতী" in green, "আমরাই গড়বো" in red)
  const sloganText = leaderProfile.mainSlogan || 'আমাদের ধামতী আমরাই গড়বো';
  const sloganParts = React.useMemo(() => {
    if (sloganText.includes('আমাদের ধামতী')) {
      const rest = sloganText.replace('আমাদের ধামতী', '').trim();
      return {
        part1: 'আমাদের ধামতী',
        part2: rest.length > 0 ? rest : 'আমরাই গড়বো'
      };
    }
    const words = sloganText.split(' ');
    if (words.length >= 2) {
      const mid = Math.ceil(words.length / 2);
      return {
        part1: words.slice(0, mid).join(' '),
        part2: words.slice(mid).join(' ')
      };
    }
    return { part1: sloganText, part2: '' };
  }, [sloganText]);

  const bn = language === 'bn';
  const num = (n: number) => n.toLocaleString(bn ? 'bn-BD' : 'en-US');
  const designation =
    leaderProfile.designation ||
    (bn ? 'চেয়ারম্যান পদপ্রার্থী, ১৩ নং ধামতী ইউনিয়ন পরিষদ' : 'Chairman Candidate, 13 No. Dhamti Union Parishad');
  const card = 'bg-white rounded-2xl border border-neutral-200 shadow-sm';

  return (
    <section id="hero-banner" className="bg-neutral-50 border-b border-neutral-200">
      {/* ওপরের অংশ: ছবি, নাম, স্লোগান ও প্রধান দুটি বাটন */}
      <div className="bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-800 text-white">
        <div className="h-1 bg-gradient-to-r from-emerald-500 via-amber-400 to-rose-600" />
        <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-10 lg:py-14 grid gap-3 sm:gap-5 md:gap-12 md:grid-cols-[auto_1fr] items-center">
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => setIsImageExpanded(true)}
              className="relative w-36 h-44 sm:w-52 sm:h-64 lg:w-72 lg:h-[22rem] rounded-2xl overflow-hidden ring-4 ring-white/90 shadow-2xl cursor-pointer bg-stone-200"
              aria-label={bn ? 'ছবিটি বড় করে দেখুন' : 'Enlarge photo'}
            >
              <img
                src={leaderProfile.profileImage || LEADER_PERMANENT_PHOTO_URL}
                alt={leaderProfile.name}
                className="w-full h-full object-cover object-top"
                loading="eager"
                decoding="async"
              />
              <span className="absolute bottom-2 right-2 bg-black/60 text-white p-1.5 rounded-full">
                <Maximize2 className="w-3.5 h-3.5" />
              </span>
            </button>
          </div>

          <div className="text-center md:text-left">
            {/* নাম সবসময় এক লাইনে: অক্ষরের মাপ পর্দার চওড়ার সাথে ছোট-বড় হয় */}
            <h1 className="whitespace-nowrap text-[length:min(6.2vw,1.9rem)] md:text-[1.6rem] lg:text-[2.3rem] font-extrabold leading-snug">
              {leaderProfile.name || strings.leaderGreeting}
            </h1>
            {/* পদবি: কমা ছাড়া দুই লাইনে; ইউনিয়নের নাম সাদা ঘরে, যাতে "১৩" স্পষ্ট পড়া যায় */}
            {designation.split(/,\s*/).map((part, i) =>
              i === 0 ? (
                <p key={part} className="mt-2 text-xl sm:text-2xl font-bold text-amber-300">{part}</p>
              ) : (
                <p key={part} className="mt-2">
                  <span className="inline-block rounded-xl bg-white text-emerald-950 px-3 py-1 text-[length:min(5.6vw,1.35rem)] font-extrabold whitespace-nowrap">
                    {part}
                  </span>
                </p>
              )
            )}
            <p className="mt-4 whitespace-nowrap text-[length:min(7.2vw,2.3rem)] font-extrabold leading-snug">
              <span>{sloganParts.part1}</span> <span className="text-amber-300">{sloganParts.part2}</span>
            </p>
            <p className="mt-1 text-[length:min(5.6vw,1.4rem)] font-bold text-white leading-relaxed">
              {leaderProfile.subSlogan || 'একসাথে গড়ব আগামীর ধামতী'}
            </p>

            <div className="mt-5 flex flex-col sm:flex-row gap-3 md:justify-start justify-center">
              <button
                type="button"
                onClick={onOpenReportModal}
                className="flex items-center justify-center gap-2 px-3 sm:px-6 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-emerald-950 text-[length:min(4.6vw,1rem)] font-bold whitespace-nowrap shadow-lg cursor-pointer"
              >
                <MessageSquareText className="w-5 h-5 shrink-0" />
                <span>{strings.reportButton}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
              <button
                type="button"
                onClick={onOpenTrackModal}
                className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-white/40 hover:bg-white/10 text-base font-semibold cursor-pointer"
              >
                <Search className="w-4 h-4 shrink-0" />
                <span>{strings.trackButton}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-4">
        {/* তিনটি আশ্বাস */}
        <div className={`${card} grid grid-cols-3 divide-x divide-neutral-200 py-4 text-center text-base font-semibold text-neutral-800`}>
          {[
            { Icon: CheckCircle2, text: bn ? 'সরাসরি তদারকি' : 'Direct Oversight' },
            { Icon: Clock, text: bn ? 'যাচাই ও সমাধান' : 'Union Action' },
            { Icon: ShieldCheck, text: bn ? '১০০% গোপনীয়' : '100% Confidential' },
          ].map(({ Icon, text }) => (
            <div key={text} className="flex flex-col items-center gap-1.5 px-2">
              <Icon className="w-5 h-5 text-emerald-700" />
              <span>{text}</span>
            </div>
          ))}
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <div className={`${card} p-5 sm:p-6 lg:col-span-2`}>
            <h2 className="text-xl sm:text-2xl font-bold font-serif-bangla leading-snug text-neutral-900">
              {leaderProfile.heroAnnouncement || strings.heroSlogan}
            </h2>
            <p className="mt-2 text-lg text-neutral-800 leading-relaxed">
              {bn
                ? 'আপনার এলাকার যেকোনো দুর্ভোগ বা উন্নয়ন প্রয়োজনের কথা সরাসরি জানান। প্রতিটি আবেদন পর্যবেক্ষণ করে সর্বোচ্চ গুরুত্বের সাথে সমাধান করা হবে।'
                : 'Report any infrastructure, water, sanitation, or safety issue in your ward. Every submission is directly inspected and acted upon.'}
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-1 gap-4">
            {[
              { Icon: Users, label: bn ? 'মোট অভিযোগ' : 'Total Complaints', value: num(totalProblemsCount) },
              {
                Icon: FileCheck2,
                label: bn ? 'পর্যালোচনা সম্পন্ন' : 'Reviews Completed',
                value: resolvedProblemsCount === null ? '—' : num(resolvedProblemsCount),
              },
            ].map(({ Icon, label, value }) => (
              <div key={label} className={`${card} p-4 flex items-center justify-between gap-2`}>
                <div>
                  <span className="block text-base text-neutral-700">{label}</span>
                  <span className="block text-3xl font-bold text-emerald-900 font-mono-num">{value}</span>
                </div>
                <Icon className="w-6 h-6 text-emerald-700 shrink-0" />
              </div>
            ))}
          </div>
        </div>

        {/* সরাসরি যোগাযোগ, সোশ্যাল ও শেয়ার */}
        <div className="grid gap-4 lg:grid-cols-3">
          <div className={`${card} p-5 sm:p-6 lg:col-span-2`}>
            <div className="flex items-center gap-2 text-base font-bold text-emerald-900">
              <PhoneCall className="w-4 h-4" />
              <span>{bn ? 'সরাসরি যোগাযোগ' : 'Contact directly'}</span>
            </div>
            <a
              href={`tel:${leaderProfile.phone.replace(/\s+/g, '')}`}
              className="mt-2 block text-2xl font-bold text-emerald-800 font-mono-num hover:underline"
            >
              {leaderProfile.phone}
            </a>
            <a href={`mailto:${leaderProfile.email}`} className="text-base text-neutral-800 hover:underline break-all">
              {leaderProfile.email}
            </a>
            <p className="mt-1 text-base text-neutral-700">{leaderProfile.officeAddress}</p>
          </div>
          <div className={`${card} p-4 flex flex-col justify-center gap-2`}>
            <SocialButtons language={language} links={socialLinks} />
            <ShareButton language={language} />
          </div>
        </div>
      </div>

      {/* Expanded Image Lightbox Modal */}
      {isImageExpanded && (
        <div 
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setIsImageExpanded(false)}
        >
          <div 
            className="relative max-w-lg w-full bg-neutral-900 rounded-3xl overflow-hidden border border-emerald-600/60 shadow-2xl animate-in zoom-in-95 duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              type="button"
              onClick={() => setIsImageExpanded(false)}
              className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-neutral-800/80 hover:bg-neutral-700 text-white flex items-center justify-center transition-colors cursor-pointer border border-neutral-600"
              aria-label="Close Expanded Image"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Expanded Image */}
            <div className="relative w-full aspect-[4/5] bg-neutral-950">
              <img
                src={leaderProfile.profileImage || LEADER_PERMANENT_PHOTO_URL}
                alt={leaderProfile.name}
                className="w-full h-full object-cover object-top"
              />
              <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-black via-black/70 to-transparent">
                <p className="text-xl sm:text-2xl font-bold text-white font-serif-bangla">
                  {leaderProfile.name}
                </p>
                <div className="mt-1 flex items-center gap-2 font-serif-bangla text-lg font-bold">
                  <span className="text-emerald-400">আমাদের ধামতী</span>
                  <span className="text-rose-400">আমরাই গড়বো</span>
                </div>
                <p className="text-xs text-neutral-300 mt-1">
                  {leaderProfile.subSlogan}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
