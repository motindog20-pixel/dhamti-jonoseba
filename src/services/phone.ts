/**
 * মোবাইল নম্বর স্বাভাবিকীকরণ: বাংলাদেশি, আর প্রবাসীদের জন্য দেশের কোডসহ বিদেশি (ব্রাউজার ও সার্ভার দুই জায়গাতেই ব্যবহার হয়)।
 * বিদেশি: শুরুতে + বা 00 ও দেশের কোড থাকতেই হবে (যেমন +966501234567), ফেরত "+..." রূপে।
 * দেশি নম্বরের রূপ বদলানো যাবে না (ডাটাবেসের খোঁজার সূচক এর ওপর)।
 * কোনো OTP/কোড যাচাই নেই, শুধু নম্বরটি দেখতে সঠিক কিনা দেখা হয়।
 *
 * গ্রহণযোগ্য রূপ: 01613394074, ০১৬১৩-৩৯৪০৭৪, +880 1613 394074, 8801613394074, 1613394074
 */
const BN_DIGITS = '০১২৩৪৫৬৭৮৯';

export function toAsciiDigits(input: string): string {
  return input.replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));
}

/** দেশি হলে "01XXXXXXXXX", বিদেশি হলে "+<দেশের কোড><নম্বর>", ভুল হলে null */
export function normalizeMobile(input: string): string | null {
  if (typeof input !== 'string') return null;
  let d = toAsciiDigits(input).replace(/[^\d+]/g, '');
  if (d.startsWith('00')) d = '+' + d.slice(2);
  // বিদেশি নম্বর (880 বাংলাদেশের কোড, সেটা নিচে দেশি হিসেবে যাচাই হয়)
  if (d.startsWith('+') && !d.startsWith('+880') && !d.startsWith('+0')) {
    return /^\+[1-9]\d{7,14}$/.test(d) ? d : null;
  }
  if (d.startsWith('+')) d = d.slice(1);
  if (d.startsWith('880')) d = '0' + d.slice(3);
  else if (/^1[3-9]\d{8}$/.test(d)) d = '0' + d; // শুরুর ০ ভুলে বাদ পড়লে
  return /^01[3-9]\d{8}$/.test(d) ? d : null;
}

/** দেখানোর জন্য: 01613-394074 */
export function formatBdMobile(normalized: string): string {
  if (normalized.startsWith('+')) return normalized;
  return normalized.length === 11 ? `${normalized.slice(0, 5)}-${normalized.slice(5)}` : normalized;
}
