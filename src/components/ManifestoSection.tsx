import React, { useMemo, useState } from 'react';
import { Award, MapPin, Sparkles, Target } from 'lucide-react';
import { Language, ManifestoItem } from '../types';
import { INITIAL_AREAS } from '../data/mockData';

interface ManifestoSectionProps {
  language: Language;
  manifestoItems: ManifestoItem[];
  wardVillages?: Record<string, string>;
  onOpenReportModal?: () => void;
}

const WARDS = INITIAL_AREAS.map((a) => a.wardNumber); // 'ward-01' .. 'ward-09'

const toBn = (n: number) => n.toLocaleString('bn-BD');
const wardNo = (id: string) => parseInt(id.replace('ward-', ''), 10) || 0;

/**
 * আমাদের অঙ্গীকার: দুই ভাগে।
 *  ১) পুরো ধামতী ইউনিয়নের অঙ্গীকার (একাধিক ওয়ার্ডের বিষয়ও এখানে)
 *  ২) প্রতিটি ওয়ার্ডের আলাদা অঙ্গীকার
 * প্রতিটিতে বোল্ড শিরোনাম + বিস্তারিত। আমরা এখনো নির্বাচিত নই, তাই অগ্রগতি/শতাংশ দেখানো হয় না।
 */
export const ManifestoSection: React.FC<ManifestoSectionProps> = ({
  language,
  manifestoItems,
  wardVillages = {},
  onOpenReportModal,
}) => {
  const bn = language === 'bn';
  const [tabChoice, setTabChoice] = useState<'union' | 'ward' | null>(null);
  const [wardChoice, setWardChoice] = useState<string | null>(null);

  const { unionItems, byWard } = useMemo(() => {
    const union: ManifestoItem[] = [];
    const map: Record<string, ManifestoItem[]> = {};
    for (const item of manifestoItems) {
      if (item.scope && WARDS.includes(item.scope)) (map[item.scope] ||= []).push(item);
      else union.push(item);
    }
    return { unionItems: union, byWard: map };
  }, [manifestoItems]);

  // এখনো কোনো অঙ্গীকার প্রকাশিত হয়নি: ডেমো না দেখিয়ে সৎ "শীঘ্রই আসছে" অবস্থা
  if (manifestoItems.length === 0) {
    const steps = [
      {
        n: '১',
        bn: 'আপনি জানান',
        textBn: 'ধামতীর কোন সমস্যা আগে সমাধান হওয়া উচিত, তা আপনার মতো করে লিখুন বা জানান।',
      },
      {
        n: '২',
        bn: 'আমরা শুনি',
        textBn: 'প্রতিটি মতামত পড়ে এলাকার প্রয়োজন বুঝে আমাদের অঙ্গীকার সাজানো হবে।',
      },
      {
        n: '৩',
        bn: 'অঙ্গীকার পড়ুন',
        textBn: 'পুরো ইউনিয়নের এবং আপনার নিজের ওয়ার্ডের অঙ্গীকার এখানেই পড়তে পাবেন।',
      },
    ];
    return (
      <section id="manifesto" className="py-12 sm:py-16 bg-gradient-to-b from-emerald-950 to-emerald-900 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-amber-300 text-sm font-semibold mb-4">
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>{bn ? 'আমাদের অঙ্গীকার' : 'Our Pledge'}</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-bold leading-[1.3] font-serif-bangla">
            {bn ? 'আমাদের অঙ্গীকার শীঘ্রই আসছে' : 'Our pledge is coming soon'}
          </h2>
          <p className="mt-3 text-base sm:text-lg text-emerald-100 leading-relaxed max-w-2xl mx-auto">
            {bn
              ? 'অঙ্গীকার ঠিক করার আগে আমরা আপনার কথা শুনতে চাই। আপনার এলাকার সবচেয়ে বড় সমস্যা বা প্রত্যাশা কী?'
              : 'Before writing it, we want to hear from you. What matters most in your area?'}
          </p>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 text-left">
            {steps.map((st) => (
              <div key={st.n} className="rounded-2xl bg-white/10 border border-white/15 p-5">
                <span className="w-9 h-9 rounded-full bg-amber-400 text-emerald-950 font-extrabold text-lg flex items-center justify-center">
                  {st.n}
                </span>
                <h3 className="mt-3 text-lg font-bold">{st.bn}</h3>
                <p className="mt-1 text-sm text-emerald-100 leading-relaxed">{st.textBn}</p>
              </div>
            ))}
          </div>

          {onOpenReportModal && (
            <button
              type="button"
              onClick={onOpenReportModal}
              className="mt-8 inline-flex items-center justify-center gap-2 px-7 py-4 rounded-2xl bg-amber-400 hover:bg-amber-300 active:bg-amber-500 text-emerald-950 font-extrabold text-lg shadow-lg cursor-pointer"
            >
              <Target className="w-5 h-5" aria-hidden="true" />
              <span>{bn ? 'আপনার প্রত্যাশা জানান' : 'Share your expectations'}</span>
            </button>
          )}
        </div>
      </section>
    );
  }

  const tab: 'union' | 'ward' = tabChoice ?? (unionItems.length > 0 ? 'union' : 'ward');
  const firstWardWithItems = WARDS.find((w) => (byWard[w] || []).length > 0);
  const ward = wardChoice ?? firstWardWithItems ?? WARDS[0];
  const wardItems = byWard[ward] || [];
  const villages = (wardVillages[ward] || '').trim();
  const wardTotal = WARDS.reduce((sum, w) => sum + (byWard[w] || []).length, 0);

  const renderList = (items: ManifestoItem[]) => (
    <ol className="space-y-3 sm:space-y-4">
      {items.map((item, index) => {
        const title = (bn ? item.titleBn : item.titleEn) || item.titleBn;
        const details = (bn ? item.descriptionBn : item.descriptionEn) || item.descriptionBn;
        return (
          <li key={item.id} className="flex gap-3 sm:gap-4 rounded-2xl bg-white border border-neutral-200 p-4 sm:p-5 shadow-2xs">
            <span className="w-9 h-9 shrink-0 rounded-full bg-emerald-700 text-white font-bold flex items-center justify-center text-base">
              {bn ? toBn(index + 1) : index + 1}
            </span>
            <div className="min-w-0">
              <h3 className="text-lg sm:text-xl font-bold text-neutral-900 leading-snug">{title}</h3>
              {details && (
                <p className="mt-1.5 text-sm sm:text-base text-neutral-700 leading-relaxed whitespace-pre-line">{details}</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );

  const tabBase = 'flex-1 px-3 py-3 rounded-xl text-sm sm:text-base font-bold transition-colors cursor-pointer text-center';

  return (
    <section id="manifesto" className="py-12 sm:py-16 bg-neutral-50/70 border-b border-neutral-200 scroll-mt-28">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-emerald-50 text-emerald-900 text-xs font-semibold mb-3 border border-emerald-200/80">
            <Award className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
            <span>{bn ? 'আমাদের অঙ্গীকার' : 'Our Pledge'}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-neutral-900 leading-[1.3] font-serif-bangla">
            {bn ? 'ধামতীবাসীর কাছে আমাদের অঙ্গীকার' : 'Our pledge to the people of Dhamti'}
          </h2>
          <p className="text-sm sm:text-base text-neutral-600 mt-2.5 leading-relaxed">
            {bn
              ? 'পুরো ইউনিয়নের জন্য একসঙ্গে, আর প্রতিটি ওয়ার্ডের জন্য আলাদাভাবে। আপনার নিজের ওয়ার্ডের অঙ্গীকারও এখানে পাবেন।'
              : 'For the whole union together, and for each ward separately.'}
          </p>
        </div>

        {/* দুই ট্যাব: পুরো ইউনিয়ন / ওয়ার্ডভিত্তিক */}
        <div role="tablist" className="flex gap-2 p-1.5 rounded-2xl bg-neutral-200/70 mb-6">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'union'}
            onClick={() => setTabChoice('union')}
            className={`${tabBase} ${tab === 'union' ? 'bg-white text-emerald-900 shadow-sm' : 'text-neutral-600'}`}
          >
            {bn ? `পুরো ধামতী ইউনিয়ন (${toBn(unionItems.length)})` : `Whole Union (${unionItems.length})`}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'ward'}
            onClick={() => setTabChoice('ward')}
            className={`${tabBase} ${tab === 'ward' ? 'bg-white text-emerald-900 shadow-sm' : 'text-neutral-600'}`}
          >
            {bn ? `ওয়ার্ডভিত্তিক (${toBn(wardTotal)})` : `By Ward (${wardTotal})`}
          </button>
        </div>

        {tab === 'union' ? (
          <div>
            <h3 className="text-xl sm:text-2xl font-bold text-emerald-900 mb-1 font-serif-bangla">
              {bn ? 'পুরো ধামতী ইউনিয়নের অঙ্গীকার' : 'Pledges for the whole Union'}
            </h3>
            <p className="text-sm text-neutral-600 mb-4">
              {bn ? 'যেসব বিষয় সব ওয়ার্ডের জন্য, অথবা একাধিক ওয়ার্ড জুড়ে।' : 'Common to all wards, or spanning several wards.'}
            </p>
            {unionItems.length > 0 ? (
              renderList(unionItems)
            ) : (
              <p className="rounded-2xl bg-white border border-dashed border-neutral-300 p-6 text-center text-neutral-600">
                {bn ? 'ইউনিয়নের অঙ্গীকার শীঘ্রই যুক্ত হবে।' : 'Union pledges will be added soon.'}
              </p>
            )}
          </div>
        ) : (
          <div>
            <p className="text-sm font-semibold text-neutral-700 mb-2">
              {bn ? 'আপনার ওয়ার্ড বেছে নিন:' : 'Choose your ward:'}
            </p>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mb-6">
              {WARDS.map((w) => {
                const count = (byWard[w] || []).length;
                const active = w === ward;
                return (
                  <button
                    key={w}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setWardChoice(w)}
                    className={`rounded-xl border px-2 py-2.5 text-center cursor-pointer transition-colors ${
                      active
                        ? 'bg-emerald-700 border-emerald-700 text-white'
                        : 'bg-white border-neutral-300 text-neutral-800 hover:border-emerald-500'
                    }`}
                  >
                    <span className="block font-bold text-sm sm:text-base">
                      {bn ? `ওয়ার্ড ${toBn(wardNo(w))}` : `Ward ${wardNo(w)}`}
                    </span>
                    <span className={`block text-xs ${active ? 'text-emerald-100' : 'text-neutral-500'}`}>
                      {bn ? `${toBn(count)}টি` : count}
                    </span>
                  </button>
                );
              })}
            </div>

            <h3 className="text-xl sm:text-2xl font-bold text-emerald-900 mb-1 font-serif-bangla">
              {bn ? `ওয়ার্ড ${toBn(wardNo(ward))}-এর অঙ্গীকারসমূহ` : `Pledges for Ward ${wardNo(ward)}`}
            </h3>
            {villages && (
              <p className="text-sm text-neutral-600 mb-4 flex items-start gap-1.5">
                <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-emerald-700" aria-hidden="true" />
                <span>{bn ? `এলাকা: ${villages}` : `Area: ${villages}`}</span>
              </p>
            )}
            {wardItems.length > 0 ? (
              renderList(wardItems)
            ) : (
              <div className="rounded-2xl bg-white border border-dashed border-neutral-300 p-6 text-center text-neutral-600">
                <p>
                  {bn
                    ? `ওয়ার্ড ${toBn(wardNo(ward))}-এর অঙ্গীকার শীঘ্রই যুক্ত হবে। আপনার ওয়ার্ডের সমস্যা বা প্রত্যাশা আমাদের জানান।`
                    : `Ward ${wardNo(ward)} pledges will be added soon. Tell us what matters in your ward.`}
                </p>
                {onOpenReportModal && (
                  <button
                    type="button"
                    onClick={onOpenReportModal}
                    className="mt-4 inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold cursor-pointer"
                  >
                    <Target className="w-4 h-4" aria-hidden="true" />
                    <span>{bn ? 'আপনার কথা জানান' : 'Tell us'}</span>
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        <p className="mt-8 text-center text-sm text-neutral-600 leading-relaxed">
          {bn
            ? 'এগুলো আমাদের ওয়াদা। আপনাদের আশীর্বাদে নির্বাচিত হলে কাজের অগ্রগতি এখানেই জানানো হবে।'
            : 'These are our promises. If elected, we will report progress here.'}
        </p>
      </div>
    </section>
  );
};
