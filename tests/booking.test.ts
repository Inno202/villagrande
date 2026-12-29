import test from 'node:test';
import assert from 'node:assert/strict';
import { addDays, bookingMessage, contactMessage, mailUrl, nights, rand, reference, roomGap, total, validateContact, validateGuest, validateStay, whatsappUrl } from '../src/lib/booking.ts';
import { rooms } from '../src/data/rooms.ts';

const today = '2027-01-01';
const stay = { checkIn: '2027-01-30', checkOut: '2027-02-02', guests: 2 };
const guest = { name: 'Lerato', phone: '082 123 4567', email: '', arrival: 'around 15:00', breakfast: false, note: '' };
const two = [{ slug: 'a', name: 'Room A', rate: 1900, sleeps: 2 }, { slug: 'b', name: 'Room B', rate: 1500, sleeps: 2 }];

test('every room has a sensible rate and sleeps someone', () => rooms.forEach((r) => assert.ok(r.rate >= 500 && Number.isInteger(r.rate) && r.sleeps > 0, r.name)));
test('nights cross month and year ends', () => { assert.equal(nights('2027-01-30', '2027-02-02'), 3); assert.equal(addDays('2026-12-31', 1), '2027-01-01'); });
test('total is every room for every night', () => assert.equal(total(two, 3), 10200));
test('rand groups thousands', () => { assert.equal(rand(1900), 'R1\u00a0900'); assert.equal(rand(950), 'R950'); assert.equal(rand(1234567), 'R1\u00a0234\u00a0567'); });
test('stay rules', () => {
  assert.deepEqual(validateStay(stay, today), {});
  assert.deepEqual(validateStay(stay, stay.checkIn), {});
  assert.ok(validateStay(stay, '2027-01-31').checkIn);
  assert.ok(validateStay({ ...stay, checkOut: stay.checkIn }, today).checkOut);
  assert.ok(validateStay({ ...stay, checkOut: '2027-03-15' }, today).checkOut);
  assert.deepEqual(Object.keys(validateStay({ ...stay, checkIn: '', checkOut: 'x' }, today)), ['checkIn', 'checkOut']);
});
test('rooms must fit the guests', () => {
  assert.match(roomGap([], 2), /Add a room/);
  assert.equal(roomGap(two.slice(0, 1), 2), '');
  assert.match(roomGap(two.slice(0, 1), 3), /Add another room/);
  assert.equal(roomGap(two, 4), '');
});
test('guest details', () => {
  assert.deepEqual(validateGuest(guest), {});
  assert.deepEqual(Object.keys(validateGuest({ ...guest, name: ' ', phone: '12', email: 'x@' })), ['name', 'phone', 'email']);
  assert.ok(validateGuest({ ...guest, phone: 'call me 0821234567' }).phone);
});
test('contact accepts a phone or an email', () => {
  const c = { topic: 'Complaint', name: 'A', reply: 'a@b.co', message: 'Cold water' };
  assert.deepEqual(validateContact(c), {});
  assert.deepEqual(validateContact({ ...c, reply: '+27 82 123 4567' }), {});
  assert.deepEqual(Object.keys(validateContact({ ...c, name: '', reply: 'no', message: '' })), ['name', 'reply', 'message']);
  assert.match(contactMessage(c), /^COMPLAINT[\s\S]*Cold water[\s\S]*a@b\.co/);
});
test('booking message carries every detail and the right sums', () => {
  const ref = reference(stay.checkIn, new Uint8Array([0, 30, 31, 255]));
  assert.match(ref, /^VG-0130-[A-Z2-9]{4}$/);
  const m = bookingMessage(ref, { ...stay, guests: 4 }, two, { ...guest, breakfast: true, note: 'Late' }).replace(/\u00a0/g, ' ');
  for (const s of [ref, '3 nights, 4 guests', 'Room A: R1 900 x 3 = R5 700', 'Breakfast: R160 x 4 guests x 3 nights = R1 920', 'Total: R12 120', 'Lerato', '082 123 4567', 'around 15:00', 'Late']) assert.ok(m.includes(s), s);
});
test('breakfast is left out unless asked for', () => {
  const m = bookingMessage('X', stay, two, guest).replace(/\u00a0/g, ' ');
  assert.ok(m.includes('Total: R10 200') && !m.includes('Breakfast'));
});
test('links survive special characters', () => {
  const t = 'Tea & coffee? #1 +2';
  assert.equal(new URL(whatsappUrl('27', t)).searchParams.get('text'), t);
  assert.ok(mailUrl('a@b.co', 'Hi', t).includes('Tea%20%26%20coffee%3F%20%231%20%2B2'));
});
