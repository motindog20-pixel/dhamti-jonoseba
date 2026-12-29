import React from 'react';
import { Language, LeaderProfile } from '../types';
import { Phone, Mail, MapPin, ShieldCheck, Heart, Lock } from 'lucide-react';
import { SocialButtons } from './SocialButtons';
import { ShareButton } from './ShareButtons';
import type { SocialLinks } from '../data/socialData';

interface FooterProps {
  language: Language;
  onOpenReportModal: () => void;
  onOpenTrackModal: () => void;
  onOpenAdmin: () => void;
  onOpenPrivacy: () => void;
  leaderProfile: LeaderProfile;
  socialLinks: SocialLinks;
}

export const Footer: React.FC<FooterProps> = ({
  language,
  onOpenReportModal,
  onOpenTrackModal,
  onOpenAdmin,
  onOpenPrivacy,
  leaderProfile,
  socialLinks,
}) => {
  return (
    <footer className="bg-neutral-950 text-neutral-400 text-xs border-t border-neutral-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8 pb-8 border-b border-neutral-800">
          
          {/* Column 1: Brand & Leader */}
          <div className="md:col-span-2">
            <div className="text-white font-extrabold text-base mb-2">
              <span>{language === 'bn' ? `ধামতী জনসেবা মঞ্চ — ${leaderProfile.name}` : `Dhamti Jonoseba — ${leaderProfile.name}`}</span>
            </div>
            <p className="text-neutral-400 text-xs max-w-md leading-relaxed">
              {language === 'bn'
                ? `“${leaderProfile.mainSlogan} — ${leaderProfile.subSlogan}।” ধামতীবাসীর সেবা ও এলাকার প্রতিটি অলিগলির সমস্যা দ্রুত সমাধানের উন্মুক্ত মঞ্চ।`
                : `“${leaderProfile.mainSlogan} — ${leaderProfile.subSlogan}.” Dedicated to resolving citizen issues across Dhamti Union.`}
            </p>
            <div className="flex items-center gap-2 mt-4 text-emerald-400 font-semibold text-xs">
              <ShieldCheck className="w-4 h-4" />
              <span>{language === 'bn' ? 'সততা, স্বচ্ছতা ও সরাসরি জবাবদিহিতা' : 'Integrity, Transparency & Accountability'}</span>
            </div>
            <SocialButtons language={language} links={socialLinks} className="mt-4 max-w-sm" />
            <ShareButton language={language} className="mt-2 max-w-sm" />
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4 className="text-white font-bold uppercase tracking-wider mb-3 text-xs">
              {language === 'bn' ? 'নাগরিক সেবা' : 'Citizen Actions'}
            </h4>
            <ul className="space-y-2">
              <li>
                <button
                  type="button"
                  onClick={onOpenReportModal}
                  className="hover:text-emerald-400 transition-colors cursor-pointer text-left"
                >
                  {language === 'bn' ? 'অভিযোগ, পরামর্শ বা মতামত দিন' : 'Complaint, Advice or Opinion'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenTrackModal}
                  className="hover:text-emerald-400 transition-colors cursor-pointer text-left"
                >
                  {language === 'bn' ? 'আবেদনের অবস্থা জানুন' : 'Track Status by Code'}
                </button>
              </li>
              <li>
                <a href="#manifesto" className="hover:text-emerald-400 transition-colors">
                  {language === 'bn' ? 'আমাদের অঙ্গীকার ও প্রতিশ্রুতি' : 'Our Pledge'}
                </a>
              </li>
              <li>
                <a href="#statistics" className="hover:text-emerald-400 transition-colors">
                  {language === 'bn' ? 'এলাকাভিত্তিক পরিসংখ্যান' : 'Area Statistics'}
                </a>
              </li>
              <li>
                <button type="button" onClick={onOpenPrivacy} className="hover:text-emerald-400 transition-colors cursor-pointer text-left">
                  {language === 'bn' ? 'গোপনীয়তা নীতি' : 'Privacy Policy'}
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Contact & Emergency Helplines */}
          <div>
            <h4 className="text-white font-bold uppercase tracking-wider mb-3 text-xs">
              {language === 'bn' ? 'যোগাযোগ ও সহায়তা' : 'Helpline & Office'}
            </h4>
            <ul className="space-y-2 text-neutral-400 text-xs">
              <li className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <a
                  href={`tel:${leaderProfile.phone.replace(/\s+/g, '')}`}
                  className="hover:text-emerald-400 transition-colors font-mono-num"
                >
                  {leaderProfile.phone}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <a
                  href={`mailto:${leaderProfile.email}`}
                  className="hover:text-emerald-400 transition-colors break-all"
                >
                  {leaderProfile.email}
                </a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                <span className="leading-snug">{leaderProfile.officeAddress}</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom copyright row */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-neutral-500 pt-2">
          <p>
            © {new Date().getFullYear()} {leaderProfile.name} জনসেবা ফোরাম। All rights reserved.
          </p>
          <button type="button" onClick={onOpenAdmin} className="flex items-center gap-1 py-2 px-2 hover:text-neutral-300 cursor-pointer">
            <Lock className="w-3 h-3" />
            <span>{language === 'bn' ? 'অ্যাডমিন' : 'Admin'}</span>
          </button>
          <p className="flex items-center gap-1">
            <span>{language === 'bn' ? 'জনগণের সেবায় নিবেদিত' : 'Dedicated to public service with'}</span>
            <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" />
          </p>
        </div>
      </div>
    </footer>
  );
};
