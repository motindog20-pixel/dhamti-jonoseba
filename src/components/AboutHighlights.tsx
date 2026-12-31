import React from 'react';
import { Briefcase, Flag, HeartHandshake, Target } from 'lucide-react';
import { Language } from '../types';

// লেখাগুলো প্রার্থীর নিজের দেওয়া (২০২৬-১২-২৯)। নিজে থেকে কিছু যোগ বা বদল করা যাবে না।
const ITEMS = [
  {
    icon: Briefcase,
    bn: ['পরিচিতি', 'প্রতিষ্ঠিত ব্যবসায়ী, সমাজসেবক ও এলাকার বিশিষ্ট ব্যক্তিত্ব'],
    en: ['Profile', 'Established businessman, social worker and a well-known person of the area'],
  },
  {
    icon: Flag,
    bn: ['রাজনৈতিক সম্পৃক্ততা', '২০১৬ সালে ধানের শীষ প্রতীকের প্রার্থী'],
    en: ['Political involvement', 'Candidate with the Sheaf of Paddy symbol in 2016'],
  },
  {
    icon: HeartHandshake,
    bn: ['সামাজিক অবদান', 'স্থানীয় পর্যায়ে বিভিন্ন উন্নয়নমূলক ও জনকল্যাণমূলক কর্মকাণ্ড পরিচালনা'],
    en: ['Social work', 'Running various development and public welfare activities locally'],
  },
  {
    icon: Target,
    bn: ['লক্ষ্য', 'সুশাসন, উন্নয়ন ও ইনসাফভিত্তিক আগামীর ধামতী গঠন'],
    en: ['Goal', 'Building a future Dhamti based on good governance, development and justice'],
  },
];

export const AboutHighlights: React.FC<{ language: Language; name: string }> = ({ language, name }) => {
  const bn = language === 'bn';
  return (
    <section id="about" className="py-8 sm:py-10 bg-white scroll-mt-28">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 sm:p-7">
          <h2 className="text-2xl sm:text-3xl font-bold text-emerald-900 font-serif-bangla leading-[1.3]">
            {bn ? 'একনজরে' : 'At a glance'}
          </h2>
          <p className="mt-1 text-base sm:text-lg font-bold text-neutral-800">{name}</p>
          <ul className="mt-4 space-y-4">
            {ITEMS.map(({ icon: Icon, ...item }) => {
              const [label, text] = bn ? item.bn : item.en;
              return (
                <li key={label} className="flex gap-3">
                  <span className="w-10 h-10 shrink-0 rounded-xl bg-emerald-700 text-white flex items-center justify-center">
                    <Icon className="w-5 h-5" aria-hidden={true} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-base font-bold text-emerald-800">{label}</span>
                    <span className="block text-base text-neutral-900 leading-relaxed">{text}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
};
