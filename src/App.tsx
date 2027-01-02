import seoPages from '../seo-pages.json';
import React, { useState, useEffect, useMemo, lazy, Suspense, useRef } from 'react';
import { Language, ProblemReport, AreaStat, CategoryStat, LeaderProfile, ManifestoItem, PublicStats } from './types';
import { INITIAL_AREAS, CATEGORIES, DEFAULT_PROFILE } from './data/mockData';
import { INITIAL_MANIFESTO_ITEMS } from './data/manifestoData';
import { DEFAULT_EMERGENCY, EmergencyContacts } from './data/emergencyData';
import { DEFAULT_SOCIAL, SocialLinks } from './data/socialData';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ManifestoSection } from './components/ManifestoSection';
import { EmergencySection } from './components/EmergencySection';
import { AboutHighlights } from './components/AboutHighlights';
import { BioSection } from './components/BioSection';
import { WhySection } from './components/WhySection';
import { StatisticsSection } from './components/StatisticsSection';
import { SubmitProblemModal } from './components/SubmitProblemModal';
import { TrackProblemModal } from './components/TrackProblemModal';
import { PrivacyPolicyModal } from './components/PrivacyPolicyModal';
import { VideosSection } from './components/VideosSection';
import type { SiteVideo } from './services/video';
import { MobileActionBar } from './components/MobileActionBar';

// অ্যাডমিন প্যানেল ভারী (১২০ KB+); সাধারণ ভিজিটরের ফোনে লোড না করে শুধু খুললে আনা হয়
const AdminSectionModal = lazy(() =>
  import('./components/AdminSectionModal').then((m) => ({ default: m.AdminSectionModal }))
);
import { Footer } from './components/Footer';
import { api, ApiError } from './services/api';

// আগের সংস্করণ এই চাবিতে অভিযোগের তালিকা ব্রাউজারে রাখত; গোপনীয়তার জন্য এখন মুছে দেওয়া হয়
const LEGACY_KEY_PROBLEMS = 'dhamti_real_problems_v1';
const STORAGE_KEY_PROFILE = 'dhamti_leader_profile_v1';
const STORAGE_KEY_VILLAGES = 'dhamti_ward_villages_v1';
const STORAGE_KEY_MANIFESTO = 'dhamti_electoral_manifesto_v2';
const STORAGE_KEY_EMERGENCY = 'dhamti_emergency_v1';

// প্রতিটি মেনু আলাদা পাতা: ঠিকানা (/emergency ইত্যাদি) দেখে ঠিক হয় কোনটা দেখাবে (ফোনের ব্যাক বাটনও কাজ করে)
const HOME_TITLE = 'হাজী মোঃ আনোয়ার হোসেন ভূঁইয়া | চেয়ারম্যান পদপ্রার্থী, ১৩ নং ধামতী ইউনিয়ন, দেবিদ্বার';
export type Page = 'home' | 'emergency' | 'manifesto' | 'statistics' | 'videos';
const isSubPage = (s: string): s is Exclude<Page, 'home'> => s in seoPages;
// পুরোনো #emergency ধরনের লিংকও কাজ করবে
const pageFromUrl = (): Page => {
  const path = window.location.pathname.replace(/^\/+|\/+$/g, '');
  if (isSubPage(path)) return path;
  const hash = window.location.hash.slice(1);
  return isSubPage(hash) ? hash : 'home';
};

export default function App() {
  const [language, setLanguage] = useState<Language>('bn');

  const [page, setPage] = useState<Page>(pageFromUrl);
  useEffect(() => {
    const onChange = () => setPage(pageFromUrl());
    // মেনুর লিংকে চাপ দিলে পুরো সাইট নতুন করে লোড হবে না
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const href = (e.target as Element).closest?.('a')?.getAttribute('href');
      if (!href || !(href === '/' || isSubPage(href.slice(1)) && href.startsWith('/'))) return;
      e.preventDefault();
      window.history.pushState(null, '', href);
      onChange();
    };
    window.addEventListener('popstate', onChange);
    window.addEventListener('hashchange', onChange);
    document.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('popstate', onChange);
      window.removeEventListener('hashchange', onChange);
      document.removeEventListener('click', onClick);
    };
  }, []);
  const homeTitle = useRef(pageFromUrl() === 'home' ? document.title : '');
  useEffect(() => {
    document.title = page === 'home' ? homeTitle.current || HOME_TITLE : seoPages[page].title;
  }, [page]);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [page]);

  // সবার জন্য শুধু সমষ্টিগত পরিসংখ্যান (কোনো ব্যক্তিগত অভিযোগ ব্রাউজারে আসে না)
  const [stats, setStats] = useState<PublicStats | null>(null);
  const loadStats = () => {
    api
      .getStats()
      .then(setStats)
      .catch(() => undefined);
  };

  // Persistent Leader Profile with Hardcoded Permanent Portrait
  const [leaderProfile, setLeaderProfile] = useState<LeaderProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PROFILE);
      if (saved) {
        const parsed = JSON.parse(saved);
        return { ...DEFAULT_PROFILE, ...parsed };
      }
    } catch {
      // ignore
    }
    return DEFAULT_PROFILE;
  });

  // ওয়ার্ডের গ্রামের নাম (অ্যাডমিন বদলাতে পারেন): { 'ward-01': 'গ্রাম১, গ্রাম২' }
  const [wardVillages, setWardVillages] = useState<Record<string, string>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_VILLAGES);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return {};
  });

  const [videos, setVideos] = useState<SiteVideo[]>([]);
  useEffect(() => {
    api.getVideos().then(setVideos).catch(() => undefined);
  }, []);

  // জরুরি সেবার নম্বর (সবার জন্য খোলা তথ্য; ব্রাউজারে ক্যাশ রাখা নিরাপদ)
  const [social, setSocial] = useState<SocialLinks>(DEFAULT_SOCIAL);
  const [emergency, setEmergency] = useState<EmergencyContacts>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_EMERGENCY);
      if (saved) return { ...DEFAULT_EMERGENCY, ...JSON.parse(saved) };
    } catch {
      // ignore
    }
    return DEFAULT_EMERGENCY;
  });

  // Persistent Electoral Manifesto (updated directly by admin)
  const [manifestoItems, setManifestoItems] = useState<ManifestoItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_MANIFESTO);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // ignore
    }
    return INITIAL_MANIFESTO_ITEMS;
  });


  // ছোট বার্তা-বার (সার্ভারে কাজ ব্যর্থ হলে অ্যাডমিন/নাগরিক জানতে পারবেন)
  const [notice, setNotice] = useState<string>('');
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(''), 6000);
    return () => clearTimeout(t);
  }, [notice]);
  const failMessage = (err: unknown, fallback: string) =>
    err instanceof ApiError ? err.message : fallback;

  // Modals state
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isTrackModalOpen, setIsTrackModalOpen] = useState(false);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);

  // Initial Fetch from Turso DB
  useEffect(() => {
    let isMounted = true;
    async function fetchFromTurso() {
      try {
        try {
          localStorage.removeItem(LEGACY_KEY_PROBLEMS);
          localStorage.removeItem('dhamti_my_reports_v1');
        } catch {
          // ignore
        }
        const [dbStats, dbManifesto, dbProfile, dbSettings] = await Promise.all([
          api.getStats().catch(() => null),
          api.getManifesto().catch(() => null),
          api.getProfile().catch(() => null),
          api.getSettings().catch(() => null),
        ]);
        if (!isMounted) return;

        if (dbStats) setStats(dbStats);
        // ফাঁকা তালিকাও সত্য (ইশতেহার এখনো প্রকাশিত হয়নি), তাই পুরনো ক্যাশ ঝেড়ে ফেলি
        if (dbManifesto && Array.isArray(dbManifesto)) {
          setManifestoItems(dbManifesto);
        }
        if (dbSettings && dbSettings.wardVillages && typeof dbSettings.wardVillages === 'object') {
          setWardVillages(dbSettings.wardVillages);
        }
        if (dbSettings && dbSettings.emergencyContacts && typeof dbSettings.emergencyContacts === 'object') {
          setEmergency({ ...DEFAULT_EMERGENCY, ...dbSettings.emergencyContacts });
        }
        if (dbSettings && dbSettings.socialLinks && typeof dbSettings.socialLinks === 'object') {
          setSocial({ ...DEFAULT_SOCIAL, ...dbSettings.socialLinks });
        }
        if (dbProfile && dbProfile.name) {
          setLeaderProfile((prev) => ({
            ...prev,
            ...dbProfile,
            // মালিকের সিদ্ধান্ত: নামের আগে "হাজী"। ডাটাবেসে পুরনো নাম থাকলে নতুন নাম দেখানো হয়।
            name:
              dbProfile.name.normalize('NFC') === DEFAULT_PROFILE.name.replace(/^\S+\s+/, '').normalize('NFC')
                ? DEFAULT_PROFILE.name
                : dbProfile.name,
            phone: dbProfile.phone || DEFAULT_PROFILE.phone,
            email: dbProfile.email || DEFAULT_PROFILE.email,
            profileImage: dbProfile.profileImage || '/leader.jpg',
          }));
        }
      } catch (err) {
        console.warn('Initial load from Turso DB notice:', err);
      }
    }
    fetchFromTurso();
    return () => {
      isMounted = false;
    };
  }, []);

  // Sync leader profile to localStorage as local cache
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PROFILE, JSON.stringify(leaderProfile));
    } catch {
      // storage unavailable
    }
  }, [leaderProfile]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_VILLAGES, JSON.stringify(wardVillages));
    } catch {
      // storage unavailable
    }
  }, [wardVillages]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_EMERGENCY, JSON.stringify(emergency));
    } catch {
      // storage unavailable
    }
  }, [emergency]);

  // Sync manifesto to localStorage as local cache
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_MANIFESTO, JSON.stringify(manifestoItems));
    } catch {
      // storage unavailable
    }
  }, [manifestoItems]);

  // Ward list with villages (counts come from the public stats, never from private records)
  const computedAreas: AreaStat[] = useMemo(() => {
    return INITIAL_AREAS.map((area) => {
      const villages = (wardVillages[area.wardNumber] || '').trim();
      return {
        ...area,
        wardNameBn: villages ? `${area.wardNameBn} (${villages})` : area.wardNameBn,
        wardNameEn: villages ? `${area.wardNameEn} (${villages})` : area.wardNameEn,
        totalProblems: stats?.wards.find((w) => w.ward === area.wardNumber)?.total ?? 0,
        resolvedProblems: 0,
      };
    });
  }, [stats, wardVillages]);

  const computedCategories: CategoryStat[] = useMemo(
    () => CATEGORIES.map((cat) => ({ ...cat, count: stats?.categories.find((c) => c.id === cat.id)?.count ?? 0 })),
    [stats]
  );

  // নতুন অভিযোগ/পরামর্শ: আগে সার্ভারে সংরক্ষণ, সফল হলে তবেই পর্দায় ও কোড দেখানো।
  // ব্যর্থ হলে ত্রুটি ছুঁড়ে দেওয়া হয়, ফর্ম সেটা দেখাবে।
  const handleAddNewProblem = async (newProblem: ProblemReport & { consent: boolean; hp_field?: string }): Promise<ProblemReport> => {
    const created = await api.createProblem(newProblem);
    loadStats();
    return created;
  };

  // অঙ্গীকার (অ্যাডমিন): ব্যর্থ হলে ত্রুটি ছুঁড়ি, ফর্ম নিজেই কারণ দেখায় (ফর্মের লেখা হারায় না)
  const handleUpdateManifestoItem = async (updated: ManifestoItem) => {
    const saved = await api.updateManifestoItem(updated);
    setManifestoItems((prev) => prev.map((m) => (m.id === saved.id ? saved : m)));
  };

  const handleAddManifestoItem = async (newItem: ManifestoItem) => {
    const saved = await api.createManifestoItem(newItem);
    setManifestoItems((prev) => [saved, ...prev]);
  };

  const handleDeleteManifestoItem = async (itemId: string) => {
    await api.deleteManifestoItem(itemId);
    setManifestoItems((prev) => prev.filter((m) => m.id !== itemId));
  };

  // অ্যাডমিন ফর্মের জন্য: ব্যর্থ হলে ত্রুটি ছুঁড়ি, ফর্ম নিজেই কারণ দেখায়
  const handleUpdateLeaderProfile = async (updated: LeaderProfile) => {
    const saved = await api.updateProfile(updated);
    setLeaderProfile((prev) => ({ ...prev, ...saved }));
  };

  // ছবি বদলানো (dataUrl) বা মুছে আগের ছবিতে ফেরা (null)
  const handleSetLeaderPhoto = async (dataUrl: string | null) => {
    const saved = dataUrl ? await api.setProfilePhoto(dataUrl) : await api.resetProfilePhoto();
    setLeaderProfile((prev) => ({ ...prev, ...saved }));
  };

  const handleSaveWardVillages = async (villages: Record<string, string>) => {
    const saved = await api.updateSettings({ wardVillages: villages });
    setWardVillages(saved.wardVillages || {});
  };

  const handleSaveEmergency = async (contacts: EmergencyContacts) => {
    const saved = await api.updateSettings({ emergencyContacts: contacts });
    setEmergency({ ...DEFAULT_EMERGENCY, ...(saved.emergencyContacts || {}) });
  };

  const handleSaveSocial = async (links: SocialLinks) => {
    const saved = await api.updateSettings({ socialLinks: links });
    setSocial({ ...DEFAULT_SOCIAL, ...(saved.socialLinks || {}) });
  };

  return (
    <div className="min-h-screen flex flex-col bg-neutral-50 text-neutral-900 pb-24 md:pb-0">
      {/* Top Bar Header (Clean Citizen View) */}
      <Header
        page={page}
        language={language}
        onLanguageChange={setLanguage}
        onOpenReportModal={() => setIsReportModalOpen(true)}
        onOpenTrackModal={() => setIsTrackModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1">
        {page === 'home' && (
          <>
            <HeroSection
              language={language}
              onOpenReportModal={() => setIsReportModalOpen(true)}
              onOpenTrackModal={() => setIsTrackModalOpen(true)}
              totalProblemsCount={stats?.total ?? 0}
              resolvedProblemsCount={stats ? stats.reviewDone : null}
              leaderProfile={leaderProfile}
              socialLinks={social}
            >
              {/* একনজরে ও পরিচিতি: মালিকের কথামতো শুরুর দিকে, সবুজ অংশের ঠিক নিচে */}
              <AboutHighlights language={language} name={leaderProfile.name} />
              <BioSection language={language} name={leaderProfile.name} />
            </HeroSection>
            <WhySection language={language} />
          </>
        )}

        {page === 'videos' && <VideosSection language={language} videos={videos} />}
        {page === 'emergency' && <EmergencySection language={language} contacts={emergency} />}

        {page === 'manifesto' && (
          <ManifestoSection
            language={language}
            manifestoItems={manifestoItems}
            wardVillages={wardVillages}
            onOpenReportModal={() => setIsReportModalOpen(true)}
          />
        )}

        {/* সমষ্টিগত পরিসংখ্যান (সংখ্যা ও শতাংশ, ব্যক্তিগত তথ্য নয়) */}
        {page === 'statistics' && <StatisticsSection language={language} stats={stats} wardVillages={wardVillages} />}
      </main>

      {/* Modals & Overlays */}
      <SubmitProblemModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        language={language}
        areas={computedAreas}
        categories={computedCategories}
        onSubmit={handleAddNewProblem}
        onOpenPrivacy={() => setIsPrivacyOpen(true)}
      />

      <PrivacyPolicyModal isOpen={isPrivacyOpen} onClose={() => setIsPrivacyOpen(false)} language={language} />

      <TrackProblemModal
        isOpen={isTrackModalOpen}
        onClose={() => setIsTrackModalOpen(false)}
        language={language}
      />

      {/* Complete Dedicated Admin Section Modal */}
      {isAdminModalOpen && (
        <Suspense fallback={null}>
          <AdminSectionModal
            isOpen={isAdminModalOpen}
            onClose={() => setIsAdminModalOpen(false)}
            language={language}
            areas={computedAreas}
            categories={computedCategories}
            leaderProfile={leaderProfile}
            manifestoItems={manifestoItems}
            onUpdateLeaderProfile={handleUpdateLeaderProfile}
            onSetLeaderPhoto={handleSetLeaderPhoto}
            wardVillages={wardVillages}
            onSaveWardVillages={handleSaveWardVillages}
            emergencyContacts={emergency}
            onSaveEmergency={handleSaveEmergency}
            socialLinks={social}
            onSaveSocial={handleSaveSocial}
            videos={videos}
            onVideosChange={setVideos}
            onStatsChanged={loadStats}
            onUpdateManifestoItem={handleUpdateManifestoItem}
            onAddManifestoItem={handleAddManifestoItem}
            onDeleteManifestoItem={handleDeleteManifestoItem}
          />
        </Suspense>
      )}

      {notice && (
        <div
          role="alert"
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:max-w-md z-[60] bg-red-700 text-white text-base font-semibold px-4 py-3 rounded-2xl shadow-2xl flex items-start gap-3"
        >
          <span className="flex-1">{notice}</span>
          <button type="button" onClick={() => setNotice('')} className="shrink-0 px-2 text-xl leading-none" aria-label="বন্ধ করুন">
            ×
          </button>
        </div>
      )}

      <MobileActionBar
        language={language}
        phone={leaderProfile.phone}
        onOpenReportModal={() => setIsReportModalOpen(true)}
        onOpenTrackModal={() => setIsTrackModalOpen(true)}
      />

      {/* Quiet Footer with Admin access */}
      <Footer
        language={language}
        onOpenReportModal={() => setIsReportModalOpen(true)}
        onOpenTrackModal={() => setIsTrackModalOpen(true)}
        onOpenAdmin={() => setIsAdminModalOpen(true)}
        onOpenPrivacy={() => setIsPrivacyOpen(true)}
        leaderProfile={leaderProfile}
        socialLinks={social}
      />
    </div>
  );
}
