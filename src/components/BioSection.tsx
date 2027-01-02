import React from 'react';
import { Language } from '../types';

// তথ্যগুলো প্রার্থীর পক্ষ থেকে দেওয়া (২০২৭-০১-০২)। নিজে থেকে কিছু যোগ বা বদল করা যাবে না।
const ROWS = [
  { bn: ['জন্ম ও বেড়ে ওঠা', 'ধামতী দক্ষিণপাড়া, ভূঁইয়া বাড়ি'], en: ['Born and raised', 'Bhuiyan Bari, Dhamti Dakshinpara'] },
  { bn: ['পিতা', 'মরহুম সুরুজ মিয়া ভূঁইয়া'], en: ['Father', 'Late Suruj Mia Bhuiyan'] },
  { bn: ['মাতা', 'আনোয়ারা বেগম'], en: ['Mother', 'Anowara Begum'] },
  { bn: ['পেশা', 'ব্যবসায়ী', 'স্বত্বাধিকারী - মেসার্স ভূঁইয়া পেপার হাউস'], en: ['Occupation', 'Businessman', 'Proprietor - M/s Bhuiyan Paper House'] },
];

export const BioSection: React.FC<{ language: Language; name: string }> = ({ language, name }) => {
  const bn = language === 'bn';
  return (
    <section id="bio" className="pb-8 sm:pb-10 bg-white scroll-mt-28">
      <div className="max-w-3xl mx-auto px-3 sm:px-6">
        <div className="rounded-2xl border border-neutral-200 bg-neutral-50 px-3 py-5 sm:p-7">
          <h2 className="text-2xl sm:text-3xl font-bold text-emerald-900 font-serif-bangla leading-[1.3]">
            {bn ? 'পরিচিতি' : 'About'}
          </h2>
          <img
            src="/bio-portrait.jpg"
            alt={name}
            width={640}
            height={960}
            loading="lazy"
            className="mt-4 mx-auto w-full max-w-[16rem] h-auto rounded-2xl"
          />
          <p className="mt-4 whitespace-nowrap text-center text-[length:5.6vw] sm:text-xl font-extrabold text-neutral-900">{name}</p>
          <p className="text-center text-lg font-semibold text-neutral-800">
            {bn ? 'এলাকায় "আনোয়ার ভূঁইয়া" নামেও পরিচিত' : 'Also known locally as "Anwar Bhuiyan"'}
          </p>
          <dl className="mt-4 divide-y divide-neutral-200">
            {ROWS.map((row) => {
              const [label, ...lines] = bn ? row.bn : row.en;
              return (
                <div key={label} className="py-3">
                  <dt className="text-xl font-extrabold text-emerald-800 leading-snug">{label}</dt>
                  {lines.map((line) => (
                    <dd
                      key={line}
                      className={`mt-0.5 font-bold text-neutral-900 leading-relaxed ${
                        // প্রতিষ্ঠানের নামের লাইনটি ফোনেও এক লাইনে থাকবে
                        line.includes(' - ') ? 'whitespace-nowrap text-[length:4.6vw] sm:text-lg' : 'text-lg'
                      }`}
                    >{line}</dd>
                  ))}
                </div>
              );
            })}
          </dl>
        </div>
      </div>
    </section>
  );
};
