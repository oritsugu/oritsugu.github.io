'use strict';
// Progressive enhancement only: every link and the TOP anchor work without JavaScript.
document.documentElement.classList.add('js');

// Internal links are relative and end with "/" (served as …/index.html by any web server). When the
// files are opened straight from disk (file://) there is no server to do that, so point the links at
// index.html explicitly. Without JavaScript on file://, the browser shows the folder instead.
if (location.protocol === 'file:') {
  for (const a of document.querySelectorAll('a[href]')) {
    const href = a.getAttribute('href');
    if (/^[a-z][a-z0-9+.-]*:|^#|^\/\//i.test(href)) continue;
    const [path, hash] = href.split('#');
    if (path.endsWith('/') || path === '.' || path === '..') a.setAttribute('href', path.replace(/\/?$/, '/') + 'index.html' + (hash !== undefined ? '#' + hash : ''));
  }
}

// Mobile menu is a disclosure, not a modal: keep native keyboard behaviour and link navigation.
const menu = document.querySelector('.mobile-menu');
if (menu) {
  const summary = menu.querySelector('summary');
  summary.setAttribute('aria-expanded', 'false');
  menu.addEventListener('toggle', () => summary.setAttribute('aria-expanded', String(menu.open)));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.open) { menu.open = false; summary.focus(); }
  });
  document.addEventListener('click', (event) => { if (menu.open && !menu.contains(event.target)) menu.open = false; });
  menu.addEventListener('focusout', (event) => {
    if (event.relatedTarget && !menu.contains(event.relatedTarget)) menu.open = false;
  });
}

// Header shadow after scrolling; back-to-top control appears after the first screen.
const header = document.querySelector('.site-header');
const toTop = document.querySelector('.to-top');
let ticking = false;
function update() {
  const y = window.scrollY;
  if (header) header.classList.toggle('is-scrolled', y > 8);
  if (toTop) toTop.classList.toggle('is-visible', y > Math.min(480, window.innerHeight * 0.6));
  ticking = false;
}
window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
update();
// The TOP control is a plain in-page link to #top, so focus moves with it natively.

// Filters enhance a complete HTML list. Without JS all news remains readable and controls stay hidden.
for (const index of document.querySelectorAll('[data-news-index]')) {
  const controls = index.querySelector('.news-filters');
  const status = index.querySelector('.news-count');
  const items = [...index.querySelectorAll('[data-news-category]')];
  const buttons = [...controls.querySelectorAll('[data-news-filter]')];
  function filter(key) {
    for (const item of items) item.hidden = key !== 'all' && item.dataset.newsCategory !== key;
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.newsFilter === key));
    status.textContent = `${items.filter(item => !item.hidden).length} ${status.dataset.countLabel}`;
  }
  for (const button of buttons) button.addEventListener('click', () => filter(button.dataset.newsFilter));
  filter('all');
  controls.hidden = false;
  status.hidden = false;
}
