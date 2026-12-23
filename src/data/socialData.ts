// সোশ্যাল মিডিয়ার লিংক। অ্যাডমিন "পেজের তথ্য" ট্যাব থেকে বদলাতে পারেন; ফাঁকা থাকলে বাটন দেখায় না।
// (এই ডিফল্ট server/app.ts-এও আছে; দুই জায়গায় মিলিয়ে রাখুন)
export interface SocialLinks {
  facebook: string;
  tiktok: string;
}

export const DEFAULT_SOCIAL: SocialLinks = {
  facebook: 'https://www.facebook.com/share/1EUFdYH3Ho/',
  tiktok: 'https://www.tiktok.com/@.anwar.bhuiyan',
};

export const SOCIAL_ITEMS: { id: keyof SocialLinks; bn: string; en: string }[] = [
  { id: 'facebook', bn: 'ফেসবুক পেজ', en: 'Facebook Page' },
  { id: 'tiktok', bn: 'টিকটক', en: 'TikTok' },
];
