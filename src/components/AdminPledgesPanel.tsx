import React, { useState } from 'react';
import { Award, Pencil, Plus, Trash2 } from 'lucide-react';
import { Language, ManifestoItem } from '../types';
import { INITIAL_AREAS } from '../data/mockData';

interface AdminPledgesPanelProps {
  language: Language;
  items: ManifestoItem[];
  onAdd: (item: ManifestoItem) => Promise<void>;
  onUpdate: (item: ManifestoItem) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

const toBn = (n: number) => n.toLocaleString('bn-BD');
const wardLabel = (id: string) => `ওয়ার্ড নং ${toBn(parseInt(id.replace('ward-', ''), 10) || 0)}`;
const SCOPES = ['union', ...INITIAL_AREAS.map((a) => a.wardNumber)];

const clean = (v: string, max: number) =>
  v
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .trim()
    .slice(0, max);

/**
 * অঙ্গীকার যোগ/সম্পাদনা: শুধু তিনটা জিনিস। পরিধি (পুরো ইউনিয়ন বা একটি ওয়ার্ড), বোল্ড শিরোনাম, বিস্তারিত।
 * অগ্রগতি/শতাংশ নেই: নির্বাচিত হওয়ার আগে সেটা দেখানো হয় না।
 */
export const AdminPledgesPanel: React.FC<AdminPledgesPanelProps> = ({ language, items, onAdd, onUpdate, onDelete }) => {
  const [editingId, setEditingId] = useState<string | null>(null); // null = নতুন
  const [scope, setScope] = useState('union');
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const reset = () => {
    setEditingId(null);
    setTitle('');
    setDetails('');
    // পরিধি আগেরটাই থাকে, যাতে একই ওয়ার্ডের পরপর কয়েকটা সহজে যোগ করা যায়
  };

  const startEdit = (item: ManifestoItem) => {
    setEditingId(item.id);
    setScope(item.scope && SCOPES.includes(item.scope) ? item.scope : 'union');
    setTitle(item.titleBn);
    setDetails(item.descriptionBn);
    setMsg(null);
    window.scrollTo?.({ top: 0, behavior: 'smooth' });
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    const t = clean(title, 150);
    const d = clean(details, 1500);
    if (!t) {
      setMsg({ ok: false, text: 'শিরোনাম লিখুন।' });
      return;
    }
    setSaving(true);
    setMsg(null);
    try {
      const existing = editingId ? items.find((m) => m.id === editingId) : undefined;
      const base: ManifestoItem = existing ?? {
        id: `man-${Date.now()}`,
        scope: 'union',
        titleBn: '',
        titleEn: '',
        category: 'roads_infrastructure',
        summaryBn: '',
        summaryEn: '',
        descriptionBn: '',
        descriptionEn: '',
        progressPercentage: 0,
        status: 'planned',
        targetYear: '',
        budgetOrScope: '',
        milestones: [],
        lastUpdated: new Date().toISOString().slice(0, 10),
      };
      const item: ManifestoItem = {
        ...base,
        scope,
        titleBn: t,
        titleEn: t,
        descriptionBn: d,
        descriptionEn: d,
        lastUpdated: new Date().toISOString().slice(0, 10),
      };
      if (existing) await onUpdate(item);
      else await onAdd(item);
      setMsg({ ok: true, text: existing ? 'পরিবর্তন সংরক্ষিত হয়েছে।' : 'নতুন অঙ্গীকার যোগ হয়েছে। সাইটে এখনই দেখা যাবে।' });
      reset();
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error && err.message ? err.message : 'সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।' });
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    setConfirmDeleteId(null);
    setMsg(null);
    try {
      await onDelete(id);
      if (editingId === id) reset();
      setMsg({ ok: true, text: 'অঙ্গীকারটি মুছে ফেলা হয়েছে।' });
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error && err.message ? err.message : 'মোছা যায়নি। আবার চেষ্টা করুন।' });
    }
  };

  const sorted = [...items].sort((a, b) => a.id.localeCompare(b.id));
  const groups = SCOPES.map((sc) => ({
    scope: sc,
    label: sc === 'union' ? 'পুরো ধামতী ইউনিয়ন' : wardLabel(sc),
    list: sorted.filter((m) => (SCOPES.includes(m.scope) ? m.scope : 'union') === sc),
  }));

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-3xl">
      <div>
        <h3 className="text-lg font-bold text-neutral-900 flex items-center gap-2">
          <Award className="w-5 h-5 text-emerald-700" aria-hidden="true" />
          <span>{language === 'bn' ? 'আমাদের অঙ্গীকার' : 'Our Pledge'}</span>
        </h3>
        <p className="mt-1 text-sm text-neutral-600 leading-relaxed">
          প্রতিটি অঙ্গীকারে একটা <b>শিরোনাম</b> (সাইটে বোল্ড দেখাবে) আর <b>বিস্তারিত</b> লিখুন। একাধিক ওয়ার্ডের বিষয় হলে
          "পুরো ধামতী ইউনিয়ন" বেছে নিন।
        </p>
      </div>

      <form onSubmit={save} className="bg-neutral-50 p-4 sm:p-5 rounded-2xl border border-neutral-200 space-y-3.5">
        <h4 className="text-sm font-bold text-neutral-900 flex items-center gap-2">
          {editingId ? <Pencil className="w-4 h-4 text-amber-600" aria-hidden="true" /> : <Plus className="w-4 h-4 text-emerald-700" aria-hidden="true" />}
          <span>{editingId ? 'অঙ্গীকার সম্পাদনা' : 'নতুন অঙ্গীকার যোগ করুন'}</span>
        </h4>

        <div>
          <label htmlFor="pledge-scope" className="block text-xs font-bold text-neutral-700 mb-1">
            কোথাকার অঙ্গীকার?
          </label>
          <select
            id="pledge-scope"
            value={scope}
            onChange={(e) => setScope(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            {SCOPES.map((sc) => (
              <option key={sc} value={sc}>
                {sc === 'union' ? 'পুরো ধামতী ইউনিয়ন (সব বা একাধিক ওয়ার্ড)' : wardLabel(sc)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="pledge-title" className="block text-xs font-bold text-neutral-700 mb-1">
            শিরোনাম (বোল্ড দেখাবে)
          </label>
          <input
            id="pledge-title"
            type="text"
            value={title}
            maxLength={150}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="যেমন: মাদকমুক্ত ধামতী গড়ব"
            className="w-full px-3.5 py-2.5 text-sm font-bold bg-white border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>

        <div>
          <label htmlFor="pledge-details" className="block text-xs font-bold text-neutral-700 mb-1">
            বিস্তারিত (ঐচ্ছিক)
          </label>
          <textarea
            id="pledge-details"
            value={details}
            maxLength={1500}
            rows={5}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="কী করা হবে, কীভাবে করা হবে, এক-দুই কথায় লিখুন।"
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>

        {msg && (
          <div
            role="status"
            className={`text-xs font-bold px-3 py-2 rounded-lg border ${
              msg.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-700'
            }`}
          >
            {msg.text}
          </div>
        )}

        <div className="flex flex-wrap justify-end gap-2">
          {editingId && (
            <button
              type="button"
              onClick={() => {
                reset();
                setMsg(null);
              }}
              className="px-5 py-3 rounded-xl text-sm font-bold bg-white border border-neutral-300 text-neutral-700 cursor-pointer"
            >
              বাতিল
            </button>
          )}
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 bg-emerald-700 hover:bg-emerald-800 disabled:bg-neutral-400 text-white rounded-xl text-sm font-bold shadow-sm cursor-pointer"
          >
            {saving ? 'সংরক্ষণ হচ্ছে…' : editingId ? 'পরিবর্তন সংরক্ষণ করুন' : 'অঙ্গীকার যোগ করুন'}
          </button>
        </div>
      </form>

      <div className="space-y-5">
        {items.length === 0 && (
          <p className="text-sm text-neutral-500">এখনো কোনো অঙ্গীকার নেই। সাইটে "আমাদের অঙ্গীকার শীঘ্রই আসছে" দেখাচ্ছে।</p>
        )}
        {groups
          .filter((g) => g.list.length > 0)
          .map((g) => (
            <div key={g.scope}>
              <h4 className="text-sm font-extrabold text-emerald-900 mb-2">
                {g.label} ({toBn(g.list.length)})
              </h4>
              <ul className="space-y-2">
                {g.list.map((item) => (
                  <li key={item.id} className="rounded-xl bg-white border border-neutral-200 p-3.5">
                    <p className="font-bold text-neutral-900 text-sm leading-snug">{item.titleBn}</p>
                    {item.descriptionBn && (
                      <p className="mt-1 text-xs text-neutral-600 leading-relaxed line-clamp-3 whitespace-pre-line">{item.descriptionBn}</p>
                    )}
                    <div className="mt-2.5 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => startEdit(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold bg-neutral-100 hover:bg-neutral-200 text-neutral-800 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>সম্পাদনা</span>
                      </button>
                      {confirmDeleteId === item.id ? (
                        <>
                          <button
                            type="button"
                            onClick={() => remove(item.id)}
                            className="px-3 py-2 rounded-lg text-xs font-bold bg-red-600 text-white cursor-pointer"
                          >
                            হ্যাঁ, মুছুন
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-3 py-2 rounded-lg text-xs font-bold bg-white border border-neutral-300 text-neutral-700 cursor-pointer"
                          >
                            না
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold text-red-700 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>মুছুন</span>
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
      </div>
    </div>
  );
};
