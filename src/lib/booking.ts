export interface BookableRoom { slug: string; name: string; rate: number; sleeps: number }
export interface Stay { checkIn: string; checkOut: string; guests: number }
export interface Guest { name: string; phone: string; email: string; arrival: string; breakfast: boolean; note: string }
export interface ContactNote { topic: string; name: string; reply: string; message: string }
export type Errors<T> = Partial<Record<keyof T, string>>;

export const MAX_NIGHTS = 30;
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
  return new Intl.DateTimeFormat('en-ZA', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(y, m - 1, d));
}
/** R1 900, with a space that never breaks across lines. */
export const rand = (n: number) => `R${String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0')}`;
export const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export function validateStay(s: Stay, today: string): Errors<Stay> {
  const e: Errors<Stay> = {};
  if (!ISO.test(s.checkIn)) e.checkIn = 'Choose the day you arrive.';
  else if (s.checkIn < today) e.checkIn = 'This date has passed. Choose today or later.';
  if (!ISO.test(s.checkOut)) e.checkOut = 'Choose the day you leave.';
  else if (!e.checkIn && nights(s.checkIn, s.checkOut) < 1) e.checkOut = 'Choose a day after your check-in.';
  else if (!e.checkIn && nights(s.checkIn, s.checkOut) > MAX_NIGHTS) e.checkOut = `For stays over ${MAX_NIGHTS} nights, please contact us.`;
  return e;
}
/** Breakfast, per person for each morning of the stay. */
export const BREAKFAST = 160;
export const breakfastCost = (guests: number, n: number) => BREAKFAST * guests * n;
export const total = (rooms: BookableRoom[], n: number, breakfastGuests = 0) =>
  rooms.reduce((sum, r) => sum + r.rate * n, 0) + breakfastCost(breakfastGuests, n);

/** What still stops this choice of rooms from being booked, or an empty string. */
export function roomGap(rooms: BookableRoom[], guests: number) {
  if (!rooms.length) return 'Add a room to continue.';
  const beds = rooms.reduce((sum, r) => sum + r.sleeps, 0);
  return beds < guests ? `Your choice sleeps ${beds}. Add another room for ${count(guests, 'guest')}.` : '';
}
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const isPhone = (v: string) => /^\+?[\d\s()-]+$/.test(v.trim()) && v.replace(/\D/g, '').length >= 9 && v.replace(/\D/g, '').length <= 15;

export function validateGuest(g: Guest): Errors<Guest> {
  const e: Errors<Guest> = {};
  if (!g.name.trim()) e.name = 'Add the name for the booking.';
  if (!isPhone(g.phone)) e.phone = 'Add a phone number we can reach you on.';
  if (g.email.trim() && !EMAIL.test(g.email.trim())) e.email = 'Check this email address, for example name@example.com.';
  return e;
}
export function validateContact(c: ContactNote): Errors<ContactNote> {
  const e: Errors<ContactNote> = {};
  if (!c.name.trim()) e.name = 'Add your name.';
  if (!isPhone(c.reply) && !EMAIL.test(c.reply.trim())) e.reply = 'Add a phone number or email so we can reply.';
  if (!c.message.trim()) e.message = 'Write your message.';
  return e;
}

/** Short reference such as VG-0210-K7QM. Letters and digits that look alike are left out. */
export function reference(checkIn: string, random: Uint8Array) {
  const set = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  return `VG-${checkIn.slice(5).replace('-', '')}-${[...random.slice(0, 4)].map((b) => set[b % set.length]).join('')}`;
}
export function bookingMessage(ref: string, stay: Stay, rooms: BookableRoom[], g: Guest) {
  const n = nights(stay.checkIn, stay.checkOut);
  return [
    `BOOKING REQUEST ${ref}`, '',
    `Check in: ${readableDate(stay.checkIn)}, ${g.arrival}`,
    `Check out: ${readableDate(stay.checkOut)}`,
    `Stay: ${count(n, 'night')}, ${count(stay.guests, 'guest')}`, '',
    ...rooms.map((r) => `${r.name}: ${rand(r.rate)} x ${n} = ${rand(r.rate * n)}`),
    ...(g.breakfast ? [`Breakfast: ${rand(BREAKFAST)} x ${count(stay.guests, 'guest')} x ${count(n, 'night')} = ${rand(breakfastCost(stay.guests, n))}`] : []),
    `Total: ${rand(total(rooms, n, g.breakfast ? stay.guests : 0))}`, '',
    `Name: ${g.name.trim()}`, `Phone: ${g.phone.trim()}`,
    ...(g.email.trim() ? [`Email: ${g.email.trim()}`] : []),
    ...(g.note.trim() ? ['', g.note.trim()] : []),
  ].join('\n');
}
export const contactMessage = (c: ContactNote) => [c.topic.toUpperCase(), '', c.message.trim(), '', `From: ${c.name.trim()}`, `Reply to: ${c.reply.trim()}`].join('\n');

export const whatsappUrl = (phone: string, text: string) => `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
export const mailUrl = (email: string, subject: string, text: string) =>
  `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text.replace(/\n/g, '\r\n'))}`;
