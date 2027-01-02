import React, { useRef, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { api } from '../services/api';
import { prepareProfilePhoto } from '../services/photo';
import { parseVideoUrl, SiteVideo, VIDEO_CATEGORIES, VideoCategory } from '../services/video';

interface Props {
  videos: SiteVideo[];
  onChange: (videos: SiteVideo[]) => void;
}

const field = 'w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-base';

export const AdminVideosPanel: React.FC<Props> = ({ videos, onChange }) => {
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<VideoCategory>('campaign');
  const [thumb, setThumb] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmId, setConfirmId] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const info = parseVideoUrl(url);

  const pickThumb = async (file?: File) => {
    if (!file) return;
    try {
      setThumb(await prepareProfilePhoto(file, 720, 90 * 1024));
      setMsg(null);
    } catch {
      setThumb('');
      setMsg({ ok: false, text: 'ছবিটি নেওয়া যায়নি। অন্য JPG বা PNG ছবি দিন।' });
    }
  };

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setMsg(null);
    try {
      onChange(await api.addVideo({ url: url.trim(), title: title.trim(), category, thumb: thumb || undefined }));
      setUrl('');
      setTitle('');
      setThumb('');
      if (fileRef.current) fileRef.current.value = '';
      setMsg({ ok: true, text: 'ভিডিও যোগ হয়েছে। সবার পর্দায় আসতে ১-২ মিনিট লাগতে পারে।' });
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : 'ভিডিও যোগ করা যায়নি।' });
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: string) => {
    if (confirmId !== id) {
      setConfirmId(id);
      return;
    }
    try {
      onChange(await api.deleteVideo(id));
      setMsg({ ok: true, text: 'ভিডিওটি মোছা হয়েছে।' });
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : 'মোছা যায়নি।' });
    } finally {
      setConfirmId('');
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-3.5 sm:p-6 space-y-5 pb-16">
      <form onSubmit={add} className="space-y-3 bg-neutral-50 border border-neutral-200 rounded-2xl p-3.5 max-w-xl">
        <h3 className="font-bold text-lg text-emerald-950">নতুন ভিডিও যোগ করুন</h3>
        <label className="block text-sm font-semibold">
          ১. ভিডিওর লিংক (ফেসবুক বা ইউটিউব)
          <input className={field} type="url" inputMode="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://..." required />
        </label>
        {url.trim() && (
          <p className={`text-sm font-semibold ${info?.embed ? 'text-emerald-800' : 'text-amber-800'}`}>
            {!info
              ? 'এটি ফেসবুক বা ইউটিউবের লিংক মনে হচ্ছে না।'
              : info.embed
                ? '✓ সাইটের ভেতরেই চলবে।'
                : 'এই ছোট লিংকে চাপ দিলে ভিডিওটি ফেসবুকে খুলবে। সাইটের ভেতরে চালাতে ব্রাউজারে ভিডিওটি খুলে ঠিকানার পুরো লিংক (যাতে /videos/ বা /reel/ আছে) দিন।'}
          </p>
        )}
        <label className="block text-sm font-semibold">
          ২. শিরোনাম
          <input className={field} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} required />
        </label>
        <label className="block text-sm font-semibold">
          ৩. কোন ভাগে
          <select className={field} value={category} onChange={(e) => setCategory(e.target.value as VideoCategory)}>
            {VIDEO_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.bn}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-semibold">
          ৪. ভিডিওর ছবি (না দিলেও চলবে; ফেসবুক ভিডিওতে দিলে সুন্দর দেখায়)
          <input ref={fileRef} className={field} type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => pickThumb(e.target.files?.[0])} />
        </label>
        {thumb && <img src={thumb} alt="" className="w-48 rounded-lg border" />}
        <button type="submit" disabled={busy} className="flex items-center justify-center gap-2 w-full rounded-xl bg-emerald-800 text-white font-bold text-base py-3 disabled:opacity-60 cursor-pointer">
          <Plus className="w-4 h-4" />
          {busy ? 'অপেক্ষা করুন…' : 'ভিডিও যোগ করুন'}
        </button>
        {msg && (
          <p role="status" className={`text-sm font-semibold ${msg.ok ? 'text-emerald-800' : 'text-red-700'}`}>
            {msg.text}
          </p>
        )}
      </form>

      <div className="space-y-2 max-w-xl">
        <h3 className="font-bold text-base">যোগ করা ভিডিও ({videos.length.toLocaleString('bn-BD')})</h3>
        {videos.map((v) => (
          <div key={v.id} className="flex items-center justify-between gap-2 border border-neutral-200 rounded-xl p-3 bg-white">
            <div className="min-w-0">
              <p className="font-semibold text-sm break-words">{v.title}</p>
              <a href={v.url} target="_blank" rel="noopener noreferrer" className="text-xs text-emerald-800 underline">
                {VIDEO_CATEGORIES.find((c) => c.id === v.category)?.bn} · লিংক দেখুন
              </a>
            </div>
            <button type="button" onClick={() => remove(v.id)} className="shrink-0 flex items-center gap-1 rounded-lg border border-red-200 text-red-700 text-sm font-semibold px-3 py-2 cursor-pointer">
              <Trash2 className="w-4 h-4" />
              {confirmId === v.id ? 'নিশ্চিত?' : 'মুছুন'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
