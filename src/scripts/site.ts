import { addDays, composeMessage, isoDate, mailUrl, validate, whatsappUrl, type Enquiry } from '../lib/enquiry.ts';

const $ = <T extends Element>(s: string, root: ParentNode = document) => root.querySelector<T>(s);
const $$ = <T extends Element>(s: string, root: ParentNode = document) => [...root.querySelectorAll<T>(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)');

/* Menu */
const menu = $<HTMLDialogElement>('.menu')!;
$('.menu-open')?.addEventListener('click', () => menu.showModal());
menu.addEventListener('click', (e) => {
  if ((e.target as Element).closest('a, .menu-close')) menu.close();
});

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
    slides.forEach((s, i) => { s.toggleAttribute('data-active', i === at); s.toggleAttribute('aria-hidden', false); if (i !== at) s.setAttribute('aria-hidden', 'true'); });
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

/* Booking */
const form = $<HTMLFormElement>('#booking-form');
const quick = $<HTMLFormElement>('#quick-form');
if (form && quick) {
  const today = isoDate(new Date());
  const control = (f: HTMLFormElement, n: string) => f.elements.namedItem(n) as HTMLInputElement;

  for (const f of [form, quick]) {
    const a = control(f, 'checkIn');
    const b = control(f, 'checkOut');
    a.min = today;
    b.min = addDays(today, 1);
    a.addEventListener('change', () => {
      if (!a.value) return;
      b.min = addDays(a.value, 1);
      if (!b.value || b.value <= a.value) b.value = b.min;
    });
  }

  const chooseRoom = (slug: string | null) => {
    const option = $$<HTMLOptionElement>('[data-slug]', form).find((o) => o.dataset.slug === slug);
    if (option) option.selected = true;
  };
  chooseRoom(new URLSearchParams(location.search).get('room'));
  for (const a of $$<HTMLElement>('[data-book]')) a.addEventListener('click', () => chooseRoom(a.dataset.book!));

  const toBooking = () => {
    $('#book')!.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' });
    control(form, 'name').focus({ preventScroll: true });
  };
  quick.addEventListener('submit', (e) => {
    e.preventDefault();
    for (const n of ['checkIn', 'checkOut', 'guests']) if (control(quick, n).value) control(form, n).value = control(quick, n).value;
    toBooking();
  });

  const fields = ['name', 'checkIn', 'checkOut'] as const;
  const read = () => Object.fromEntries(new FormData(form)) as unknown as Enquiry;
  const paint = (errors: ReturnType<typeof validate>, only?: string) => {
    for (const n of fields) {
      if (only && n !== only) continue;
      const p = document.getElementById(`e-${n}`)!;
      p.textContent = errors[n] ?? '';
      p.hidden = !errors[n];
      control(form, n).setAttribute('aria-invalid', String(Boolean(errors[n])));
    }
  };
  // Once a field has been marked wrong, clear it as soon as it is right.
  form.addEventListener('input', () => {
    const errors = validate(read(), today);
    for (const n of fields) if (control(form, n).getAttribute('aria-invalid') === 'true') paint(errors, n);
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const enquiry = read();
    const errors = validate(enquiry, today);
    paint(errors);
    const first = fields.find((n) => errors[n]);
    if (first) { control(form, first).focus(); return; }
    const text = composeMessage(enquiry);
    const status = $('.form-status', form)!;
    if ((e.submitter as HTMLButtonElement | null)?.value === 'email') {
      location.href = mailUrl(form.dataset.email!, 'Booking enquiry', text);
      status.textContent = 'Your email app should open with the enquiry written. Press send there to reach us.';
    } else {
      window.open(whatsappUrl(form.dataset.phone!, text), '_blank', 'noopener');
      status.textContent = 'WhatsApp should open with the enquiry written. Press send there to reach us.';
    }
  });
}
