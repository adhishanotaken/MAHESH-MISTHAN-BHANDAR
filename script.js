'use strict';
// Navigation is visible by default, including when JavaScript is disabled.
const menu = document.querySelector('#menu-toggle');
const nav = document.querySelector('#main-nav');
const compact = matchMedia('(max-width: 700px)');
if (menu && nav) {
  const setMenu = (open) => {
    nav.hidden = compact.matches && !open;
    menu.setAttribute('aria-expanded', String(open));
  };
  const syncMenu = () => { menu.hidden = !compact.matches; setMenu(!compact.matches); };
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  compact.addEventListener('change', syncMenu);
  syncMenu();
}
// The book starts open in HTML, then animates open once on capable devices.
const stage = document.querySelector('#stage');
if (stage) {
  const toggle = document.querySelector('#toggle');
  const cover = document.querySelector('#cover');
  const cards = document.querySelector('#cards');
  const hint = document.querySelector('#hint');
  let opened = true;
  function setOpen(value) {
    opened = value;
    stage.classList.toggle('open', value);
    cards.inert = !value;
    toggle.setAttribute('aria-expanded', String(value));
    toggle.textContent = value ? 'Close the book' : 'Open the book';
    cover.tabIndex = value ? -1 : 0;
    cover.setAttribute('aria-hidden', String(value));
    hint.textContent = value ? 'Select a page to explore our shop.' : 'Open the book to explore our shop.';
  }
  toggle.hidden = false;
  toggle.addEventListener('click', () => setOpen(!opened));
  cover.addEventListener('click', () => { setOpen(true); toggle.focus(); });
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    setOpen(false);
    requestAnimationFrame(() => requestAnimationFrame(() => setOpen(true)));
  } else setOpen(true);
}
// Normal image links work without JavaScript; enhance them with a modal.
const viewer = document.querySelector('#viewer');
if (viewer && typeof viewer.showModal === 'function') {
  const large = document.querySelector('#large-photo');
  const dismiss = document.querySelector('#dismiss');
  let opener;
  document.querySelectorAll('.zoom').forEach(link => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    opener = link;
    const img = link.querySelector('img');
    large.src = link.href;
    large.alt = img.alt;
    large.width = img.width;
    large.height = img.height;
    viewer.showModal();
    dismiss.focus();
  }));
  dismiss.addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    if (event.target !== viewer) return;
    const r = viewer.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) viewer.close();
  });
  viewer.addEventListener('close', () => opener?.focus());
}
// Client-side validation and same-tab WhatsApp handoff (no popup required).
const form = document.querySelector('#celebration-form');
if (form) {
  const date = form.elements.namedItem('date');
  const status = document.querySelector('#form-status');
  const fields = [...form.querySelectorAll('input,select,textarea')];
  const today = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  };
  date.min = today();
  function validate(field) {
    let error = '';
    if (field.required && !field.value.trim()) error = 'Please complete this field.';
    else if (field.name === 'phone' && !/^(?:\+91[ ]?)?[6-9][0-9]{9}$/.test(field.value.trim())) error = 'Enter a 10-digit Indian mobile number, optionally starting with +91.';
    else if (field === date && field.value && field.value < today()) error = 'Choose today or a future date.';
    else if (!field.validity.valid) error = 'Please check this value.';
    document.querySelector(`#error-${field.name}`).textContent = error;
    field.setAttribute('aria-invalid', String(Boolean(error)));
    return !error;
  }
  fields.forEach(field => field.addEventListener('blur', () => validate(field)));
  fields.forEach(field => field.addEventListener('input', () => { if (field.getAttribute('aria-invalid') === 'true') validate(field); }));
  form.addEventListener('submit', event => {
    event.preventDefault();
    date.min = today();
    const invalid = fields.filter(field => !validate(field));
    if (invalid.length) { status.textContent = 'Please correct the highlighted fields.'; invalid[0].focus(); return; }
    const f = new FormData(form);
    const message = ['Hello Mahesh Misthan Bhandar! I would like to enquire about a special occasion order.',
      'Name: '+f.get('customer'), 'Phone: '+f.get('phone'), 'Occasion: '+f.get('occasion'),
      'Event date: '+(f.get('date')||'To be discussed'), 'Estimated quantity: '+(f.get('quantity')||'To be discussed'),
      'Additional requirements: '+(f.get('requirements')||'None'), 'Please share availability and pricing. Thank you!'].join('\n');
    status.textContent = 'Opening WhatsApp with your enquiry...';
    const url = 'https://wa.me/919829270696?text='+encodeURIComponent(message);
    setTimeout(() => location.assign(url), 350);
  });
  form.noValidate = true;
  form.hidden = false;
}
