import React, { useState, useEffect } from 'react';
import { 
  Language, 
  ProblemReport, 
  ProblemStatus, 
  LeaderProfile, 
  AreaStat, 
  CategoryStat,
  ManifestoItem
} from '../types';
import { AdminPledgesPanel } from './AdminPledgesPanel';
import { AdminVideosPanel } from './AdminVideosPanel';
import type { SiteVideo } from '../services/video';
import { LEADER_PERMANENT_PHOTO_URL, INITIAL_AREAS } from '../data/mockData';
import { EMERGENCY_ITEMS, EmergencyContacts } from '../data/emergencyData';
import { SOCIAL_ITEMS, SocialLinks } from '../data/socialData';
import { SUBMISSION_LABELS } from '../data/submissionTypes';
import { 
  X, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Send, 
  Download, 
  ShieldCheck,
  Lock,
  Unlock,
  Settings,
  ListFilter,
  Phone,
  Mail,
  MapPin,
  Trash2,
  RefreshCw,
  PlusCircle,
  Lightbulb,
  AlertTriangle,
  Award,
  Edit3,
  Check,
  Layers,
  Sparkles,
  Target,
  Sliders,
  ChevronRight,
  ChevronLeft,
  Database,
  PhoneCall
} from 'lucide-react';
import { sanitizeString, sanitizeForCsv } from '../services/security';
import { api, ApiError, NeedsTwoFactorError, DbStatusInfo, AdminSessionInfo } from '../services/api';
import { STATUS_ORDER, STATUS_LABEL_BN, STATUS_LABEL_EN, NOTE_REQUIRED_STATUSES } from '../data/statuses';
import { prepareProfilePhoto, PhotoPrepError } from '../services/photo';
import { AdminSecurityPanel } from './AdminSecurityPanel';

interface AdminSectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  areas: AreaStat[];
  categories: CategoryStat[];
  leaderProfile: LeaderProfile;
  manifestoItems: ManifestoItem[];
  onUpdateLeaderProfile: (updatedProfile: LeaderProfile) => Promise<void>;
  onSetLeaderPhoto: (dataUrl: string | null) => Promise<void>;
  wardVillages: Record<string, string>;
  onSaveWardVillages: (villages: Record<string, string>) => Promise<void>;
  emergencyContacts: EmergencyContacts;
  onSaveEmergency: (contacts: EmergencyContacts) => Promise<void>;
  socialLinks: SocialLinks;
  onSaveSocial: (links: SocialLinks) => Promise<void>;
  videos: SiteVideo[];
  onVideosChange: (videos: SiteVideo[]) => void;
  onStatsChanged?: () => void;
  onUpdateManifestoItem: (updatedItem: ManifestoItem) => Promise<void>;
  onAddManifestoItem: (newItem: ManifestoItem) => Promise<void>;
  onDeleteManifestoItem: (itemId: string) => Promise<void>;
}

export const AdminSectionModal: React.FC<AdminSectionModalProps> = ({
  isOpen,
  onClose,
  language,
  areas,
  categories,
  leaderProfile,
  manifestoItems,
  onUpdateLeaderProfile,
  onSetLeaderPhoto,
  wardVillages,
  onSaveWardVillages,
  emergencyContacts,
  onSaveEmergency,
  socialLinks,
  onSaveSocial,
  videos,
  onVideosChange,
  onStatsChanged,
  onUpdateManifestoItem,
  onAddManifestoItem,
  onDeleteManifestoItem,
}) => {
  // Admin Authentication State (সার্ভার-সাইড সেশন; ব্রাউজারে কোনো পাসওয়ার্ড/হ্যাশ থাকে না)
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [authChecking, setAuthChecking] = useState<boolean>(true);
  const [authConfigured, setAuthConfigured] = useState<boolean>(true);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState<string>('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [needs2fa, setNeeds2fa] = useState(false);
  const [codeInput, setCodeInput] = useState('');
  const [sessionInfo, setSessionInfo] = useState<AdminSessionInfo | null>(null);

  // প্যানেল খুললে সার্ভারকে জিজ্ঞেস করি লগইন আছে কিনা
  useEffect(() => {
    if (!isOpen) return;
    let alive = true;
    setAuthChecking(true);
    api.adminSession().then((res) => {
      if (!alive) return;
      setIsAuthenticated(res.authenticated);
      setAuthConfigured(res.configured);
      setSessionInfo(res);
      setAuthChecking(false);
    });
    return () => {
      alive = false;
    };
  }, [isOpen]);

  // Active Tab: 'complaints' | 'manifesto' | 'profile_settings'
  const [activeTab, setActiveTab] = useState<'complaints' | 'manifesto' | 'profile_settings' | 'security' | 'videos'>('complaints');
  const [mobileComplaintView, setMobileComplaintView] = useState<'list' | 'details'>('list');

  // Complaints / Advice Management State
  const [submissionTypeFilter, setSubmissionTypeFilter] = useState<'all' | 'complaint' | 'advice' | 'opinion'>('all');
  const [selectedProblemId, setSelectedProblemId] = useState<string>('');
  const [targetStatus, setTargetStatus] = useState<ProblemStatus>('under_review');
  const [actionNote, setActionNote] = useState('');
  const [complaintFilter, setComplaintFilter] = useState<'all' | ProblemStatus>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusMsg, setStatusMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [isApplying, setIsApplying] = useState(false);

  // Inline Confirmation States (100% reliable, no blocked window.confirm)
  const [confirmDeleteProblemId, setConfirmDeleteProblemId] = useState<string | null>(null);

  // Profile Settings Form State
  const [editName, setEditName] = useState(leaderProfile.name);
  const [editDesignation, setEditDesignation] = useState(leaderProfile.designation);
  const [editPromise, setEditPromise] = useState(leaderProfile.promise);
  const [editMainSlogan, setEditMainSlogan] = useState(leaderProfile.mainSlogan);
  const [editSubSlogan, setEditSubSlogan] = useState(leaderProfile.subSlogan);
  const [editAnnouncement, setEditAnnouncement] = useState(leaderProfile.heroAnnouncement || '');
  const [editPhone, setEditPhone] = useState(leaderProfile.phone);
  const [editEmail, setEditEmail] = useState(leaderProfile.email);
  const [editAddress, setEditAddress] = useState(leaderProfile.officeAddress);
  const [profileSuccessMsg, setProfileSuccessMsg] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isSavingPhoto, setIsSavingPhoto] = useState(false);
  const [photoMsg, setPhotoMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [editVillages, setEditVillages] = useState<Record<string, string>>(wardVillages);
  const [isSavingVillages, setIsSavingVillages] = useState(false);
  const [villagesMsg, setVillagesMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [editEmergency, setEditEmergency] = useState<EmergencyContacts>(emergencyContacts);
  const [isSavingEmergency, setIsSavingEmergency] = useState(false);
  const [emergencyMsg, setEmergencyMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const [editSocial, setEditSocial] = useState<SocialLinks>(socialLinks);
  const [isSavingSocial, setIsSavingSocial] = useState(false);
  const [socialMsg, setSocialMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // Turso Database State
  const [dbStatus, setDbStatus] = useState<DbStatusInfo | null>(null);

  useEffect(() => {
    if (isOpen && isAuthenticated) {
      api.getStatus().then(setDbStatus).catch(() => {});
    }
  }, [isOpen, isAuthenticated]);

  // অ্যাডমিন লগইন থাকলে সার্ভার থেকে নাম-ফোনসহ পূর্ণ তালিকা আনি (সাধারণ মানুষ এটা কখনো পায় না)
  const [problems, setProblems] = useState<ProblemReport[]>([]);
  const [problemsError, setProblemsError] = useState('');
  const reloadProblems = () =>
    api
      .adminGetProblems()
      .then((list) => {
        setProblems(list);
        setProblemsError('');
      })
      .catch((err) => {
        // সেশন শেষ হলে আবার লগইনের পর্দায় ফিরি
        if (err instanceof ApiError && err.status === 401) setIsAuthenticated(false);
        else setProblemsError(err instanceof ApiError ? err.message : 'তালিকা আনা যায়নি।');
      });
  useEffect(() => {
    if (!isOpen || !isAuthenticated) {
      setProblems([]);
      return;
    }
    reloadProblems();
  }, [isOpen, isAuthenticated]);

  useEffect(() => {
    if (problems.length > 0 && !selectedProblemId) {
      setSelectedProblemId(problems[0].id);
    }
  }, [problems, selectedProblemId]);

  useEffect(() => {
    setEditName(leaderProfile.name);
    setEditDesignation(leaderProfile.designation);
    setEditPromise(leaderProfile.promise);
    setEditMainSlogan(leaderProfile.mainSlogan);
    setEditSubSlogan(leaderProfile.subSlogan);
    setEditPhone(leaderProfile.phone);
    setEditEmail(leaderProfile.email);
    setEditAddress(leaderProfile.officeAddress);
    setEditAnnouncement(leaderProfile.heroAnnouncement || '');
  }, [leaderProfile]);

  useEffect(() => {
    setEditVillages(wardVillages);
  }, [wardVillages]);

  useEffect(() => {
    setEditEmergency(emergencyContacts);
  }, [emergencyContacts]);

  useEffect(() => {
    setEditSocial(socialLinks);
  }, [socialLinks]);

  if (!isOpen) return null;

  // সার্ভারে পাসওয়ার্ড দিয়ে লগইন
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isVerifying || !pinInput) return;

    setIsVerifying(true);
    setPinError('');
    try {
      await api.adminLogin(pinInput, needs2fa ? codeInput : undefined);
      setIsAuthenticated(true);
      setPinInput('');
      setCodeInput('');
      setNeeds2fa(false);
      api.adminSession().then(setSessionInfo);
    } catch (err) {
      if (err instanceof NeedsTwoFactorError) setNeeds2fa(true);
      setPinError(
        err instanceof ApiError
          ? err.message
          : language === 'bn'
          ? 'ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।'
          : 'Network problem. Please try again.'
      );
    } finally {
      setIsVerifying(false);
    }
  };

  const handleLogoutAdmin = async () => {
    await api.adminLogout();
    setIsAuthenticated(false);
    setPinInput('');
    setCodeInput('');
    setNeeds2fa(false);
    setProblems([]);
  };

  const errText = (err: unknown) =>
    err instanceof ApiError
      ? err.message
      : language === 'bn'
      ? 'ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।'
      : 'Network problem. Please try again.';

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSavingProfile) return;
    setProfileError('');
    setProfileSuccessMsg(false);
    setIsSavingProfile(true);
    try {
      // ছবি এখানে বদলায় না; আলাদা বাটনে বদলায়
      await onUpdateLeaderProfile({
        ...leaderProfile,
        name: sanitizeString(editName, 80),
        designation: sanitizeString(editDesignation, 120),
        promise: sanitizeString(editPromise, 150),
        mainSlogan: sanitizeString(editMainSlogan, 150),
        subSlogan: sanitizeString(editSubSlogan, 150),
        heroAnnouncement: sanitizeString(editAnnouncement, 200),
        phone: sanitizeString(editPhone, 30),
        email: sanitizeString(editEmail, 80),
        officeAddress: sanitizeString(editAddress, 200),
      });
      setProfileSuccessMsg(true);
      setTimeout(() => setProfileSuccessMsg(false), 4000);
    } catch (err) {
      setProfileError(errText(err));
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handlePhotoPicked = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // একই ছবি আবার বাছাই করা যাবে
    if (!file || isSavingPhoto) return;
    setPhotoMsg(null);
    setIsSavingPhoto(true);
    try {
      const dataUrl = await prepareProfilePhoto(file);
      await onSetLeaderPhoto(dataUrl);
      setPhotoMsg({ ok: true, text: 'ছবি বদলানো হয়েছে।' });
    } catch (err) {
      if (err instanceof PhotoPrepError) {
        setPhotoMsg({
          ok: false,
          text:
            err.code === 'invalid_type'
              ? 'শুধু JPG, PNG বা WEBP ছবি দিন।'
              : err.code === 'too_large'
              ? 'ছবিটি অনেক বড়। ছোট একটি ছবি বাছুন।'
              : 'ছবিটি খোলা যায়নি। অন্য ছবি চেষ্টা করুন।',
        });
      } else {
        setPhotoMsg({ ok: false, text: errText(err) });
      }
    } finally {
      setIsSavingPhoto(false);
    }
  };

  const handlePhotoReset = async () => {
    if (isSavingPhoto) return;
    setPhotoMsg(null);
    setIsSavingPhoto(true);
    try {
      await onSetLeaderPhoto(null);
      setPhotoMsg({ ok: true, text: 'আগের মূল ছবিতে ফেরানো হয়েছে।' });
    } catch (err) {
      setPhotoMsg({ ok: false, text: errText(err) });
    } finally {
      setIsSavingPhoto(false);
    }
  };

  const handleSaveVillages = async () => {
    if (isSavingVillages) return;
    setVillagesMsg(null);
    setIsSavingVillages(true);
    try {
      const cleaned: Record<string, string> = {};
      for (const w of INITIAL_AREAS) {
        const v = sanitizeString(editVillages[w.wardNumber] || '', 80);
        if (v) cleaned[w.wardNumber] = v;
      }
      await onSaveWardVillages(cleaned);
      setVillagesMsg({ ok: true, text: 'ওয়ার্ডের গ্রামের নাম সংরক্ষিত হয়েছে।' });
    } catch (err) {
      setVillagesMsg({ ok: false, text: errText(err) });
    } finally {
      setIsSavingVillages(false);
    }
  };


  const handleSaveEmergency = async () => {
    if (isSavingEmergency) return;
    setEmergencyMsg(null);
    setIsSavingEmergency(true);
    try {
      await onSaveEmergency(editEmergency);
      setEmergencyMsg({ ok: true, text: 'জরুরি সেবার নম্বর সংরক্ষিত হয়েছে।' });
    } catch (err) {
      setEmergencyMsg({ ok: false, text: errText(err) });
    } finally {
      setIsSavingEmergency(false);
    }
  };

  const handleSaveSocial = async () => {
    if (isSavingSocial) return;
    setSocialMsg(null);
    setIsSavingSocial(true);
    try {
      await onSaveSocial(editSocial);
      setSocialMsg({ ok: true, text: 'লিংক সংরক্ষিত হয়েছে।' });
    } catch (err) {
      setSocialMsg({ ok: false, text: errText(err) });
    } finally {
      setIsSavingSocial(false);
    }
  };

  // Filter complaints & advice
  const filteredProblems = problems.filter((p) => {
    if (submissionTypeFilter !== 'all' && p.submissionType !== submissionTypeFilter) return false;
    if (complaintFilter !== 'all' && p.status !== complaintFilter) return false;
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      return (
        p.title.toLowerCase().includes(q) ||
        p.trackingCode.toLowerCase().includes(q) ||
        p.specificLocation.toLowerCase().includes(q) ||
        p.citizenName.toLowerCase().includes(q) ||
        p.phone.includes(q)
      );
    }
    return true;
  });

  const currentProblem = filteredProblems.find((p) => p.id === selectedProblemId) || filteredProblems[0] || problems[0];

  const noteRequired = NOTE_REQUIRED_STATUSES.includes(targetStatus);

  const handleApplyStatusChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentProblem || isApplying) return;
    setStatusMsg(null);
    if (noteRequired && actionNote.trim().length < 5) {
      setStatusMsg({ ok: false, text: language === 'bn' ? 'এই অবস্থার জন্য কী করা হয়েছে তা সংক্ষেপে লিখুন (কমপক্ষে ৫ অক্ষর)।' : 'Please write briefly what was done (at least 5 characters).' });
      return;
    }
    setIsApplying(true);
    try {
      const updated = await api.updateProblemStatus(currentProblem.id, targetStatus, actionNote.trim());
      setProblems((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      setActionNote('');
      setStatusMsg({ ok: true, text: language === 'bn' ? 'অবস্থা সংরক্ষণ হয়েছে।' : 'Status saved.' });
      onStatsChanged?.();
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) setIsAuthenticated(false);
      setStatusMsg({ ok: false, text: errText(err) });
    } finally {
      setIsApplying(false);
    }
  };

  const statusLabel = (st: string) =>
    (language === 'bn' ? STATUS_LABEL_BN : STATUS_LABEL_EN)[st as ProblemStatus] || st;

  // Export CSV
  const handleExportCSV = () => {
    void api.logExport();
    const headers = ['Type', 'Tracking Code', 'Title', 'Ward', 'Category', 'Urgency', 'Status', 'Location', 'Citizen Name', 'Mobile Number', 'Date'];
    const rows = problems.map((p) => [
      SUBMISSION_LABELS[p.submissionType]?.en || 'Complaint',
      sanitizeForCsv(p.trackingCode),
      `"${sanitizeForCsv(p.title).replace(/"/g, '""')}"`,
      sanitizeForCsv(p.ward),
      sanitizeForCsv(p.category),
      sanitizeForCsv(p.urgency),
      sanitizeForCsv(p.status),
      `"${sanitizeForCsv(p.specificLocation).replace(/"/g, '""')}"`,
      `"${sanitizeForCsv(p.citizenName).replace(/"/g, '""')}"`,
      sanitizeForCsv(p.phone || 'N/A'),
      sanitizeForCsv(new Date(p.createdAt).toLocaleString())
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(e => e.join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `dhamti-citizen-data-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDeleteProblemEntry = async (id: string) => {
    setConfirmDeleteProblemId(null);
    try {
      await api.deleteProblem(id);
      const remaining = problems.filter((p) => p.id !== id);
      setProblems(remaining);
      setSelectedProblemId(remaining.length > 0 ? remaining[0].id : '');
      onStatsChanged?.();
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) setIsAuthenticated(false);
      setStatusMsg({ ok: false, text: errText(err) });
    }
  };

  const getWardName = (wardId: string) => {
    const a = areas.find((w) => w.wardNumber === wardId);
    return a ? (language === 'bn' ? a.wardNameBn : a.wardNameEn) : wardId;
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/75 backdrop-blur-xs flex items-center justify-center p-0 sm:p-4">
      <div className="relative w-full sm:max-w-5xl bg-white h-full sm:h-[92vh] max-h-screen rounded-none sm:rounded-3xl shadow-2xl border-0 sm:border border-neutral-200 flex flex-col overflow-hidden">
        
        {/* Top Header */}
        <div className="px-3.5 py-3 sm:px-6 sm:py-4 bg-gradient-to-r from-emerald-900 via-neutral-900 to-emerald-950 text-white flex items-center justify-between shrink-0 gap-2">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-300" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base md:text-lg font-bold tracking-tight truncate">
                {language === 'bn' ? 'ধামতী ইউনিয়ন অ্যাডমিন পোর্টাল' : 'Dhamti Central Admin Portal'}
              </h3>
              <p className="text-[11px] sm:text-xs text-emerald-200 truncate hidden xs:block">
                {language === 'bn' ? 'অভিযোগ, পরামর্শ, মতামত, আমাদের অঙ্গীকার ও সুশাসন নিয়ন্ত্রণ' : 'Governance & Our Pledge Control'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {isAuthenticated && (
              <button
                type="button"
                onClick={handleLogoutAdmin}
                className="px-2.5 py-1 sm:px-3 sm:py-1.5 bg-white/10 hover:bg-white/20 text-[11px] sm:text-xs font-semibold rounded-lg text-white transition-colors cursor-pointer"
              >
                {language === 'bn' ? 'লগআউট' : 'Logout'}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
              title={language === 'bn' ? 'বন্ধ করুন' : 'Close'}
            >
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
        </div>

        {/* LOCKED STATE: PIN LOGIN */}
        {!isAuthenticated ? (
          <div className="flex-1 flex items-center justify-center p-6 bg-neutral-50 overflow-y-auto">
            <div className="max-w-md w-full bg-white p-8 rounded-3xl border border-neutral-200 shadow-xl text-center space-y-6">
              
              <div className="w-16 h-16 bg-amber-500/10 text-amber-500 rounded-2xl flex items-center justify-center mx-auto border border-amber-500/20">
                <Lock className="w-8 h-8" />
              </div>

              <div>
                <h4 className="text-xl font-bold text-neutral-900">
                  {language === 'bn' ? 'সুরক্ষিত প্রশাসনিক প্রবেশাধিকার' : 'Secure Administrator Access'}
                </h4>
                <p className="text-xs text-neutral-500 mt-1.5 leading-relaxed">
                  {language === 'bn'
                    ? 'অননুমোদিত প্রবেশ রোধে এই প্যানেলটি পাসওয়ার্ড দ্বারা সুরক্ষিত। অ্যাডমিন পাসওয়ার্ড দিন।'
                    : 'Encrypted administrative control. Please enter your secure PIN to manage citizen submissions and electoral commitments.'}
                </p>
              </div>

              {!authChecking && !authConfigured && (
                <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl text-amber-900 text-sm font-semibold">
                  {language === 'bn'
                    ? 'সার্ভারে অ্যাডমিন পাসওয়ার্ড এখনো সেট করা হয়নি। হোস্টিংয়ে ADMIN_PASSWORD দিন।'
                    : 'Admin password is not configured on the server (ADMIN_PASSWORD).'}
                </div>
              )}

              {pinError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs font-semibold">
                  {pinError}
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <input
                    type="password"
                    maxLength={100}
                    autoComplete="current-password"
                    disabled={isVerifying || authChecking}
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value)}
                    placeholder={language === 'bn' ? 'পাসওয়ার্ড' : 'Password'}
                    autoFocus
                    className="w-full text-center text-lg py-3 px-4 bg-neutral-50 border-2 border-neutral-300 rounded-2xl focus:outline-none focus:border-emerald-600 focus:bg-white disabled:opacity-50"
                  />
                </div>

                {needs2fa && (
                  <div>
                    <label htmlFor="admin-2fa" className="block text-sm font-semibold text-neutral-700 mb-1.5 text-center">
                      {language === 'bn' ? 'অথেনটিকেটর অ্যাপের ৬ অঙ্কের কোড' : 'Authenticator code (6 digits)'}
                    </label>
                    <input
                      id="admin-2fa"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      disabled={isVerifying}
                      value={codeInput}
                      onChange={(e) => setCodeInput(e.target.value.replace(/\D/g, ''))}
                      placeholder="••••••"
                      autoFocus
                      className="w-full text-center text-2xl tracking-widest py-3 px-4 bg-neutral-50 border-2 border-neutral-300 rounded-2xl focus:outline-none focus:border-emerald-600 focus:bg-white disabled:opacity-50"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isVerifying || authChecking || !pinInput || (needs2fa && codeInput.length !== 6)}
                  className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white rounded-xl font-bold text-sm shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <Unlock className="w-4 h-4" />
                  <span>{isVerifying ? (language === 'bn' ? 'যাচাই হচ্ছে...' : 'Verifying...') : (language === 'bn' ? 'প্যানেলে প্রবেশ করুন' : 'Unlock Dashboard')}</span>
                </button>

                <div className="pt-2 text-[11px] text-neutral-400 flex items-center justify-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{language === 'bn' ? 'সার্ভারে যাচাই ও ভুল চেষ্টার সীমা সুরক্ষিত' : 'Verified on the server with attempt limits'}</span>
                </div>
              </form>
            </div>
          </div>
        ) : (
          /* AUTHENTICATED ADMIN CONSOLE */
          <div className="flex-1 flex flex-col overflow-hidden">
            
            {/* Top Navigation Tabs */}
            <div className="px-3 sm:px-6 py-2 sm:py-2.5 bg-neutral-100 border-b border-neutral-200 flex items-center justify-between gap-2 text-xs shrink-0 overflow-x-auto scrollbar-none">
              <div className="flex items-center gap-1 sm:gap-1.5 shrink-0 overflow-x-auto scrollbar-none">
                
                {/* Tab 1: Grievance & Advice */}
                <button
                  type="button"
                  onClick={() => setActiveTab('complaints')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl font-bold transition-all cursor-pointer whitespace-nowrap text-xs ${
                    activeTab === 'complaints'
                      ? 'bg-white text-emerald-800 shadow-xs border border-neutral-200'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  <ListFilter className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                  <span>{language === 'bn' ? 'অভিযোগ, পরামর্শ ও মতামত' : 'Complaints, Advice & Opinions'}</span>
                  <span className="ml-0.5 px-1.5 py-0.2 bg-emerald-100 text-emerald-800 rounded-full font-mono text-[10px]">
                    {problems.length}
                  </span>
                </button>

                {/* Tab 2: Electoral Manifesto */}
                <button
                  type="button"
                  onClick={() => setActiveTab('manifesto')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl font-bold transition-all cursor-pointer whitespace-nowrap text-xs ${
                    activeTab === 'manifesto'
                      ? 'bg-white text-emerald-800 shadow-xs border border-neutral-200'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  <Award className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                  <span>{language === 'bn' ? 'আমাদের অঙ্গীকার' : 'Our Pledge'}</span>
                  <span className="ml-0.5 px-1.5 py-0.2 bg-amber-100 text-amber-900 rounded-full font-mono text-[10px]">
                    {manifestoItems.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('videos')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl font-bold transition-all cursor-pointer whitespace-nowrap text-xs ${
                    activeTab === 'videos'
                      ? 'bg-white text-emerald-800 shadow-xs border border-neutral-200'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  <span>{language === 'bn' ? 'ভিডিও' : 'Videos'}</span>
                </button>

                {/* Tab 3: Profile & Security */}
                <button
                  type="button"
                  onClick={() => setActiveTab('profile_settings')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl font-bold transition-all cursor-pointer whitespace-nowrap text-xs ${
                    activeTab === 'profile_settings'
                      ? 'bg-white text-emerald-800 shadow-xs border border-neutral-200'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  <Settings className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                  <span>{language === 'bn' ? 'পেজের তথ্য' : 'Page Info'}</span>
                </button>

                {/* Tab 4: নিরাপত্তা */}
                <button
                  type="button"
                  onClick={() => setActiveTab('security')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl font-bold transition-all cursor-pointer whitespace-nowrap text-xs ${
                    activeTab === 'security'
                      ? 'bg-white text-emerald-800 shadow-xs border border-neutral-200'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  <ShieldCheck className={`w-3.5 h-3.5 shrink-0 ${sessionInfo && sessionInfo.encryption === false ? 'text-red-600' : 'text-emerald-700'}`} />
                  <span>{language === 'bn' ? 'নিরাপত্তা' : 'Security'}</span>
                  {sessionInfo && (sessionInfo.encryption === false || sessionInfo.twoFactor === false) && (
                    <span className="w-2 h-2 rounded-full bg-red-600" aria-label="attention" />
                  )}
                </button>
              </div>

              {/* Quick Actions (Direct CSV Export) */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleExportCSV}
                  className="flex items-center gap-1 px-2.5 sm:px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-bold text-xs transition-colors cursor-pointer shadow-xs whitespace-nowrap"
                  title="Export CSV"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{language === 'bn' ? 'CSV ডাউনলোড' : 'Export CSV'}</span>
                  <span className="sm:hidden text-[11px]">CSV</span>
                </button>
              </div>
            </div>

            {activeTab === 'security' && (
              <AdminSecurityPanel
                language={language}
                session={sessionInfo}
                onSessionChanged={() => api.adminSession().then(setSessionInfo)}
              />
            )}

            {/* TAB 1: COMPLAINTS & ADVICE MANAGEMENT */}
            {activeTab === 'complaints' && (
              <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
                {/* Mobile Sub-Navigation Bar */}
                <div className="md:hidden flex items-center justify-between p-2 bg-neutral-100 border-b border-neutral-200 shrink-0">
                  <div className="flex rounded-xl bg-neutral-200/70 p-1 w-full text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => setMobileComplaintView('list')}
                      className={`flex-1 py-1.5 rounded-lg text-center transition-all cursor-pointer ${
                        mobileComplaintView === 'list'
                          ? 'bg-white text-emerald-800 shadow-2xs'
                          : 'text-neutral-600'
                      }`}
                    >
                      {language === 'bn' ? `তালিকা (${filteredProblems.length})` : `List (${filteredProblems.length})`}
                    </button>
                    <button
                      type="button"
                      onClick={() => setMobileComplaintView('details')}
                      className={`flex-1 py-1.5 rounded-lg text-center transition-all cursor-pointer ${
                        mobileComplaintView === 'details'
                          ? 'bg-white text-emerald-800 shadow-2xs'
                          : 'text-neutral-600'
                      }`}
                    >
                      {language === 'bn' ? 'পদক্ষেপ ও সমাধান' : 'Action Console'}
                    </button>
                  </div>
                </div>

                {/* Left: Complaints & Advice List */}
                <div
                  className={`w-full md:w-5/12 border-r border-neutral-200 flex flex-col bg-neutral-50 overflow-hidden ${
                    mobileComplaintView === 'list' ? 'flex' : 'hidden md:flex'
                  }`}
                >
                  {/* Search and Sub-filters */}
                  <div className="p-3 border-b border-neutral-200 bg-white space-y-2">
                    
                    {/* Submission Type Filter: All vs Complaint vs Advice */}
                    <div className="flex rounded-lg bg-neutral-100 p-0.5 text-xs font-bold">
                      <button
                        type="button"
                        onClick={() => setSubmissionTypeFilter('all')}
                        className={`flex-1 py-1 rounded text-center transition-all cursor-pointer ${
                          submissionTypeFilter === 'all' ? 'bg-white text-neutral-900 shadow-2xs' : 'text-neutral-500'
                        }`}
                      >
                        {language === 'bn' ? 'সকল' : 'All'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setSubmissionTypeFilter('complaint')}
                        className={`flex-1 py-1 rounded text-center transition-all cursor-pointer ${
                          submissionTypeFilter === 'complaint' ? 'bg-emerald-700 text-white shadow-2xs' : 'text-neutral-500'
                        }`}
                      >
                        {language === 'bn' ? 'অভিযোগ' : 'Complaints'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setSubmissionTypeFilter('advice')}
                        className={`flex-1 py-1 rounded text-center transition-all cursor-pointer ${
                          submissionTypeFilter === 'advice' ? 'bg-indigo-700 text-white shadow-2xs' : 'text-neutral-500'
                        }`}
                      >
                        {language === 'bn' ? 'পরামর্শ' : 'Advice'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setSubmissionTypeFilter('opinion')}
                        className={`flex-1 py-1 rounded text-center transition-all cursor-pointer ${
                          submissionTypeFilter === 'opinion' ? 'bg-amber-700 text-white shadow-2xs' : 'text-neutral-500'
                        }`}
                      >
                        {language === 'bn' ? 'মতামত' : 'Opinions'}
                      </button>
                    </div>

                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder={language === 'bn' ? 'কোড, নাম বা এলাকা দিয়ে খুঁজুন...' : 'Search submissions...'}
                      className="w-full px-3 py-1.5 text-xs bg-neutral-50 border border-neutral-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-600"
                    />

                    {/* Status Filter */}
                    <div className="flex items-center gap-1 overflow-x-auto pb-1">
                      {[
                        { id: 'all', label: language === 'bn' ? 'সকল অবস্থা' : 'All' },
                        ...STATUS_ORDER.map((st) => ({ id: st, label: statusLabel(st) })),
                      ].map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setComplaintFilter(item.id as any)}
                          className={`px-2 py-0.5 text-[11px] rounded-md whitespace-nowrap transition-colors cursor-pointer ${
                            complaintFilter === item.id
                              ? 'bg-neutral-800 text-white font-bold'
                              : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* List Content */}
                  <div className="flex-1 overflow-y-auto divide-y divide-neutral-200/80">
                    {filteredProblems.length === 0 ? (
                      <div className="p-8 text-center text-xs text-neutral-400">
                        {problemsError || (language === 'bn' ? 'কোনো বার্তা পাওয়া যায়নি' : 'No matching submissions found')}
                      </div>
                    ) : (
                      filteredProblems.map((p) => {
                        const isSelected = p.id === currentProblem?.id;
                        const isAdv = p.submissionType === 'advice';
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              setSelectedProblemId(p.id);
                              setTargetStatus(p.status);
                              setMobileComplaintView('details');
                            }}
                            className={`w-full text-left p-3.5 transition-colors cursor-pointer flex flex-col gap-1 ${
                              isSelected ? 'bg-emerald-50/80 border-l-4 border-emerald-700' : 'hover:bg-white'
                            }`}
                          >
                            <div className="flex items-center justify-between text-[11px]">
                              <div className="flex items-center gap-1.5">
                                <span className={`px-1.5 py-0.2 rounded font-bold text-[10px] ${
                                  p.submissionType === 'opinion' ? 'bg-amber-100 text-amber-900' : isAdv ? 'bg-indigo-100 text-indigo-800' : 'bg-emerald-100 text-emerald-900'
                                }`}>
                                  {SUBMISSION_LABELS[p.submissionType]?.bn}
                                </span>
                                <span className="font-mono font-bold text-neutral-800">{p.trackingCode}</span>
                              </div>
                              <span
                                className={`font-semibold ${
                                  p.status === 'review_done'
                                    ? 'text-emerald-700'
                                    : p.status === 'submitted'
                                    ? 'text-neutral-500'
                                    : 'text-blue-700'
                                }`}
                              >
                                {statusLabel(p.status)}
                              </span>
                            </div>

                            <div className="text-xs font-bold text-neutral-900 line-clamp-1 mt-0.5">
                              {p.title}
                            </div>

                            <div className="text-[11px] text-neutral-500 line-clamp-1">
                              {[getWardName(p.ward), p.specificLocation].filter(Boolean).join(' · ')}
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Right: Problem / Advice Details & Action Control */}
                <div
                  className={`w-full md:w-7/12 flex-1 flex flex-col bg-white overflow-y-auto p-3.5 sm:p-6 pb-12 sm:pb-6 ${
                    mobileComplaintView === 'details' ? 'flex' : 'hidden md:flex'
                  }`}
                >
                  {currentProblem ? (
                    <div className="space-y-5">
                      
                      {/* Mobile Back Button to Return to List */}
                      <div className="md:hidden flex items-center justify-between pb-2.5 border-b border-neutral-200">
                        <button
                          type="button"
                          onClick={() => setMobileComplaintView('list')}
                          className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 hover:text-emerald-950 bg-emerald-50 px-3 py-1.5 rounded-xl cursor-pointer"
                        >
                          <ChevronLeft className="w-4 h-4" />
                          <span>{language === 'bn' ? 'তালিকায় ফিরে যান' : 'Back to List'}</span>
                        </button>
                        <span className="font-mono font-bold text-neutral-600 text-xs">
                          {currentProblem.trackingCode}
                        </span>
                      </div>
                      
                      {/* Top Action Bar */}
                      <div className="flex items-start justify-between gap-3 pb-3 border-b border-neutral-200">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                              currentProblem.submissionType === 'opinion' ? 'bg-amber-100 text-amber-900' : currentProblem.submissionType === 'advice' ? 'bg-indigo-100 text-indigo-900' : 'bg-emerald-100 text-emerald-900'
                            }`}>
                              {currentProblem.submissionType === 'opinion' ? '💬 নাগরিক মতামত' : currentProblem.submissionType === 'advice' ? '💡 নাগরিক পরামর্শ' : '🚨 নাগরিক অভিযোগ'}
                            </span>
                            <span className="font-mono font-bold text-neutral-900 text-xs">
                              {currentProblem.trackingCode}
                            </span>
                          </div>
                          <h4 className="text-base sm:text-lg font-bold text-neutral-900 leading-snug">
                            {currentProblem.title}
                          </h4>
                        </div>

                        {confirmDeleteProblemId === currentProblem.id ? (
                          <div className="flex items-center gap-1.5 p-1.5 bg-red-50 border border-red-300 rounded-xl text-xs">
                            <span className="text-red-900 font-bold text-[11px]">
                              {language === 'bn' ? 'মুছে ফেলতে চান?' : 'Delete permanently?'}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleDeleteProblemEntry(currentProblem.id)}
                              className="px-2.5 py-1 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg cursor-pointer text-[11px] shadow-xs"
                            >
                              {language === 'bn' ? 'হ্যাঁ, মুছুন' : 'Yes, Delete'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteProblemId(null)}
                              className="px-2 py-1 bg-neutral-200 hover:bg-neutral-300 text-neutral-800 font-medium rounded-lg cursor-pointer text-[11px]"
                            >
                              {language === 'bn' ? 'বাতিল' : 'Cancel'}
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteProblemId(currentProblem.id)}
                            className="flex items-center gap-1 px-2.5 py-1.5 text-red-600 hover:bg-red-50 border border-red-200/80 rounded-lg transition-colors cursor-pointer text-xs font-semibold"
                            title={language === 'bn' ? 'মুছে ফেলুন' : 'Delete entry'}
                          >
                            <Trash2 className="w-4 h-4" />
                            <span className="hidden sm:inline">{language === 'bn' ? 'মুছে ফেলুন' : 'Delete'}</span>
                          </button>
                        )}
                      </div>

                      {/* Citizen and Location metadata */}
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-3 bg-neutral-50 rounded-xl text-xs">
                        <div>
                          <span className="text-neutral-500 block text-[11px]">{language === 'bn' ? 'নাগরিক:' : 'Citizen:'}</span>
                          <span className="font-semibold text-neutral-900">
                            {currentProblem.isAnonymous ? (language === 'bn' ? 'গোপন নাগরিক' : 'Anonymous') : currentProblem.citizenName}
                          </span>
                        </div>
                        <div>
                          <span className="text-neutral-500 block text-[11px]">{language === 'bn' ? 'মোবাইল নম্বর:' : 'Phone:'}</span>
                          <span className="font-semibold font-mono text-neutral-900">
                            {currentProblem.phone || 'N/A'}
                          </span>
                        </div>
                        <div>
                          <span className="text-neutral-500 block text-[11px]">{language === 'bn' ? 'ওয়ার্ড ও স্থান:' : 'Ward & Location:'}</span>
                          <span className="font-semibold text-neutral-900">
                            {getWardName(currentProblem.ward)}
                          </span>
                        </div>
                      </div>

                      <p className="text-[11px] text-neutral-500 leading-relaxed">
                        {language === 'bn'
                          ? `নাগরিক রেফারেন্স কোড (${currentProblem.trackingCode}) হারালে ফোনে পরিচয় নিশ্চিত করে (নাম, কী নিয়ে অভিযোগ) কোডটি তাঁকে জানান।`
                          : `If the citizen loses the reference code (${currentProblem.trackingCode}), confirm identity by phone and tell it to them.`}
                      </p>

                      {/* Full description */}
                      <div>
                        <span className="text-xs font-bold text-neutral-700 block mb-1">
                          {currentProblem.submissionType === 'opinion' ? (language === 'bn' ? 'মতামতের বিস্তারিত বিবরণ:' : 'Opinion Details:') : currentProblem.submissionType === 'advice' ? (language === 'bn' ? 'পরামর্শের বিস্তারিত বিবরণ:' : 'Advice Details:') : (language === 'bn' ? 'সমস্যার বিস্তারিত বিবরণ:' : 'Problem Details:')}
                        </span>
                        <div className="p-3.5 bg-neutral-50 rounded-xl text-xs sm:text-sm text-neutral-800 leading-relaxed border border-neutral-200">
                          {currentProblem.description}
                        </div>
                      </div>

                      {/* STATUS UPDATE & ACTION DISPATCH FORM */}
                      <form onSubmit={handleApplyStatusChange} className="p-4 bg-emerald-50/60 rounded-2xl border border-emerald-200 space-y-3.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-emerald-950 uppercase tracking-wider flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                            <span>{language === 'bn' ? 'পদক্ষেপ হালনাগাদ ও স্ট্যাটাস পরিবর্তন' : 'Official Action & Status Update'}</span>
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] font-bold text-neutral-700 mb-1">
                              {language === 'bn' ? 'নতুন স্ট্যাটাস নির্বাচন করুন' : 'Select Status'}
                            </label>
                            <select
                              value={targetStatus}
                              onChange={(e) => setTargetStatus(e.target.value as ProblemStatus)}
                              className="w-full px-3 py-2 text-xs bg-white border border-neutral-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-600 font-semibold"
                            >
                              {STATUS_ORDER.map((st) => (
                                <option key={st} value={st}>
                                  {statusLabel(st)}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="flex items-end">
                            <p className="text-[11px] text-neutral-600 leading-snug">
                              {noteRequired
                                ? (language === 'bn' ? 'এই অবস্থায় নিচের বিবরণ লেখা বাধ্যতামূলক। নাগরিক এটি দেখবেন।' : 'A note is required for this status. The citizen will see it.')
                                : (language === 'bn' ? 'বিবরণ ঐচ্ছিক। লিখলে নাগরিক দেখবেন।' : 'Note is optional. The citizen sees it if written.')}
                            </p>
                          </div>
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-neutral-700 mb-1">
                            {language === 'bn' ? 'পদক্ষেপের বিবরণ ও মন্তব্য (পাবলিক নোটে প্রদর্শিত হবে)' : 'Official Action Note'}
                          </label>
                          <textarea
                            rows={2}
                            value={actionNote}
                            onChange={(e) => setActionNote(e.target.value)}
                            placeholder={language === 'bn' ? 'যেমন: ঘটনাস্থল পরিদর্শন করে তাৎক্ষণিক সংস্কারের নির্দেশনা দেওয়া হয়েছে...' : 'Describe action taken...'}
                            className="w-full px-3 py-2 text-xs bg-white border border-neutral-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-600"
                          />
                        </div>

                        {statusMsg && (
                          <div role="status" className={`p-2.5 rounded-lg text-xs font-semibold border ${statusMsg.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-red-50 border-red-200 text-red-800'}`}>
                            {statusMsg.text}
                          </div>
                        )}

                        <div className="flex justify-end">
                          <button
                            type="submit"
                            disabled={isApplying}
                            className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>{language === 'bn' ? 'হালনাগাদ নিশ্চিত করুন' : 'Apply Update'}</span>
                          </button>
                        </div>
                      </form>

                      {/* Timeline */}
                      <div>
                        <span className="text-xs font-bold text-neutral-700 block mb-2">
                          {language === 'bn' ? 'পদক্ষেপের টাইমলাইন ইতিহাস:' : 'Timeline Log:'}
                        </span>
                        <div className="space-y-2">
                          {currentProblem.timeline.map((t, idx) => (
                            <div key={t.id || idx} className="p-2.5 bg-neutral-50 rounded-xl border border-neutral-200 text-xs">
                              <div className="flex items-center justify-between text-[11px] text-neutral-500 mb-0.5">
                                <span className="font-bold text-neutral-800">{t.author}</span>
                                <span>{new Date(t.timestamp).toLocaleString()}</span>
                              </div>
                              <p className="text-neutral-700">{language === 'bn' ? t.noteBn : t.noteEn}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                    </div>
                  ) : (
                    <div className="flex-1 flex items-center justify-center text-xs text-neutral-400">
                      {language === 'bn' ? 'বামপাশ থেকে যেকোনো অভিযোগ, পরামর্শ বা মতামত নির্বাচন করুন' : 'Select an item from the list'}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: ELECTORAL MANIFESTO MANAGEMENT (NEW FULL FEATURE) */}
            {activeTab === 'manifesto' && (
              <AdminPledgesPanel
                language={language}
                items={manifestoItems}
                onAdd={onAddManifestoItem}
                onUpdate={onUpdateManifestoItem}
                onDelete={onDeleteManifestoItem}
              />
            )}

            {activeTab === 'videos' && <AdminVideosPanel videos={videos} onChange={onVideosChange} />}

            {activeTab === 'profile_settings' && (
              <div className="flex-1 overflow-y-auto p-3.5 sm:p-6 md:p-8 space-y-6 pb-16 sm:pb-8">
                
                {profileSuccessMsg && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-bold">
                    {language === 'bn' ? '✓ সফলভাবে সংরক্ষিত হয়েছে!' : '✓ Leader profile & slogans updated successfully!'}
                  </div>
                )}

                {profileError && (
                  <div role="alert" className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-bold max-w-3xl">
                    {profileError}
                  </div>
                )}

                <form onSubmit={handleSaveProfile} className="space-y-6 max-w-3xl">
                  
                  {/* 1. Slogans and Announcements */}
                  <div className="bg-neutral-50 p-5 rounded-2xl border border-neutral-200 space-y-4">
                    <h4 className="text-sm font-bold text-neutral-900 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-500" />
                      <span>{language === 'bn' ? 'মূল স্লোগান ও জনবার্তা' : 'Official Slogans & Announcements'}</span>
                    </h4>

                    <div>
                      <label className="block text-xs font-bold text-neutral-700 mb-1">
                        {language === 'bn' ? 'মূল স্লোগান (বড় ব্যানারে প্রদর্শিত)' : 'Primary Slogan'}
                      </label>
                      <input
                        type="text"
                        required
                        value={editMainSlogan}
                        onChange={(e) => setEditMainSlogan(e.target.value)}
                        placeholder="আমাদের ধামতী আমরাই গড়ব"
                        className="w-full px-3.5 py-2 text-xs bg-white border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-neutral-700 mb-1">
                        {language === 'bn' ? 'ছোট স্লোগান / সাব-স্লোগান' : 'Secondary Sub-Slogan'}
                      </label>
                      <input
                        type="text"
                        required
                        value={editSubSlogan}
                        onChange={(e) => setEditSubSlogan(e.target.value)}
                        placeholder="একসাথে গড়ব আগামীর ধামতী"
                        className="w-full px-3.5 py-2 text-xs bg-white border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-neutral-700 mb-1" htmlFor="edit-announcement">
                        {language === 'bn' ? 'হোমপেজের বড় বার্তা (ছবির পাশের বড় লেখা)' : 'Homepage headline message'}
                      </label>
                      <input
                        id="edit-announcement"
                        type="text"
                        maxLength={200}
                        value={editAnnouncement}
                        onChange={(e) => setEditAnnouncement(e.target.value)}
                        placeholder="যেমন: আপনার সমস্যা আমাদের জানান, আমরা পাশে আছি"
                        className="w-full px-3.5 py-2 text-xs bg-white border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
                      />
                    </div>
                  </div>

                  {/* 2. Leader Identity */}
                  <div className="bg-neutral-50 p-5 rounded-2xl border border-neutral-200 space-y-4">
                    <h4 className="text-sm font-bold text-neutral-900 flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-700" />
                      <span>{language === 'bn' ? 'জননেতা ও সেবকের পরিচিতি' : 'Leader Representation'}</span>
                    </h4>

                    {/* প্রোফাইল ছবি: অ্যাডমিন বদলাতে পারেন */}
                    <div className="p-3.5 bg-white rounded-xl border border-neutral-200 space-y-3">
                      <div className="flex items-center gap-4">
                        <img
                          src={leaderProfile.profileImage || LEADER_PERMANENT_PHOTO_URL}
                          alt={leaderProfile.name}
                          className="w-20 h-20 rounded-xl object-cover object-top border-2 border-emerald-600 shadow-xs shrink-0"
                        />
                        <div className="text-xs">
                          <div className="font-bold text-neutral-800 text-sm">
                            {language === 'bn' ? 'প্রোফাইল ছবি' : 'Profile Photo'}
                          </div>
                          <p className="text-xs text-neutral-500 mt-0.5 leading-relaxed">
                            {language === 'bn'
                              ? 'ফোন বা কম্পিউটার থেকে ছবি বাছুন। ছবি নিজে থেকেই ছোট হয়ে যাবে। মুখ উপরের দিকে থাকা সোজা ছবি ভালো দেখায়।'
                              : 'Pick a photo from your device. It is resized automatically.'}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <label
                          className={`inline-flex items-center justify-center px-4 py-2.5 rounded-xl text-xs font-bold text-white shadow-sm cursor-pointer ${
                            isSavingPhoto ? 'bg-neutral-400 pointer-events-none' : 'bg-emerald-700 hover:bg-emerald-800'
                          }`}
                        >
                          {isSavingPhoto ? 'অপেক্ষা করুন…' : language === 'bn' ? 'নতুন ছবি বাছুন' : 'Choose new photo'}
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handlePhotoPicked}
                            disabled={isSavingPhoto}
                            className="sr-only"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={handlePhotoReset}
                          disabled={isSavingPhoto}
                          className="px-4 py-2.5 rounded-xl text-xs font-bold text-neutral-700 bg-neutral-100 hover:bg-neutral-200 border border-neutral-200 cursor-pointer disabled:opacity-50"
                        >
                          {language === 'bn' ? 'মূল ছবিতে ফিরুন' : 'Restore default photo'}
                        </button>
                      </div>
                      {photoMsg && (
                        <div
                          role="status"
                          className={`text-xs font-bold px-3 py-2 rounded-lg border ${
                            photoMsg.ok
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                              : 'bg-red-50 border-red-200 text-red-700'
                          }`}
                        >
                          {photoMsg.text}
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-neutral-700 mb-1">
                          {language === 'bn' ? 'জনপ্রতিনিধি / সেবকের নাম' : 'Leader Full Name'}
                        </label>
                        <input
                          type="text"
                          required
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          placeholder="হাজী মোঃ আনোয়ার হোসেন ভূঁইয়া"
                          className="w-full px-3.5 py-2 text-xs bg-white border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-neutral-700 mb-1">
                          {language === 'bn' ? 'পদবি / পরিচয়' : 'Designation'}
                        </label>
                        <input
                          type="text"
                          required
                          value={editDesignation}
                          onChange={(e) => setEditDesignation(e.target.value)}
                          placeholder="চেয়ারম্যান পদপ্রার্থী, ১৩ নং ধামতী ইউনিয়ন পরিষদ"
                          className="w-full px-3.5 py-2 text-xs bg-white border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-neutral-700 mb-1">
                          {language === 'bn' ? 'অঙ্গীকার / সাবটাইটেল' : 'Leader Promise / Subtitle'}
                        </label>
                        <input
                          type="text"
                          required
                          value={editPromise}
                          onChange={(e) => setEditPromise(e.target.value)}
                          placeholder="কাজ করতে চাই আপনাদের জন্যে"
                          className="w-full px-3.5 py-2 text-xs bg-white border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
                        />
                      </div>
                    </div>
                  </div>

                  {/* 3. Official Contact Info */}
                  <div className="bg-neutral-50 p-5 rounded-2xl border border-neutral-200 space-y-4">
                    <h4 className="text-sm font-bold text-neutral-900 flex items-center gap-2">
                      <Phone className="w-4 h-4 text-emerald-700" />
                      <span>{language === 'bn' ? 'অফিসিয়াল যোগাযোগ ও হেল্পলাইন ডেটা' : 'Official Contact & Office Details'}</span>
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-neutral-700 mb-1">
                          {language === 'bn' ? 'জরুরি হেল্পলাইন নম্বর' : 'Helpline Phone'}
                        </label>
                        <input
                          type="text"
                          required
                          value={editPhone}
                          onChange={(e) => setEditPhone(e.target.value)}
                          placeholder="01613394074"
                          className="w-full px-3.5 py-2 text-xs bg-white border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-neutral-700 mb-1">
                          {language === 'bn' ? 'অফিসিয়াল ইমেইল' : 'Official Email'}
                        </label>
                        <input
                          type="email"
                          required
                          value={editEmail}
                          onChange={(e) => setEditEmail(e.target.value)}
                          placeholder="Anwarbhuiyan184@gmail.com"
                          className="w-full px-3.5 py-2 text-xs bg-white border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-neutral-700 mb-1">
                          {language === 'bn' ? 'অফিসের ঠিকানা' : 'Office Location'}
                        </label>
                        <input
                          type="text"
                          required
                          value={editAddress}
                          onChange={(e) => setEditAddress(e.target.value)}
                          placeholder="জনসেবা কার্যালয়, ১৩ নং ধামতী ইউনিয়ন, দেবিদ্বার, কুমিল্লা"
                          className="w-full px-3.5 py-2 text-xs bg-white border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={isSavingProfile}
                      className="px-6 py-3 bg-emerald-700 hover:bg-emerald-800 disabled:bg-neutral-400 text-white rounded-xl text-sm font-bold shadow-sm transition-all cursor-pointer"
                    >
                      {isSavingProfile
                        ? (language === 'bn' ? 'সংরক্ষণ হচ্ছে…' : 'Saving…')
                        : (language === 'bn' ? 'পরিবর্তনসমূহ সংরক্ষণ করুন' : 'Save Changes')}
                    </button>
                  </div>
                </form>

                {/* ওয়ার্ডের গ্রামের নাম */}
                <div className="bg-neutral-50 p-5 rounded-2xl border border-neutral-200 space-y-4 max-w-3xl">
                  <h4 className="text-sm font-bold text-neutral-900 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-emerald-700" />
                    <span>{language === 'bn' ? 'ওয়ার্ড অনুযায়ী গ্রামের নাম' : 'Villages by Ward'}</span>
                  </h4>
                  <p className="text-xs text-neutral-500 leading-relaxed">
                    {language === 'bn'
                      ? 'প্রতিটি ওয়ার্ডে কোন কোন গ্রাম পড়ে লিখুন (কমা দিয়ে আলাদা করুন)। অভিযোগের ফর্ম ও তালিকায় ওয়ার্ডের পাশে এগুলো দেখা যাবে। ফাঁকা রাখলে শুধু ওয়ার্ড নম্বর দেখাবে।'
                      : 'List the villages in each ward, separated by commas. They appear next to the ward in the form and lists.'}
                  </p>
                  <div className="space-y-3">
                    {INITIAL_AREAS.map((w) => (
                      <div key={w.wardNumber}>
                        <label className="block text-xs font-bold text-neutral-700 mb-1" htmlFor={`village-${w.wardNumber}`}>
                          {language === 'bn' ? w.wardNameBn : w.wardNameEn}
                        </label>
                        <input
                          id={`village-${w.wardNumber}`}
                          type="text"
                          maxLength={80}
                          value={editVillages[w.wardNumber] || ''}
                          onChange={(e) => setEditVillages((prev) => ({ ...prev, [w.wardNumber]: e.target.value }))}
                          placeholder={language === 'bn' ? 'যেমন: উত্তর ধামতী, দক্ষিণ পাড়া' : 'e.g. North Dhamti, South Para'}
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
                        />
                      </div>
                    ))}
                  </div>
                  {villagesMsg && (
                    <div
                      role="status"
                      className={`text-xs font-bold px-3 py-2 rounded-lg border ${
                        villagesMsg.ok
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                          : 'bg-red-50 border-red-200 text-red-700'
                      }`}
                    >
                      {villagesMsg.text}
                    </div>
                  )}
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleSaveVillages}
                      disabled={isSavingVillages}
                      className="px-6 py-3 bg-emerald-700 hover:bg-emerald-800 disabled:bg-neutral-400 text-white rounded-xl text-sm font-bold shadow-sm transition-all cursor-pointer"
                    >
                      {isSavingVillages ? 'সংরক্ষণ হচ্ছে…' : language === 'bn' ? 'গ্রামের নাম সংরক্ষণ করুন' : 'Save villages'}
                    </button>
                  </div>
                </div>

                {/* ফেসবুক পেজ ও আইডির লিংক */}
                <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-sm space-y-3 max-w-3xl">
                  <h4 className="text-sm font-bold text-neutral-900">
                    {language === 'bn' ? 'ফেসবুক পেজ ও আইডির লিংক' : 'Social links'}
                  </h4>
                  <p className="text-xs text-neutral-600">
                    {language === 'bn'
                      ? 'অ্যাপ থেকে "Copy link" করে এখানে পেস্ট করুন। ঘর ফাঁকা রাখলে সেই বাটন দেখাবে না।'
                      : 'Paste the copied link. Leave blank to hide the button.'}
                  </p>
                  {SOCIAL_ITEMS.map((item) => (
                    <div key={item.id}>
                      <label className="block text-xs font-bold text-neutral-700 mb-1" htmlFor={`social-${item.id}`}>
                        {language === 'bn' ? item.bn : item.en}
                      </label>
                      <input
                        id={`social-${item.id}`}
                        type="url"
                        maxLength={300}
                        value={editSocial[item.id]}
                        onChange={(e) => setEditSocial((prev) => ({ ...prev, [item.id]: e.target.value }))}
                        className="w-full px-3 py-2.5 border border-neutral-300 rounded-xl text-sm"
                      />
                    </div>
                  ))}
                  {socialMsg && (
                    <p role="status" className={`text-sm font-semibold ${socialMsg.ok ? 'text-emerald-700' : 'text-red-700'}`}>
                      {socialMsg.text}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={handleSaveSocial}
                    disabled={isSavingSocial}
                    className="px-6 py-3 bg-emerald-700 hover:bg-emerald-800 disabled:bg-neutral-400 text-white rounded-xl text-sm font-bold shadow-sm transition-all cursor-pointer"
                  >
                    {isSavingSocial ? 'সংরক্ষণ হচ্ছে…' : language === 'bn' ? 'লিংক সংরক্ষণ করুন' : 'Save links'}
                  </button>
                </div>

                {/* জরুরি সেবার নম্বর */}
                <div className="bg-neutral-50 p-5 rounded-2xl border border-neutral-200 space-y-4 max-w-3xl">
                  <h4 className="text-sm font-bold text-neutral-900 flex items-center gap-2">
                    <PhoneCall className="w-4 h-4 text-red-600" />
                    <span>{language === 'bn' ? 'জরুরি সেবার নম্বর' : 'Emergency numbers'}</span>
                  </h4>
                  <p className="text-xs text-neutral-500 leading-relaxed">
                    {language === 'bn'
                      ? 'প্রথম পাতার "জরুরি সেবা" অংশে এই নম্বরগুলো দেখাবে। থানা ও হেলথ ডেস্কের আসল নম্বর এখানে বসান। ফাঁকা রাখলে "নম্বর শীঘ্রই যুক্ত হবে" দেখাবে। নম্বর ঠিক কিনা নিজে একবার ফোন করে নিশ্চিত হয়ে নিন।'
                      : 'These show in the Emergency section on the home page. Leave blank to show "coming soon".'}
                  </p>
                  <div className="space-y-3">
                    {EMERGENCY_ITEMS.map((item) => (
                      <div key={item.id}>
                        <label className="block text-xs font-bold text-neutral-700 mb-1" htmlFor={`emergency-${item.id}`}>
                          {language === 'bn' ? item.bn : item.en}
                        </label>
                        <input
                          id={`emergency-${item.id}`}
                          type="tel"
                          inputMode="tel"
                          maxLength={20}
                          value={editEmergency[item.id] || ''}
                          onChange={(e) => setEditEmergency((prev) => ({ ...prev, [item.id]: e.target.value }))}
                          placeholder="01XXX-XXXXXX"
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
                        />
                      </div>
                    ))}
                  </div>
                  {emergencyMsg && (
                    <div
                      role="status"
                      className={`text-xs font-bold px-3 py-2 rounded-lg border ${
                        emergencyMsg.ok
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                          : 'bg-red-50 border-red-200 text-red-700'
                      }`}
                    >
                      {emergencyMsg.text}
                    </div>
                  )}
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleSaveEmergency}
                      disabled={isSavingEmergency}
                      className="px-6 py-3 bg-emerald-700 hover:bg-emerald-800 disabled:bg-neutral-400 text-white rounded-xl text-sm font-bold shadow-sm transition-all cursor-pointer"
                    >
                      {isSavingEmergency ? 'সংরক্ষণ হচ্ছে…' : language === 'bn' ? 'নম্বর সংরক্ষণ করুন' : 'Save numbers'}
                    </button>
                  </div>
                </div>

                {/* Turso Database Information & Architecture Card */}
                <div className="bg-gradient-to-br from-neutral-900 to-neutral-950 text-white p-5 rounded-2xl border border-neutral-800 shadow-md space-y-4 max-w-3xl">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold flex items-center gap-2 text-white">
                      <Database className="w-4 h-4 text-emerald-400" />
                      <span>{language === 'bn' ? 'টারসো ডেটাবেস সংযোগ ও অবস্থা (Turso DB)' : 'Turso Database Architecture & Status'}</span>
                    </h4>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-950 text-emerald-300 border border-emerald-700/60">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                      <span>{dbStatus?.isRemote ? (language === 'bn' ? 'টারসো ক্লাউড সক্রিয়' : 'Turso Cloud Active') : (language === 'bn' ? 'libSQL সক্রিয়' : 'libSQL Active')}</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div className="bg-neutral-800/80 p-3 rounded-xl border border-neutral-700/70">
                      <span className="text-[11px] text-neutral-400 block">{language === 'bn' ? 'প্রোভাইডার ইঞ্জিন' : 'Database Provider'}</span>
                      <span className="text-sm font-bold text-emerald-300 mt-0.5 block">Turso (libSQL)</span>
                    </div>
                    <div className="bg-neutral-800/80 p-3 rounded-xl border border-neutral-700/70">
                      <span className="text-[11px] text-neutral-400 block">{language === 'bn' ? 'সংরক্ষিত আবেদন' : 'Stored Reports'}</span>
                      <span className="text-sm font-bold text-amber-300 mt-0.5 block font-mono-num">{problems.length} {language === 'bn' ? 'টি' : 'records'}</span>
                    </div>
                    <div className="bg-neutral-800/80 p-3 rounded-xl border border-neutral-700/70">
                      <span className="text-[11px] text-neutral-400 block">{language === 'bn' ? 'ইশতেহার প্রতিশ্রুতি' : 'Manifesto Pledges'}</span>
                      <span className="text-sm font-bold text-emerald-300 mt-0.5 block font-mono-num">{manifestoItems.length} {language === 'bn' ? 'টি' : 'items'}</span>
                    </div>
                  </div>

                  <div className="text-[11px] text-neutral-400 bg-neutral-950/70 p-3 rounded-xl border border-neutral-800">
                    <p className="leading-relaxed">
                      {language === 'bn'
                        ? 'টারসো ক্লাউড ডেটাবেসের সাথে সংযুক্ত করতে .env ফাইলে TURSO_DATABASE_URL এবং TURSO_AUTH_TOKEN কনফিগার করুন।'
                        : 'To connect to your hosted Turso cloud database, configure TURSO_DATABASE_URL and TURSO_AUTH_TOKEN in your environment variables.'}
                    </p>
                  </div>
                </div>

              </div>
            )}

          </div>
        )}

      </div>
    </div>
  );
};
