'use strict';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

/* ---------- Navbar ---------- */
function initNavbar() {
  const navbar = $('.navbar');
  const toggle = $('.navbar__toggle');
  const menu = $('.navbar__menu');

  const setMenu = (open) => {
    menu.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  const isOpen = () => menu.classList.contains('is-open');

  toggle.addEventListener('click', () => setMenu(!isOpen()));
  menu.addEventListener('click', (event) => {
    if (event.target.closest('a')) setMenu(false);
  });
  document.addEventListener('click', (event) => {
    if (isOpen() && !navbar.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen()) {
      setMenu(false);
      toggle.focus();
    }
  });

  // Shadow on scroll, and highlight the link of the section in view
  const links = $$('.navbar__link');
  const sections = links.map((link) => $(link.getAttribute('href')));

  const onScroll = () => {
    navbar.classList.toggle('is-scrolled', window.scrollY > 10);

    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    navbar.style.setProperty('--progress', scrollable > 0 ? window.scrollY / scrollable : 0);

    const line = window.innerHeight * 0.35;
    const atBottom = window.innerHeight + window.scrollY >= document.body.scrollHeight - 4;
    let current = 0;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= line) current = i;
    });
    if (atBottom) current = sections.length - 1;

    links.forEach((link, i) => {
      link.classList.toggle('is-active', i === current);
      if (i === current) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ---------- Fade in on scroll ---------- */
function initReveal() {
  const items = $$('.reveal');

  if (!('IntersectionObserver' in window)) {
    items.forEach((item) => item.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries
      .filter((entry) => entry.isIntersecting)
      .forEach((entry, i) => {
        entry.target.style.setProperty('--delay', `${i * 0.12}s`); // stagger items that appear together
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
  }, { threshold: 0.12 });

  items.forEach((item) => observer.observe(item));
}

/* ---------- Moving strip ----------
   Fills the screen width, then doubles itself so the loop has no visible jump. */
function initMarquee() {
  const track = $('.marquee__track');
  const group = $('.marquee__group', track);
  const copies = Math.ceil(window.screen.width / group.offsetWidth) || 1;

  for (let i = 1; i < copies * 2; i += 1) track.append(group.cloneNode(true));
}

/* ---------- Pointer effects ----------
   Light on cards and tilt on the portrait. Mouse only, off for reduced motion. */
function initPointerEffects() {
  const allowed = window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches;
  if (!allowed) return;

  $$('.card:not(.form)').forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      const box = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${event.clientX - box.left}px`);
      card.style.setProperty('--my', `${event.clientY - box.top}px`);
    });
  });

  const hero = $('.hero');
  const photo = $('.hero__photo');
  hero.addEventListener('pointermove', (event) => {
    const x = event.clientX / window.innerWidth - 0.5;
    const y = event.clientY / window.innerHeight - 0.5;
    photo.style.setProperty('--ry', `${x * 10}deg`);
    photo.style.setProperty('--rx', `${y * -8}deg`);
  });
  hero.addEventListener('pointerleave', () => {
    photo.style.removeProperty('--ry');
    photo.style.removeProperty('--rx');
  });
}

/* ---------- Contact form ----------
   Front-end only: checks the fields, then opens the visitor's email app with
   the message filled in. The address comes from #contact-email in index.html. */
function initContactForm() {
  const form = $('#contact-form');
  const status = $('.form__status', form);
  const address = $('#contact-email').getAttribute('href').replace('mailto:', '');

  const errorFor = (field) => {
    if (!field.value.trim()) return `Enter your ${field.name}.`;
    if (field.validity.typeMismatch) return 'Enter a valid email, like name@example.com.';
    return '';
  };

  const validate = (field) => {
    const error = errorFor(field);
    field.setAttribute('aria-invalid', String(Boolean(error)));
    $(`#${field.id}-error`).textContent = error;
    return !error;
  };

  const required = $$('[required]', form);
  required.forEach((field) => field.addEventListener('input', () => {
    if (field.getAttribute('aria-invalid') === 'true') validate(field);
  }));

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    status.textContent = '';

    const invalid = required.filter((field) => !validate(field));
    if (invalid.length) {
      invalid[0].focus();
      return;
    }

    if (address === 'your@email.com') {
      status.textContent = 'The form works, but no email address is set yet. Replace your@email.com in index.html.';
      return;
    }

    const { name, email, service, message } = Object.fromEntries(new FormData(form));
    const subject = encodeURIComponent(`${service}: message from ${name}`);
    const body = encodeURIComponent(`${message}\n\n${name}\n${email}`);
    window.location.href = `mailto:${address}?subject=${subject}&body=${body}`;
    status.textContent = `Your email app should open with your message. If it does not, write to ${address}.`;
  });
}

/* ---------- Placeholder links do nothing until they are filled in ---------- */
function initPlaceholders() {
  $$('[data-placeholder]').forEach((link) => {
    link.addEventListener('click', (event) => event.preventDefault());
  });
}

initNavbar();
initReveal();
initMarquee();
initPointerEffects();
initContactForm();
initPlaceholders();
