import React, { useState } from 'react';
import { AreaStat, CategoryStat, Language, ProblemReport, SubmissionType, UrgencyLevel } from '../types';
import { UI_STRINGS } from '../data/mockData';
import { X, Check, Copy, MessageSquareText, ShieldCheck, CheckCircle2, Lightbulb, AlertTriangle, Lock, Smartphone, MessageCircle } from 'lucide-react';
import { sanitizeString } from '../services/security';
import { normalizeMobile, formatBdMobile } from '../services/phone';
import { readContact, rememberContact } from '../services/myReports';
import { SUBMISSION_LABELS, SUBMISSION_TYPES } from '../data/submissionTypes';
import { SITE_URL } from './ShareButtons';

const TYPE_STYLE = {
  complaint: { icon: AlertTriangle, card: 'border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-950', tab: 'bg-emerald-700 text-white', bn: 'কোনো সমস্যা বা ভোগান্তির কথা জানান', en: 'Report a problem' },
  advice: { icon: Lightbulb, card: 'border-indigo-300 bg-indigo-50 hover:bg-indigo-100 text-indigo-950', tab: 'bg-indigo-700 text-white', bn: 'এলাকার উন্নয়নে আপনার প্রস্তাব দিন', en: 'Suggest how to improve the area' },
  opinion: { icon: MessageCircle, card: 'border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-950', tab: 'bg-amber-700 text-white', bn: 'যেকোনো বিষয়ে আপনার ভাবনা জানান', en: 'Share what you think' },
};

interface SubmitProblemModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  areas: AreaStat[];
  categories: CategoryStat[];
  onSubmit: (problem: ProblemReport & { consent: boolean; hp_field?: string }) => Promise<ProblemReport>;
  onOpenPrivacy: () => void;
}

export const SubmitProblemModal: React.FC<SubmitProblemModalProps> = ({
  isOpen,
  onClose,
  language,
  areas,
  categories,
  onSubmit,
  onOpenPrivacy,
}) => {
  const strings = UI_STRINGS[language];

  // ধরন: অভিযোগ, পরামর্শ বা মতামত। ফর্ম খোলার পর আগে একটা বেছে নিতে হয় (typeChosen)
  const [typeChosen, setTypeChosen] = useState(false);
  const [submissionType, setSubmissionType] = useState<SubmissionType>('complaint');

  // এই ফোনে আগে ব্যবহৃত নাম/নম্বর থাকলে নিজে থেকেই বসে যাবে (বারবার টাইপ করতে হবে না)
  const [citizenName, setCitizenName] = useState(() => readContact().name);
  const [phone, setPhone] = useState(() => readContact().phone);
  const [ward, setWard] = useState('');
  const [category, setCategory] = useState('');
  const [specificLocation, setSpecificLocation] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [urgency, setUrgency] = useState<UrgencyLevel>('normal');
  const isAnonymous = false; // বেনামী অপশন নেই: নাম, নম্বর ও ওয়ার্ড বাধ্যতামূলক

  const [consent, setConsent] = useState(false);
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hpField, setHpField] = useState(''); // বট ধরার ফাঁদ-ঘর

  if (!isOpen) return null;

  const isAdvice = submissionType === 'advice';
  const isOpinion = submissionType === 'opinion';
  const bn = language === 'bn';
  // পরামর্শ ও মতামতে বিষয়, শিরোনাম, স্থান ও গুরুত্ব লাগে না: শুধু একটা লেখার বাক্স
  const isShort = isAdvice || isOpinion;
  // পরামর্শ ও মতামতের আলাদা লেখা (অভিযোগের লেখা নিচে আগের মতোই)
  const pick = <T,>(complaint: T, advice: T, opinion: T): T => (isOpinion ? opinion : isAdvice ? advice : complaint);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMsg('');

    if (!isShort && !category) {
      setErrorMsg(language === 'bn' ? 'আগে সমস্যার বিষয় বেছে নিন।' : 'Please choose the topic first.');
      return;
    }

    if (!consent) {
      setErrorMsg(language === 'bn' ? 'গোপনীয়তা নীতি পড়ে সম্মতির ঘরে টিক দিন।' : 'Please read the privacy policy and tick the consent box.');
      return;
    }

    const cleanDesc = sanitizeString(description, 1000);
    const cleanTitle = isShort ? cleanDesc.slice(0, 60) : sanitizeString(title, 120);
    const cleanLocation = isShort ? '' : sanitizeString(specificLocation, 150);
    const cleanName = sanitizeString(citizenName, 60);
    const normalizedPhone = normalizeMobile(phone) || '';
    const cleanPhone = normalizedPhone;

    if (cleanName.length < 2) {
      setErrorMsg(language === 'bn' ? 'আপনার নাম লিখুন।' : 'Please enter your name.');
      return;
    }
    if (!ward) {
      setErrorMsg(language === 'bn' ? 'আপনার ওয়ার্ড বেছে নিন।' : 'Please choose your ward.');
      return;
    }
    if (!normalizedPhone) {
      setErrorMsg(
        language === 'bn'
          ? 'মোবাইল নম্বরটি সঠিক নয়। দেশি হলে ১১ অঙ্ক (০১৭XXXXXXXX), বিদেশি হলে দেশের কোডসহ (যেমন +966...) লিখুন।'
          : 'Enter a valid mobile number: 11 digits in Bangladesh, or with country code abroad (e.g. +966...).'
      );
      return;
    }

    if (!isShort && !cleanTitle) {
      setErrorMsg(
        pick(
          bn ? 'অনুগ্রহ করে সমস্যার শিরোনাম দিন।' : 'Please provide an issue title.',
          bn ? 'অনুগ্রহ করে পরামর্শের বিষয় লিখুন।' : 'Please provide a subject for your advice.',
          bn ? 'অনুগ্রহ করে মতামতের বিষয় লিখুন।' : 'Please provide a subject for your opinion.'
        )
      );
      return;
    }

    if (!cleanDesc) {
      setErrorMsg(
        pick(
          bn ? 'অনুগ্রহ করে সমস্যার বিবরণ বিস্তারিত লিখুন।' : 'Please describe the problem.',
          bn ? 'অনুগ্রহ করে আপনার পরামর্শ বিস্তারিত লিখুন।' : 'Please write your advice details.',
          bn ? 'অনুগ্রহ করে আপনার মতামত বিস্তারিত লিখুন।' : 'Please write your opinion.'
        )
      );
      return;
    }

    if (!isShort && !cleanLocation) {
      setErrorMsg(
        pick(
          bn ? 'নির্দিষ্ট সড়ক বা এলাকার বিবরণ দিন।' : 'Please provide specific location/landmark.',
          bn ? 'সংশ্লিষ্ট এলাকার বিবরণ দিন (যেমন: সমগ্র ধামতী)।' : 'Please mention relevant area or scope.',
          bn ? 'সংশ্লিষ্ট এলাকার বিবরণ দিন (যেমন: সমগ্র ধামতী)।' : 'Please mention relevant area or scope.'
        )
      );
      return;
    }

    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    // আসল কোড সার্ভার বানায়; এটা শুধু ফর্মের অস্থায়ী মান
    const trackingCode = `${pick('JNS', 'ADV', 'OPN')}-2026-${randomSuffix}`;
    const newId = `${pick('prob', 'adv', 'opn')}-${Date.now()}`;
    const nowIso = new Date().toISOString();

    const newProblem: ProblemReport = {
      id: newId,
      trackingCode,
      submissionType,
      title: cleanTitle,
      description: cleanDesc,
      category: isShort ? 'other' : category,
      ward,
      specificLocation: cleanLocation,
      citizenName: cleanName,
      phone: cleanPhone,
      isAnonymous,
      urgency: isShort ? 'normal' : urgency,
      status: 'submitted',
      createdAt: nowIso,
      upvotes: 0,
      timeline: [
        {
          id: `t-${Date.now()}-1`,
          timestamp: nowIso,
          status: 'submitted',
          noteBn: 'জমা হয়েছে।',
          noteEn: 'Submitted.',
          author: 'জনসেবা সিস্টেম',
        },
      ],
    };

    setIsSubmitting(true);
    try {
      // সার্ভার আসল ট্র্যাকিং কোড তৈরি করে; সেটাই নাগরিককে দেখানো হয়
      const created = await onSubmit({ ...newProblem, consent: true, hp_field: hpField });
      if (!isAnonymous) rememberContact(cleanName, formatBdMobile(normalizedPhone));
      setSubmittedCode(created.trackingCode);
    } catch (err) {
      setErrorMsg(
        err instanceof Error && err.message
          ? err.message
          : language === 'bn'
          ? 'জমা দেওয়া যায়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন। আপনার লেখা মুছে যায়নি।'
          : 'Could not submit. Please check your connection and try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyCode = () => {
    if (submittedCode) {
      navigator.clipboard.writeText(submittedCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleResetAndClose = () => {
    setSubmittedCode(null);
    setSubmissionType('complaint');
    setTypeChosen(false);
    setUrgency('normal');
    const saved = readContact();
    setCitizenName(saved.name);
    setPhone(saved.phone);
    setTitle('');
    setDescription('');
    setSpecificLocation('');
    setUrgency('normal');
    setErrorMsg('');
    setCategory('');
    setConsent(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4">
      <div className="relative bg-white rounded-2xl sm:rounded-3xl max-w-2xl w-full shadow-2xl border border-neutral-200 overflow-hidden my-auto max-h-[92vh] flex flex-col">
        
        {/* Header Bar */}
        <div
          className={`px-5 sm:px-6 py-4 sm:py-5 text-white flex items-center justify-between shrink-0 transition-colors ${pick(
            'bg-gradient-to-r from-emerald-800 to-emerald-900',
            'bg-gradient-to-r from-blue-800 to-indigo-900',
            'bg-gradient-to-r from-amber-700 to-amber-900'
          )}`}
        >
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
              {isOpinion ? (
                <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5 text-amber-200" />
              ) : isAdvice ? (
                <Lightbulb className="w-4 h-4 sm:w-5 sm:h-5 text-amber-300" />
              ) : (
                <MessageSquareText className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-200" />
              )}
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold font-serif-bangla leading-snug">
                {!typeChosen && !submittedCode
                  ? bn ? 'আপনি কী জানাতে চান?' : 'What would you like to share?'
                  : submittedCode
                  ? pick(
                      strings.trackingSuccessTitle,
                      bn ? 'পরামর্শ সফলভাবে গৃহীত হয়েছে!' : 'Advice Successfully Registered!',
                      bn ? 'মতামত সফলভাবে গৃহীত হয়েছে!' : 'Opinion Successfully Registered!'
                    )
                  : pick(
                      strings.submitTitle,
                      bn ? 'আপনার মূল্যবান পরামর্শ দিন' : 'Share Your Advice',
                      bn ? 'আপনার মতামত জানান' : 'Share Your Opinion'
                    )}
              </h3>
              <p className="text-xs sm:text-xs text-white/80">
                {language === 'bn' ? 'হাজী মোঃ আনোয়ার হোসেন ভূঁইয়ার সেবাদল' : 'Direct Action Team of Haji Md. Anwar Hossain Bhuiyan'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submittedCode ? (
          /* Submission Success State */
          <div className="p-8 text-center">
            <div
              className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
                pick('bg-emerald-100 text-emerald-700', 'bg-indigo-100 text-indigo-700', 'bg-amber-100 text-amber-800')
              }`}
            >
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h4 className="text-xl font-bold text-neutral-900">
              {pick(
                bn ? 'আপনার অভিযোগ সাফল্যের সাথে গৃহীত হয়েছে!' : 'Report Successfully Submitted!',
                bn ? 'আপনার পরামর্শ সাফল্যের সাথে গৃহীত হয়েছে!' : 'Advice Successfully Submitted!',
                bn ? 'আপনার মতামত সাফল্যের সাথে গৃহীত হয়েছে!' : 'Opinion Successfully Submitted!'
              )}
            </h4>
            <p className="text-sm text-neutral-600 mt-2 max-w-md mx-auto">
              {pick(
                bn ? 'হাজী মোঃ আনোয়ার হোসেন ভূঁইয়ার টিম দ্রুত আপনার দেওয়া তথ্য যাচাই করে কার্যকরী পদক্ষেপ গ্রহণ করবে।' : 'Our civic response squad will inspect this site and begin necessary community work.',
                bn ? 'আপনার সুচিন্তিত পরামর্শের জন্য আন্তরিক ধন্যবাদ। হাজী মোঃ আনোয়ার হোসেন ভূঁইয়া ও তাঁর দল এটি গুরুত্বসহকারে বিবেচনা করবেন।' : 'Thank you for your valuable advice. We will review it carefully.',
                bn ? 'আপনার মতামতের জন্য আন্তরিক ধন্যবাদ। হাজী মোঃ আনোয়ার হোসেন ভূঁইয়া ও তাঁর দল এটি গুরুত্বসহকারে পড়বেন।' : 'Thank you for your opinion. We will read it carefully.'
              )}
            </p>

            <div className="mt-6 p-5 bg-neutral-50 rounded-2xl border border-neutral-200 max-w-sm mx-auto">
              <span className="text-xs text-neutral-500 font-medium block">
                {strings.trackingSuccessDesc}
              </span>
              <div className="flex items-center justify-center gap-3 mt-2">
                <span className="text-2xl font-extrabold text-neutral-900 font-mono-num tracking-wider">
                  {submittedCode}
                </span>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="p-2 rounded-lg bg-white border border-neutral-300 hover:bg-neutral-100 transition-colors text-neutral-700"
                  title={strings.copyCode}
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
              {copied && (
                <span className="text-xs text-emerald-600 font-semibold block mt-1">
                  {strings.copied}
                </span>
              )}
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `${bn ? 'ধামতী জনসেবা। আমার রেফারেন্স কোড' : 'Dhamti Jonoseba. My reference code'}: ${submittedCode}\n${SITE_URL}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-bold"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{bn ? 'হোয়াটসঅ্যাপে কোড রাখুন' : 'Keep code in WhatsApp'}</span>
              </a>
              <p className="text-xs text-neutral-600 mt-1.5">
                {bn ? 'হোয়াটসঅ্যাপ খুললে নিজের নম্বরটি বেছে নিয়ে পাঠান।' : 'In WhatsApp, choose your own number and send.'}
              </p>
            </div>

            <div className="mt-4 p-4 bg-amber-50 rounded-2xl border border-amber-300 max-w-sm mx-auto text-left">
              <p className="text-sm font-bold text-amber-950">
                {language === 'bn' ? 'কোডটি এখনই সংরক্ষণ করুন' : 'Save this code now'}
              </p>
              <p className="mt-1 text-xs text-amber-900 leading-relaxed">
                {language === 'bn'
                  ? 'স্ক্রিনশট নিন, কপি করুন বা কাগজে লিখে রাখুন। পরে "অবস্থা দেখুন" চেপে মোবাইল নম্বর ও এই কোড দিলেই অভিযোগের অবস্থা দেখতে পাবেন। কোড হারালে অফিসে ফোন করুন।'
                  : 'Take a screenshot, copy it or write it down. Later tap "Track", enter your mobile number and this code to see the status. If you lose it, call the office.'}
              </p>
            </div>

            <div className="mt-8 flex justify-center gap-3">
              <button
                type="button"
                onClick={handleResetAndClose}
                className="px-6 py-2.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-sm font-semibold transition-colors cursor-pointer"
              >
                {language === 'bn' ? 'সমাপ্ত করুন' : 'Done'}
              </button>
            </div>
          </div>
        ) : !typeChosen ? (
          /* আগে তিনটি অপশনের একটি বেছে নিন */
          <div className="p-4 sm:p-6 space-y-3 overflow-y-auto">
            {SUBMISSION_TYPES.map((t) => {
              const Icon = TYPE_STYLE[t].icon;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setSubmissionType(t);
                    setTypeChosen(true);
                  }}
                  className={`w-full flex items-center gap-4 p-5 rounded-2xl border-2 text-left cursor-pointer transition-colors ${TYPE_STYLE[t].card}`}
                >
                  <Icon className="w-8 h-8 shrink-0" />
                  <span>
                    <span className="block text-xl font-extrabold">{SUBMISSION_LABELS[t][language]}</span>
                    <span className="block text-sm mt-0.5">{TYPE_STYLE[t][language]}</span>
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          /* The Form */
          <form onSubmit={handleSubmit} className="p-4 sm:p-6 md:p-8 space-y-4 sm:space-y-5 flex-1 overflow-y-auto">
            <input
              type="text"
              name="hp_field"
              value={hpField}
              onChange={(e) => setHpField(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="absolute -left-[9999px] w-px h-px opacity-0"
            />
            
            {/* ধরন বদলানো: অভিযোগ / পরামর্শ / মতামত */}
            <div className="p-1 bg-neutral-100 rounded-xl border border-neutral-200 grid grid-cols-3 gap-1">
              {SUBMISSION_TYPES.map((t) => {
                const Icon = TYPE_STYLE[t].icon;
                return (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={submissionType === t}
                    onClick={() => setSubmissionType(t)}
                    className={`flex items-center justify-center gap-1.5 py-2.5 px-1 rounded-lg text-sm font-bold transition-all cursor-pointer ${
                      submissionType === t ? TYPE_STYLE[t].tab : 'text-neutral-600 hover:text-neutral-900'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{SUBMISSION_LABELS[t][language]}</span>
                  </button>
                );
              })}
            </div>

            {errorMsg && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-semibold">
                {errorMsg}
              </div>
            )}

            {!isShort && (
              <>
            {/* ১. আগে বিষয় বাছাই (ড্রপডাউন): এরপর বাকি ঘর */}
            <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-200">
              <label htmlFor="report-topic" className="block text-base font-bold text-emerald-950 mb-2">
                {pick(
                  bn ? '১. আপনার সমস্যাটি কী বিষয়ে?' : '1. What is your report about?',
                  bn ? '১. আপনার পরামর্শ কী বিষয়ে?' : '1. What is your advice about?',
                  bn ? '১. আপনার মতামত কী বিষয়ে?' : '1. What is your opinion about?'
                )} <span className="text-red-500">*</span>
              </label>
              <select
                id="report-topic"
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-3.5 text-lg font-semibold bg-white border-2 border-emerald-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
              >
                <option value="" disabled>
                  {language === 'bn' ? 'বিষয় বেছে নিন…' : 'Choose a topic…'}
                </option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {language === 'bn' ? c.nameBn : c.nameEn}
                  </option>
                ))}
              </select>
            </div>

              </>
            )}

            {/* ওয়ার্ড */}
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">
                  {isAdvice || isOpinion ? (bn ? 'সম্পর্কিত ওয়ার্ড / এলাকা' : 'Target Ward / Area') : strings.formWard}{' '}
                  <span className="text-red-500">*</span>
                </label>
                <select
                  required
                  value={ward}
                  onChange={(e) => setWard(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-neutral-50 border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white"
                >
                  <option value="" disabled>
                    {language === 'bn' ? 'ওয়ার্ড বেছে নিন…' : 'Choose your ward…'}
                  </option>
                  {areas.map((a) => (
                    <option key={a.wardNumber} value={a.wardNumber}>
                      {language === 'bn' ? a.wardNameBn : a.wardNameEn}
                    </option>
                  ))}
                </select>
              </div>

            </div>

            {!isShort && (
              <>
            {/* Title */}
            <div>
              <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">
                {pick(strings.formTitle, bn ? 'পরামর্শের বিষয় / শিরোনাম' : 'Advice Title', bn ? 'মতামতের বিষয় / শিরোনাম' : 'Opinion Title')}{' '}
                <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={pick(
                  bn ? 'যেমন: প্রধান সড়কে বিপজ্জনক গর্ত ও ড্রেন ভাঙা' : 'e.g. Broken drain slab and heavy road ditch',
                  bn ? 'যেমন: ধামতী বাজারে ডাস্টবিন বসানোর প্রস্তাব' : 'e.g. Waste bins in Dhamti Bazaar',
                  bn ? 'যেমন: ইউনিয়নের সেবা নিয়ে আমার ভাবনা' : 'e.g. My view on union services'
                )}
                className="w-full px-3.5 py-2.5 text-sm bg-neutral-50 border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white"
              />
            </div>

            {/* Specific Location or Context */}
            <div>
              <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">
                {isAdvice || isOpinion ? (bn ? 'সংশ্লিষ্ট সড়ক, মোড় বা এলাকা' : 'Relevant Location') : strings.formLocation}{' '}
                <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={specificLocation}
                onChange={(e) => setSpecificLocation(e.target.value)}
                placeholder={
                  isAdvice || isOpinion
                    ? bn ? 'যেমন: সমগ্র ইউনিয়ন / ধামতী বাজার' : 'e.g. Whole Union / Dhamti Bazaar'
                    : bn ? 'যেমন: শান্তিনগর প্রাথমিক স্কুলের সামনে' : 'e.g. In front of Shantinagar Primary School'
                }
                className="w-full px-3.5 py-2.5 text-sm bg-neutral-50 border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white"
              />
            </div>

              </>
            )}

            {/* Detailed Description */}
            <div>
              <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">
                {pick(strings.formDesc, bn ? 'আপনার পরামর্শ লিখুন' : 'Write your advice', bn ? 'আপনার মতামত লিখুন' : 'Write your opinion')}{' '}
                <span className="text-red-500">*</span>
              </label>
              <textarea
                required
                rows={isShort ? 8 : 3}
                maxLength={1000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={pick(
                  bn ? 'সমস্যার মাত্রা, দুর্ভোগ এবং দ্রুত কী করা প্রয়োজন তা বিস্তারিত লিখুন...' : 'Describe how this impacts residents and what action is required...',
                  bn ? 'আপনার পরামর্শ ও বাস্তবায়নের উপায় লিখুন...' : 'Your suggestion and how it helps...',
                  bn ? 'আপনার মতামত খোলাখুলি লিখুন...' : 'Write your opinion...'
                )}
                className="w-full px-3.5 py-2.5 text-sm bg-neutral-50 border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white"
              />
            </div>

            {!isShort && (
              <>
            {/* Urgency / Priority Selector (মতামতে লাগে না) */}
            <div className={isOpinion ? 'hidden' : ''}>
              <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">
                {isAdvice
                  ? language === 'bn'
                    ? 'প্রস্তাবনার গুরুত্ব / প্রভাবের পরিধি'
                    : 'Impact / Priority Level'
                  : strings.formUrgency}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  {
                    id: 'normal',
                    labelBn: isAdvice ? 'সাধারণ পরামর্শ' : 'স্বাভাবিক',
                    labelEn: isAdvice ? 'General Advice' : 'Normal',
                  },
                  {
                    id: 'high',
                    labelBn: isAdvice ? 'গুরুত্বপূর্ণ উন্নয়ন' : 'উচ্চ অগ্রাধিকার',
                    labelEn: isAdvice ? 'High Impact' : 'High Priority',
                  },
                  {
                    id: 'critical',
                    labelBn: isAdvice ? 'জরুরি সংস্কার' : 'জরুরি / বিপজ্জনক',
                    labelEn: isAdvice ? 'Urgent Reform' : 'Critical',
                  },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setUrgency(item.id as UrgencyLevel)}
                    className={`py-2 px-3 text-xs font-medium rounded-xl border text-center transition-all cursor-pointer ${
                      urgency === item.id
                        ? item.id === 'critical'
                          ? 'bg-red-50 border-red-500 text-red-700 font-bold'
                          : isAdvice
                          ? 'bg-indigo-50 border-indigo-600 text-indigo-900 font-bold'
                          : 'bg-emerald-50 border-emerald-600 text-emerald-800 font-bold'
                        : 'bg-neutral-50 border-neutral-200 text-neutral-600 hover:bg-neutral-100'
                    }`}
                  >
                    {language === 'bn' ? item.labelBn : item.labelEn}
                  </button>
                ))}
              </div>
            </div>

              </>
            )}

            {/* যোগাযোগ: নম্বর + জমার পর পাওয়া রেফারেন্স কোড (লগইন/SMS কোড নেই) */}
            <div className="pt-3 border-t border-neutral-200/80 space-y-3">
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950">
                <Lock className="w-5 h-5 mt-0.5 shrink-0 text-emerald-700" aria-hidden="true" />
                <p className="text-sm leading-relaxed">
                  {language === 'bn'
                    ? 'নাম ও নম্বর শুধু অ্যাডমিন দেখবেন, ওয়েবসাইটে অন্য কেউ দেখতে পাবে না। জমা দেওয়ার পর একটি রেফারেন্স কোড পাবেন; এই নম্বর আর সেই কোড দিয়ে পরে অভিযোগের অবস্থা দেখতে পারবেন। কোনো লগইন বা SMS কোড লাগবে না।'
                    : 'Only the admin sees your name and number. After submitting you get a reference code; with this number and that code you can later check progress. No login or SMS code.'}
                </p>
              </div>

              {!isAnonymous && (
                <div className="space-y-3">
                  <div>
                    <label htmlFor="report-phone" className="flex items-center gap-1.5 text-sm font-bold text-neutral-800 mb-1">
                      <Smartphone className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                      {language === 'bn' ? 'আপনার মোবাইল নম্বর' : 'Your mobile number'}{' '}
                      <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="report-phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={language === 'bn' ? '০১৭XXXXXXXX' : '017XXXXXXXX'}
                      className="w-full px-4 py-3 text-lg tracking-wide bg-neutral-50 border-2 border-neutral-300 rounded-xl focus:outline-none focus:border-emerald-600 focus:bg-white"
                    />
                    <p className="text-xs text-neutral-500 mt-1">
                      {language === 'bn'
                        ? 'প্রয়োজনে আমরা এই নম্বরে ফোন করে সমস্যাটি জেনে নেব। প্রবাসী হলে দেশের কোডসহ লিখুন (যেমন +966...)।'
                        : 'We may call this number to understand the issue. Abroad? Include the country code (e.g. +966...).'}
                    </p>
                  </div>
                  <div>
                    <label htmlFor="report-name" className="block text-sm font-medium text-neutral-700 mb-1">
                      {strings.formFullName} <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="report-name"
                      type="text"
                      autoComplete="name"
                      required
                      value={citizenName}
                      onChange={(e) => setCitizenName(e.target.value)}
                      placeholder={language === 'bn' ? 'আপনার নাম' : 'Your Name'}
                      className="w-full px-4 py-3 text-base bg-neutral-50 border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* গোপনীয়তা সম্মতি */}
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-1 w-6 h-6 shrink-0 accent-emerald-700"
                />
                <span className="text-sm sm:text-base text-neutral-800 leading-relaxed">
                  {language === 'bn'
                    ? 'আমি আমার নাম, মোবাইল নম্বর ও অভিযোগের তথ্য এই কাজে ব্যবহারের জন্য সম্মতি দিচ্ছি। তথ্য সুরক্ষিত থাকবে এবং কখনো প্রকাশ করা হবে না।'
                    : 'I consent to my name, mobile number and report details being used for this purpose. The data is kept protected and never published.'}
                </span>
              </label>
              <button
                type="button"
                onClick={onOpenPrivacy}
                className="mt-2 ml-9 text-sm font-bold text-emerald-800 underline underline-offset-2 cursor-pointer"
              >
                {language === 'bn' ? 'গোপনীয়তা নীতি পড়ুন' : 'Read the privacy policy'}
              </button>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-neutral-100">
              <button
                type="button"
                onClick={handleResetAndClose}
                className="px-5 py-2.5 text-sm font-semibold text-neutral-600 hover:text-neutral-800 hover:bg-neutral-100 rounded-xl transition-colors cursor-pointer"
              >
                {strings.cancel}
              </button>
              <button
                type="submit"
                disabled={isSubmitting || !consent}
                className={`px-6 py-3 text-base font-bold text-white active:scale-95 rounded-xl shadow-sm transition-all cursor-pointer disabled:opacity-60 ${
                  pick('bg-emerald-700 hover:bg-emerald-800', 'bg-indigo-700 hover:bg-indigo-800', 'bg-amber-700 hover:bg-amber-800')
                }`}
              >
                {isSubmitting
                  ? bn ? 'জমা হচ্ছে...' : 'Submitting...'
                  : pick(strings.submitNow, bn ? 'পরামর্শ দাখিল করুন' : 'Submit Advice', bn ? 'মতামত দাখিল করুন' : 'Submit Opinion')}
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
};
