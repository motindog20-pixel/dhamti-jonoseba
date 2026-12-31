// সোশ্যাল মিডিয়ার লিংক। অ্যাডমিন "পেজের তথ্য" ট্যাব থেকে বদলাতে পারেন; ফাঁকা থাকলে বাটন দেখায় না।
// (এই ডিফল্ট server/app.ts-এও আছে; দুই জায়গায় মিলিয়ে রাখুন)
export interface SocialLinks {
  facebook: string;
  facebookProfile: string;
}

export const DEFAULT_SOCIAL: SocialLinks = {
  facebook: 'https://www.facebook.com/share/1EUFdYH3Ho/',
  facebookProfile: 'https://www.facebook.com/share/158JBaZ8YxY/',
};

export const SOCIAL_ITEMS: { id: keyof SocialLinks; bn: string; en: string }[] = [
  { id: 'facebook', bn: 'ফেসবুক পেজ', en: 'Facebook Page' },
  { id: 'facebookProfile', bn: 'ফেসবুক আইডি', en: 'Facebook ID' },
];
