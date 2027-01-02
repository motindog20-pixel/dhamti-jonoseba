import React, { useState } from 'react';
import { Language } from '../types';
import type { Page } from '../App';
import { 
  Globe, 
  PlusCircle, 
  Menu, 
  X, 
  Compass, 
  FileCheck2, 
  BarChart3, 
  MessageSquareText, 
  Search,
  Siren,
  Sprout,
  Clapperboard
} from 'lucide-react';

interface HeaderProps {
  page: Page;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onOpenReportModal: () => void;
  onOpenTrackModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  page,
  language,
  onLanguageChange,
  onOpenReportModal,
  onOpenTrackModal,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleMobileNavClick = (callback?: () => void) => {
    setMobileMenuOpen(false);
    if (callback) {
      callback();
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-neutral-200/80 shadow-2xs">
      {/* Primary Top Bar - Engineered to fit seamlessly on all viewports from 320px to 4K */}
      <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-1.5 sm:gap-4 lg:gap-6">
        
        {/* Left: Hamburger & Brand */}
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 xl:shrink-0">
          {/* Mobile Menu Toggle Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="xl:hidden p-1.5 text-neutral-600 hover:text-emerald-800 hover:bg-neutral-100 rounded-lg transition-colors cursor-pointer shrink-0"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5 text-neutral-800" /> : <Menu className="w-5 h-5" />}
          </button>

          <a 
            href="/" 
            aria-current={page === 'home' ? 'page' : undefined} 
            className="text-base sm:text-lg md:text-xl font-bold tracking-tight text-emerald-950 hover:text-emerald-800 transition-colors font-serif-bangla truncate"
          >
            <span className="hidden sm:inline">ধামতী জনসেবা মঞ্চ</span>
            <span className="sm:hidden">{language === 'bn' ? 'ধামতী জনসেবা' : 'Jonoseba'}</span>
          </a>
          <Sprout className="hidden min-[375px]:block w-5 h-5 shrink-0 text-emerald-600" aria-hidden="true" />
        </div>

        {/* Center: Desktop Navigation Links */}
        <nav className="hidden xl:flex items-center gap-4 text-sm font-medium text-neutral-600">
          <a href="/" aria-current={page === 'home' ? 'page' : undefined} className="aria-[current=page]:underline underline-offset-8 decoration-2 hover:text-emerald-800 transition-colors whitespace-nowrap shrink-0">
            {language === 'bn' ? 'মূলবার্তা' : 'Overview'}
          </a>
          <a href="/emergency" aria-current={page === 'emergency' ? 'page' : undefined} className="aria-[current=page]:underline underline-offset-8 decoration-2 hover:text-red-700 transition-colors whitespace-nowrap shrink-0 font-semibold text-red-700">
            {language === 'bn' ? 'জরুরি সেবা' : 'Emergency'}
          </a>
          <a href="/manifesto" aria-current={page === 'manifesto' ? 'page' : undefined} className="aria-[current=page]:underline underline-offset-8 decoration-2 hover:text-emerald-800 transition-colors whitespace-nowrap shrink-0 font-semibold text-emerald-900">
            {language === 'bn' ? 'আমাদের অঙ্গীকার' : 'Our Pledge'}
          </a>
          <a href="/videos" aria-current={page === 'videos' ? 'page' : undefined} className="aria-[current=page]:underline underline-offset-8 decoration-2 hover:text-emerald-800 transition-colors whitespace-nowrap shrink-0">
            {language === 'bn' ? 'আমাদের ভাবনা' : 'Videos'}
          </a>
          <a href="/statistics" aria-current={page === 'statistics' ? 'page' : undefined} className="aria-[current=page]:underline underline-offset-8 decoration-2 hover:text-emerald-800 transition-colors whitespace-nowrap shrink-0">
            {language === 'bn' ? 'পরিসংখ্যান' : 'Statistics'}
          </a>
          <button 
            type="button"
            onClick={onOpenTrackModal} 
            className="aria-[current=page]:underline underline-offset-8 decoration-2 hover:text-emerald-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5"
          >
            <Search className="w-4 h-4 text-neutral-500" />
            <span>{language === 'bn' ? 'ট্র্যাকিং' : 'Track Status'}</span>
          </button>
        </nav>

        {/* Right: Language Switcher & Primary Action Button (Zero Horizontal Overflow) */}
        <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
          {/* Language Toggle Button */}
          <button
            type="button"
            onClick={() => onLanguageChange(language === 'bn' ? 'en' : 'bn')}
            className="flex items-center gap-1 px-2 sm:px-2.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 bg-neutral-100 hover:bg-neutral-200/90 rounded-lg transition-colors whitespace-nowrap cursor-pointer border border-neutral-200/80"
            aria-label="Toggle Language"
          >
            <Globe className="w-3.5 h-3.5 text-neutral-500" />
            <span className="font-semibold">{language === 'bn' ? 'EN' : 'বাংলা'}</span>
          </button>

          {/* Primary Action Button */}
          <button
            type="button"
            onClick={onOpenReportModal}
            className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold text-white bg-gradient-to-b from-emerald-800 to-emerald-950 hover:brightness-110 active:scale-98 rounded-lg shadow-sm transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4 shrink-0" />
            <span className="hidden min-[480px]:inline">{language === 'bn' ? 'অভিযোগ / পরামর্শ / মতামত' : 'Report / Advise'}</span>
            <span className="min-[480px]:hidden">{language === 'bn' ? 'অভিযোগ' : 'Report'}</span>
          </button>
        </div>
      </div>

      {/* MOBILE INTEGRATED NAV STRIP: Fits the entire navigation into mobile screens with zero clipping */}
      <div className="xl:hidden border-t border-neutral-200/80 bg-neutral-50/95 backdrop-blur-md px-1 py-1 shadow-2xs">
        <div className="grid grid-cols-3 gap-1.5 text-center">
          <a
            href="/"
            className="aria-[current=page]:ring-2 aria-[current=page]:ring-emerald-700 flex items-center justify-center gap-1 py-2 px-0 rounded-lg text-[length:min(3.5vw,0.95rem)] font-semibold text-emerald-950 bg-emerald-50 border border-emerald-200 transition-colors min-w-0"
          >
            <Compass className="w-4 h-4 text-emerald-700 shrink-0" />
            <span className="whitespace-nowrap leading-tight">{language === 'bn' ? 'মূলবার্তা' : 'Overview'}</span>
          </a>

          <a
            href="/emergency"
            aria-current={page === 'emergency' ? 'page' : undefined}
            className="aria-[current=page]:ring-2 aria-[current=page]:ring-emerald-700 flex items-center justify-center gap-1 py-2 px-0 rounded-lg text-[length:min(3.5vw,0.95rem)] font-bold text-red-800 bg-red-50 border border-red-200 transition-colors min-w-0"
          >
            <Siren className="w-4 h-4 text-red-600 shrink-0" />
            <span className="whitespace-nowrap leading-tight">{language === 'bn' ? 'জরুরি' : 'Urgent'}</span>
          </a>

          <a
            href="/manifesto"
            aria-current={page === 'manifesto' ? 'page' : undefined}
            className="aria-[current=page]:ring-2 aria-[current=page]:ring-emerald-700 flex items-center justify-center gap-1 py-2 px-0 rounded-lg text-[length:min(3.5vw,0.95rem)] font-bold text-emerald-950 bg-emerald-100/70 border border-emerald-200/80 transition-colors min-w-0"
          >
            <FileCheck2 className="w-4 h-4 text-emerald-800 shrink-0" />
            <span className="whitespace-nowrap leading-tight">{language === 'bn' ? 'অঙ্গীকার' : 'Pledge'}</span>
          </a>

          <a
            href="/statistics"
            aria-current={page === 'statistics' ? 'page' : undefined}
            className="aria-[current=page]:ring-2 aria-[current=page]:ring-emerald-700 flex items-center justify-center gap-1 py-2 px-0 rounded-lg text-[length:min(3.5vw,0.95rem)] font-semibold text-neutral-800 bg-white border border-neutral-200 shadow-sm transition-colors min-w-0"
          >
            <BarChart3 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span className="whitespace-nowrap leading-tight">{language === 'bn' ? 'পরিসংখ্যান' : 'Stats'}</span>
          </a>

          <a
            href="/videos"
            aria-current={page === 'videos' ? 'page' : undefined}
            className="aria-[current=page]:ring-2 aria-[current=page]:ring-emerald-700 flex items-center justify-center gap-1 py-2 px-0 rounded-lg text-[length:min(3.5vw,0.95rem)] font-bold text-amber-900 bg-amber-50 border border-amber-200 transition-colors min-w-0"
          >
            <Clapperboard className="w-4 h-4 text-amber-600 shrink-0" />
            <span className="whitespace-nowrap leading-tight">{language === 'bn' ? 'আমাদের ভাবনা' : 'Videos'}</span>
          </a>

          <button
            type="button"
            onClick={onOpenTrackModal}
            className="aria-[current=page]:ring-2 aria-[current=page]:ring-emerald-700 flex items-center justify-center gap-1 py-2 px-0 rounded-lg text-[length:min(3.5vw,0.95rem)] font-semibold text-neutral-800 bg-white border border-neutral-200 shadow-sm transition-colors cursor-pointer min-w-0"
          >
            <Search className="w-4 h-4 text-emerald-700 shrink-0" />
            <span className="whitespace-nowrap leading-tight">{language === 'bn' ? 'ট্র্যাকিং' : 'Track'}</span>
          </button>
        </div>
      </div>

      {/* MOBILE EXPANDED MENU DRAWER (When toggled via hamburger) */}
      {mobileMenuOpen && (
        <div className="xl:hidden border-t border-neutral-200 bg-white px-4 py-3 shadow-lg space-y-2 animate-in slide-in-from-top-2 duration-200">
          <a
            href="/"
            aria-current={page === 'home' ? 'page' : undefined}
            onClick={() => handleMobileNavClick()}
            className="aria-[current=page]:ring-2 aria-[current=page]:ring-emerald-700 flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-neutral-800 hover:bg-neutral-100 hover:text-emerald-800 transition-colors"
          >
            <Compass className="w-4 h-4 text-emerald-700" />
            <span>{language === 'bn' ? 'মূলবার্তা (সারসংক্ষেপ)' : 'Overview'}</span>
          </a>

          <a
            href="/emergency"
            aria-current={page === 'emergency' ? 'page' : undefined}
            onClick={() => handleMobileNavClick()}
            className="aria-[current=page]:ring-2 aria-[current=page]:ring-emerald-700 flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold text-red-800 bg-red-50 hover:bg-red-100/70 transition-colors"
          >
            <Siren className="w-4 h-4 text-red-600" />
            <span>{language === 'bn' ? 'জরুরি সেবা' : 'Emergency Services'}</span>
          </a>

          <a
            href="/manifesto"
            aria-current={page === 'manifesto' ? 'page' : undefined}
            onClick={() => handleMobileNavClick()}
            className="aria-[current=page]:ring-2 aria-[current=page]:ring-emerald-700 flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold text-emerald-950 bg-emerald-50 hover:bg-emerald-100/70 transition-colors"
          >
            <FileCheck2 className="w-4 h-4 text-emerald-700" />
            <span>{language === 'bn' ? 'আমাদের অঙ্গীকার ও রূপকল্প' : 'Our Pledge'}</span>
          </a>

          <a
            href="/videos"
            aria-current={page === 'videos' ? 'page' : undefined}
            onClick={() => handleMobileNavClick()}
            className="aria-[current=page]:ring-2 aria-[current=page]:ring-emerald-700 flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-neutral-800 hover:bg-neutral-100 hover:text-emerald-800 transition-colors"
          >
            <Clapperboard className="w-4 h-4 text-emerald-700" />
            <span>{language === 'bn' ? 'আমাদের ভাবনা (ভিডিও)' : 'Videos'}</span>
          </a>

          <a
            href="/statistics"
            aria-current={page === 'statistics' ? 'page' : undefined}
            onClick={() => handleMobileNavClick()}
            className="aria-[current=page]:ring-2 aria-[current=page]:ring-emerald-700 flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-neutral-800 hover:bg-neutral-100 hover:text-emerald-800 transition-colors"
          >
            <BarChart3 className="w-4 h-4 text-emerald-700" />
            <span>{language === 'bn' ? 'এলাকাভিত্তিক পরিসংখ্যান' : 'Ward Statistics'}</span>
          </a>

          <button
            type="button"
            onClick={() => handleMobileNavClick(onOpenTrackModal)}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-neutral-800 hover:bg-neutral-100 hover:text-emerald-800 transition-colors cursor-pointer text-left"
          >
            <Search className="w-4 h-4 text-emerald-700" />
            <span>{language === 'bn' ? 'আবেদনের অবস্থা ট্র্যাকিং' : 'Track Application Status'}</span>
          </button>
        </div>
      )}
    </header>
  );
};
