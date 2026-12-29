import { bookingMessage, breakfastCost, addDays, contactMessage, count, isoDate, mailUrl, nights, rand, readableDate, reference, roomGap, total, validateContact, validateGuest, validateStay, whatsappUrl, type BookableRoom, type ContactNote } from '../lib/booking.ts';

const $ = <T extends Element>(s: string, root: ParentNode = document) => root.querySelector<T>(s);
const $$ = <T extends Element>(s: string, root: ParentNode = document) => [...root.querySelectorAll<T>(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const today = isoDate(new Date());

/* Menu: a list that drops down under the header on small screens */
const toggle = $<HTMLButtonElement>('.menu-toggle')!;
const navBox = $<HTMLElement>('#site-nav')!;
const openMenu = (on: boolean) => { toggle.setAttribute('aria-expanded', String(on)); navBox.toggleAttribute('data-open', on); };
toggle.addEventListener('click', () => openMenu(toggle.getAttribute('aria-expanded') !== 'true'));
navBox.addEventListener('click', (e) => { if ((e.target as Element).closest('a')) openMenu(false); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { openMenu(false); toggle.focus(); }
});
document.addEventListener('click', (e) => { if (!(e.target as Element).closest('.site-header')) openMenu(false); });

/* Book now stays in reach on phones, except where the page already offers it */
const float = $<HTMLElement>('[data-float]');
if (float) {
  const covered = new Set<Element>();
  const io = new IntersectionObserver((es) => {
    for (const e of es) e.isIntersecting ? covered.add(e.target) : covered.delete(e.target);
    float.hidden = covered.size > 0;
  });
  $$('[data-hero], #quick-form, #rooms, .cards, .room-buy, #contact, .footer, .prose').forEach((el) => io.observe(el));
}

/* Hero slideshow */
const show = $<HTMLElement>('[data-slideshow]');
if (show) {
  const slides = $$<HTMLElement>('.slide', show);
  const dots = $$<HTMLButtonElement>('[data-go]', show);
  const pause = $<HTMLButtonElement>('[data-pause]', show)!;
  let at = 0;
  let timer: number | undefined;
  $<HTMLElement>('.slide-controls', show)!.hidden = false;
  const go = (n: number) => {
    at = (n + slides.length) % slides.length;
    slides.forEach((s, i) => { s.toggleAttribute('data-active', i === at); });
    dots.forEach((d, i) => (i === at ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current')));
  };
  const play = (on: boolean) => {
    clearInterval(timer);
    timer = on ? window.setInterval(() => { if (!document.hidden) go(at + 1); }, 6000) : undefined;
    pause.dataset.state = on ? 'playing' : 'paused';
    pause.setAttribute('aria-label', on ? 'Pause slideshow' : 'Play slideshow');
  };
  pause.addEventListener('click', () => play(!timer));
  dots.forEach((d, i) => d.addEventListener('click', () => { play(false); go(i); }));
  play(!calm.matches);
}

/* Room collection: the whole stage takes on the chosen room's colours */
const stage = $<HTMLElement>('.collection');
if (stage) {
  const tabs = $$<HTMLButtonElement>('[role=tab]', stage);
  $<HTMLElement>('.tabs', stage)!.hidden = false;
  const pick = (tab: HTMLButtonElement, focus = false) => {
    stage.dataset.stage = tab.dataset.room;
    for (const t of tabs) {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')!)!.hidden = !on;
    }
    if (focus) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pick(t));
    t.addEventListener('keydown', (e) => {
      const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      pick(tabs[(to + tabs.length) % tabs.length], true);
    });
  });
  pick(tabs[0]);
}

/* Photo viewer */
const viewer = $<HTMLDialogElement>('.viewer')!;
let set: HTMLAnchorElement[] = [];
let index = 0;
const view = (n: number) => {
  index = (n + set.length) % set.length;
  const img = $<HTMLImageElement>('img', viewer)!;
  img.src = set[index].href;
  img.alt = set[index].dataset.caption ?? '';
  $('.viewer-text', viewer)!.textContent = set[index].dataset.caption ?? '';
  $('.viewer-count', viewer)!.textContent = `${index + 1} / ${set.length}`;
  new Image().src = set[(index + 1) % set.length].href;
};
for (const g of $$('[data-gallery]')) {
  const links = $$<HTMLAnchorElement>('a', g);
  links.forEach((a, i) => a.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    set = links;
    view(i);
    viewer.showModal();
  }));
}
$('.viewer-prev')!.addEventListener('click', () => view(index - 1));
$('.viewer-next')!.addEventListener('click', () => view(index + 1));
viewer.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') view(index + 1);
  if (e.key === 'ArrowLeft') view(index - 1);
});
viewer.addEventListener('click', (e) => {
  if (!(e.target as Element).closest('img, .viewer-prev, .viewer-next')) viewer.close();
});
viewer.addEventListener('close', () => set[index]?.focus());
let startX = 0;
viewer.addEventListener('touchstart', (e) => { startX = e.changedTouches[0].clientX; }, { passive: true });
viewer.addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].clientX - startX;
  if (Math.abs(dx) > 50) view(index + (dx < 0 ? 1 : -1));
}, { passive: true });

/* Shared form helpers */
type Fields = HTMLFormElement & { elements: HTMLFormControlsCollection };
const control = (f: Fields, n: string) => f.elements.namedItem(n) as HTMLInputElement;
function paint(form: Fields, prefix: string, names: string[], errors: Record<string, string | undefined>, only?: string) {
  for (const n of names) {
    if (only && n !== only) continue;
    const p = document.getElementById(`${prefix}${n}`)!;
    p.textContent = errors[n] ?? '';
    p.hidden = !errors[n];
    control(form, n).setAttribute('aria-invalid', String(Boolean(errors[n])));
  }
  const first = names.find((n) => errors[n]);
  if (!only && first) control(form, first).focus();
  return !first;
}
/** Once a field has been marked wrong, clear it as soon as it is right. */
function heal(form: Fields, prefix: string, names: string[], check: () => Record<string, string | undefined>) {
  form.addEventListener('input', () => {
    const errors = check();
    for (const n of names) if (control(form, n).getAttribute('aria-invalid') === 'true') paint(form, prefix, names, errors, n);
  });
}
const viaEmail = (e: SubmitEvent) => (e.submitter as HTMLButtonElement | null)?.value === 'email';
const send = (url: string) => { url.startsWith('mailto:') ? (location.href = url) : window.open(url, '_blank', 'noopener'); };

/* Dates: start with a real choice, and never let check-out fall before check-in */
const query = new URLSearchParams(location.search);
for (const f of $$<Fields>('[data-stay]')) {
  const a = control(f, 'checkIn');
  const b = control(f, 'checkOut');
  const asked = { checkIn: query.get('checkIn') ?? '', checkOut: query.get('checkOut') ?? '', guests: 2 };
  const good = Object.keys(validateStay(asked, today)).length === 0;
  a.min = today;
  a.value = good ? asked.checkIn : today;
  b.value = good ? asked.checkOut : addDays(today, 2);
  b.min = addDays(a.value, 1);
  const g = query.get('guests');
  if (g && /^[1-6]$/.test(g)) control(f, 'guests').value = g;
  a.addEventListener('change', () => {
    if (!a.value) return;
    b.min = addDays(a.value, 1);
    if (!b.value || b.value <= a.value) b.value = b.min;
  });
}

/* Booking page */
const page = $<HTMLElement>('#booking');
if (page) {
  const rooms: BookableRoom[] = JSON.parse(page.dataset.rooms!);
  const stayForm = $<Fields>('#stay-form')!;
  const guestForm = $<Fields>('#guest-form')!;
  const next = $<HTMLButtonElement>('[data-continue]')!;
  const picked = new Set(rooms.filter((r) => query.getAll('room').includes(r.slug)).map((r) => r.slug));
  // The room someone came to book is the first one they see.
  for (const slug of [...picked].reverse()) $('.offers')!.prepend($(`[data-offer="${slug}"]`)!);
  let step = 1;

  const stay = () => ({ checkIn: control(stayForm, 'checkIn').value, checkOut: control(stayForm, 'checkOut').value, guests: Number(control(stayForm, 'guests').value) });
  const chosen = () => rooms.filter((r) => picked.has(r.slug));
  const guest = () => {
    const v = (n: string) => control(guestForm, n).value;
    return { name: v('name'), phone: v('phone'), email: v('email'), arrival: v('arrival'), breakfast: control(guestForm, 'breakfast').checked, note: v('note') };
  };
  const put = (k: string, text: string) => { $(`[data-sum="${k}"]`)!.textContent = text; };

  const render = () => {
    const s = stay();
    const errors = validateStay(s, today);
    paintStay(errors);
    const ok = Object.keys(errors).length === 0;
    const n = ok ? nights(s.checkIn, s.checkOut) : 0;
    for (const li of $$<HTMLElement>('[data-offer]')) {
      const r = rooms.find((x) => x.slug === li.dataset.offer)!;
      const on = picked.has(r.slug);
      li.toggleAttribute('data-on', on);
      $('[data-offer-total]', li)!.textContent = n ? `${rand(r.rate * n)} for ${count(n, 'night')}` : '';
      const btn = $<HTMLButtonElement>('[data-pick]', li)!;
      btn.textContent = on ? 'Added' : 'Add room';
      btn.setAttribute('aria-label', on ? `Added: ${r.name}. Press to remove` : `Add room: ${r.name}`);
    }
    put('in', ok ? readableDate(s.checkIn) : '-');
    put('out', ok ? readableDate(s.checkOut) : '-');
    put('stay', ok ? `${count(n, 'night')}, ${count(s.guests, 'guest')}` : '-');
    const list = $('[data-sum="rooms"]')!;
    const eats = control(guestForm, 'breakfast').checked;
    const lines = chosen().map((r) => [r.name, r.rate * n] as const);
    if (eats) lines.push([`Breakfast for ${s.guests}`, breakfastCost(s.guests, n)]);
    list.replaceChildren(...lines.map(([name, cost]) => {
      const li = document.createElement('li');
      const a = document.createElement('span');
      const b = document.createElement('span');
      a.textContent = name;
      b.textContent = n ? rand(cost) : '';
      li.append(a, b);
      return li;
    }));
    put('total', rand(total(chosen(), n, eats ? s.guests : 0)));
    const gap = ok ? roomGap(chosen(), s.guests) : 'Check your dates.';
    put('hint', gap);
    // The choice lives in the address, so Back, Refresh and a look at a room page all keep it.
    const q = new URLSearchParams();
    for (const slug of picked) q.append('room', slug);
    if (ok) { q.set('checkIn', s.checkIn); q.set('checkOut', s.checkOut); }
    q.set('guests', String(s.guests));
    history.replaceState({ step }, '', `?${q}`);
    for (const a of $$<HTMLAnchorElement>('.offer .more')) a.search = q.toString();
    return !gap;
  };
  const paintStay = (errors: Record<string, string | undefined>) => {
    for (const k of ['checkIn', 'checkOut']) paint(stayForm, 'e-', ['checkIn', 'checkOut'], errors, k);
  };
  const show = (n: number, move = true) => {
    step = n;
    for (const el of $$<HTMLElement>('[data-step]')) el.hidden = Number(el.dataset.step) !== n;
    $$<HTMLElement>('.steps li').forEach((li, i) => {
      li.toggleAttribute('data-done', i < n - 1);
      i === n - 1 ? li.setAttribute('aria-current', 'step') : li.removeAttribute('aria-current');
      $<HTMLButtonElement>('button', li)!.disabled = i >= n - 1;
    });
    next.hidden = n !== 1;
    if (!move) return;
    scrollTo({ top: 0, behavior: 'instant' });
    $<HTMLElement>(`#s${n}`)!.focus({ preventScroll: true });
  };
  // Each step is an entry in the browser's history, so its Back button goes back one step, not off the page.
  const forward = (n: number) => { history.pushState({ step: n }, '', location.href); show(n); };
  const back = (n: number) => history.go(n - step);
  addEventListener('popstate', (e) => {
    const wanted = (e.state as { step?: number } | null)?.step ?? 1;
    show(wanted);
    if (!render() && wanted > 1) back(1);
  });

  stayForm.addEventListener('submit', (e) => e.preventDefault());
  stayForm.addEventListener('change', render);
  control(guestForm, 'breakfast').addEventListener('change', render);
  for (const b of $$<HTMLButtonElement>('[data-pick]')) b.addEventListener('click', () => {
    const slug = b.dataset.pick!;
    picked.has(slug) ? picked.delete(slug) : picked.add(slug);
    render();
  });
  next.addEventListener('click', () => {
    if (render()) forward(2);
    else $('[data-sum="hint"]')!.setAttribute('data-shout', '');
  });
  for (const b of $$<HTMLButtonElement>('[data-goto]')) b.addEventListener('click', () => back(Number(b.dataset.goto)));
  $('[data-back]')!.addEventListener('click', () => back(1));
  $('[data-edit]')!.addEventListener('click', () => back(1));

  const names = ['name', 'phone', 'email'];
  heal(guestForm, 'e-', names, () => validateGuest(guest()));
  guestForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!render()) { back(1); return; }
    if (!paint(guestForm, 'e-', names, validateGuest(guest()))) return;
    const s = stay();
    const ref = reference(s.checkIn, crypto.getRandomValues(new Uint8Array(4)));
    const text = bookingMessage(ref, s, chosen(), guest());
    const email = viaEmail(e);
    const url = email ? mailUrl(page.dataset.email!, `Booking request ${ref}`, text) : whatsappUrl(page.dataset.phone!, text);
    $('[data-ref]')!.textContent = ref;
    $('[data-channel]')!.textContent = email ? 'your email app' : 'WhatsApp';
    $('[data-message]')!.textContent = text;
    $<HTMLAnchorElement>('[data-again]')!.href = url;
    forward(3);
    send(url);
  });

  // After a refresh: stay on Details; the finished message is gone, so Send steps back to Details.
  const was = (history.state as { step?: number } | null)?.step ?? 1;
  step = was;
  const ready = render();
  if (was === 3) { show(2, false); history.back(); }
  else if (was === 2 && ready) show(2, false);
  else if (was === 2) { show(1, false); history.back(); }
}

/* A room opened from the booking page carries the guest's choice back with it */
const roomBook = $<HTMLAnchorElement>('.room-buy .btn');
if (roomBook && location.search) {
  const q = new URLSearchParams(location.search);
  const slug = new URL(roomBook.href).searchParams.get('room')!;
  if (!q.getAll('room').includes(slug)) q.append('room', slug);
  roomBook.search = q.toString();
}

/* Contact form */
const contact = $<Fields>('#contact-form');
if (contact) {
  const read = () => Object.fromEntries(new FormData(contact)) as unknown as ContactNote;
  const names = ['name', 'reply', 'message'];
  heal(contact, 'ce-', names, () => validateContact(read()));
  contact.addEventListener('submit', (e) => {
    e.preventDefault();
    const note = read();
    if (!paint(contact, 'ce-', names, validateContact(note))) return;
    const text = contactMessage(note);
    const email = viaEmail(e);
    $('.form-status', contact)!.textContent = `${email ? 'Your email app' : 'WhatsApp'} should open with your message written. Press send there to reach us.`;
    send(email ? mailUrl(contact.dataset.email!, `${note.topic} for Villa Grande`, text) : whatsappUrl(contact.dataset.phone!, text));
  });
}
