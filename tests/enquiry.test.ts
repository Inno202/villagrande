import test from 'node:test';
import assert from 'node:assert/strict';
import { addDays, composeMessage, mailUrl, nights, validate, whatsappUrl } from '../src/lib/enquiry.ts';

const ok = { name: 'Lerato', checkIn: '2027-01-30', checkOut: '2027-02-02', guests: '2', room: 'The Noir Room', message: '' };

test('counts nights across a month end', () => assert.equal(nights(ok.checkIn, ok.checkOut), 3));
test('adds days across a year end', () => assert.equal(addDays('2026-12-31', 1), '2027-01-01'));
test('accepts a complete enquiry', () => assert.deepEqual(validate(ok, '2027-01-01'), {}));
test('accepts arrival today', () => assert.deepEqual(validate(ok, ok.checkIn), {}));
test('refuses missing name and dates', () =>
  assert.deepEqual(Object.keys(validate({ ...ok, name: '  ', checkIn: '', checkOut: '' }, '2027-01-01')), ['name', 'checkIn', 'checkOut']));
test('refuses a past check-in', () => assert.ok(validate(ok, '2027-01-31').checkIn));
test('refuses leaving on or before arrival', () => {
  assert.ok(validate({ ...ok, checkOut: ok.checkIn }, '2027-01-01').checkOut);
  assert.ok(validate({ ...ok, checkOut: '2027-01-29' }, '2027-01-01').checkOut);
});
test('message carries every detail', () => {
  const m = composeMessage({ ...ok, message: 'Late arrival' });
  for (const s of ['Lerato', '30 January 2027', '2 February 2027', '3 nights', 'Guests: 2', 'The Noir Room', 'Late arrival']) assert.ok(m.includes(s), s);
});
test('links survive special characters', () => {
  const text = 'Tea & coffee? #1 +2';
  assert.equal(new URL(whatsappUrl('27', text)).searchParams.get('text'), text);
  assert.ok(mailUrl('a@b.co', 'Hi', text).includes('Tea%20%26%20coffee%3F%20%231%20%2B2'));
});
