export interface Enquiry {
  name: string;
  checkIn: string;
  checkOut: string;
  guests: string;
  room: string;
  message: string;
}

export type EnquiryErrors = Partial<Record<keyof Enquiry, string>>;

const ISO = /^\d{4}-\d{2}-\d{2}$/;

/** Date in the visitor's own time zone as YYYY-MM-DD (toISOString would use UTC and can be a day out). */
export function isoDate(d: Date) {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function addDays(iso: string, days: number) {
  const [y, m, d] = iso.split('-').map(Number);
  return isoDate(new Date(y, m - 1, d + days));
}

export function nights(checkIn: string, checkOut: string) {
  if (!ISO.test(checkIn) || !ISO.test(checkOut)) return 0;
  return Math.round((Date.parse(checkOut) - Date.parse(checkIn)) / 86_400_000);
}

export function readableDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Intl.DateTimeFormat('en-ZA', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(y, m - 1, d));
}

export function validate(e: Enquiry, today: string): EnquiryErrors {
  const errors: EnquiryErrors = {};
  if (!e.name.trim()) errors.name = 'Add your name so we know who to reply to.';
  if (!ISO.test(e.checkIn)) errors.checkIn = 'Choose the day you arrive.';
  else if (e.checkIn < today) errors.checkIn = 'This date has passed. Choose today or later.';
  if (!ISO.test(e.checkOut)) errors.checkOut = 'Choose the day you leave.';
  else if (ISO.test(e.checkIn) && nights(e.checkIn, e.checkOut) < 1) errors.checkOut = 'Choose a day after your check-in.';
  return errors;
}

export function composeMessage(e: Enquiry) {
  const n = nights(e.checkIn, e.checkOut);
  return [
    'Hello Villa Grande, I would like to book a stay.',
    '',
    `Name: ${e.name.trim()}`,
    `Check in: ${readableDate(e.checkIn)}`,
    `Check out: ${readableDate(e.checkOut)} (${n} ${n === 1 ? 'night' : 'nights'})`,
    `Guests: ${e.guests}`,
    `Room: ${e.room}`,
    ...(e.message.trim() ? ['', e.message.trim()] : []),
  ].join('\n');
}

export const whatsappUrl = (phone: string, text: string) => `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
export const mailUrl = (email: string, subject: string, text: string) =>
  `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text.replace(/\n/g, '\r\n'))}`;
