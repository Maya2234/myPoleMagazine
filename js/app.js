import * as store from './store.js';

//---------- templating ----------

class Safe {
  constructor(s) { this.s = s; }
  toString() { return this.s; }
}
const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const fmt = (v) => {
  if (v === null || v === undefined || v === false) return '';
  if (Array.isArray(v)) return v.map(fmt).join('');
  if (v instanceof Safe) return v.s;
  return esc(v);
};
const html = (strings, ...vals) =>
  new Safe(strings.reduce((out, str, i) => out + fmt(vals[i - 1]) + str));

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const app = $('#app');
const show = (view) => { app.innerHTML = String(view); };

//---------- routing helpers ----------

function parseHash() {
  const [path, qs] = (location.hash.replace(/^#/, '') || '/').split('?');
  return { parts: path.split('/').filter(Boolean), query: new URLSearchParams(qs ?? '') };
}
const go = (hash) => (location.hash === hash ? route() : (location.hash = hash));

let toastTimer;
function toast(message, isError = false) {
  const el = $('#toast');
  el.textContent = message;
  el.className = `show${isError ? ' error' : ''}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (el.className = ''), isError ? 4000 : 2400);
}
const attempt = async (fn) => {
  try { return await fn(); } catch (err) { toast(err.message, true); return undefined; }
};

//---------- light, dark, or follow the device ----------

const THEME_KEY = 'mypolemagazine-theme';
const THEMES = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];
const systemPrefersDark = () => matchMedia('(prefers-color-scheme: dark)').matches;

function themePref() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    return THEMES.some((t) => t.value === saved) ? saved : 'system';
  } catch { return 'system'; }
}

function applyTheme(value) {
  const pref = THEMES.some((t) => t.value === value) ? value : 'system';
  const root = document.documentElement;
  if (pref === 'system') delete root.dataset.theme;
  else root.dataset.theme = pref;
  try { localStorage.setItem(THEME_KEY, pref); } catch { /* private mode; the choice just won't stick */ }
  const dark = pref === 'dark' || (pref === 'system' && systemPrefersDark());
  $('#theme-color')?.setAttribute('content', dark ? '#121212' : '#fdfcfb');
}

//---------- shared bits ----------

/* The personal-difficulty meter (run 3, design plan 3.7): five dashes in an ice box, always with its
 * word. An unrated move shows empty dashes and "Not rated" - never a made-up 3. Sizes: '' (large),
 * 'mini' (lists, sheet rows) and 'meter--stack' (Home on a phone, the word under the box). */
const meter = (value, { size = '', name = '' } = {}) => {
  const n = Math.round(Number(value));
  const level = value !== null && value !== undefined && value !== '' && n >= 1 && n <= 5 ? n : null;
  const word = level ? store.difficultyLabel(level) : 'Not rated';
  const said = level ? `${word}, ${level} of 5` : 'not rated';
  return html`<span class="meter${size ? ` ${size}` : ''}" role="img"
    aria-label="${name ? `How hard ${name} is for you: ${said}` : `How hard it is for you: ${said}`}">
    <span class="meter-box" aria-hidden="true">${[1, 2, 3, 4, 5].map((i) =>
      html`<span class="meter-dash${level && i <= level ? ' on' : ''}"></span>`)}</span>
    <span class="meter-word${level ? '' : ' is-unrated'}" aria-hidden="true">${word}</span>
  </span>`;
};
const diffMeter = (n) => meter(n, { size: 'mini' });

//statuses of moves in current goals
const statusValue = (value) =>
  (store.STATUSES.find((s) => s.value === value) ?? store.STATUSES[0]).value;

/* `headingId` names a visible label beside the control - the move's own page says *Current goal* next
 * to it - and takes over as the accessible name when it is given, since that is what the dancer can
 * see. Everywhere else the sr-only text carries it: on a goals card the pill sits under the move's
 * name, and a visible label there would say the same thing twice. */
const statusSelect = (move, headingId = '') => html`
  <label class="status-pick status-${statusValue(move.status)}">
    <span class="sr-only">Status of ${move.name}</span>
    <select data-status="${move.id}" data-was="${statusValue(move.status)}" ${headingId ? raw(`aria-labelledby="${headingId}"`) : ''}
      aria-label="Status of ${move.name}">
      ${store.STATUSES.map((s) => html`<option value="${s.value}"
        ${statusValue(move.status) === s.value ? raw('selected') : ''}>${s.label}</option>`)}
    </select>
  </label>`;

/* The save stamp (run 4, plan A3): quiet inline feedback for a control that saves on its own - the
 * status pill and the editable meter. "Saving…", then a tick and "Saved" for 2.5 s, or "! Not saved.
 * Try again." until the next change or a navigation. Never a toast, for success or failure (K6).
 * The state lives here rather than in the DOM, because the save is followed by a redraw of the page,
 * and the redraw draws the stamp again from this record instead of wiping it. */
let saveMark = null;            // { key, state: 'saving' | 'saved' | 'error', until }
let saveMarkTimer = 0;
const STAMP_TEXT = {
  saving: () => 'Saving…',
  saved: () => html`${checkIcon}<span>Saved</span>`,
  error: () => html`<b aria-hidden="true">!</b><span>Not saved. Try again.</span>`,
};
const stampState = (key) => (saveMark && saveMark.key === key
  && (saveMark.state !== 'saved' || performance.now() < saveMark.until) ? saveMark.state : '');
/* `idle` is what the line says when nothing is being saved (Home: "Updated Mon"). */
const saveStamp = (key, { idle = '', cls = '' } = {}) => {
  const state = stampState(key);
  return html`<span class="save-stamp${cls ? ` ${cls}` : ''}${state ? ` is-${state}` : ''}" data-stamp="${key}"
    data-idle="${idle}" data-cls="${cls}" role="status" aria-live="polite">${state ? STAMP_TEXT[state]() : idle}</span>`;
};
function paintStamp(key) {
  const state = stampState(key);
  $$('[data-stamp]').filter((el) => el.dataset.stamp === key).forEach((el) => {
    el.className = `save-stamp${el.dataset.cls ? ` ${el.dataset.cls}` : ''}${state ? ` is-${state}` : ''}`;
    el.innerHTML = state ? String(STAMP_TEXT[state]()) : esc(el.dataset.idle ?? '');
  });
}
function markSave(key, state) {
  clearTimeout(saveMarkTimer);
  const before = saveMark?.key;
  saveMark = { key, state, until: performance.now() + 2500 };
  if (before && before !== key) paintStamp(before);   // one stamp at a time: the last change speaks
  paintStamp(key);
  if (state !== 'saved') return;
  saveMarkTimer = setTimeout(() => {
    $$('[data-stamp]').filter((el) => el.dataset.stamp === key).forEach((el) => el.classList.add('is-fading'));
    saveMarkTimer = setTimeout(() => {
      if (saveMark?.key === key && saveMark.state === 'saved') saveMark = null;
      paintStamp(key);
    }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 300);
  }, 2500);
}
/* Runs one self-saving change with its stamp. Resolves true when it saved. */
async function stamped(key, save) {
  markSave(key, 'saving');
  try {
    await save();
    markSave(key, 'saved');
    return true;
  } catch (err) {
    console.error(err);
    markSave(key, 'error');
    return false;
  }
}

function wireStatusSelects() {
  $$('[data-status]').forEach((sel) => sel.addEventListener('change', async () => {
    /* The look changes at once. A failed save puts the pill back and says so on the stamp; the redraw
     * afterwards shows what was actually saved. No toast either way (owner convention, K6). */
    const pill = sel.closest('.status-pick');
    const was = sel.dataset.was;
    const paint = (v) => { if (pill) pill.className = `status-pick status-${statusValue(v)}`; };
    paint(sel.value);
    sel.setAttribute('aria-busy', 'true');
    const ok = await stamped(`status:${sel.dataset.status}`, () => store.setStatus(sel.dataset.status, sel.value));
    if (!ok && was) { sel.value = was; paint(was); }
    sel.removeAttribute('aria-busy');
    if (ok) await route({ keepScroll: true });
  }));
}

//---------- trick preview cards ----------
const trickPreview = ({ href, name, mark = '', difficulty = null, badge = '', alias = '',
  detail = '', extra = '', actions = '', actionsInHead = false }) => {
  const blank = (v) => v === '' || v === null || v === undefined || (Array.isArray(v) && !v.length);
  return html`<div class="trick-card">
    <div class="trick-head">
      <h3 class="trick-name">${href
        ? html`<a class="entry-link" href="${href}">${name}</a>`
        : name}${mark}</h3>
      <span class="trick-tail">
        ${difficulty === null ? '' : html`<span class="trick-level">${diffMeter(difficulty)}</span>`}
        ${badge}
        ${actionsInHead && !blank(actions) ? actions : ''}
      </span>
    </div>
    ${blank(alias) ? '' : html`<p class="trick-alias">also called “${alias}”</p>`}
    ${blank(detail) ? '' : html`<p class="trick-detail">${detail}</p>`}
    ${extra}
    ${!actionsInHead && !blank(actions) ? html`<div class="trick-actions">${actions}</div>` : ''}
  </div>`;
};

// Icons used
const plusIcon = html`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor"
  stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M12 5v14M5 12h14"/></svg>`;
/* Six dots: the one mark everyone already reads as "hold this and move it". */
const gripIcon = html`<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
  <circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/>
  <circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/>
  <circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>`;
const searchIcon = html`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor"
  stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>`;
const checkIcon = html`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor"
  stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M20 6 9 17l-5-5"/></svg>`;
const cameraIcon = html`<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor"
  stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`;
const pencilIcon = html`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor"
  stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M4 20h4L20 8a2.83 2.83 0 0 0-4-4L4 16v4Z"/><path d="M14.5 5.5l4 4"/></svg>`;
/* People are glossy pink figures with a highlight on the head and shoulders. The gradients live once
 * in index.html (#pm-pink, #pm-gloss, #pm-glow), so these do not follow currentColor. */
const personGlyph = html`<g class="gloss-person">
    <path d="M4.2 21.2C3.8 16 7.3 13.2 12 13.2s8.2 2.8 7.8 8c-.05.6-.5.9-1.1.9H5.3c-.6 0-1.05-.3-1.1-.9Z"
      fill="url(#pm-pink)" stroke="#b3176b" stroke-width=".5"/>
    <ellipse cx="12" cy="20.4" rx="5.4" ry="1.7" fill="url(#pm-glow)"/>
    <path d="M7 15.6c1.3-1.1 3-1.6 5-1.6s3.7.5 5 1.6c-1.4.5-3.1.8-5 .8s-3.6-.3-5-.8Z" fill="url(#pm-gloss)"/>
    <circle cx="12" cy="7.2" r="4.7" fill="url(#pm-pink)" stroke="#b3176b" stroke-width=".5"/>
    <ellipse cx="12" cy="4.9" rx="3" ry="1.8" fill="url(#pm-gloss)"/>
    <ellipse cx="12" cy="10.6" rx="2.4" ry=".9" fill="url(#pm-glow)"/>
  </g>`;
const profileIcon = html`<svg class="gloss-icon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
  ${personGlyph}</svg>`;
const supportIcon = html`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
  stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <circle cx="12" cy="12" r="9.5"/><path d="M9.3 9.3a2.9 2.9 0 0 1 5.6 1c0 1.9-2.9 2.4-2.9 2.4"/>
  <path d="M12 16.4h.01"/></svg>`;
const arrowUpIcon = html`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor"
  stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>`;
const arrowDownIcon = html`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor"
  stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M12 5v14"/><path d="m19 12-7 7-7-7"/></svg>`;
const chevronIcon = html`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor"
  stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="m9 18 6-6-6-6"/></svg>`;
const crossIcon = html`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor"
  stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`;
/* The password field's show/hide: an open eye while the password is hidden (tap to see it), a struck
 * eye while it shows (tap to hide it). */
const eyeIcon = String(html`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
  stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>`);
const eyeOffIcon = String(html`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
  stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M10.6 5.1A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-2.6 3.5"/>
  <path d="M6.6 6.6C3.9 8.4 2 12 2 12s3.6 7 10 7c1.9 0 3.6-.6 5-1.4"/>
  <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/><path d="m3 3 18 18"/></svg>`);
const trashIcon = html`<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor"
  stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`;
/* Community and sharing use the same single glossy figure as Account. */
const peopleIcon = html`<svg class="gloss-icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
  ${personGlyph}</svg>`;
const settingsIcon = html`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
  stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <circle cx="12" cy="12" r="3"/>
  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`;
/* Home is the original outline four-point star; on a wide screen it is the whole tab. */
const homeIcon = html`<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M12 3L14.0357 8.16153C14.2236 8.63799 14.3175 8.87622 14.4614 9.0771C14.5889 9.25516 14.7448 9.41106 14.9229 9.53859C15.1238 9.68245 15.362 9.77641 15.8385 9.96432L21 12L15.8385 14.0357C15.362 14.2236 15.1238 14.3175 14.9229 14.4614C14.7448 14.5889 14.5889 14.7448 14.4614 14.9229C14.3175 15.1238 14.2236 15.362 14.0357 15.8385L12 21L9.96432 15.8385C9.77641 15.362 9.68245 15.1238 9.53859 14.9229C9.41106 14.7448 9.25516 14.5889 9.0771 14.4614C8.87622 14.3175 8.63799 14.2236 8.16153 14.0357L3 12L8.16153 9.96432C8.63799 9.77641 8.87622 9.68245 9.0771 9.53859C9.25516 9.41106 9.41106 9.25516 9.53859 9.0771C9.68245 8.87622 9.77641 8.63799 9.96432 8.16153L12 3Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;
const listIcon = html`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
  stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6h.01M4 12h.01M4 18h.01"/></svg>`;
const bookIcon = html`<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor"
  stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/></svg>`;
/* The dictionary mark beside a move's name: an open book with its spine, page lines and a ribbon. */
const dictIcon = html`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor"
  stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M12 6.5C10.3 5.2 7.6 4.5 3 4.5v13.2c4.6 0 7.3.7 9 2 1.7-1.3 4.4-2 9-2V4.5c-4.6 0-7.3.7-9 2Z"/>
  <path d="M12 6.5v13.2"/>
  <path d="M5.5 8.2c1.8 0 3.3.3 4.5.8M5.5 11c1.8 0 3.3.3 4.5.8M5.5 13.8c1.8 0 3.3.3 4.5.8"/>
  <path d="M14 9c1.2-.5 2.7-.8 4.5-.8M14 11.8c1.2-.5 2.7-.8 4.5-.8"/>
  <path d="M15.5 4.9v5.6l1.25-1 1.25 1V4.6"/></svg>`;
const calendarIcon = html`<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor"
  stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>`;

const dateText = (iso) =>
  new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
const catMap = async (userId) => new Map((await store.listCategories(userId)).map((c) => [c.id, c.name]));
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const compareNames = (a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });

const backIcon = html`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
  stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>`;
const backLink = (href, label) => html`<a class="page-back" href="${href}" aria-label="${label}">${backIcon}</a>`;

const joinText = (bits) => bits.flatMap((bit, i) => (i ? [' · ', bit] : [bit]));

/* On a profile the studio is shown as its name alone. "Studio 54 — Leeds" is a directory label - it is
 * how two studios with the same name are told apart in a dropdown - and read as prose on a profile the
 * dash is just punctuation in the middle of a sentence. The city is still there for anyone who wants
 * it: it is the link's title, and the studio's own page leads with it. */
const studioLink = (studio) =>
  html`<a class="quiet-link" href="#/studio/${studio.id}">${studio.name}</a>`;

const studioMore = (rest) => html`<span class="studio-more" tabindex="0"
  aria-label="Also trains at ${rest.map((s) => store.studioLabel(s)).join(', ')}">
  <span class="studio-more-count" aria-hidden="true">+${rest.length}</span>
  <span class="studio-more-panel"><span class="studio-more-box">${rest.map((s) => html`<span class="studio-more-item">${studioLink(s)}</span>`)}</span></span>
</span>`;

const instagramLink = (handle) => html`<a class="chip" href="${store.instagramUrl(handle)}"
  target="_blank" rel="noopener noreferrer">@${handle}</a>`;

//---------- avatars ----------

/* One circle for everybody. The rim is the same --accent on a photo, on a piece of the artwork and on
 * an initial, so a row of avatars reads as one row rather than as two kinds of mark: the initial used
 * to alternate between a light and a dark disc, which made some names look like a different class of
 * member. What is left to tell them apart is the picture itself. */
function avatarOf(user, cls = '') {
  const src = store.avatarSrc(user?.avatar);
  if (src) {
    const art = src.endsWith('.svg') ? ' avatar-art' : '';
    return html`<img class="avatar${art} ${cls}" src="${src}" alt="" loading="lazy"
      width="96" height="96">`;
  }
  const name = String(user?.username ?? '?');
  return html`<span class="avatar avatar-letter ${cls}"
    aria-hidden="true">${name.trim().charAt(0).toUpperCase() || '?'}</span>`;
}

const LOGGERS_SHOWN = 5;
function loggerRow(users) {
  if (!users.length) return '';
  const shown = users.slice(0, LOGGERS_SHOWN);
  const extra = users.length - shown.length;
  return html`<span class="loggers">
    <span class="sr-only">Logged by ${plural(users.length, 'dancer')}</span>
    ${shown.map((u) => html`<a class="logger" href="#/user/${u.id}"
      aria-label="${u.username}">${avatarOf(u, 'avatar-xs')}</a>`)}
    ${extra ? html`<span class="logger-more" tabindex="0" aria-label="${plural(extra, 'more dancer')}">+${extra}
      <span class="logger-more-panel"><span class="logger-more-box">${users.slice(LOGGERS_SHOWN).map((u) => html`
        <a class="logger-more-item" href="#/user/${u.id}">${avatarOf(u, 'avatar-xs')}<span>${u.username}</span></a>`)}</span></span>
    </span>` : ''}
  </span>`;
}

const personRow = (u, canRemove = false) => {
  const following = store.isFollowing(u.id);
  return html`<li class="row">
    <a class="feed-who" href="#/user/${u.id}">${avatarOf(u, 'avatar-sm')}</a>
    <div class="row-main">
      <strong><a class="entry-link" href="#/user/${u.id}">${u.username}</a></strong>
      ${u.polingSince ? html`<span class="muted">Poler since ${u.polingSince}</span>` : ''}
    </div>
    ${!store.socialEnabled() ? '' : html`<div class="actions">
      ${canRemove ? html`<button type="button" class="btn small danger"
        data-remove-follower="${u.id}">Remove</button>` : html`<button type="button"
        class="btn small ${following ? '' : 'primary'}" data-follow="${u.id}"
        aria-pressed="${following}">${following ? 'Following' : 'Follow'}</button>`}
    </div>`}
  </li>`;
};

const openBars = new Set();

const closeFollowBars = () => {
  openBars.clear();
  $$('.follow-bar').forEach((bar) => { bar.open = false; });
};
document.addEventListener('click', (e) => { if (!e.target.closest('.follow-bars')) closeFollowBars(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeFollowBars(); });

function placeLine(user) {
  const studios = store.studiosOf(user);
  return joinText([
    user.polingSince ? `Poler since ${user.polingSince}` : '',
    studios.length ? html`${studioLink(studios[0])}${studios.length > 1 ? studioMore(studios.slice(1)) : ''}` : '',
  ].filter(Boolean));
}

function followBars(lists, { own = false } = {}) {
  if (!lists) return '';
  const bar = (title, people, { note = '', canRemove = false, empty }) => html`
    <details class="follow-bar" data-bar="${title}" ${openBars.has(title) ? raw('open') : ''}>
      <summary><span>${title}</span><span class="count">${people.length}</span></summary>
      <div class="follow-panel">
        ${note ? html`<p class="muted subnote">${note}</p>` : ''}
        ${people.length
          ? html`<ul class="list">${people.map((u) => personRow(u, canRemove))}</ul>`
          : html`<p class="muted">${empty}</p>`}
      </div>
    </details>`;
  return html`<div class="follow-bars">
    ${bar('Followers', lists.followers, {
      canRemove: own,
      empty: own ? 'Nobody follows you yet.' : 'Nobody follows them yet.',
    })}
    ${bar('Friends', lists.friends, {
      empty: 'No friends yet.',
    })}
    ${bar('Following', lists.following, {
      empty: own
        ? 'You are not following anyone yet.'
        : 'Not following anyone yet.',
    })}</div>`;
}

function wireFollowActions(refresh) {
  $$('.follow-bar').forEach((bar) => bar.addEventListener('toggle', () => {
    if (bar.open) {
      openBars.add(bar.dataset.bar);
      $$('.follow-bar').forEach((other) => { if (other !== bar) other.open = false; });
    } else {
      openBars.delete(bar.dataset.bar);
    }
  }));
  $$('[data-follow]').forEach((btn) => btn.addEventListener('click', () => attempt(async () => {
    const id = btn.dataset.follow;
    const wasFollowing = store.isFollowing(id);
    if (wasFollowing) await store.unfollow(id);
    else await store.follow(id);
    toast(wasFollowing ? 'Unfollowed.' : `You follow ${store.usernameOf(id)}.`);
    await refresh();
  })));
  $$('[data-remove-follower]').forEach((btn) => btn.addEventListener('click', () => attempt(async () => {
    const id = btn.dataset.removeFollower;
    await store.removeFollower(id);
    toast(`${store.usernameOf(id)} no longer follows you.`);
    await refresh();
  })));
}

/* One move in a list: its name and how hard it is (and whose it is, in a list that gathers several
 * dancers' moves). Where a move has got to is left to Current goals, the one list that is about
 * progress, and the dictionary link is left to the move's own page. */
/* With `colls`, the card also names the collections the move is in, as small tags after its level -
 * on My moves, where the collections are yours and the question is where a move has been filed. */
/* "Updated today / yesterday / Tue / 12 Nov / 12 Nov 2025", from a move's updated_at. Recognition, not
 * recall: a dancer finds last night's move by when she touched it. */
const updatedLabel = (iso, now = new Date()) => {
  const d = iso ? new Date(iso) : null;
  if (!d || Number.isNaN(d.getTime())) return '';
  const day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const days = Math.round((day(now) - day(d)) / 864e5);
  if (days <= 0) return 'Updated today';
  if (days === 1) return 'Updated yesterday';
  if (days <= 6) return `Updated ${d.toLocaleDateString('en-GB', { weekday: 'short' })}`;
  const opts = { day: 'numeric', month: 'short', ...(d.getFullYear() === now.getFullYear() ? {} : { year: 'numeric' }) };
  return `Updated ${d.toLocaleDateString('en-GB', opts)}`;
};

/* Run 3: how hard a move is reads as the mini meter with its word (design plan 3.7), the same display
 * as Home and the move page, instead of a word in the grey sub-line. */
const moveCard = (m, names = new Map(), owner = '', { colls = false, updated = false, goalsId = '' } = {}) => {
  const sub = [owner, updated ? updatedLabel(m.updatedAt) : ''].filter(Boolean).join(' · ');
  /* A goal reads as a goal, not as a collection (plan K5): "✓ Current goal" first, as text inside the
   * row's own link, and Current goals is left out of the collection tags. */
  const isGoal = colls && goalsId && m.categoryIds.includes(goalsId);
  const inColls = colls ? m.categoryIds.filter((id) => names.has(id) && id !== goalsId).map((id) => names.get(id)) : [];
  return html`<a class="move-row" href="#/move/${m.id}">
    <span class="move-row-main">
      <span class="move-row-name"><span class="move-row-title">${m.name}</span></span>
      <span class="move-row-sub">${meter(m.difficulty, { size: 'mini', name: m.name })}${sub ? html`<span>${sub}</span>` : ''}${isGoal || inColls.length ? html`<span class="move-row-colls">${isGoal
        ? html`<span class="chip is-on goal-chip">${checkIcon}<span>Current goal</span></span>` : ''}${inColls.map((n) =>
        html`<span class="move-row-coll">${n}</span>`)}</span>` : ''}</span>
    </span>
    <span class="move-row-chev" aria-hidden="true">${chevronIcon}</span>
  </a>`;
};

function setTitle(text) {
  document.title = text ? `${text} · myPoleMagazine` : 'myPoleMagazine';
}

//---------- navigation bar ----------

/* Four tabs and My profile, in the header window (run 3, the owner's frame). The tools a dancer uses
 * mid-session - Warm-up, Conditioning and the Journal - are in the bottom tool bar instead, so they are
 * one tap away from any screen. Review is admin work under My profile, which is also why its count
 * rides on that box.
 *
 * Which tab is lit is worked out from the route every time, never left over from the last page: your
 * own profile, Settings, Support and Review light My profile; another member's profile lights
 * Community. The strip at the top of the header names the same group. */
const NAV_NAMES = { home: 'Home', moves: 'Moves', dictionary: 'Dictionary', community: 'Community', account: 'My profile' };

function renderNav(section) {
  const nav = $('#nav');
  const me = store.currentUser();
  nav.hidden = !me;
  document.body.classList.toggle('signed-out', !me);
  toolBar().hidden = !me;
  if (!me) return;
  if (section === 'review') section = 'account';
  const strip = $('#strip-page');
  if (strip) strip.textContent = NAV_NAMES[section] ?? 'myPoleMagazine';

  const items = [
    { key: 'home', href: '#/', name: 'Home' },
    { key: 'moves', href: '#/moves', name: 'Moves' },
    { key: 'dictionary', href: '#/dictionary', name: 'Dictionary' },
    { key: 'community', href: '#/community', name: 'Community' },
    { key: 'account', href: '#/account', name: 'My profile' },
  ];

  const pending = store.pendingCount();
  const link = ({ key, href, name }) => {
    const here = key === section ? raw('aria-current="page"') : '';
    const waiting = key === 'account' && pending;
    const pill = waiting ? html`<span class="pill" aria-hidden="true">${pending}</span>` : '';
    /* The count is in the accessible name too, since the pill itself is hidden from a screen reader
     * in favour of this sentence. */
    const named = waiting ? raw(String(html`aria-label="${name}, ${plural(pending, 'suggestion')} waiting for review"`)) : '';
    const label = key === 'account'
      ? html`<img class="nav-at" src="assets/figma/at-icon.svg" alt="" width="36" height="29"><span class="nav-label nav-wide">My profile</span><span class="nav-label nav-short">Profile</span>`
      : html`<img class="nav-spark" src="assets/figma/sparkle-outline.svg" alt="" width="23" height="23"><span class="nav-label">${name}</span>`;
    return String(html`<a data-nav="${key}" href="${href}" ${here} ${named}>${label}${pill}</a>`);
  };
  nav.innerHTML = items.map(link).join('');
}

const raw = (s) => new Safe(s);

//---------- router ----------

let screenHash = '';
let cameFromHash = '';
/* A form is never somewhere to go back to: once it is saved or cancelled, Back skips over it. */
const isForm = (hash) => /^#\/move\/(new|[^/?]+\/edit)/.test(hash);
const backTo = (fallback) => (cameFromHash && cameFromHash !== screenHash && !isForm(cameFromHash) ? cameFromHash : fallback);

/* Finishing a form - a new move saved - sends the dancer back to the screen they started on, and the
 * form is not left in the trail behind it. It is a redirect rather than a step: `location.replace`
 * swaps this history entry, so the browser's Back from the dictionary goes where it would have gone
 * had the form never been opened, instead of reopening an empty one. The router is told which screen
 * is now on show before that navigation runs, so its own Back links do not point at the form either,
 * and a page underneath falls back to its natural parent rather than to a screen nobody is on. */
function returnFromForm(hash) {
  screenHash = hash;
  cameFromHash = '';
  /* A fragment this page is already on would not change the address, and so would not fire the
   * hashchange that draws the screen: that redraw is asked for directly. */
  if (location.hash === hash) route(); else location.replace(hash);
}

const SECTION = {
  '': 'home', home: 'home', moves: 'moves', move: 'moves',
  collections: 'moves', collection: 'moves',
  dictionary: 'dictionary', Bible: 'dictionary',   // legacy #/Bible route
  community: 'community', Directory: 'community', browse: 'community', user: 'community',
  studio: 'community',   // keep Community active for studio pages
  review: 'review', account: 'account',
  reset: 'account',
  settings: 'account',
  support: 'account',
};

const OPEN_WHEN_SIGNED_OUT = ['auth', 'forgot', 'reset', 'support'];

async function route({ keepScroll = false } = {}) {
  const { parts, query } = parseHash();
  const me = store.currentUser();   // cached in store

  const hash = location.hash || '#/';
  if (hash !== screenHash) { cameFromHash = screenHash; screenHash = hash; saveMark = null; }

  if (!me && !OPEN_WHEN_SIGNED_OUT.includes(parts[0] ?? '')) return go('#/auth');
  if (me && parts[0] === 'auth') return go('#/');

  if (SECTION[parts[0] ?? ''] !== 'account') { openEditor = null; studioDraft = null; }

  /* Your own profile is My profile, not Community. */
  const ownProfile = me && parts[0] === 'user' && parts[1] === me.id;
  renderNav(ownProfile ? 'account' : SECTION[parts[0] ?? ''] ?? '');
  /* Leaving a form: the tool bar appears where Save just was, so for a moment taps on it are ignored -
   * a double-tap on Save must not open the Journal (QA B2). A deliberate tap comes later than this. */
  if (document.body.classList.contains('on-form') && !isForm(hash)) toolbarQuietUntil = performance.now() + 700;
  document.body.classList.toggle('on-form', isForm(hash));
  document.body.classList.toggle('on-home', !!me && (!parts[0] || parts[0] === 'home'));
  document.body.classList.toggle('on-auth', !me && (parts[0] ?? '') === 'auth');
  const onProfile = ownProfile || ['account', 'review'].includes(SECTION[parts[0] ?? '']);
  renderSide(me, !!me && !onProfile);
  /* My profile has neither the sidebar nor the tool bar (owner, 2026-12-01). */
  toolBar().hidden = !me || onProfile;
  document.body.classList.toggle('side-tools', !!me && !onProfile && !document.body.classList.contains('on-home'));

  try {
    const [view, a, b] = parts;
    if (!view || view === 'home') await viewHome();
    else if (view === 'moves') await viewMoves();
    else if (view === 'auth') viewAuth();
    else if (view === 'forgot') viewForgot();
    else if (view === 'reset') viewReset();
    else if (view === 'move' && a === 'new') await viewMoveForm(null, query);
    else if (view === 'move' && b === 'edit') await viewMoveForm(a, query);
    else if (view === 'move' && a) await viewMove(a);
    else if (view === 'collections') return go('#/moves');   // legacy collection route
    else if (view === 'collection' && a) await viewCollection(a);
    else if ((view === 'dictionary' || view === 'dictionary') && a) await viewEntry(a);
    else if (view === 'dictionary' || view === 'dictionary') await viewdictionary();
    else if (view === 'community') await viewCommunity(query);
    else if (view === 'Directory' || view === 'browse') return go('#/community?tab=members');
    else if (view === 'user' && a) await viewUser(a);
    else if (view === 'studio' && a) await viewStudio(a);
    else if (view === 'review') await viewReview();
    else if (view === 'account') await viewAccount();
    else if (view === 'settings') viewSettings();
    else if (view === 'support' && a === 'inbox') await viewSupportInbox();
    else if (view === 'support') viewSupport();
    else notFound();
  } catch (err) {
    console.error(err);
    show(html`<div class="empty"><h3>Something went wrong</h3><p>${err.message}</p>
      <a class="btn" href="#/">Back to my goals</a></div>`);
  }

  if (!keepScroll) {
    window.scrollTo(0, 0);
    document.body.scrollTop = 0;   // on a phone the body is the scroll container (QA B1)
    app.focus({ preventScroll: true });
  }
}

function notFound(message = 'That page does not exist.') {
  setTitle('Not found');
  show(html`<div class="empty"><h3>Not found</h3><p>${message}</p>
    <a class="btn" href="#/">Back to my goals</a></div>`);
}

//---------- view: login / register ----------

let authMode = 'login';
let authEmail = '';   // kept across forms

/* Login v2. Every graphic is an exact Figma export from assets/figma (owner decision after run 1): no
 * hand-drawn stand-ins. The star wordmark carries the tagline in its own artwork, so the image's alt
 * text says both. */
const WORDMARK_ALT = 'myPoleMagazine — Log moves, track progress, browse inspo';
/* Dark mode has no ink-on-paper page for the black letters, so it shows the paper-lettered export
 * instead, with the tagline set as text in the same face the artwork uses (IBM Plex Sans SemiBold
 * Italic). The stylesheet shows one pair or the other; the hidden one is out of the a11y tree. */
const loginWordmark = () => raw(`<img class="wordmark on-paper" src="assets/figma/wordmark-star-tagline.svg" width="1633" height="497" alt="${WORDMARK_ALT}">
  <img class="wordmark on-dark" src="assets/figma/wordmark-star-on-dark.svg" width="1633" height="325" alt="${WORDMARK_ALT}">
  <span class="tagline on-dark" aria-hidden="true">Log Moves, Track Progress, Browse Inspo</span>`);

/* The reclining dancer with the short pole and the tall wordmark. The export runs on below the
 * dancer's floor (a strip of transparency and a rule), so .auth-dancer-crop shows only the part down
 * to her floor, 779 of its 985 px, and the page draws its own full-width floor line there. */
const loginDancer = () => raw(`<div class="auth-dancer-crop"><img src="assets/figma/dancer-wordmark.png" width="2000" height="985" alt=""></div>`);

/* The pink flourish sits behind everything; the desktop column adds the pole and the dancer. All of
 * it is decoration, hidden from assistive tech. */
/* flourish-trail.svg picks up the two ribbon strands where the export's edge cuts them off, curls
 * them back and fades them out, so the flourish no longer stops abruptly. */
const loginFlourish = () => raw(`<div class="auth-flourish" aria-hidden="true"><img src="assets/figma/flourish.png" width="709" height="492" alt=""><img src="assets/figma/flourish-trail.svg" width="150" height="492" alt=""></div>`);
const loginCanvas = () => raw(`<div class="auth-art" aria-hidden="true">
  <div class="auth-stage"><span class="auth-pole"></span>${loginDancer()}</div></div>`);

function viewAuth() {
  setTitle(authMode === 'login' ? 'Log in' : 'Create account');
  const isLogin = authMode === 'login';
  /* No "Remember me": the app already keeps a dancer signed in on this device, so the box would do
   * nothing (design plan, conflict C10). */
  show(html`
    <div class="auth-canvas">
    ${loginFlourish()}
    ${loginCanvas()}
    <a class="auth-help-btn" href="#/support" aria-label="Need help?"><span aria-hidden="true">?</span></a>
    <section class="auth">
      <h1 class="brand-lg">${loginWordmark()}</h1>
      <form class="form auth-form" id="auth-form">
        ${isLogin ? '' : html`<label class="field"><span class="label">Username${REQ}</span>
          <input type="text" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" minlength="3" maxlength="24" required placeholder="e.g. maya.spins">
          <small>3–24 characters: letters, numbers, dots, dashes or underscores</small></label>`}
        <label class="field"><span class="label">Email${REQ}</span>
          <input type="email" name="email" autocomplete="email" autocapitalize="none" spellcheck="false" value="${authEmail}" required placeholder="you@example.com"></label>
        <div class="field">
          <label class="label" for="auth-password">Password${REQ}</label>
          <div class="pw-wrap">
            <input type="password" id="auth-password" name="password" autocomplete="${isLogin ? 'current-password' : 'new-password'}" minlength="6" required
              placeholder="${isLogin ? 'Enter your password' : 'Choose a password (6+ characters)'}">
            <button type="button" class="pw-toggle" id="pw-toggle" aria-pressed="false" aria-controls="auth-password" aria-label="Show password">${raw(eyeIcon)}</button>
          </div>
        </div>
        ${isLogin ? html`<div class="auth-forgot"><a href="#/forgot">Forgot your password?</a></div>` : ''}
        <button class="btn primary block auth-submit" type="submit">${isLogin ? 'Log in' : 'Create account'}</button>
        <p class="form-error" id="auth-error" role="alert" hidden></p>
      </form>
      <p class="auth-switch">${isLogin ? 'New here?' : 'Already have an account?'}
        <button type="button" class="link-btn" data-mode="${isLogin ? 'register' : 'login'}">${isLogin ? 'Create an account' : 'Log in'}</button></p>
      <div class="auth-floor" aria-hidden="true">${loginDancer()}</div>
    </section>
    </div>`);

  const pw = $('#auth-password');
  $('#pw-toggle').addEventListener('click', (e) => {
    const showing = pw.type === 'password';
    pw.type = showing ? 'text' : 'password';
    const btn = e.currentTarget;
    btn.innerHTML = showing ? eyeOffIcon : eyeIcon;
    btn.setAttribute('aria-label', showing ? 'Hide password' : 'Show password');
    btn.setAttribute('aria-pressed', String(showing));
  });

  $$('[data-mode]').forEach((btn) => btn.addEventListener('click', () => {
    authEmail = String($('#auth-form [name="email"]')?.value ?? authEmail).trim();
    authMode = btn.dataset.mode;
    viewAuth();
  }));
  $('#auth-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
    const data = new FormData(form);
    const button = form.querySelector('button[type="submit"]');
    const errorEl = $('#auth-error');
    const fields = $$('input[name="email"], input[name="password"]', form);
    const idleLabel = button.textContent;
    errorEl.hidden = true;
    fields.forEach((f) => f.removeAttribute('aria-invalid'));
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    button.textContent = authMode === 'login' ? 'Logging in…' : 'Creating account…';
    const restore = () => {
      button.disabled = false;
      button.removeAttribute('aria-busy');
      button.textContent = idleLabel;
    };
    try {
      if (authMode === 'login') {
        await store.login(data.get('email'), data.get('password'));
      } else {
        authEmail = String(data.get('email') ?? '').trim();
        const { needsConfirmation } = await store.register(authEmail, data.get('username'), data.get('password'));
        if (needsConfirmation) {
          authMode = 'login';
          viewAuth();
          toast('Account created. Check your email for the confirmation link, then log in.');
          return;
        }
      }
      go('#/');
    } catch (err) {
      /* The error sits under the button, next to its cause, rather than in a toast. */
      const message = String(err?.message ?? err).replace(/\.$/, '');
      if (authMode === 'login' && /invalid login credentials/i.test(message)) {
        errorEl.textContent = "That email and password don't match. Check them, or reset your password.";
        fields.forEach((f) => f.setAttribute('aria-invalid', 'true'));
      } else if (authMode === 'login') {
        errorEl.textContent = `Couldn't log in: ${message}. Try again in a moment.`;
      } else {
        errorEl.textContent = `Couldn't create the account: ${message}`;
      }
      errorEl.hidden = false;
    } finally {
      if (button.isConnected) restore();
    }
  });
}

//---------- password reset ----------

let forgotSentTo = '';

function viewForgot() {
  setTitle('Reset your password');
  const sent = forgotSentTo;

  show(html`
    <section class="auth">
      <h1 class="brand-lg">${loginWordmark()}</h1>
      ${sent ? html`
        <p class="lede">If <strong>${sent}</strong> has an account here, a link to set a new password
          is on its way. It can take a minute or two - do check the spam folder.</p>
        <p class="muted fineprint">The link brings you back to this app to choose the password. It can
          only be used once, and it is worth using soon after it arrives.</p>
        <a class="btn block" href="#/auth">Back to log in</a>` : html`
        <p class="lede">Forgot the password? Enter the email address you registered with and we will
          send a link to set a new one.</p>
        <form class="form" id="forgot-form">
          <label class="field"><span>Email${REQ}</span>
            <input type="email" name="email" autocomplete="email" autocapitalize="none"
              spellcheck="false" required></label>
          <button class="btn primary block" type="submit">Send the link</button>
        </form>
        <p class="muted fineprint" style="text-align:center"><a href="#/auth">Back to log in</a></p>`}
    </section>`);

  $('#forgot-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = new FormData(e.target);
    const button = e.target.querySelector('button[type="submit"]');
    button.disabled = true;
    try {
      await store.requestPasswordReset(data.get('email'));
      forgotSentTo = String(data.get('email') ?? '').trim();
      viewForgot();
    } catch (err) {
      toast(err.message, true);
    } finally {
      button.disabled = false;
    }
  });
}

function viewReset() {
  setTitle('Set a new password');
  const me = store.currentUser();

  show(html`
    <section class="auth">
      <h1 class="brand-lg">${loginWordmark()}</h1>
      ${me ? html`
        <p class="lede">${me.username}, choose a new password. You are already logged in, so this is
          the only step.</p>
        <form class="form" id="reset-form">
          <label class="field"><span>New password${REQ}</span>
            <input type="password" name="password" autocomplete="new-password" minlength="6" required>
            <small>At least 6 characters.</small></label>
          <label class="field"><span>Type it again${REQ}</span>
            <input type="password" name="confirm" autocomplete="new-password" minlength="6" required></label>
          <button class="btn primary block" type="submit">Save the new password</button>
        </form>` : html`
        <p class="lede">That reset link has expired, or it has already been used.</p>
        <a class="btn primary block" href="#/forgot">Send a new link</a>`}
      <p class="muted fineprint" style="text-align:center"><a href="#/auth">Back to log in</a></p>
    </section>`);

  $('#reset-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = new FormData(e.target);
    if (data.get('password') !== data.get('confirm')) {
      toast('The two passwords are not the same.', true);
      return;
    }
    const button = e.target.querySelector('button[type="submit"]');
    button.disabled = true;
    try {
      await store.updatePassword(data.get('password'));
      toast('Password changed. You are logged in.');
      go('#/');
    } catch (err) {
      toast(err.message, true);
    } finally {
      button.disabled = false;
    }
  });
}

//---------- home ----------

let goalPanel = null;

/* One search over both places a move can come from: the dancer's own moves, then a separator, then
 * the dictionary's tricks. Below both, New move is the way to write down something neither has; it
 * opens the move form (a page: entries, exits and photos live there) with this list ticked and the
 * name already filled in with whatever was typed in the search. */
let goalQuery = '';

/* Which halves of the sheet the dancer has folded away ('moves', 'dictionary'). A device preference,
 * like the theme, so it is kept in localStorage and the sheet opens the way it was left. */
const PICK_FOLD_KEY = 'mypolemagazine-pick-folded';
const pickFolded = (() => {
  try { return new Set(JSON.parse(localStorage.getItem(PICK_FOLD_KEY) ?? '[]')); } catch { return new Set(); }
})();
const togglePickFold = (group) => {
  if (pickFolded.has(group)) pickFolded.delete(group); else pickFolded.add(group);
  try { localStorage.setItem(PICK_FOLD_KEY, JSON.stringify([...pickFolded])); } catch { /* private mode */ }
};

/* What the add control reads, and what a row already in the list says.
 *
 * Both ways in ask the same question - can I add this? - so both answer it in the same shape: the +
 * for current goals, the one list a dancer adds to often enough that words beside every name would be
 * noise, and a word for a collection, where the name above the button is the only other thing on the
 * line and there is room to say it. A + is not a word a screen reader can say, so the button carries
 * its own label, naming the list it adds to. */
const addLabel = (target) => `Add to ${target.isDefault ? 'current goals' : `“${target.name}”`}`;

async function loadAddPanel(moves, target) {
  return {
    moves,
    entries: await store.listEntries(),
    linked: new Map(moves.filter((m) => m.dictEntryId).map((m) => [m.dictEntryId, m])),
  };
}

/* Rows already in the list go last. The panel is for adding something, so what can still be added
 * stays where the eye starts; what is already done collects at the bottom instead of interrupting
 * the names a dancer is scanning for. Array#sort is stable, so each group keeps its own order. */
const alreadyLast = (rows, isAlready) => [...rows].sort((a, b) => Number(isAlready(a)) - Number(isAlready(b)));

/* One row in the add sheet: the name with one grey line under it, and on the right a round +. The
 * whole card is the button, so a tap anywhere on it adds the move (owner, 2026-12-01). Once it is in
 * the list the row is greyed out with a quiet "Added" and does nothing. */
const pickRow = ({ name, added, addAttrs, addedWord, target, key = '' }) => {
  /* Only the name for now (owner, 2026-12-01): no difficulty, nickname or detail line under it. The
   * search still matches nicknames; the row just does not say which one matched. */
  const text = html`<span class="pick-text">
    <span class="pick-name">${name}</span>
  </span>`;
  return added
    ? html`<li class="pick-row is-added"><div class="pick-card" aria-disabled="true" tabindex="-1" ${key ? raw(`data-added-key="${esc(key)}"`) : ''}>${text}
        <span class="pick-added" role="img" aria-label="${addedWord}">${checkIcon}</span></div></li>`
    : html`<li class="pick-row"><button type="button" class="pick-card" ${addAttrs}
        aria-label="${name}: ${addLabel(target)}">${text}<span class="pick-add" aria-hidden="true">${plusIcon}</span></button></li>`;
};

const newMoveHref = (target, q) => `#/move/new?cat=${encodeURIComponent(target.id)}${q.trim() ? `&name=${encodeURIComponent(q.trim())}` : ''}`;
const newMoveLabel = (q) => (q.trim() ? `New move “${q.trim()}”` : 'New move');

function addPanelHtml(target, title) {
  return html`
    <div class="pick-sheet" id="goal-add">
      <div class="sheet-head">
        <h2 id="goal-dialog-title">${title}</h2>
        <button type="button" class="sheet-x" id="goal-add-x" aria-label="Close ${title}">${crossIcon}</button>
      </div>
      <label class="search-box pick-search">${searchIcon}
        <input type="search" id="goal-q" placeholder="Search moves"
          aria-label="Search the dictionary and your moves" autocomplete="off" value="${goalQuery}">
      </label>
      <div class="pick-list" id="goal-results"></div>
      <p class="sr-only" id="goal-live" role="status" aria-live="polite"></p>
      <div class="pick-foot">
        <a class="btn primary pick-new" id="goal-new" href="${newMoveHref(target, goalQuery)}">${plusIcon}<span>${newMoveLabel(goalQuery)}</span></a>
      </div>
    </div>`;
}

function goalDialog() {
  let dialog = $('#goal-dialog');
  if (!dialog) {
    document.body.insertAdjacentHTML('beforeend',
      '<dialog class="sheet goal-sheet" id="goal-dialog" aria-labelledby="goal-dialog-title"></dialog>');
    dialog = $('#goal-dialog');
    dialog.addEventListener('close', () => {
      dialog.innerHTML = '';
      goalPanel = null;
      goalQuery = '';   // the next time the sheet opens, it opens on everything
      route({ keepScroll: true });
    });
    /* The rows only pick a move; the one way out of the sheet to another page is + New move, and the
     * sheet has to go with it: left open, it would sit over the form it sent you to. Adding a goal
     * does not move the hash, so this cannot close the panel on the thing the panel is for. */
    addEventListener('hashchange', () => { if (dialog.open) dialog.close(); });
  }
  return dialog;
}

async function drawGoalPanel() {
  if (!goalPanel) return;
  const { target, where } = goalPanel;
  const moves = await store.listMoves(store.currentUser().id);
  const data = await loadAddPanel(moves, target);
  const title = target.isDefault ? 'Add to current goals' : 'Add to collection';
  goalDialog().innerHTML = String(addPanelHtml(target, title));
  wireAddPanel(target, where, data);
}

async function openGoalPanel(target, where) {
  goalPanel = { target, where };
  const dialog = goalDialog();
  await drawGoalPanel();
  if (!dialog.open) dialog.showModal();
}

function wireAddPanel(target, where, { moves, entries, linked }) {

  /* The cross in the panel's corner. Closing the panel is closing the dialog it lives in - the same
   * thing Escape and a tap outside already do - so it is wired to the same call. It was drawn but
   * never listened to: the one control in the app that did nothing at all. */
  $('#goal-add-x')?.addEventListener('click', () => goalDialog().close());

  /* A tap adds the row and changes only that row, in place (plan 7.3): the list is not redrawn or
   * re-sorted while the sheet is open, so the scroll and the focus stay put. "Adding…" while it saves;
   * a failure says so under the name, with no toast; Home behind the sheet redraws on close. */
  const live = $('#goal-live');
  const busy = new Set();
  const addInPlace = async (btn, name, save) => {
    const key = btn.dataset.goalEntry ?? btn.dataset.goalMove;
    if (busy.has(key)) return;
    busy.add(key);
    const li = btn.closest('.pick-row');
    const plus = $('.pick-add', btn);
    const plusHtml = plus.innerHTML;
    const oldError = $('.pick-error', li);
    if (oldError) oldError.textContent = '';
    plus.classList.add('is-busy');
    plus.textContent = 'Adding…';
    btn.setAttribute('aria-busy', 'true');
    try {
      await save();
      li.outerHTML = String(pickRow({ name, added: true, addedWord, target, key }));
      live.textContent = `Added ${name} to ${target.isDefault ? 'Current goals' : `“${target.name}”`}.`;
      $$('#goal-results [data-added-key]').find((el) => el.dataset.addedKey === key)?.focus({ preventScroll: true });
    } catch (err) {
      console.error(err);
      plus.classList.remove('is-busy');
      plus.innerHTML = plusHtml;
      btn.removeAttribute('aria-busy');
      if (oldError) oldError.textContent = '! Couldn’t add. Try again.';
      else $('.pick-text', btn).insertAdjacentHTML('beforeend', '<span class="pick-error">! Couldn’t add. Try again.</span>');
    } finally { busy.delete(key); }
  };

  const addFromDictionary = (btn) => {
    const entry = entries.find((e) => e.id === btn.dataset.goalEntry);
    if (!entry) return undefined;
    return addInPlace(btn, entry.name, async () => {
      const mine = linked.get(entry.id);
      if (mine) {
        await store.addToCategory(mine.id, target.id);
        mine.categoryIds = [...mine.categoryIds, target.id];
        if (!target.isDefault) toast(`${entry.name} is in ${where}.`);
      } else {
        /* No rating the dancer never chose (plan 7.3.3, K8): the move starts "not rated". */
        const made = await store.saveMove({ name: entry.name, status: 'goal', difficulty: null, dictEntryId: entry.id, categoryIds: [target.id] });
        moves.push(made);
        linked.set(entry.id, made);
        if (!target.isDefault) toast(`${entry.name} added. Open it to add entries, exits and notes.`);
      }
    });
  };

  const addedWord = target.isDefault ? 'Added' : 'In collection';

  /* My moves, the separator, then dictionary results (owner, 2026-12-01: my own moves first). Each half
   * keeps its own heading and count, says so when nothing in it matches, and folds away from its
   * heading; the count stays visible while it is folded, so a search still shows what it found. */
  const drawResults = () => {
    const box = $('#goal-results');
    if (!box) return;
    const q = goalQuery.trim().toLowerCase();
    /* Each move appears once (plan 7.3.1): a trick I already log is listed under My moves only, and
     * that row is also found by the trick's dictionary name and its other names. */
    const entryOf = (m) => (m.dictEntryId ? entries.find((e) => e.id === m.dictEntryId) : null);
    const dictMatches = entries.filter((e) => entryMatch(e, goalQuery).matches);
    const dictRows = dictMatches.filter((e) => !linked.has(e.id));
    const moveRows = alreadyLast(moves.filter((m) => !q || m.name.toLowerCase().includes(q)
      || (entryOf(m) && entryMatch(entryOf(m), goalQuery).matches)),
    (m) => m.categoryIds.includes(target.id));

    const dictItems = dictRows.map((e) => pickRow({
      name: e.name,
      added: false,
      addAttrs: raw(`data-goal-entry="${esc(e.id)}"`),
      addedWord,
      target,
    }));
    const moveItems = moveRows.map((m) => pickRow({
      name: m.name,
      added: m.categoryIds.includes(target.id),
      addAttrs: raw(`data-goal-move="${esc(m.id)}"`),
      addedWord,
      target,
    }));

    const group = (key, title, count, items) => {
      const open = !pickFolded.has(key);
      return html`<section class="pick-group" aria-labelledby="pick-${key}-h">
        <h3 class="pick-group-head" id="pick-${key}-h">
          <button type="button" class="pick-group-toggle" data-pick-fold="${key}" aria-expanded="${open}"
            aria-controls="pick-${key}-rows">${chevronIcon}<span>${title}</span><span class="count">${count}</span></button>
        </h3>
        <ul class="pick-rows" id="pick-${key}-rows" ${open ? '' : raw('hidden')}>${items}</ul>
      </section>`;
    };
    box.innerHTML = String(html`
      ${group('moves', 'My moves', moveRows.length, moveItems.length ? moveItems
        : html`<li class="pick-empty">${moves.length ? 'None of your moves match that.' : 'You have not logged a move yet.'}</li>`)}
      ${group('dictionary', 'Dictionary', dictRows.length, dictItems.length ? dictItems
        : html`<li class="pick-empty">${dictMatches.length ? 'All matching tricks are in your moves above.' : 'No tricks match that.'}</li>`)}`);

    $$('[data-pick-fold]', box).forEach((btn) => btn.addEventListener('click', () => {
      togglePickFold(btn.dataset.pickFold);
      const open = !pickFolded.has(btn.dataset.pickFold);
      btn.setAttribute('aria-expanded', String(open));
      $(`#${btn.getAttribute('aria-controls')}`).hidden = !open;
    }));

    $$('[data-goal-entry]', box).forEach((btn) => btn.addEventListener('click', () => addFromDictionary(btn)));
    $$('[data-goal-move]', box).forEach((btn) => btn.addEventListener('click', () => {
      const m = moves.find((x) => x.id === btn.dataset.goalMove);
      if (!m) return;
      addInPlace(btn, m.name, async () => {
        await store.addToCategory(m.id, target.id);
        m.categoryIds = [...m.categoryIds, target.id];
        if (!target.isDefault) toast(`Added to ${where}.`);
      });
    }));
  };

  /* The New move button follows the search, so the name the form opens with is what was typed. */
  const newBtn = $('#goal-new');
  $('#goal-q')?.addEventListener('input', (e) => {
    goalQuery = e.target.value;
    newBtn.href = newMoveHref(target, goalQuery);
    newBtn.querySelector('span').textContent = newMoveLabel(goalQuery);
    drawResults();
  });
  drawResults();
}

/* The order a dancer dragged their goals into. `order` is a Map of collection id -> place, so a list
 * nobody has rearranged - or a project where goal-order.sql has not been run, where every place is
 * missing - keeps the order it arrived in, which is newest edit first. Array#sort is stable and every
 * comparison here is equal in that case, so nothing moves. */
const orderInGoals = (moves, categoryId) => [...moves].sort((a, b) =>
  (a.order?.get(categoryId) ?? Number.MAX_SAFE_INTEGER) - (b.order?.get(categoryId) ?? Number.MAX_SAFE_INTEGER));

/* Dragging a goal card into a new place.
 *
 * The card is the handle: a press anywhere on it can pick it up, except on its real controls - the
 * status menu, Remove - which keep their own tap. The name is a link stretched over the whole card, so
 * a press on the card's face lands on that link; it is allowed through, because a press that never
 * moves is still a tap and the browser still gets its click.
 *
 * The hard part is a finger. Press-and-drag on a card is also how the page scrolls, so on touch the
 * card is picked up by a hold: stay still on it for a moment and it lifts, move first and it was a
 * scroll. A mouse has nothing to tell apart, so a few pixels of travel start the drag.
 *
 * The card follows the finger with a transform, which does not reflow the list under it, and the card
 * whose place it would take shows a pink edge instead. The order is written once, on release - a
 * request per pixel dragged would be a request per pixel dragged. */
let goalDrag = null;
/* When the last drag ended. A drag finishes with a click - the card is a link - and that click would
 * open the move the dancer just moved, so the one click just after a drag is swallowed. A tap that
 * never became a drag leaves the number alone and the link works as usual. */
let goalDragEndedAt = 0;

const goalCards = () => (goalDrag ? [...goalDrag.list.querySelectorAll('[data-goal-card]')] : []);

function settleGoalDrag() {
  for (const card of goalCards()) {
    card.classList.remove('reordering', 'drop-before');
    card.style.transform = '';
  }
  goalDrag = null;
}

/* The card has been picked up: it is drawn as lifted, it is the pointer's from now on - so the moves
 * keep arriving even when the finger leaves the card it started on - and the press is no longer a tap,
 * which is what keeps a long hold from opening the move. */
function activateGoalDrag() {
  if (!goalDrag || goalDrag.active) return;
  clearTimeout(goalDrag.timer);
  goalDrag.active = true;
  goalDrag.moved = true;
  goalDrag.card.classList.add('reordering');
  try { goalDrag.card.setPointerCapture(goalDrag.pointerId); } catch { /* already released */ }
}

function endGoalDrag(save) {
  if (!goalDrag) return;
  clearTimeout(goalDrag.timer);
  const { list, goals, card, slot, from, active } = goalDrag;
  if (!active) {
    goalDrag = null;                       // a press that never picked the card up: the tap goes through
    return;
  }
  goalDragEndedAt = Date.now();
  settleGoalDrag();
  if (!save || slot === from) return;      // dropped where it was: there is nothing to write
  const ids = [...list.querySelectorAll('[data-goal-card]')]
    .map((c) => c.dataset.goalCard).filter((id) => id !== card.dataset.goalCard);
  ids.splice(Math.min(slot, ids.length), 0, card.dataset.goalCard);
  saveGoalOrder(goals.id, ids, '');
}

/* Writes an order and redraws from it either way. The redraw is what makes a failed save honest: the
 * card has already been dropped where the finger left it, so the list has to be shown the order the
 * database actually holds rather than the one it was asked to hold. */
async function saveGoalOrder(categoryId, ids, message) {
  await attempt(async () => {
    try {
      await store.setCategoryOrder(categoryId, ids);
    } finally {
      await route({ keepScroll: true });
    }
    if (message) toast(message);
  });
}

function wireGoalReorder(list, goals) {
  if (!list) return;
  const SLOP = 5;                          // px of travel before a press counts as a drag
  const HOLD = 200;                        // ms a finger rests on a card before it is picked up

  list.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (goalDrag) return;                  // one card at a time
    const card = e.target.closest('[data-goal-card]');
    if (!card) return;
    /* The card's face is the stretched name link, and the grip is a button that is the keyboard's
     * handle: both pick the card up. Everything else inside it - the status menu, Remove - is a
     * control first and a surface never. */
    const control = e.target.closest('button, select, option, a, input, textarea, label');
    if (control && !control.closest('[data-grip]') && !control.matches('.trick-name a')) return;

    const from = [...list.querySelectorAll('[data-goal-card]')].indexOf(card);
    if (e.pointerType === 'mouse') e.preventDefault();   // no selection, no native link drag
    goalDrag = {
      list, goals, card, pointerId: e.pointerId, from,
      startY: e.clientY, moved: false, active: false, slot: from, timer: 0,
    };
    /* A mouse is captured only once it travels (below), so a plain click still lands on the move's
     * link and opens it; a finger holds still first, because until it does the press could still be
     * the start of a scroll. */
    if (e.pointerType !== 'mouse') goalDrag.timer = setTimeout(activateGoalDrag, HOLD);
  });

  list.addEventListener('pointermove', (e) => {
    if (!goalDrag || e.pointerId !== goalDrag.pointerId) return;
    const dy = e.clientY - goalDrag.startY;
    if (!goalDrag.active) {
      if (e.pointerType !== 'mouse') {
        /* A finger that moved before the hold was over was scrolling, not picking the card up:
         * forget the press and let the scroll be a scroll. */
        if (Math.abs(dy) > SLOP) { clearTimeout(goalDrag.timer); goalDrag = null; }
        return;
      }
      if (Math.abs(dy) < SLOP) return;
      goalDrag.active = true;
      try { goalDrag.card.setPointerCapture(goalDrag.pointerId); } catch { /* released already */ }
    }
    if (!goalDrag.moved) {
      if (Math.abs(dy) < SLOP) return;
      goalDrag.moved = true;
      goalDrag.card.classList.add('reordering');
    }
    goalDrag.card.style.transform = `translateY(${dy}px)`;
    /* Which slot it would land in: the number of other cards whose middle the finger is below. The
     * card being dragged is left out, so the slot is an index among the cards that stay put. */
    const others = goalCards().filter((c) => c !== goalDrag.card);
    const slot = others.findIndex((c) => {
      const box = c.getBoundingClientRect();
      return e.clientY < box.top + box.height / 2;
    });
    goalDrag.slot = slot < 0 ? others.length : slot;
    others.forEach((c, i) => c.classList.toggle('drop-before', i === goalDrag.slot));
  });

  list.addEventListener('pointerup', () => endGoalDrag(true));
  list.addEventListener('pointercancel', () => endGoalDrag(false));

  /* Once a card is picked up the page must not scroll under it. touchmove is the one event whose
   * preventDefault still stops a scroll, and it has to be listened to non-passively to be allowed to;
   * nothing is prevented before the hold finishes, which is what keeps ordinary scrolling working. */
  list.addEventListener('touchmove', (e) => {
    if (goalDrag?.active) e.preventDefault();
  }, { passive: false });
  /* A long press on a link would otherwise open the browser's own menu halfway through a drag. */
  list.addEventListener('contextmenu', (e) => {
    if (goalDrag?.active) e.preventDefault();
  });

  /* The same move with a keyboard, because a drag is the one gesture a keyboard cannot make. Every
   * grip is a button and a button that does nothing when it is pressed is a lie: the arrow keys move
   * the card it belongs to, one place at a time, and the focus follows it so a second press continues
   * from where the first one left off. */
  list.addEventListener('keydown', (e) => {
    const grip = e.target.closest('[data-grip]');
    if (!grip) return;
    const step = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0;
    if (!step) return;
    e.preventDefault();
    const id = grip.dataset.grip;
    const ids = [...list.querySelectorAll('[data-goal-card]')].map((c) => c.dataset.goalCard);
    const from = ids.indexOf(id);
    const to = from + step;
    if (from < 0 || to < 0 || to >= ids.length) return;
    ids.splice(to, 0, ...ids.splice(from, 1));
    attempt(async () => {
      try {
        await store.setCategoryOrder(goals.id, ids);
      } finally {
        await route({ keepScroll: true });
        /* The redraw replaces the list, so the old element is not where the new grip is: look it up
         * in the document, or the focus would be dropped on the floor with the old markup. */
        $(`[data-goal-card="${id}"] [data-grip]`)?.focus();
      }
    });
  });
}

/* A pointer let go somewhere else still ends a drag - a browser can drop capture on a system gesture,
 * and a card left floating would be worse than a reorder that did not happen. Installed once here,
 * not once per visit to the home screen. */
document.addEventListener('pointerup', (e) => {
  if (goalDrag && e.pointerId === goalDrag.pointerId) endGoalDrag(true);
}, true);

/* The click a drag ends with - the card is a link - is swallowed, so the move does not open under the
 * finger that has just put it somewhere else. Only a card, and only just after a drag, so the next tap
 * anywhere else is untouched. */
document.addEventListener('click', (e) => {
  if (Date.now() - goalDragEndedAt > 500 || !e.target.closest('[data-goal-card]')) return;
  e.preventDefault();
  e.stopPropagation();
}, true);

/* A one-time tip (design plan 3.9): dismissed once, gone for good on this device. */
/* A required field: the owner's chunky six-arm asterisk after its label (2026-12-01). The input's own
 * `required` already tells a screen reader, so the mark is hidden from it rather than read twice. */
const REQ = raw('<span class="req" aria-hidden="true"></span>');
const hintKey = (key) => `mpm.hint.${key}`;
const hintDismissed = (key) => { try { return localStorage.getItem(hintKey(key)) === '1'; } catch { return false; } };
/* Dismissed, the chip leaves an empty line of the same height behind (owner, 2026-12-01: the window
 * must not resize when the tip goes). */
const hintChip = (key, text, { keepSpace = true } = {}) => (hintDismissed(key)
  ? (keepSpace ? html`<p class="hint is-gone" aria-hidden="true"></p>` : '')
  : html`<p class="hint" data-hint="${key}" ${keepSpace ? '' : raw('data-hint-drop')}>
  <span>${text}</span>
  <button type="button" class="hint-x" data-hint-x="${key}" aria-label="Dismiss tip">${crossIcon}</button>
</p>`);
/* Safe to call again after more chips are drawn: each × is wired once. In a drawer (data-hint-drop) the
 * chip goes altogether; on a page it leaves its line so the window keeps its size. */
function wireHints(root = document) {
  $$('[data-hint-x]', root).filter((btn) => !btn.dataset.wired).forEach((btn) => { btn.dataset.wired = '1'; btn.addEventListener('click', () => {
    const chip = btn.closest('[data-hint]');
    try { localStorage.setItem(hintKey(btn.dataset.hintX), '1'); } catch { /* private mode */ }
    chip.classList.add('is-leaving');
    /* Focus moves on to the next control rather than falling to the page. */
    const drawer = chip.closest('dialog');
    const next = drawer ?? $('#add-goal-toggle') ?? app;
    setTimeout(() => {
      if (chip.hasAttribute('data-hint-drop')) { chip.remove(); next.focus({ preventScroll: true }); return; }
      chip.replaceChildren();
      chip.removeAttribute('data-hint');
      chip.className = 'hint is-gone';
      chip.setAttribute('aria-hidden', 'true');
      next.focus({ preventScroll: true });
    }, 150);
  }); });
}

/* Home (run 3, the owner's frame). Desktop: a lilac sidebar - the greeting, the avatar in an ice dotted
 * frame, the "Back to the POLE" sticker, the live goal count and the heart line - beside the main
 * window, which has the star strip, the sparkle and "Current goals", "+ Add goal" at the top right,
 * column labels and one row card per goal. Phone: the sidebar folds into one greeting window above the
 * goals, and the sticker and heart line move below them, so the goals stay above the fold. */
async function viewHome() {
  setTitle('Home');
  const me = store.currentUser();

  let goals = null;
  let goalsNote = '';
  try { goals = await store.ensureGoalsCategory(); }
  catch (err) { goalsNote = err.message; }

  const moves = await store.listMoves(me.id);
  const inGoals = goals ? orderInGoals(moves.filter((m) => m.categoryIds.includes(goals.id)), goals.id) : [];
  const count = inGoals.length;
  sideCount(count);   // the sidebar's "On your list" follows this page's own count

  const addButton = html`
    <button type="button" class="btn primary" id="add-goal-toggle" aria-haspopup="dialog">${plusIcon}<span>Add goal</span></button>`;
  const heart = html`<p class="home-heart">You are my other me <span class="heart" aria-hidden="true">&#x2665;&#xFE0E;</span></p>`;
  const sticker = (cls) => html`<div class="home-sticker ${cls}"><img src="assets/figma/back-to-the-pole.svg" alt="" width="218" height="148"></div>`;

  show(html`
    <div class="home">
      <section class="win home-main" aria-labelledby="home-title">
        <div class="win-strip"><img class="star-strip" src="assets/figma/star-strip.svg" alt="" width="168" height="34"></div>
        <div class="win-body">
          <div class="home-head">
            <h1 class="home-title" id="home-title">Current goals</h1>
            ${goals ? addButton : ''}
          </div>

          ${goalsNote ? html`
            <div class="empty">
              <h3>Current goals is not set up</h3>
              <p>${goalsNote}</p>
              <p class="muted fineprint">Run <code>supabase/current-goals.sql</code> once in the Supabase SQL
                editor: it gives every profile its own Current goals collection.</p>
            </div>` : ''}

          ${!goals ? '' : count ? html`
            <div class="goal-cols" aria-hidden="true"><span>Move</span><span>Status</span><span>How hard</span></div>
            <ol class="goal-list" id="goal-list">
              ${inGoals.map((m) => html`
                <li class="goal-row" data-goal-card="${m.id}">
                  ${count > 1 ? html`<button type="button" class="icon-btn goal-grip" data-grip="${m.id}"

                    aria-label="Reorder ${m.name}: drag, or use the arrow keys">${gripIcon}</button>` : html`<span class="goal-grip-gap"></span>`}
                  <div class="goal-name trick-name">
                    <a href="#/move/${m.id}">${m.name}</a>
                    ${saveStamp(`status:${m.id}`, { idle: updatedLabel(m.updatedAt), cls: 'goal-sub' })}
                  </div>
                  <div class="goal-status">${statusSelect(m)}</div>
                  <div class="goal-meter">
                    ${meter(m.difficulty, { name: m.name, size: 'goal-meter-lg' })}
                    ${meter(m.difficulty, { name: m.name, size: 'meter--stack goal-meter-sm' })}
                  </div>
                  <button type="button" class="icon-btn remove-x goal-x" data-drop="${m.id}"

                    aria-label="Remove ${m.name} from current goals">${crossIcon}</button>
                </li>`)}
            </ol>
            ${count > 1 ? hintChip('reorder', 'Drag to reorder') : ''}` : html`
            <div class="home-empty">
              <h3>No goals yet</h3>
              <p>Pick the moves you’re working on next. Tap Add goal to choose from the dictionary or your own moves.</p>
            </div>`}
        </div>
      </section>

      <div class="home-below">${sticker('')}${heart}</div>
    </div>
  `);

  if (!goals) return;
  wireStatusSelects();
  wireHints();
  wireGoalReorder($('#goal-list'), goals);
  /* Taking a goal off the list asks first - the same way deleting a move or a collection does - and
   * says the move stays in My moves, because "remove" on its own reads like it might delete it. */
  $$('[data-drop]').forEach((btn) => btn.addEventListener('click', () => attempt(async () => {
    const name = inGoals.find((m) => m.id === btn.dataset.drop)?.name ?? 'this move';
    const off = await confirmDialog({
      title: `Remove “${name}” from your goals?`,
      body: 'It stays in My moves.',
      confirmLabel: 'Remove',
    });
    if (!off) return;
    await store.removeFromCategory(btn.dataset.drop, goals.id);
    await route({ keepScroll: true });
  })));
  $('#add-goal-toggle')?.addEventListener('click', () => attempt(() => openGoalPanel(goals, 'your current goals')));
}

//---------- my moves ----------

/* What the search box on My moves has typed in it, kept across redraws so a status change or a trip
 * into a move and back does not throw the search away. */
let moveQuery = '';

/* Every word typed has to appear somewhere on the move: its name, an entry, an exit, a combo, the
 * notes, a collection it is in, or how hard it is. Words rather than one phrase,
 * so "spin inverts" finds the spins filed under Inverts. */
function moveMatches(m, query, names) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const hay = [
    m.name, ...m.entries, ...m.exits, ...m.combos, m.notes,
    ...m.categoryIds.map((cid) => names.get(cid) ?? ''),
    store.difficultyLabel(m.difficulty),
  ].join(' ').toLowerCase();
  return words.every((w) => hay.includes(w));
}

async function viewMoves() {
  setTitle('My moves');
  const me = store.currentUser();
  const head = html`<div class="page-head">
      <h1>My moves</h1>
      <a class="btn primary" href="#/move/new">${plusIcon}<span>New move</span></a>
    </div>`;
  /* Placeholder cards while the lists load, and no count until there is one to give. */
  const startedOn = screenHash;
  /* Not on a redraw of this same screen (after declining an invitation, say): that would jump the scroll. */
  if (!$('#moves-title')) show(html`${head}
    <section class="block" aria-labelledby="moves-title">
      <div class="block-head"><h2 id="moves-title">Moves</h2></div>
      <div class="move-list" aria-busy="true">${[1, 2, 3].map(() => html`<div class="move-row skeleton" aria-hidden="true">
        <span class="move-row-main"><span class="sk-line"></span><span class="sk-line short"></span></span></div>`)}</div>
    </section>`);
  /* Mine and the ones I have joined: both are collections a move of mine can be in, and the tiles
   * below are how you get to either. */
  let cats; let moves; let invites;
  try {
    [cats, moves, invites] = await Promise.all([
      store.listMyCollections(), store.listMoves(me.id), store.listMyInvites(),
    ]);
  } catch (err) {
    if (screenHash !== startedOn) return;
    show(html`${head}<div class="empty"><p>Couldn't load your moves: ${String(err?.message ?? err).replace(/\.$/, '')}.</p>
      <button type="button" class="btn" id="moves-retry">Try again</button></div>`);
    $('#moves-retry').addEventListener('click', () => route({ keepScroll: true }));
    return;
  }
  if (screenHash !== startedOn) return;   // the dancer has already gone somewhere else
  const names = new Map(cats.map((c) => [c.id, c.name]));
  const goalsId = cats.find((c) => c.isDefault && c.userId === me.id)?.id ?? '';

  /* An invitation is a full-width card above the collections strip: it is a question with an answer
   * owed on it, so it stays big rather than scrolling sideways with the tiles. Accepting goes straight
   * to the collection; declining leaves the screen where it was, with one fewer question on it. */
  const inviteTiles = invites.map((i) => html`
    <div class="coll-tile coll-invite">
      <span class="coll-invite-main">
        <span class="coll-name">${i.name}</span>
        <span class="coll-invite-from">Invitation from ${i.ownerName}</span>
      </span>
      <span class="coll-invite-actions">
        <button type="button" class="btn small primary" data-invite-accept="${i.id}"
          aria-label="Accept the invitation to ${i.name}">Accept</button>
        <button type="button" class="btn small" data-invite-decline="${i.id}"
          aria-label="Decline the invitation to ${i.name}">Decline</button>
      </span>
    </div>`);

  /* A joined collection says "Shared" where the others give the number of moves of mine in it: the
   * count would read 0 for a class that is full of everybody else's work. */
  const collections = html`
    <section class="coll-section" aria-labelledby="coll-title">
      <h2 class="subhead" id="coll-title">Collections</h2>
      ${invites.length ? html`<div class="invite-list">${inviteTiles}</div>` : ''}
      <div class="coll-grid">
        <button type="button" class="coll-tile coll-new" id="new-cat-open" aria-haspopup="dialog">
          <span class="coll-plus" aria-hidden="true">+</span>
          <span class="coll-name">New collection</span>
        </button>
        ${cats.filter((c) => c.id !== goalsId).map((c) => html`
          <a class="coll-tile" href="#/collection/${c.id}">
            <span class="coll-name">${c.name}</span>
            ${c.userId === me.id
              ? html`<span class="count">${moves.filter((m) => m.categoryIds.includes(c.id)).length}</span>`
              : html`<span class="coll-shared">shared</span>`}
          </a>`)}
      </div>
    </section>`;

  show(html`
    ${head}
    ${collections}
    <section class="block" aria-labelledby="moves-title">
      <div class="block-head">
        <h2 id="moves-title">Moves</h2>
        <span class="block-count" id="move-count">${moves.length}</span>
      </div>
      ${moves.length ? html`
        <div class="search-box">
          ${searchIcon}
          <input type="search" id="move-search" placeholder="Search moves and move components"
            aria-label="Search your moves" autocomplete="off" enterkeyhint="search" value="${moveQuery}">
          <button type="button" class="search-clear" id="move-search-clear" aria-label="Clear search"
 hidden>${crossIcon}</button>
        </div>
        <div class="move-list" id="move-list"></div>` : html`
        <div class="empty">
          <h3>No moves yet</h3>
          <p>Log the first move you're working on. Only the name is needed.</p>
          <a class="btn primary" href="#/move/new">${plusIcon}<span>New move</span></a>
        </div>`}
    </section>`);

  $$('[data-invite-accept]').forEach((btn) => btn.addEventListener('click', () => attempt(async () => {
    const cid = await store.respondToInvite(btn.dataset.inviteAccept, true);
    toast('You joined the collection.');
    go(`#/collection/${cid}`);
  })));
  $$('[data-invite-decline]').forEach((btn) => btn.addEventListener('click', () => attempt(async () => {
    await store.respondToInvite(btn.dataset.inviteDecline, false);
    toast('Invitation declined.');
    await route({ keepScroll: true });
  })));
  $('#new-cat-open').addEventListener('click', () => attempt(async () => {
    const cat = await newCollectionDialog();
    if (cat) go(`#/collection/${cat.id}`);
  }));

  if (!moves.length) return;
  const list = $('#move-list');
  const search = $('#move-search');
  const clear = $('#move-search-clear');
  const count = $('#move-count');
  const draw = () => {
    const rows = moves.filter((m) => moveMatches(m, moveQuery, names));
    clear.hidden = !moveQuery;
    count.textContent = moveQuery ? `${rows.length} of ${moves.length}` : String(moves.length);
    list.classList.toggle('is-empty', !rows.length);
    list.innerHTML = rows.length
      ? rows.map((m) => moveCard(m, names, '', { colls: true, updated: true, goalsId })).join('')
      : String(html`<div class="list-empty"><p>No moves match “${moveQuery.trim()}”.</p>
          <button type="button" class="btn-text" id="move-search-reset">Clear search</button></div>`);
    $('#move-search-reset')?.addEventListener('click', () => { search.value = ''; moveQuery = ''; draw(); search.focus(); });
  };
  draw();
  search.addEventListener('input', () => { moveQuery = search.value; draw(); });
  search.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && search.value) { e.preventDefault(); search.value = ''; moveQuery = ''; draw(); }
  });
  clear.addEventListener('click', () => { search.value = ''; moveQuery = ''; draw(); search.focus(); });
}

//---------- photos & videos ----------

const megabytes = (bytes) => Math.round(bytes / 1048576);

const fileSize = (bytes) => (bytes >= 1048576
  ? `${(bytes / 1048576).toFixed(bytes >= 10485760 ? 0 : 1)} MB`
  : `${Math.max(1, Math.round(bytes / 1024))} KB`);

function mediaSetupNote(err) {
  return /does not exist|schema cache|permission denied|bucket/i.test(err.message)
    ? html`Photo and video uploads are not switched on for this project yet: run
        <code>supabase/media.sql</code> in the Supabase SQL editor, then reload.`
    : html`Media could not be loaded: ${err.message}`;
}

const mediaGrid = (rows, me) => rows.length ? html`
  <div class="media-grid">
    ${rows.map((m) => html`
      <figure class="media-item">
        ${m.kind === 'video'
          ? html`<video src="${m.url}" controls preload="metadata" playsinline></video>`
          : html`<img src="${m.url}" alt="${m.caption || 'Photo'}" loading="lazy">`}
        ${m.ownerId === me.id ? html`<button type="button" class="media-remove" data-remove="${m.id}"
          aria-label="Remove this ${m.kind}">×</button>` : ''}
      </figure>`)}
  </div>` : html`<p class="muted"></p>`;

/* The + that adds a photo or video is the same mark the entries, exits and collections are added
 * with: a bare 34px icon rather than a button with words in it, so a page full of +s reads as one
 * gesture. The words live in the label, which is also what a screen reader hears. Written out at each
 * of the two places that draw one rather than in a helper: the id a button is wired by belongs in the
 * markup, where the test that hunts for buttons nobody listens to can see it. */

function wireMedia({ parent, rows, refresh }) {
  const input = $('#media-file');
  $('#media-add')?.addEventListener('click', () => input.click());

  input?.addEventListener('change', () => {
    const files = [...input.files];
    input.value = '';
    if (!files.length) return;
    attempt(async () => {
      for (const file of files) {
        toast(`Uploading ${file.name}…`);
        await store.uploadMedia(file, parent);
      }
      toast(files.length === 1 ? 'Added.' : `Added ${files.length} files.`);
      await refresh();
    });
  });

  /* Your own uploads can be deleted - from the x on a thumbnail or Delete on the big picture - after
   * one question, since a deleted file does not come back. */
  const remove = (id) => {
    const row = rows.find((m) => m.id === id);
    if (!row) return;
    attempt(async () => {
      const yes = await confirmDialog({
        title: `Delete this ${row.kind}?`,
        body: 'It is removed for everybody and cannot be brought back.',
        confirmLabel: 'Delete',
        danger: true,
      });
      if (!yes) return;
      await store.removeMedia(row);
      await refresh();
    });
  };
  $$('[data-remove]').forEach((btn) => btn.addEventListener('click', () => remove(btn.dataset.remove)));
  $('#media-stage')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-stage-remove]');
    if (btn) remove(btn.dataset.stageRemove);
  });
}

//---------- move ----------

/* 1-5, or null for a move that has not been rated (no bars filled, "Not rated" on its page). */
const levelOf = (value) => {
  const n = Math.round(Number(value));
  return value !== null && value !== '' && n >= 1 && n <= 5 ? n : null;
};
const levelWord = (level) => (level ? store.difficultyLabel(level) : 'Not rated');

/* How hard a move is, read at a glance: five short bars filled up to the level, and its name. */
const diffBars = (value, name = '') => meter(value, { name });

/* The editable meter (run 4, plan A2): one look on the move page and on Add / Edit move. The box has an
 * ink outline and a 2 px key shadow, so it reads as something to press (K4); a read-only meter stays
 * flat. Each dash is a 44 x 44 target. Unrated, the word is the invitation "Tap to rate"; rated, the
 * word and its clear-x sit together after the box as one unit (plan A4: the x that clears a value sits
 * right after that value). `radios` draws native radios for the form; otherwise buttons that save. */
const editWord = (level) => (level ? store.difficultyLabel(level) : 'Tap to rate');
const meterEdit = (value, { radios = false, id = 'diff-picker' } = {}) => {
  const level = levelOf(value) ?? 0;
  const dash = (i) => html`<span class="meter-dash${i <= level ? ' on' : ''}" aria-hidden="true"></span>`;
  return html`<span class="meter-pick meter-edit" id="${id}" ${radios ? raw('role="radiogroup"') : raw('role="group"')}
    aria-label="How hard is it for you?">
    <span class="meter-box">${[1, 2, 3, 4, 5].map((i) => (radios
      ? html`<label class="meter-hit"><input type="radio" name="difficulty" value="${i}"
          ${i === level ? raw('checked') : ''} aria-label="${store.difficultyLabel(i)}, ${i} of 5">${dash(i)}</label>`
      : html`<button type="button" class="meter-hit" data-diff="${i}"
          aria-label="${store.difficultyLabel(i)}, ${i} of 5" aria-pressed="${i === level ? 'true' : 'false'}">${dash(i)}</button>`))}</span>
    <span class="meter-value">
      <span class="meter-word${level ? '' : ' is-unrated'}" data-meter-word>${editWord(level)}</span>
      <button type="button" class="meter-x" data-diff="0" data-meter-clear
        aria-label="Clear how hard it is${level ? ` (${store.difficultyLabel(level)})` : ''}" ${level ? '' : raw('hidden')}>${crossIcon}</button>
    </span>
  </span>`;
};
const diffPicker = (value) => meterEdit(value);
/* Shows a level on an editable meter straight away, before (or without) a save. */
function setMeterEdit(root, level) {
  if (!root) return;
  $$('.meter-dash', root).forEach((d, i) => d.classList.toggle('on', i < level));
  $$('button.meter-hit', root).forEach((b, i) => b.setAttribute('aria-pressed', String(i + 1 === level)));
  const word = $('[data-meter-word]', root);
  word.textContent = editWord(level);
  word.classList.toggle('is-unrated', !level);
  const x = $('[data-meter-clear]', root);
  x.hidden = !level;
  x.setAttribute('aria-label', `Clear how hard it is${level ? ` (${store.difficultyLabel(level)})` : ''}`);
}

/* One choice out of a few, as a track with the chosen option lifted onto a pill. Native radios, so
 * arrow keys, a screen reader and the form all work without help. */
const segmented = ({ name, options, value, label, id = '' }) => html`
  <div class="segmented" role="radiogroup" aria-label="${label}" ${id ? raw(`id="${id}"`) : ''}>
    ${options.map((o) => html`<label class="segmented-opt">
      <input type="radio" name="${name}" value="${o.value}"
        ${String(o.value) === String(value) ? raw('checked') : ''}>
      <span>${o.label}</span>
    </label>`)}
  </div>`;

/* The photo or video a move's frame shows. A clip plays in place; a photo fills the frame. */
const stageMedia = (m, me = null) => html`${m.kind === 'video'
  ? html`<video src="${m.url}" controls preload="metadata" playsinline></video>`
  : html`<img src="${m.url}" alt="${m.caption || 'Photo'}">`}${me && m.ownerId === me.id
  ? html`<button type="button" class="stage-delete" data-stage-remove="${m.id}"
      aria-label="Delete this ${m.kind}">${trashIcon}<span>Delete</span></button>` : ''}`;

/* Who a page belongs to, above its title (run 4, plan A5): "MY MOVE" on my own move and on Add / Edit
 * move, "{NAME}'S MOVE" on another dancer's, "DICTIONARY ENTRY" on a trick. Plain text, not focusable
 * (the username inside another dancer's chip is the one link). */
const atGlyph = raw('<img class="eyebrow-icon" src="assets/figma/at-icon.svg" alt="" width="17" height="14">');
const eyebrow = (kind, inner = '') => html`<span class="eyebrow-chip is-${kind}">${kind === 'mine'
  ? html`${atGlyph}<span>My move</span>`
  : kind === 'dict' ? html`${bookIcon}<span>Dictionary entry</span>` : inner}</span>`;

/* "In the dictionary as Fireman Spin" or "Not in the dictionary", with the book on an ice disc. The
 * move page, Add move and Edit move share it (plan C4); the action after it (Change / Link) is the
 * caller's. */
const dictState = (linked) => html`<span class="dict-disc" aria-hidden="true">${bookIcon}</span>${linked
  ? html`<span>In the dictionary as <a class="dict-trick" href="#/dictionary/${linked.id}">${linked.name}</a></span>`
  : html`<span class="muted">Not in the dictionary</span>`}`;

/* A move page is the same page for everybody, built around one frame for its photos and videos:
 * the name above it, and everything else about the move listed under it as its attributes. The
 * frame and every attribute are drawn whether or not there is anything in them yet, so a dancer
 * can see what a move can hold before opening the editor; an empty attribute's Add opens the editor
 * at that field. The owner gets Edit and a status they can change in one tap; anybody else gets the
 * one thing they can do with it, which is save it to their own moves. */
async function viewMove(id) {
  const move = await store.getMove(id);
  if (!move) return notFound('That move does not exist, or it belongs to a private account.');
  setTitle(move.name);

  const me = store.currentUser();
  const mine = move.userId === me.id;
  const [owner, cats, entry] = await Promise.all([
    mine ? me : store.userById(move.userId),
    mine ? store.listMyCollections() : store.listCategories(move.userId),
    move.dictEntryId ? store.getEntry(move.dictEntryId) : null,
  ]);
  const names = new Map(cats.map((c) => [c.id, c.name]));
  const ownerName = owner?.username ?? 'this dancer';

  let media = [];
  let mediaNote = '';
  try { media = await store.listMedia({ moveId: move.id }); }
  catch (err) { mediaNote = mediaSetupNote(err); }
  await store.loadEntryIndex();

  /* An empty attribute: Add for the owner, which opens that field's overlay, and a quiet dash for
   * anybody else, who has nothing to add to somebody else's move. */
  const emptyValue = (field, label) => (mine
    ? html`<button type="button" class="attr-add" data-edit-field="${field}" aria-label="Add ${label}">${plusIcon}</button>`
    : html`<span class="attr-none">—</span>`);
  const chipsOf = (items) => html`<div class="chips">${items.map((t) => partChip({ text: t, count: 1 }))}</div>`;
  /* Current goals is Home's list, not a collection (plan K5): on my move it is the "✓ Current goal"
   * chip above the name, linking to Home, and it is left out of the Collections chips. */
  const goalsCat = cats.find((c) => c.isDefault && c.userId === move.userId) ?? null;
  const isGoal = mine && !!goalsCat && move.categoryIds.includes(goalsCat.id);
  const inCollections = move.categoryIds.filter((cid) => names.has(cid) && cid !== goalsCat?.id);
  const attrs = [
    { field: 'entries', label: 'Entries', value: move.entries.length ? chipsOf(move.entries) : '' },
    { field: 'exits', label: 'Exits', value: move.exits.length ? chipsOf(move.exits) : '' },
    { field: 'combos', label: 'Combos', value: move.combos.length ? chipsOf(move.combos) : '' },
    { field: 'notes', label: 'Notes', value: move.notes ? html`<p class="attr-notes">${move.notes}</p>` : '' },
  ];
  /* The owner can close the empty photo box with its ×; adding photos then lives in the attribute
   * list as one more "+ Add". Remembered per move in this browser only. */
  const placeholderHidden = mine && !media.length && !mediaNote && mediaPlaceholderHidden(move.id);
  /* The status bar can be closed with the x that shows on hover; it comes back from the list below. */
  const statusHidden = mine && hiddenOnMove(STATUS_HIDDEN_KEY, move.id);
  if (statusHidden) {
    attrs.unshift({ field: 'status', label: 'Status',
      value: html`<button type="button" class="attr-add" id="status-show" aria-label="Show the status bar">${plusIcon}</button>` });
  }
  if (placeholderHidden) {
    attrs.push({ field: 'media', label: 'Photos & videos',
      value: html`<button type="button" class="attr-add" id="media-add" aria-label="Add photos or videos">${plusIcon}</button>` });
  }

  /* The frame keeps one shape whatever is in it: empty, one photo, or a run of clips with the rest as
   * thumbnails underneath. The owner's empty frame is the upload button itself. */
  const first = media[0];
  const frame = mediaNote
    ? html`<div class="media-stage is-empty"><p class="media-stage-note">${mediaNote}</p></div>`
    : first ? html`
      <div class="media-stage" id="media-stage">${stageMedia(first, me)}</div>
      ${media.length > 1 || mine ? html`<div class="media-thumbs" role="group" aria-label="Photos and videos">
        ${media.map((m, i) => html`<span class="media-thumb">
          <button type="button" class="media-thumb-btn${i === 0 ? ' is-on' : ''}" data-stage="${i}"
            aria-label="Show ${m.kind} ${i + 1} of ${media.length}" aria-pressed="${i === 0 ? 'true' : 'false'}">
            ${m.kind === 'video' ? html`<video src="${m.url}" preload="metadata" muted playsinline></video>`
              : html`<img src="${m.url}" alt="" loading="lazy">`}
          </button>
          ${m.ownerId === me.id ? html`<button type="button" class="media-remove" data-remove="${m.id}"
            aria-label="Remove this ${m.kind}">${crossIcon}</button>` : ''}
        </span>`)}
        ${mine ? html`<button type="button" class="media-thumb media-thumb-add" id="media-add"
          aria-label="Add photos or videos">${plusIcon}</button>` : ''}
      </div>` : ''}`
      : placeholderHidden ? ''
      : mine ? html`
        <div class="media-empty-wrap">
          <button type="button" class="media-stage is-empty" id="media-add" aria-label="Add photos or videos">
            <span class="cam-plus" aria-hidden="true">${cameraIcon}${plusIcon}</span>
          </button>
          <button type="button" class="meter-x media-empty-hide" id="media-placeholder-close"
            aria-label="Hide the photo box">${crossIcon}</button>
        </div>`
        : html`<div class="media-stage is-empty">${cameraIcon}<span>No photos or videos yet</span></div>`;

  show(html`
    <div class="page-bar">
      ${backLink(mine ? backTo('#/moves') : `#/user/${move.userId}`, mine ? 'Back' : `${ownerName}'s profile`)}
      ${mine
        ? html`<a class="btn small edit-move" href="#/move/${move.id}/edit">${pencilIcon}<span>Edit move</span></a>`
        : html`<button type="button" class="btn small primary" id="copy"
>${plusIcon}<span>Save to my moves</span></button>`}
    </div>

    <header class="move-hero">
      <p class="eyebrow-line">${mine ? eyebrow('mine') : eyebrow('other',
        html`<span><a href="#/user/${move.userId}">${ownerName}</a>’s move</span>`)}${isGoal
        ? html`<a class="chip is-on goal-chip" href="#/">${checkIcon}<span>Current goal</span></a>` : ''}</p>
      <h1>${move.name}</h1>
      <div class="dict-line">
        <span class="dict-state">${dictState(entry)}</span>
        ${mine ? html`<button type="button" class="btn-text" id="dict-change"
          aria-label="${entry ? 'Change' : 'Link'} the dictionary trick for ${move.name}">${entry ? 'Change' : 'Link'}</button>` : ''}
      </div>
      <div class="move-ctls">
        ${mine && !statusHidden ? html`<section class="move-ctl" aria-labelledby="status-label">
          <div class="ctl-head">
            <span class="ctl-label" id="status-label">Status</span>
            ${saveStamp(`status:${move.id}`)}
            <button type="button" class="meter-x ctl-hide" id="status-hide"
              aria-label="Hide the status on this page">${crossIcon}</button>
          </div>
          ${statusSelect(move, 'status-label')}
        </section>` : ''}
        <section class="move-ctl" aria-labelledby="diff-label">
          <div class="ctl-head">
            <span class="ctl-label" id="diff-label">${mine ? 'How hard for you' : 'How hard for them'}</span>
            ${mine ? saveStamp(`diff:${move.id}`) : ''}
          </div>
          ${mine ? diffPicker(move.difficulty) : diffBars(move.difficulty, move.name)}
        </section>
      </div>
    </header>

    <section class="move-media" aria-label="Photos and videos">
      ${mine ? html`<input type="file" id="media-file" accept="image/*,video/*" multiple hidden>` : ''}
      ${frame}
    </section>

    <dl class="detail-list">
      ${attrs.map((a) => html`<div class="detail-row">
        <dt>${a.label}</dt>
        <dd>${a.value || emptyValue(a.field, a.label.toLowerCase())}</dd>
        ${mine && a.value && FIELD_DIALOGS[a.field] ? html`<button type="button" class="icon-btn plain row-edit"
          data-edit-field="${a.field}"
          aria-label="Edit ${a.label.toLowerCase()}">${pencilIcon}</button>` : ''}
      </div>`)}
    </dl>

    <div class="move-colls">
      <span class="move-colls-label">Collections</span>
      <div class="chips">${inCollections.map((cid) => html`<a class="chip" href="#/collection/${cid}">${names.get(cid)}</a>`)}${mine
          ? html`<button type="button" class="colls-add" data-edit-field="cats"
 aria-label="Add or remove collections">${plusIcon}</button>`
          : inCollections.length ? '' : html`<span class="attr-none">—</span>`}</div>
    </div>
  `);

  $('#copy')?.addEventListener('click', () => attempt(async () => {
    const { move: copy, existed } = await store.copyToMine(move.id);
    toast(existed ? 'You already have that move.' : 'Saved to your moves.');
    go(`#/move/${copy.id}`);
  }));

  wireStatusSelects();

  /* A thumbnail puts its photo or clip in the frame. */
  $$('[data-stage]').forEach((btn) => btn.addEventListener('click', () => {
    const m = media[Number(btn.dataset.stage)];
    if (!m) return;
    $('#media-stage').innerHTML = String(stageMedia(m, me));
    $$('[data-stage]').forEach((b) => {
      b.classList.toggle('is-on', b === btn);
      b.setAttribute('aria-pressed', String(b === btn));
    });
  }));

  $('#media-placeholder-close')?.addEventListener('click', () => {
    setMediaPlaceholderHidden(move.id);
    route({ keepScroll: true });
  });
  /* The dictionary link is changed from the worded "Change" / "Link" after it, in one tap (plan C4,
   * K7: the book's long-press and right-click went with the book). */
  $('#dict-change')?.addEventListener('click', () => attempt(async () => {
    if (await moveFieldDialog(move, 'dict')) await route({ keepScroll: true });
  }));

  /* Every field on your own move is edited in its own small overlay, without leaving the page. */
  $$('[data-edit-field]').forEach((btn) => btn.addEventListener('click', () => attempt(async () => {
    const changed = await moveFieldDialog(move, btn.dataset.editField);
    if (changed) await route({ keepScroll: true });
  })));

  $('#status-hide')?.addEventListener('click', () => {
    setHiddenOnMove(STATUS_HIDDEN_KEY, move.id, true);
    route({ keepScroll: true });
  });
  $('#status-show')?.addEventListener('click', () => {
    setHiddenOnMove(STATUS_HIDDEN_KEY, move.id, false);
    route({ keepScroll: true });
  });

  /* The dashes are the difficulty control on your own move: a tap shows the level at once and writes
   * it straight away, with the row's save stamp as the only feedback (plan A3). A failed save puts
   * the old level back. */
  const picker = $('#diff-picker');
  $$('#diff-picker [data-diff]').forEach((btn) => btn.addEventListener('click', async () => {
    const level = Number(btn.dataset.diff);
    const was = levelOf(move.difficulty) ?? 0;
    if (level === was) return;
    setMeterEdit(picker, level);
    const ok = await stamped(`diff:${move.id}`,
      () => store.saveMove({ ...move, status: undefined, difficulty: level || null }));
    if (ok) await route({ keepScroll: true });
    else setMeterEdit(picker, was);
  }));

  wireMedia({ parent: { moveId: move.id }, rows: media, refresh: () => route({ keepScroll: true }) });
}

const STATUS_HIDDEN_KEY = 'mypolemagazine-hidden-status-bars';
function hiddenOnMove(key, moveId) {
  try { return JSON.parse(localStorage.getItem(key) ?? '[]').includes(moveId); }
  catch { return false; }
}
function setHiddenOnMove(key, moveId, hidden) {
  try {
    const ids = JSON.parse(localStorage.getItem(key) ?? '[]').filter((id) => id !== moveId);
    if (hidden) ids.push(moveId);
    localStorage.setItem(key, JSON.stringify(ids));
  } catch { /* private mode: it just will not stick */ }
}

/* One overlay per field of a move: entries, exits and combos as the same chip input the edit form
 * uses, notes as a text box, and collections as the same tick-chips with a + New. Save writes only
 * that field (the rest of the move is passed back as it is) and resolves true; Cancel, Escape or a
 * tap outside resolve false. */
const FIELD_DIALOGS = {
  entries: { title: 'Entries', kind: 'tags', placeholder: 'How you get in, e.g. Front hook' },
  exits: { title: 'Exits', kind: 'tags', placeholder: 'How you get out, e.g. Floor sit' },
  combos: { title: 'Combos', kind: 'tags', placeholder: 'Moves it flows into' },
  notes: { title: 'Notes', kind: 'notes' },
  cats: { title: 'Collections', kind: 'cats' },
  dict: { title: 'Dictionary link', kind: 'dict' },
};

async function moveFieldDialog(move, field) {
  const spec = FIELD_DIALOGS[field];
  if (!spec) return false;
  const me = store.currentUser();
  const [entries, cats] = await Promise.all([
    spec.kind === 'tags' || spec.kind === 'dict' ? store.listEntries() : [],
    spec.kind === 'cats' ? store.listMyCollections() : [],
  ]);

  let dialog = $('#move-field-dialog');
  if (!dialog) {
    document.body.insertAdjacentHTML('beforeend',
      '<dialog class="sheet field-sheet" id="move-field-dialog" aria-labelledby="move-field-title"></dialog>');
    dialog = $('#move-field-dialog');
  }
  const body = spec.kind === 'tags' ? html`
      <div class="tag-input" id="field-tags" role="group" aria-labelledby="move-field-title"></div>
      <datalist id="dict-names">${entries.filter((e) => e.status !== 'pending' || e.submittedBy === me.id)
        .map((e) => html`<option value="${e.name}"></option>`)}</datalist>
      <p class="field-help">Press Enter after each one.</p>`
    : spec.kind === 'dict' ? html`
      <select id="field-dict" aria-labelledby="move-field-title">
        <option value="">Not linked</option>
        ${entries.filter((e) => e.status !== 'pending' || e.submittedBy === me.id || e.id === move.dictEntryId)
          .map((e) => html`<option value="${e.id}" ${move.dictEntryId === e.id ? raw('selected') : ''}>${e.name}${e.status === 'pending' ? ' (pending review)' : ''}</option>`)}
      </select>
      ${move.dictEntryId ? html`<button type="button" class="btn-text danger" id="field-dict-remove">${crossIcon}<span>Remove link</span></button>` : ''}`
    : spec.kind === 'notes' ? html`
      <textarea id="field-notes" maxlength="2000" rows="6" aria-labelledby="move-field-title"
        placeholder="Grip, cues, what to work on next">${move.notes}</textarea>`
    : html`
      <div class="check-chips" id="move-cats" role="group" aria-labelledby="move-field-title">
        ${goalCheckRow(cats, move.categoryIds)}
        ${cats.filter((c) => !c.isDefault).map((c) => collectionChip(c, move.categoryIds.includes(c.id), me))}
        <button type="button" class="add-chip" id="cat-new" aria-haspopup="dialog">${plusIcon}<span>New</span></button>
      </div>`;

  const instant = spec.kind === 'cats';
  dialog.innerHTML = String(html`
    <div class="sheet-head">
      <h2 id="move-field-title">${spec.title}</h2>
      <button type="button" class="sheet-x" id="move-field-x" aria-label="Close">${crossIcon}</button>
    </div>
    <form class="form" id="move-field-form">
      ${body}
      ${instant ? '' : html`<div class="actions">
        <button class="btn primary" type="submit">Save</button>
      </div>`}
    </form>`);

  const getTags = spec.kind === 'tags'
    ? tagInput($('#field-tags', dialog), move[field], { label: field, placeholder: spec.placeholder })
    : null;
  /* Collections save as they are ticked: each tap writes the set, and closing shows the result. */
  let saved = false;
  let queue = Promise.resolve();          // quick taps save one after another, never on top of each other
  const saveCats = () => {
    queue = queue.then(() => attempt(async () => {
      await store.saveMove({ ...move, status: undefined,
        categoryIds: $$('#move-cats input[name="cat"]:checked', dialog).map((i) => i.value) });
      saved = true;
    }));
  };
  $('#move-cats', dialog)?.addEventListener('change', saveCats);
  $('#cat-new', dialog)?.addEventListener('click', () => attempt(async () => {
    const made = await newCollectionDialog();
    if (made) { appendCollectionPill(made); saveCats(); }
  }));

  return new Promise((resolve) => {
    let settled = false;
    const finish = (value) => {
      if (settled) return;
      settled = true;
      if (dialog.open) dialog.close();
      resolve(value);
    };
    dialog.addEventListener('close', () => finish(saved), { once: true });
    $('#move-field-x', dialog)?.addEventListener('click', () => finish(saved));
    const form = $('#move-field-form', dialog);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const button = form.querySelector('button[type="submit"]');
      button.disabled = true;
      attempt(async () => {
        try {
          const next = { ...move, status: undefined };
          if (spec.kind === 'tags') next[field] = getTags();
          else if (spec.kind === 'notes') next.notes = $('#field-notes', dialog).value;
          else if (spec.kind === 'dict') next.dictEntryId = $('#field-dict', dialog).value || null;
          else next.categoryIds = $$('#move-cats input[name="cat"]:checked', dialog).map((i) => i.value);
          await store.saveMove(next);
          finish(true);
        } finally { button.disabled = false; }
      });
    });
    $('#field-dict-remove', dialog)?.addEventListener('click', () => {
      $('#field-dict', dialog).value = '';
      form.requestSubmit();
    });
    dialog.showModal();
    (spec.kind === 'tags' ? $('#field-tags .tag-text', dialog)
      : spec.kind === 'notes' ? $('#field-notes', dialog) : null)?.focus();
  });
}

const MEDIA_HIDDEN_KEY = 'mypolemagazine-hidden-photo-boxes';
function mediaPlaceholderHidden(moveId) {
  try { return JSON.parse(localStorage.getItem(MEDIA_HIDDEN_KEY) ?? '[]').includes(moveId); }
  catch { return false; }
}
function setMediaPlaceholderHidden(moveId, hidden = true) {
  try {
    const ids = JSON.parse(localStorage.getItem(MEDIA_HIDDEN_KEY) ?? '[]').filter((id) => id !== moveId);
    if (hidden) ids.push(moveId);
    localStorage.setItem(MEDIA_HIDDEN_KEY, JSON.stringify(ids));
  } catch { /* private mode: the box just comes back next time */ }
}

//---------- tag input ----------

/* Entries, exits and combos: one box that holds its chips and a text field after them, the way a
 * tag field works everywhere else. Enter or a comma adds what was typed, Backspace in an empty field
 * takes the last chip back off, and leaving the field keeps what was typed. The dictionary's names are
 * offered as suggestions, so a chip that matches a trick links to it on the move's page. */
function tagInput(el, initial, { label, placeholder }) {
  let items = [...initial];

  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'tag-text';
  input.maxLength = 80;
  input.placeholder = placeholder;
  input.autocomplete = 'off';
  input.enterKeyHint = 'enter';
  input.setAttribute('list', 'dict-names');
  input.setAttribute('aria-label', `Add to ${label}`);

  const has = (text) => items.some((i) => i.toLowerCase() === text.toLowerCase());
  const commit = () => {
    const value = input.value.trim().replace(/,+$/, '').trim();
    input.value = '';
    add.hidden = true;
    if (value && !has(value)) { items.push(value); return true; }
    return false;
  };

  const draw = () => {
    el.querySelectorAll('.chip').forEach((c) => c.remove());
    items.forEach((text, index) => {
      const chip = document.createElement('span');
      chip.className = 'chip';
      chip.append(text);
      const x = document.createElement('button');
      x.type = 'button';
      x.className = 'chip-x';
      x.setAttribute('aria-label', `Remove ${text}`);
      x.innerHTML = String(crossIcon);
      x.addEventListener('click', (e) => {
        e.stopPropagation();
        items.splice(index, 1);
        draw();
        input.focus();
      });
      chip.append(x);
      el.insertBefore(chip, input);
    });
    input.placeholder = items.length ? 'Add…' : placeholder;
  };

  /* A round Add at the end of the field once something is typed, for a phone keyboard whose Enter key
   * does not obviously mean "add". It keeps the focus in the field, so the next one can be typed. */
  const add = document.createElement('button');
  add.type = 'button';
  add.className = 'tag-add';
  add.hidden = true;
  add.setAttribute('aria-label', `Add to ${label}`);
  add.innerHTML = String(plusIcon);
  add.addEventListener('pointerdown', (e) => e.preventDefault());
  add.addEventListener('click', () => {
    if (commit()) draw();
    add.hidden = true;
    input.focus();
  });
  input.addEventListener('input', () => { add.hidden = !input.value.trim(); });

  el.append(input, add);
  el.addEventListener('click', (e) => { if (e.target === el) input.focus(); });
  input.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ',') && !e.isComposing) {
      e.preventDefault();
      if (commit()) draw();
    } else if (e.key === 'Backspace' && !input.value && items.length) {
      items.pop();
      draw();
    }
  });
  /* Picking a suggestion from the list fills the field without a key press; take it as a chip. */
  input.addEventListener('input', (e) => {
    if (e.inputType === 'insertReplacementText' || e.inputType === undefined) {
      if (commit()) draw();
    }
  });
  input.addEventListener('blur', () => { if (commit()) draw(); });

  draw();
  return () => { commit(); return items; };
}

//---------- add / edit move ----------

/* A collection this move can be in, as a chip that is ticked by tapping it. */
const collectionChip = (c, checked, me) => html`<label class="check-chip">
  <input type="checkbox" name="cat" value="${c.id}" ${checked ? raw('checked') : ''}>
  <span>${checkIcon}${c.name}${c.isShared && c.userId !== me.id
    ? html`<small class="check-chip-note">shared</small>` : ''}</span>
</label>`;

/* Current goals is not offered as a collection chip (plan K5): it is its own check row, "Add to
 * Current goals on Home". It is still a `cat` checkbox underneath, so saving works as before. */
const goalCheckRow = (cats, checkedIds) => {
  const goals = cats.find((c) => c.isDefault);
  return goals ? html`<label class="check-row goal-check">
    <input type="checkbox" name="cat" value="${goals.id}" ${checkedIds.includes(goals.id) ? raw('checked') : ''}>
    <span>Add to Current goals on Home</span>
  </label>` : '';
};

async function viewMoveForm(id, query) {
  const me = store.currentUser();
  let move = null;
  if (id) {
    move = await store.getMove(id);
    if (!move || move.userId !== me.id) return notFound('You can only edit your own moves.');
  }
  setTitle(move ? `Edit ${move.name}` : 'New move');

  /* Every collection this move can be put in: mine, and the ones I have joined. */
  const [entries, prefillEntry, cats] = await Promise.all([
    store.listEntries(),
    !move && query.get('entry') ? store.getEntry(query.get('entry')) : null,
    store.listMyCollections(),
  ]);
  const prefillCat = !move ? query.get('cat') : null;
  const m = move ?? {
    name: prefillEntry?.name ?? (query.get('name') ?? '').trim().slice(0, 80), difficulty: null, status: 'goal', entries: [], exits: [], combos: [],
    notes: '', categoryIds: cats.some((c) => c.id === prefillCat) ? [prefillCat] : [],
    dictEntryId: prefillEntry?.id ?? null,
  };
  /* Where Cancel and a finished save go. An edit goes back to the move. A new move goes back to the
   * screen it was started from - the dictionary, a trick's page, a collection or My moves - because
   * that is the list it was being added to; an entry id in the address answers that after a reload. */
  const backHref = move ? `#/move/${move.id}` : backTo(query.get('entry') ? '#/dictionary' : '#/moves');
  const level = levelOf(m.difficulty);

  show(html`
    <div class="page-bar">
      ${backLink(backHref, 'Cancel')}
    </div>
    <div class="page-head"><div><p class="eyebrow-line">${eyebrow('mine')}</p><h1>${move ? 'Edit move' : 'New move'}</h1>
      ${move ? '' : html`<p class="lede">Only the name is needed. Add the rest now or later.</p>`}</div></div>

    <form class="form move-form" id="move-form" novalidate>
      <section class="form-card" aria-label="The move">
        <div class="field">
          <label class="label" for="move-name">Name${REQ}</label>
          <input type="text" id="move-name" name="name" maxlength="80" autocomplete="off" enterkeyhint="done"
            list="dict-names" value="${m.name}" placeholder="e.g. Fireman spin" required aria-describedby="name-error">
          <p class="field-error" id="name-error" hidden>Give the move a name.</p>
        </div>
        <datalist id="dict-names">${entries.filter((e) => e.status !== 'pending' || e.submittedBy === me.id)
          .map((e) => html`<option value="${e.name}"></option>`)}</datalist>

        <div class="dict-line">
          <span class="dict-state" id="dict-state"></span>
          <button type="button" class="btn-text" id="dict-change" aria-expanded="false"
            aria-controls="dict-picker">Change</button>
        </div>
        <div class="dict-picker" id="dict-picker" hidden>
          <select id="dict-select" name="dict" aria-label="Dictionary entry">
            <option value="">Not linked</option>
            ${entries.map((e) => html`<option value="${e.id}" ${m.dictEntryId === e.id ? raw('selected') : ''}>${e.name}${e.status === 'pending' ? ' (pending review)' : ''}</option>`)}
          </select>
        </div>
        <label class="check-row" id="suggest-row" hidden>
          <input type="checkbox" name="suggest">
          <span>Contribute it to the dictionary</span>
        </label>
        <div class="field">
          <label class="label" for="move-status-pick">Status</label>
          <span class="status-pick status-${statusValue(m.status)}" id="move-status-pill">
            <select id="move-status-pick" name="status">
              ${store.STATUSES.map((st) => html`<option value="${st.value}"
                ${statusValue(m.status) === st.value ? raw('selected') : ''}>${st.label}</option>`)}
            </select>
          </span>
          ${move && hiddenOnMove(STATUS_HIDDEN_KEY, move.id) ? html`<label class="check-row show-again">
            <input type="checkbox" name="show-status">
            <span>Show the status on the move page <span class="muted">You hid it there</span></span>
          </label>` : ''}
        </div>
        ${goalCheckRow(cats, m.categoryIds)}
        <fieldset class="field">
          <legend class="label">How hard is it for you?</legend>
          ${meterEdit(level, { radios: true, id: 'form-diff' })}
        </fieldset>
      </section>

      <h2 class="subhead form-subhead" id="details-head">Details · optional</h2>
      <section class="form-card" aria-labelledby="details-head">
        <p class="field-help tags-help" id="tags-help">Press Enter or comma to add each one.</p>
        ${['entries', 'exits', 'combos'].map((k) => html`<div class="field">
          <span class="label" id="${k}-label">${k[0].toUpperCase() + k.slice(1)}</span>
          <div class="tag-input" id="f-${k}" role="group" aria-labelledby="${k}-label" aria-describedby="tags-help"></div>
        </div>`)}
        <label class="field" for="notes-text">
          <span class="label">Notes</span>
          <textarea id="notes-text" name="notes" maxlength="2000" rows="4"
            placeholder="Side, grip, cues, what to work on next">${m.notes}</textarea>
        </label>
      </section>

      <h2 class="subhead form-subhead" id="more-head">Collections &amp; media · optional</h2>
      <section class="form-card" aria-labelledby="more-head">
        <div class="field">
          <span class="label" id="cats-label">Collections</span>
          <div class="check-chips" id="move-cats" role="group" aria-labelledby="cats-label">
            ${cats.filter((c) => !c.isDefault).map((c) => collectionChip(c, m.categoryIds.includes(c.id), me))}
            <button type="button" class="add-chip" id="cat-new" aria-haspopup="dialog">${plusIcon}<span>New</span></button>
          </div>
        </div>
        <div class="field" id="media-field">
          <span class="label" id="media-label">Photos &amp; videos</span>
          <input type="file" id="move-files" accept="image/*,video/*" multiple hidden>
          <div class="media-grid" id="move-media" hidden></div>
          <ul class="file-list" id="move-file-list"></ul>
          <button type="button" class="drop-btn" id="move-files-add" aria-label="Add photos or videos">
            <span class="cam-plus" aria-hidden="true">${cameraIcon}${plusIcon}</span>
          </button>
          <p class="field-help" id="move-media-note" hidden></p>
          ${move && mediaPlaceholderHidden(move.id) ? html`<label class="check-row show-again">
            <input type="checkbox" name="show-photo-box">
            <span>Show the photo box on the move page <span class="muted">You hid it there</span></span>
          </label>` : ''}
        </div>
      </section>

      ${move ? html`<div class="danger-line">
        <button type="button" class="btn-text danger" id="delete">${trashIcon}<span>Delete move</span></button>
      </div>` : ''}

      <p class="form-error save-error" id="save-error" role="alert" hidden></p>
      <div class="form-bar">
        <a class="btn" href="${backHref}">Cancel</a>
        <button class="btn primary" type="submit" id="move-save">${move ? 'Save changes' : 'Add move'}</button>
      </div>
    </form>`);

  const form = $('#move-form');
  /* Anything typed, chosen or picked makes the form "dirty", and Cancel then asks before throwing it
   * away. With nothing entered it leaves straight away. */
  let dirty = false;
  const markDirty = () => { dirty = true; };
  form.addEventListener('input', markDirty);
  form.addEventListener('change', markDirty);
  /* Cancel leaves the form out of the history, the same way a save does. */
  $$('.page-bar .page-back, .form-bar a.btn').forEach((a) => a.addEventListener('click', async (e) => {
    e.preventDefault();
    if (dirty || picked.length) {
      const yes = await confirmDialog({
        title: move ? 'Discard your changes?' : 'Discard this move?',
        body: move ? "The changes you've made won't be saved." : "What you've typed won't be saved.",
        confirmLabel: 'Discard', cancelLabel: 'Keep editing', danger: true,
      });
      if (!yes) return;
    }
    returnFromForm(backHref);
  }));
  if (move) {
    $('#delete').addEventListener('click', () => attempt(async () => {
      const yes = await confirmDialog({
        title: 'Delete this move?',
        body: `“${move.name}” is deleted from My moves, and from every collection it was in.`,
        confirmLabel: 'Delete',
        danger: true,
      });
      if (!yes) return;
      await store.deleteMove(move.id);
      toast('Move deleted.');
      returnFromForm('#/moves');
    }));
  }

  /* The status pill takes the chosen status's marker as soon as it changes. */
  $('#move-status-pick')?.addEventListener('change', (e) => {
    $('#move-status-pill').className = `status-pick status-${statusValue(e.target.value)}`;
  });

  /* No bar is chosen on a new move ("Not rated"). Once one is, the small x takes it back to not rated. */
  const formDiff = $('#form-diff');
  $$('input[name="difficulty"]', formDiff).forEach((r) => r.addEventListener('change', () => {
    setMeterEdit(formDiff, Number(r.value));
  }));
  $('[data-meter-clear]', formDiff).addEventListener('click', () => {
    $$('input[name="difficulty"]', formDiff).forEach((r) => { r.checked = false; });
    setMeterEdit(formDiff, 0);
    markDirty();
    $('input[name="difficulty"]', formDiff).focus();
  });

  /* The + makes a collection straight away and ticks it, so the move lands in it on save. */
  $('#cat-new').addEventListener('click', () => attempt(async () => {
    const made = await newCollectionDialog();
    if (made) appendCollectionPill(made);
  }));

  const getEntries = tagInput($('#f-entries'), m.entries, { label: 'entries', placeholder: 'How you get in, e.g. Front hook' });
  const getExits = tagInput($('#f-exits'), m.exits, { label: 'exits', placeholder: 'How you get out, e.g. Floor sit' });
  const getCombos = tagInput($('#f-combos'), m.combos, { label: 'combos', placeholder: 'Moves it flows into' });

  /* The notes box grows with what is written in it, so a long note is read in one piece. */
  const notes = $('#notes-text');
  const grow = () => { notes.style.height = 'auto'; notes.style.height = `${Math.max(110, notes.scrollHeight + 2)}px`; };
  notes.addEventListener('input', grow);
  requestAnimationFrame(grow);

  /* The name and the dictionary entry it is filed under. Typing a name the dictionary knows links it;
   * typing one it does not offers to suggest it; Change opens the full list. */
  const nameInput = $('#move-name');
  const dictSelect = $('#dict-select');
  const dictPicker = $('#dict-picker');
  const dictChange = $('#dict-change');
  const dictStateEl = $('#dict-state');
  const suggestRow = $('#suggest-row');
  let autoLinked = false;

  const sync = () => {
    const typed = nameInput.value.trim().toLowerCase();
    const match = entries.find((e) => e.name.toLowerCase() === typed);
    if (match && (!dictSelect.value || autoLinked)) {
      dictSelect.value = match.id;
      autoLinked = true;
    } else if (!match && autoLinked) {
      dictSelect.value = '';
      autoLinked = false;
    }
    const linked = entries.find((e) => e.id === dictSelect.value) ?? null;
    dictStateEl.innerHTML = String(dictState(linked));
    dictChange.textContent = dictPicker.hidden ? (linked ? 'Change' : 'Link') : 'Done';
    suggestRow.hidden = !(typed && !dictSelect.value && !match);
  };

  dictChange.addEventListener('click', () => {
    const open = dictPicker.hidden;
    dictPicker.hidden = !open;
    dictChange.setAttribute('aria-expanded', String(open));
    sync();
    if (open) dictSelect.focus();
  });
  nameInput.addEventListener('input', sync);
  dictSelect.addEventListener('change', () => { autoLinked = false; sync(); });
  sync();
  if (!move && !m.name) nameInput.focus();
  const focusField = {
    entries: '#f-entries .tag-text', exits: '#f-exits .tag-text', combos: '#f-combos .tag-text',
    notes: '#notes-text', cats: '#move-cats input, #cat-new', media: '#move-files-add',
  }[query.get('focus')];
  /* After the router has put the page at the top, which it does once the view is drawn. */
  if (move && focusField) {
    setTimeout(() => {
      const target = $(focusField);
      target?.closest('.form-card')?.scrollIntoView({ block: 'center' });
      target?.focus({ preventScroll: true });
    }, 0);
  }

  //---------- move photos & videos ----------

  let picked = [];
  let mediaEnabled = true;  // false if media tables are unavailable

  const drawPicked = () => {
    const list = $('#move-file-list');
    list.innerHTML = picked.map((f, i) => String(html`
      <li class="file-chip">
        <span class="file-chip-name">${f.name}</span>
        <span class="file-chip-size">${fileSize(f.size)}</span>
        <button type="button" class="file-chip-x" data-unpick="${i}"
          aria-label="Do not upload ${f.name}">${crossIcon}</button>
      </li>`)).join('');
    $$('[data-unpick]').forEach((btn) => btn.addEventListener('click', () => {
      picked.splice(Number(btn.dataset.unpick), 1);
      drawPicked();
    }));
  };

  const fileInput = $('#move-files');
  $('#move-files-add').addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', () => {
    const files = [...fileInput.files];
    fileInput.value = '';   // allow reselecting the same file
    const tooBig = files.filter((f) => f.size > store.MAX_UPLOAD_BYTES);
    picked = picked.concat(files.filter((f) => f.size <= store.MAX_UPLOAD_BYTES));
    if (tooBig.length) {
      toast(`Skipped ${plural(tooBig.length, 'file')} over ${megabytes(store.MAX_UPLOAD_BYTES)} MB.`, true);
    }
    drawPicked();
  });

  const drawFormMedia = async (moveId) => {
    const grid = $('#move-media');
    const note = $('#move-media-note');
    try {
      const rows = await store.listMedia({ moveId });
      grid.hidden = !rows.length;
      grid.innerHTML = rows.length ? String(mediaGrid(rows, me)) : '';
      note.hidden = true;
      $$('[data-remove]', grid).forEach((btn) => btn.addEventListener('click', () => attempt(async () => {
        const row = rows.find((r) => r.id === btn.dataset.remove);
        if (!row) return;
        await store.removeMedia(row);
        toast('Removed.');
        await drawFormMedia(moveId);
      })));
    } catch (err) {
      mediaEnabled = false;
      grid.hidden = true;
      note.hidden = false;
      note.innerHTML = String(mediaSetupNote(err));
    }
  };

  const nameError = $('#name-error');
  const saveError = $('#save-error');
  const clearNameError = () => { nameError.hidden = true; nameInput.removeAttribute('aria-invalid'); };
  nameInput.addEventListener('input', clearNameError);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const name = String(data.get('name') ?? '').trim();
    /* The message sits under the field it is about, not in a toast. */
    if (!name) {
      nameError.hidden = false;
      nameInput.setAttribute('aria-invalid', 'true');
      nameInput.focus();
      return;
    }
    clearNameError();
    saveError.hidden = true;
    const save = $('#move-save');
    const idleLabel = save.textContent;
    save.disabled = true;
    save.setAttribute('aria-busy', 'true');
    save.textContent = move ? 'Saving…' : 'Adding…';
    (async () => {
      try {
        let dictEntryId = data.get('dict') || null;
        if (!dictEntryId && data.get('suggest')) {
          const { entry, created } = await store.submitEntry(name);
          dictEntryId = entry.id;
          if (created) toast(entry.status === 'pending' ? 'Move saved. Dictionary contribution sent for review.' : 'Move saved.');
        }
        const saved = await store.saveMove({
          id: move?.id, name, difficulty: data.get('difficulty'), status: data.get('status') ?? 'goal',
          entries: getEntries(), exits: getExits(), combos: getCombos(),
          notes: data.get('notes'), categoryIds: data.getAll('cat'), dictEntryId,
        });
        if (data.get('show-status')) setHiddenOnMove(STATUS_HIDDEN_KEY, saved.id, false);
        if (data.get('show-photo-box')) setMediaPlaceholderHidden(saved.id, false);
        /* A new move started from My moves (or from nowhere in particular) opens on its own page, which
         * is the proof it was saved; Back from there is My moves. Started from the dictionary, a trick
         * or a collection, it goes back to that list, as before. */
        const openMove = !move && (backHref === '#/moves' || backHref === '#/');
        if (!data.get('suggest') && !picked.length && !openMove) toast(move ? 'Saved.' : 'Move added.');

        if (picked.length && !mediaEnabled) {
          toast('Move saved. Uploads are not switched on for this project yet: run supabase/media.sql, '
            + 'then add the files from the move page.', true);
        } else if (picked.length) {
          try {
            for (const file of picked) {
              toast(`Uploading ${file.name}…`);
              await store.uploadMedia(file, { moveId: saved.id });
            }
            toast(picked.length === 1 ? 'Move saved, with its photo or video.'
              : `Move saved, with ${plural(picked.length, 'file')}.`);
          } catch (err) {
            toast(`Move saved, but the upload failed: ${err.message}`, true);
          }
        }
        /* An edit lands back on the move, and the form is not left in the history behind it. */
        returnFromForm(move || openMove ? `#/move/${saved.id}` : backHref);
      } catch (err) {
        /* Nothing is cleared: the banner says what went wrong and the button comes back. */
        console.error(err);
        saveError.textContent = `Couldn't save the move: ${String(err?.message ?? err).replace(/\.$/, '')}. Nothing you typed is lost.`;
        saveError.hidden = false;
      } finally {
        if (save.isConnected) {
          save.disabled = false;
          save.removeAttribute('aria-busy');
          save.textContent = idleLabel;
        }
      }
    })();
  });

  if (move) await drawFormMedia(move.id);
}


//---------- dialogues: a question, a new collection, and joining a shared one ----------

/* A question about one thing, in the app's own box.
 *
 * window.confirm() is the browser's: the page's address at the top of it, the operating system's
 * buttons, and this app's colours nowhere in it. It also cannot be moved - a browser puts it where it
 * likes, which is the top of the window rather than the middle of the page. A native <dialog> gives
 * the same guarantees the other sheets already rely on (the top layer, a dimmed page, Escape, a focus
 * trap) and the browser centres it, so all that was missing was a box worth looking at.
 *
 * Resolves true when the dancer says yes, and false for Cancel, Escape, or leaving the page - every way
 * of not answering leaves things as they were. */
let confirmSettle = null;

function confirmDialog({ title, body, confirmLabel = 'OK', cancelLabel = 'Cancel', danger = false, closeX = false }) {
  return new Promise((resolve) => {
    let dialog = $('#confirm-dialog');
    /* One question at a time: a second one would replace the words of a question still on screen, and
     * the dancer would be answering something they never read. */
    if (dialog?.open) return resolve(false);
    if (!dialog) {
      document.body.insertAdjacentHTML('beforeend',
        '<dialog class="sheet confirm-sheet" id="confirm-dialog" aria-labelledby="confirm-title"></dialog>');
      dialog = $('#confirm-dialog');
      /* Escape closes a <dialog> without a button being pressed, so closing is also how a cancel
       * arrives. One listener for the life of the element; the question it answers is whichever is on
       * screen. */
      dialog.addEventListener('close', () => {
        const settle = confirmSettle;
        confirmSettle = null;
        settle?.(false);
      });
      /* Going somewhere else is not an answer to the question asked about the page you left. */
      addEventListener('hashchange', () => { if (dialog.open) dialog.close(); });
    }
    /* closeX: the standard sheet header with its × stands in for the Cancel button (owner, 2026-12-01,
     * on the logout question). */
    dialog.innerHTML = closeX ? String(html`
      <div class="sheet-head">
        <h2 id="confirm-title">${title}</h2>
        <button type="button" class="sheet-x" id="confirm-no" aria-label="${cancelLabel}">${crossIcon}</button>
      </div>
      ${body ? html`<p id="confirm-body">${body}</p>` : ''}
      <div class="actions">
        <button type="button" class="btn primary" id="confirm-yes">${confirmLabel}</button>
      </div>`) : String(html`
      <h2 id="confirm-title">${title}</h2>
      <p id="confirm-body">${body}</p>
      <div class="actions">
        <button type="button" class="btn primary" id="confirm-yes">${confirmLabel}</button>
        <button type="button" class="btn" id="confirm-no">${cancelLabel}</button>
      </div>`);
    dialog.setAttribute('aria-describedby', 'confirm-body');

    let settled = false;
    const finish = (answer) => {
      if (settled) return;
      settled = true;
      confirmSettle = null;
      if (dialog.open) dialog.close();
      resolve(answer);
    };
    confirmSettle = finish;
    $('#confirm-yes', dialog).addEventListener('click', () => finish(true));
    $('#confirm-no', dialog).addEventListener('click', () => finish(false));

    /* Opened one task later rather than in the click that asked for it.
     *
     * Chrome finishes a click on a button by activating whatever holds the focus when the handler
     * returns, and showModal() moves that focus onto the dialogue's first control. Opened in the same
     * task, the question is therefore answered by the same tap that asked it: the goal came off the
     * moment the dancer pressed the dash, and the dialogue flashed past on its way. A zero-delay timer
     * puts the question after the click has finished, which is the only thing that makes it a
     * question.
     *
     * The answer that destroys something is also not where the focus should land: Enter goes to
     * Cancel, and deleting has to be pointed at. */
    setTimeout(() => {
      if (settled) return;
      if (dialog.open) return finish(false);   // a second question cannot stack on the first
      dialog.showModal();
      $(danger ? '#confirm-no' : '#confirm-yes', dialog).focus();
    }, 0);
  });
}

/* A search for one dancer by username, used by the new-collection sheet's Dancers field and by the
 * share box the people icon opens on a collection. The question is the same in both places - which
 * dancer? - and both get back the one that was picked. `taken` is a Map from dancer id to the word that stands
 * in for the action once they are spoken for ("Added" while a collection is being made, "Invited" or
 * "In collection" on its page); the caller owns it, so the results and the list beside them agree
 * about who is already there. */
function wireDancerSearch({ input, results, taken, action = 'Invite', onPick }) {
  let rows = [];
  let searched = false;
  let ticket = 0;
  let timer = null;

  const draw = () => {
    if (!rows.length) {
      results.innerHTML = searched
        ? String(html`<p class="dancer-note">No dancer has a username like that.</p>`)
        : '';
      return;
    }
    results.innerHTML = rows.map((u) => {
      const mark = taken.get(u.id);
      return String(html`<div class="dancer-result">
        <span class="dancer-name">@${u.username}</span>
        <button type="button" class="btn small ${mark ? '' : 'primary'}" data-dancer="${u.id}"
          ${mark ? raw('disabled') : ''}>${mark ?? action}</button>
      </div>`);
    }).join('');
    $$('[data-dancer]', results).forEach((btn) => btn.addEventListener('click', () => attempt(async () => {
      const user = rows.find((u) => u.id === btn.dataset.dancer);
      if (!user || taken.has(user.id)) return;
      btn.disabled = true;
      let answer;
      try {
        answer = await onPick(user);
      } catch (err) {
        btn.disabled = false;
        throw err;
      }
      if (answer === false) { btn.disabled = false; return; }
      taken.set(user.id, action === 'Add' ? 'Added' : 'Invited');
      draw();
    })));
  };

  const search = async () => {
    const query = input.value.trim();
    if (query.replace(/^@+/, '').length < 2) {
      rows = [];
      searched = false;
      ticket += 1;   // an answer to an older query must not land on a newer one
      results.innerHTML = '';
      return;
    }
    const mine = ++ticket;
    try {
      const found = await store.searchDancers(query);
      if (mine !== ticket) return;
      rows = found;
      searched = true;
      draw();
    } catch (err) {
      if (mine !== ticket) return;
      rows = [];
      searched = false;
      results.innerHTML = String(html`<p class="dancer-note">${err.message}</p>`);
    }
  };

  input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(search, 180);
  });

  return { draw };
}

/* The + beside Collections opens this rather than unrolling a box inside the form. It asks for a
 * name only: dancers are invited afterwards from the collection's **Share collection** box. It
 * resolves with the collection it made, or null when it was closed, and the caller decides what to
 * do with it - the move form ticks it on. */
function newCollectionDialog() {
  return new Promise((resolve) => {
    let dialog = $('#new-collection-dialog');
    if (!dialog) {
      document.body.insertAdjacentHTML('beforeend',
        '<dialog class="sheet" id="new-collection-dialog" aria-labelledby="new-collection-title"></dialog>');
      dialog = $('#new-collection-dialog');
    }
    dialog.innerHTML = String(html`
      <div class="sheet-head">
      <h2 id="new-collection-title">New collection</h2>
        <button type="button" id="new-collection-cancel" class="sheet-x" aria-label="Close">${crossIcon}</button>
      </div>
      <form class="form" id="new-collection-form">
        <label class="field"><span>Name${REQ}</span>
          <input type="text" name="name" maxlength="40" required autocomplete="off"
            placeholder="Favorites"></label>
        <div class="actions">
          <button class="btn primary" type="submit">Create</button>
        </div>
      </form>`);

    let settled = false;
    const finish = (value) => {
      if (settled) return;
      settled = true;
      if (dialog.open) dialog.close();
      resolve(value);
    };
    /* Escape closes a <dialog> without running any of the buttons, so closing is also how a cancel
     * is caught. */
    dialog.addEventListener('close', () => finish(null));

    const form = $('#new-collection-form', dialog);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const button = form.querySelector('button[type="submit"]');
      button.disabled = true;
      attempt(async () => {
        try {
          const cat = await store.createCategory(data.get('name'));
          toast('Collection made.');
          finish(cat);
        } finally { button.disabled = false; }
      });
    });
    $('#new-collection-cancel', dialog).addEventListener('click', () => finish(null));

    dialog.showModal();
    form.elements.name.focus();
  });
}

/* The people icon in a collection's head opens this. It is the collection's whole sharing surface:
 * the owner searches a username to invite somebody, sees who is in it and withdraws an invitation or
 * takes a member out; a member opens the same box read-only to see who else is there. Everything a
 * change needs is redrawn inside the box, so the page behind it is only refreshed when it closes.
 * Resolves true when something changed. */
function shareCollectionDialog(cat, dancers, pending) {
  return new Promise((resolve) => {
    let dialog = $('#share-collection-dialog');
    if (!dialog) {
      document.body.insertAdjacentHTML('beforeend',
        '<dialog class="sheet share-sheet" id="share-collection-dialog" aria-labelledby="share-collection-title"></dialog>');
      dialog = $('#share-collection-dialog');
      /* Going somewhere else closes the box; the question belongs to the page it was asked on. */
      addEventListener('hashchange', () => { if (dialog.open) dialog.close(); });
    }
    if (dialog.open) return resolve(false);

    const me = store.currentUser();
    const isOwner = cat.userId === me.id;
    const canInvite = isOwner && store.sharedEnabled() && store.invitesEnabled();
    const canRemove = isOwner && store.sharedEnabled();
    const ownerName = dancers.find((u) => u.id === cat.userId)?.username ?? 'the owner';
    const members = [...dancers];
    const waiting = [...pending];
    const taken = new Map();
    members.forEach((u) => { if (u.id !== cat.userId) taken.set(u.id, 'In collection'); });
    waiting.forEach((i) => taken.set(i.userId, 'Invited'));
    let changed = false;

    dialog.innerHTML = String(html`
      <div class="sheet-head">
        <h2 id="share-collection-title">Share collection</h2>
        <button type="button" class="sheet-x" id="share-collection-done"
          aria-label="Close">${crossIcon}</button>
      </div>
      <p class="muted">${isOwner
        ? ''
        : `Members in ${cat.name}`}</p>
      ${canInvite ? html`
        <div class="field share-search">
          <label class="label" for="share-collection-search">Share</label>
          <div class="search-box">
            ${searchIcon}
            <input type="search" id="share-collection-search" placeholder="Search by username"
              autocomplete="off" aria-describedby="share-collection-help">
          </div>
        </div>
        <div class="dancer-results" id="share-collection-results" aria-live="polite"></div>` : ''}
      <section class="share-section" aria-labelledby="share-members-title">
        <h3 class="subhead" id="share-members-title">Members</h3>
        <div class="chips" id="share-members"></div>
      </section>
      ${isOwner ? html`
        <section class="share-section" id="share-waiting" ${waiting.length ? '' : raw('hidden')}>
          <h3 class="subhead">Invited</h3>
          <div class="chips" id="share-waiting-list"></div>
        </section>` : ''}
      ${isOwner && !canInvite ? html`
        <p class="field-help">Inviting dancers needs
          <code>supabase/shared-collections.sql</code> re-run in the Supabase SQL editor.</p>` : ''}
      ${!isOwner ? html`<p class="field-help">Only ${ownerName} can invite or remove dancers.</p>` : ''}`);

    const membersBox = $('#share-members', dialog);
    const waitingBox = $('#share-waiting-list', dialog);

    const drawMembers = () => {
      membersBox.innerHTML = members.length
        ? members.map((u) => String(html`<span class="chip">
          <a href="#/user/${u.id}">${u.username}${u.id === cat.userId ? ' · owner' : ''}</a>
          ${canRemove && u.id !== cat.userId ? html`<button type="button" class="chip-x"
            data-share-remove="${u.id}"
            aria-label="Remove ${u.username} from this collection">×</button>` : ''}
        </span>`)).join('')
        : String(html`<p class="muted">Nobody has joined yet.</p>`);
      $$('[data-share-remove]', membersBox).forEach((btn) => btn.addEventListener('click', () => attempt(async () => {
        const person = members.find((u) => u.id === btn.dataset.shareRemove);
        const yes = await confirmDialog({
          title: 'Remove this dancer?',
          body: `${person?.username ?? 'This dancer'} leaves “${cat.name}”, and their moves come off
            this list with them. Nothing they logged is deleted.`,
          confirmLabel: 'Remove',
          danger: true,
        });
        if (!yes) return;
        await store.removeCategoryMember(cat.id, btn.dataset.shareRemove);
        const at = members.findIndex((u) => u.id === btn.dataset.shareRemove);
        if (at >= 0) members.splice(at, 1);
        taken.delete(btn.dataset.shareRemove);
        changed = true;
        drawMembers();
        picker?.draw();
        toast('Removed from the collection.');
      })));
    };

    const drawWaiting = () => {
      const section = $('#share-waiting', dialog);
      if (!section) return;
      section.hidden = !waiting.length;
      waitingBox.innerHTML = waiting.map((i) => String(html`<span class="chip">
        <a href="#/user/${i.userId}">${i.username}</a>
        <button type="button" class="chip-x" data-share-cancel="${i.id}"
          aria-label="Cancel the invitation for ${i.username}">×</button>
      </span>`)).join('');
      $$('[data-share-cancel]', waitingBox).forEach((btn) => btn.addEventListener('click', () => attempt(async () => {
        await store.cancelInvite(btn.dataset.shareCancel);
        const gone = waiting.find((i) => i.id === btn.dataset.shareCancel);
        if (gone) taken.delete(gone.userId);
        const at = waiting.findIndex((i) => i.id === btn.dataset.shareCancel);
        if (at >= 0) waiting.splice(at, 1);
        changed = true;
        drawWaiting();
        picker?.draw();
        toast('Invitation cancelled.');
      })));
    };

    let picker = null;
    if (canInvite) {
      picker = wireDancerSearch({
        input: $('#share-collection-search', dialog),
        results: $('#share-collection-results', dialog),
        taken,
        action: 'Invite',
        onPick: async (user) => {
          const id = await store.inviteToCollection(cat.id, user.username);
          waiting.push({ id, userId: user.id, username: user.username });
          changed = true;
          drawWaiting();
          toast(`Invitation sent to ${user.username}.`);
          return true;
        },
      });
    }

    drawMembers();
    drawWaiting();

    dialog.addEventListener('close', () => resolve(changed), { once: true });
    $('#share-collection-done', dialog).addEventListener('click', () => {
      if (dialog.open) dialog.close();
    });

    dialog.showModal();
    (canInvite ? $('#share-collection-search', dialog) : $('#share-collection-done', dialog)).focus();
  });
}

/* Puts the collection just made into the move form's list, ticked, without redrawing the form: the
 * chips and the notes typed so far live in the DOM, and a redraw would throw them away. A collection
 * that is already in the list - the same name returns the same collection - is ticked rather than
 * added twice. */
function appendCollectionPill(cat) {
  const box = $('#move-cats');
  if (!box) return;
  const already = box.querySelector(`input[value="${cat.id}"]`);
  if (already) { already.checked = true; return; }
  $('#cat-new').insertAdjacentHTML('beforebegin', String(collectionChip(cat, true, store.currentUser())));
}

//---------- collections ----------

async function viewCollection(id) {
  const cat = await store.getCategory(id);
  if (!cat) return notFound('That collection does not exist, or it belongs to a private account.');
  const me = store.currentUser();
  /* Current goals is Home's list, not a second screen (plan K5): its old address opens Home. */
  if (cat.isDefault && cat.userId === me.id) { location.replace('#/'); return; }
  setTitle(cat.name);
  const mine = cat.userId === me.id;
  const shared = Boolean(cat.isShared);
  const [owner, access] = await Promise.all([store.userById(cat.userId), store.categoryAccess(cat.id)]);
  const member = access.member;
  const ownerName = owner?.username ?? 'this dancer';

  /* A shared collection gathers every member's moves; a personal one is just its owner's. What a
   * member may see of another dancer's move is still decided by the policies on moves, so a private
   * account's move simply is not in the answer. */
  const moves = !member
    ? []   // not in it: the links are unreadable, so there is nothing to list
    : shared
      ? await store.listCategoryMoves(cat.id)
      : (await store.listMoves(cat.userId)).filter((m) => m.categoryIds.includes(cat.id));
  const canManage = mine && !cat.isDefault;
  /* The people icon is the whole sharing surface: the list of who is in the collection, the search
   * that adds somebody, and the × that takes them out. A member sees the same list read-only. */
  const canSeeDancers = (mine || member) && !cat.isDefault;
  const dancers = canSeeDancers
    ? [owner, ...(shared ? await store.listCategoryMembers(cat.id) : [])].filter(Boolean)
    : [];
  const canInvite = canManage && store.sharedEnabled() && store.invitesEnabled();
  const pending = canInvite ? await store.listCategoryInvites(cat.id) : [];
  const subline = [plural(moves.length, 'move'), mine ? '' : shared ? `Shared by ${ownerName}` : `By ${ownerName}`]
    .filter(Boolean).join(' · ');

  show(html`
    ${backLink(mine || member ? '#/moves' : `#/user/${cat.userId}`,
      mine || member ? 'Moves' : `${ownerName}'s profile`)}
    <div class="page-head collection-head">
      <div class="collection-ident">
        <div class="collection-title-row">
          <h1 id="collection-title">${cat.name}</h1>
          ${canManage ? html`<form class="collection-name-edit" id="collection-rename" hidden>
            <input type="text" name="name" maxlength="40" value="${cat.name}"
              aria-label="Collection name" autocomplete="off" required>
            <button type="submit" class="icon-btn plain" aria-label="Save name">
              ${checkIcon}</button>
            <button type="button" class="icon-btn plain" id="rename-cancel"
              aria-label="Cancel renaming">${crossIcon}</button>
          </form>` : ''}
        </div>
        <p class="page-sub">${subline}</p>
      </div>
      <div class="head-actions">
        ${canManage ? html`
          <button type="button" class="icon-btn plain" id="rename-collection"
            aria-label="Rename this collection" aria-expanded="false"
            aria-controls="collection-rename">${pencilIcon}</button>
          <button type="button" class="icon-btn plain delete-btn" id="delete-collection"
            aria-label="Delete this collection">${trashIcon}</button>` : ''}
        ${canSeeDancers ? html`<button type="button" class="icon-btn plain" id="share-collection"
          aria-label="Share and collaborators"
          aria-haspopup="dialog">${peopleIcon}</button>` : ''}
      </div>
    </div>

    ${!mine && !member ? html`
      <p class="lede">${ownerName}'s collection</p>` : ''}

    ${!mine && member ? html`
      <p class="lede">${ownerName}'s collection</p>` : ''}

    ${member ? html`
      <div class="actions"><button type="button" class="btn primary" style="margin-bottom:1rem;" id="add-to-collection-toggle"
        aria-haspopup="dialog">${plusIcon}<span>Add moves</span></button></div>` : ''}

    ${shared && !member ? '' : moves.length ? html`<div class="list-group" id="collection-moves">${
      moves.map((m) => moveCard(m, new Map(), shared ? store.usernameOf(m.userId) : ''))}</div>`
      : html`<div class="empty"><p>Nothing here</p></div>`}

    ${!member || mine ? '' : html`
      <div class="actions" style="margin-top:16px">
        <button type="button" class="btn danger" id="leave-collection">Leave collection</button>
      </div>`}`);

  $('#add-to-collection-toggle')?.addEventListener('click', () => attempt(() => openGoalPanel(cat, `“${cat.name}”`)));

  /* The people icon is the only sharing surface: invitations, members and withdrawals live in the
   * box it opens. The page is redrawn on close only when something changed there. */
  $('#share-collection')?.addEventListener('click', () => attempt(async () => {
    const changed = await shareCollectionDialog(cat, dancers, pending);
    if (changed) await route({ keepScroll: true });
  }));

  $('#leave-collection')?.addEventListener('click', () => attempt(async () => {
    const yes = await confirmDialog({
      title: 'Leave this collection?',
      body: `You leave “${cat.name}”, so its moves are no longer in your lists. Your own moves stay.`,
      confirmLabel: 'Leave',
      danger: true,
    });
    if (!yes) return;
    await store.leaveCategory(cat.id);
    toast('You left the collection.');
    go('#/moves');
  }));

  /* Renaming happens in the name line itself: the pencil swaps the heading for the same words in a
   * box, and Enter (or the check) writes it. Escape or the cross puts the heading back untouched. */
  const renameForm = $('#collection-rename');
  const title = $('#collection-title');
  const pencil = $('#rename-collection');
  const closeRename = (focus) => {
    if (!renameForm || renameForm.hidden) return;
    renameForm.hidden = true;
    title.hidden = false;
    renameForm.elements.name.value = cat.name;
    pencil?.setAttribute('aria-expanded', 'false');
    if (focus) pencil?.focus();
  };
  pencil?.addEventListener('click', () => {
    if (!renameForm.hidden) return closeRename(true);
    title.hidden = true;
    renameForm.hidden = false;
    pencil.setAttribute('aria-expanded', 'true');
    renameForm.elements.name.focus();
    renameForm.elements.name.select();
  });
  $('#rename-cancel')?.addEventListener('click', () => closeRename(true));
  renameForm?.elements.name.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeRename(true);
    }
  });
  let renaming = false;
  renameForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (renaming) return;
    const name = renameForm.elements.name.value.trim();
    if (!name) { renameForm.elements.name.focus(); return; }
    const save = renameForm.querySelector('button[type="submit"]');
    renaming = true;
    save.disabled = true;
    attempt(async () => {
      try {
        await store.renameCategory(cat.id, name);
        cat.name = name;
        title.textContent = name;
        setTitle(name);
        closeRename(true);
        toast('Renamed.');
      } finally {
        renaming = false;
        save.disabled = false;
      }
    });
  });

  $('#delete-collection')?.addEventListener('click', () => attempt(async () => {
    /* A shared collection takes its members' way in with it, so the question says so before the
     * answer is given rather than after. */
    const warn = shared ? ' Everybody who joined it loses it.' : '';
    const yes = await confirmDialog({
      title: 'Delete this collection?',
      body: `“${cat.name}” is deleted. The moves stay.${warn}`,
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!yes) return;
    await store.deleteCategory(cat.id);
    toast('Collection deleted.');
    go('#/moves');
  }));
}

function entryMatch(entry, query) {
  const q = String(query ?? '').trim().toLowerCase();
  if (!q) return { matches: true, alias: '' };
  if (entry.name.toLowerCase().includes(q)) return { matches: true, alias: '' };
  const hit = store.entryAliases(entry.id).find((a) => a.alias.toLowerCase().includes(q));
  return hit ? { matches: true, alias: hit.alias } : { matches: false, alias: '' };
}

//---------- dictionary ----------

let dictQuery = '';

async function viewdictionary() {
  setTitle('Pole dictionary');
  const me = store.currentUser();
  const [entries, moves] = await Promise.all([store.listEntries(), store.listMoves(me.id)]);
  const mineByEntry = new Map(moves.filter((m) => m.dictEntryId).map((m) => [m.dictEntryId, m]));

  show(html`
    <div class="page-head">
      <div>
        <h1>Dictionary</h1>
        <p class="page-sub">${plural(entries.length, 'trick')}</p>
      </div>
      <div class="head-actions">
        <button type="button" class="btn small" id="suggest-open" aria-label="Contribute a trick">${plusIcon}<span>Contribute</span></button>
      </div>
    </div>
    <div class="filters">
      <div class="search-box">
        ${searchIcon}
        <input type="search" id="dq" placeholder="Search the dictionary" aria-label="Search the dictionary" value="${dictQuery}">
      </div>
      <p class="subnote muted" id="dict-note"></p>
    </div>
    <div class="stack grouped" id="dict-list"></div>
    ${suggestDialog(me)}`);

  const list = $('#dict-list');
  const draw = () => {
    const q = dictQuery.trim().toLowerCase();
    const info = new Map(entries.map((e) => [e.id, store.entryLevel(e.id)]));

    const matchedAlias = new Map();
    let rows = entries.filter((e) => {
      const hit = entryMatch(e, dictQuery);
      if (hit.alias) matchedAlias.set(e.id, hit.alias);
      return hit.matches;
    });
    /* Search only: the level and sort filters were removed at the owner's request. A-Z. */
    rows = [...rows].sort(compareNames);

    list.innerHTML = rows.length ? rows.map((e) => {
      const linked = mineByEntry.get(e.id);
      const { lead } = info.get(e.id);
      return String(html`<div class="card">${trickPreview({
        href: `#/dictionary/${e.id}`,
        name: e.name,
        /* The community's level in the dictionary's own words (Beginner, Intermediate, Advanced),
         * never the personal scale a dancer rates their own moves on. A trick nobody has rated
         * shows no level at all rather than an "Unrated" badge. */
        badge: lead ? html`<span class="badge xs level-${lead}">${store.levelLabel(lead)}</span>` : '',
        mark: e.status === 'pending' ? html`<span class="pending-mark" role="img" aria-label="Pending review">*</span>` : '',
        alias: matchedAlias.get(e.id),
        actionsInHead: true,
        actions: linked
          ? html`<a class="chip is-on added-chip" href="#/move/${linked.id}"
              aria-label="Added: ${e.name} is in your moves">${checkIcon}</a>`
          : html`<a class="icon-btn-hover" href="#/move/new?entry=${e.id}"
              aria-label="Add ${e.name} to my moves">${plusIcon}</a>`,
      })}</div>`);
    }).join('') : String(html`<div class="empty"><p>No matches. Contribute it to the dictionary.</p></div>`);

    const note = $('#dict-note');
    const filtered = !!q;
    note.hidden = !filtered;
    if (filtered) {
      note.textContent = `${plural(rows.length, 'trick')} shown`
        + (q ? ` matching “${dictQuery.trim()}”` : '')
        + (matchedAlias.size ? `, ${plural(matchedAlias.size, 'trick')} by another name` : '')
        + `, out of ${plural(entries.length, 'trick')}.`;
    }
  };
  draw();

  $('#dq').addEventListener('input', (e) => { dictQuery = e.target.value; draw(); });
  wireSuggestDialog();
}

let suggestPicked = [];

function suggestDialog(me) {
  const choices = [{ value: '', label: 'Unrated' }, ...store.LEVELS.map((l) => ({ value: l.value, label: l.label }))];
  return html`
    <dialog class="sheet" id="suggest-dialog" aria-labelledby="suggest-title">
      <form class="form" id="suggest-form">
        <div class="sheet-head">
        <h2 id="suggest-title">Add a trick</h2>
          <button type="button" id="suggest-cancel" class="sheet-x" aria-label="Close">${crossIcon}</button>
        </div>
        <p class="muted subnote">${me.isAdmin
          ? 'It goes straight into the dictionary, and other members can mark its level from there.'
          : 'An admin reviews it before it appears for everyone.'}</p>

        <label class="field"><span>Name${REQ}</span>
          <input type="text" name="name" maxlength="60" required autocomplete="off"
            placeholder="">
        </label>

        <fieldset class="field">
          <legend>Level <span class="muted">optional</span></legend>
          <div class="seg seg-2col">
            ${choices.map((c) => html`<label><input type="radio" name="level" value="${c.value}"
              ${c.value === '' ? raw('checked') : ''}><span>${c.label}</span></label>`)}
          </div>
          <small>Leave it on Unrated if you are not sure. Levels are what the members think of a
            trick, and one answer is only the start of it.</small>
        </fieldset>

        <div class="field">
          <span>Photos and videos <span class="muted">optional</span></span>
          <input type="file" id="suggest-files" accept="image/*,video/*" multiple hidden>
          <div class="upload-row">
            <button type="button" class="btn small" id="suggest-files-add">+ Choose files</button>
          </div>
          <ul class="file-list" id="suggest-file-list"></ul>
        </div>

        <div class="actions">
          <button type="submit" class="btn primary">${me.isAdmin ? 'Add to the dictionary' : 'Send for review'}</button>
        </div>
      </form>
    </dialog>`;
}

function wireSuggestDialog() {
  const dialog = $('#suggest-dialog');
  const fileInput = $('#suggest-files');

  const drawPicked = () => {
    const list = $('#suggest-file-list');
    list.innerHTML = suggestPicked.map((f, i) => String(html`
      <li class="file-chip">
        <span class="file-chip-name">${f.name}</span>
        <span class="file-chip-size">${fileSize(f.size)}</span>
        <button type="button" class="file-chip-x" data-unpick="${i}" aria-label="Remove ${f.name}">×</button>
      </li>`)).join('');
    $$('[data-unpick]').forEach((btn) => btn.addEventListener('click', () => {
      suggestPicked.splice(Number(btn.dataset.unpick), 1);
      drawPicked();
    }));
  };

  $('#suggest-open').addEventListener('click', () => {
    suggestPicked = [];
    drawPicked();
    $('#suggest-form').reset();
    dialog.showModal();
    $('#suggest-form input[name=name]').focus();
  });
  $('#suggest-cancel').addEventListener('click', () => dialog.close());
  $('#suggest-files-add').addEventListener('click', () => fileInput.click());

  fileInput.addEventListener('change', () => {
    const files = [...fileInput.files];
    fileInput.value = '';
    const tooBig = files.filter((f) => f.size > store.MAX_UPLOAD_BYTES);
    if (tooBig.length) toast(`${tooBig.map((f) => f.name).join(', ')} is over the ${megabytes(store.MAX_UPLOAD_BYTES)} MB limit.`, true);
    suggestPicked = suggestPicked.concat(files.filter((f) => f.size <= store.MAX_UPLOAD_BYTES));
    drawPicked();
  });

  $('#suggest-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(e.target);
    const level = String(data.get('level') ?? '');
    const files = suggestPicked;
    attempt(async () => {
      const { entry, created } = await store.submitEntry(data.get('name'));
      dialog.close();
      if (!created) {
        toast(`“${entry.name}” is already in the dictionary.`);
        await route({ keepScroll: true });
        return;
      }
      if (level && store.levelsEnabled()) {
        try { await store.setEntryLevel(entry.id, level); } catch (err) { toast(err.message, true); }
      }
      let attached = 0;
      for (const file of files) {
        try { await store.uploadMedia(file, { entryId: entry.id }); attached += 1; }
        catch (err) { toast(err.message, true); break; }
      }
      const said = entry.status === 'pending' ? 'Sent for review. Thank you!' : 'Added to the dictionary.';
      toast(attached ? `${said} ${plural(attached, 'file')} attached.` : said);
      await route({ keepScroll: true });
    });
  });
}

//---------- community difficulty ----------

function levelSection(entry) {
  if (!store.levelsEnabled()) return '';
  /* Below LEVEL_MIN_VOTES a trick shows no level, so the heading says how far it is from one -
   * a vote then visibly counts instead of leaving a bare "Unrated" (owner: "level ratings don't work"). */
  const head = (lead, total = 0) => html`<summary><span class="level-fold-title">Community level</span>
      <span class="level-fold-lead">${lead ? store.levelLabel(lead)
        : total ? `Unrated · ${total} of ${store.LEVEL_MIN_VOTES} votes` : 'Unrated'}</span>
      <span class="level-fold-chev" aria-hidden="true">${chevronIcon}</span></summary>`;

  if (entry.status !== 'approved') {
    return html`<details class="level-fold" open>${head(null)}
      <div class="level-fold-body"><p class="subnote muted">Levels open once this trick is approved.</p></div>
    </details>`;
  }

  /* One list: each level is both the vote and its share of the votes, so the levels are named once.
   * Tap a level to vote for it; your vote is the row in pink. */
  const { percents, total, mine, lead } = store.entryLevel(entry.id);
  /* Open by default (owner, 2026-12-01), so the vote is right there and stays in view after it saves. */
  return html`<details class="level-fold" open>${head(lead, total)}
    <div class="level-fold-body">
      <p class="level-intro">Tap the level most dancers would need for it.</p>
      <fieldset class="level-pick">
        <legend class="sr-only">Your vote for the community level of ${entry.name}</legend>
        ${store.LEVELS.map((l) => html`<label class="level-row${mine === l.value ? ' is-mine' : ''}">
          <input type="radio" name="level" value="${l.value}" data-level="${l.value}"
            ${mine === l.value ? raw('checked') : ''}>
          <span class="level-name">${l.label}${mine === l.value ? html` <span class="vote-tag">Your vote</span>` : ''}</span>
          <span class="level-track"><span class="level-fill level-${l.value}"
            style="width:${total ? percents[l.value] : 0}%"></span></span>
          <span class="level-pct">${total ? `${percents[l.value]}%` : ''}</span>
        </label>`)}
      </fieldset>
    </div>
  </details>`;
}

function wireLevelVote(entry) {
  $$('.level-pick input').forEach((input) => input.addEventListener('change', () => attempt(async () => {
    const level = input.dataset.level;
    await store.setEntryLevel(entry.id, level);
    await route({ keepScroll: true });
  })));
}

const partChip = (item) => {
  const entry = store.entryNamed(item.text);
  const label = html`${item.text}${item.count > 1
    ? html` <span class="chip-count">${item.count}</span>` : ''}`;
  return entry
    ? html`<a class="chip" href="#/dictionary/${entry.id}">${label}</a>`
    : html`<span class="chip">${label}</span>`;
};

//---------- dictionary entry ----------

async function viewEntry(id) {
  const entry = await store.getEntry(id);
  if (!entry) return notFound('That trick does not exist, or it is still waiting for review.');
  setTitle(entry.name);

  const me = store.currentUser();
  const [entries, moves] = await Promise.all([store.listEntries(), store.listMoves(me.id)]);
  const loggers = entries.some((e) => e.id === entry.id) ? store.entryUsers(entry.id) : [];
  const used = loggers.length;
  const linked = moves.find((m) => m.dictEntryId === entry.id);

  let media = [];
  let mediaNote = '';
  try { media = await store.listMedia({ entryId: entry.id }); }
  catch (err) { mediaNote = mediaSetupNote(err); }

  let parts = { entries: [], exits: [], combos: [] };
  let partsNote = '';
  try { parts = await store.entryParts(entry.id); }
  catch (err) { partsNote = err.message; }

  const levelNow = store.levelsEnabled() ? store.entryLevel(entry.id) : null;
  const lead = levelNow?.lead ?? null;
  const aliasesOn = store.aliasesEnabled();
  const aliases = aliasesOn ? store.entryAliases(entry.id) : [];
  const chipsOf = (items) => html`<div class="chips">${items.map((it) => partChip(it))}</div>`;
  const none = html`<span class="attr-none">—</span>`;

  /* Photos and videos from dancers: the stage with the rest as thumbnails. Empty, it is one compact
   * row rather than the big box a move page has, so the trick page does not look like my move (EV-1). */
  const first = media[0];
  const frame = mediaNote
    ? html`<div class="media-stage is-empty"><p class="media-stage-note">${mediaNote}</p></div>`
    : first ? html`
      <div class="media-stage" id="media-stage">${stageMedia(first, me)}</div>
      <div class="media-thumbs" role="group" aria-label="Photos and videos">
        ${media.map((m, i) => html`<span class="media-thumb">
          <button type="button" class="media-thumb-btn${i === 0 ? ' is-on' : ''}" data-stage="${i}"
            aria-label="Show ${m.kind} ${i + 1} of ${media.length}" aria-pressed="${i === 0 ? 'true' : 'false'}">
            ${m.kind === 'video' ? html`<video src="${m.url}" preload="metadata" muted playsinline></video>`
              : html`<img src="${m.url}" alt="" loading="lazy">`}
          </button>
          ${m.ownerId === me.id ? html`<button type="button" class="media-remove" data-remove="${m.id}"
            aria-label="Remove this ${m.kind}">${crossIcon}</button>` : ''}
        </span>`)}
        <button type="button" class="media-thumb media-thumb-add" id="media-add"
          aria-label="Add photos or videos">${plusIcon}</button>
      </div>`
    : html`<div class="media-none">${cameraIcon}<span class="muted">No photos or videos yet</span>
        <button type="button" class="btn small" id="media-add">${plusIcon}<span>Add</span></button></div>`;

  /* The one part of the page that is mine: my own move for this trick, or the way to make one (A5). */
  const statusLabel = (v) => (store.STATUSES.find((st) => st.value === v) ?? store.STATUSES[0]).label;
  const yourMove = linked ? html`
    <section class="your-move" aria-labelledby="your-move-h">
      <h2 id="your-move-h">Your move</h2>
      <p>You log it as <b>${linked.name}</b></p>
      <p class="your-move-facts">${diffMeter(linked.difficulty)}<span>${statusLabel(linked.status)}</span></p>
      <a class="btn" href="#/move/${linked.id}">See in my moves</a>
    </section>` : html`
    <section class="your-move" aria-labelledby="your-move-h">
      <h2 id="your-move-h">Not in your moves yet</h2>
      <a class="btn primary" href="#/move/new?entry=${entry.id}">${plusIcon}<span>Add to my moves</span></a>
    </section>`;

  show(html`
    <div class="page-bar">
      ${backLink('#/dictionary', 'Pole dictionary')}
    </div>
    <article class="entry">
      <header class="move-hero entry-titlebar">
        <p class="eyebrow-line">${eyebrow('dict')}${entry.status === 'pending' ? html`<span class="tag">Pending review</span>` : ''}</p>
        <h1>${entry.name}</h1>
      </header>

      <div class="trick-facts">
        <div class="entry-community">
          <p class="entry-level">${lead
            ? html`<span class="badge sm level-${lead}">${store.levelLabel(lead)}</span>`
            : html`<span class="muted">Unrated</span>`}${used ? html`<span aria-hidden="true">Logged by ${plural(used, 'dancer')}</span>` : ''}</p>
          ${used ? html`<div class="entry-loggers">${loggerRow(loggers)}</div>` : ''}
          ${entry.submittedBy === me.id ? html`<p class="muted entry-mine-note">You contributed it</p>` : ''}
          <dl class="detail-list entry-aka">
            <div class="detail-row">
              <dt>Also known as</dt>
              <dd><div class="chips">${aliases.map((a) => html`<span class="chip alias-chip">${a.alias}${(a.addedBy === me.id || me.isAdmin)
                ? html`<button type="button" class="chip-x" data-drop-alias="${a.id}"
                    aria-label="Remove the name ${a.alias}">${crossIcon}</button>` : ''}</span>`)}${aliasesOn
                ? html`<button type="button" class="attr-add" id="alias-add" aria-label="Add another name">${plusIcon}</button>`
                : aliases.length ? '' : none}</div></dd>
            </div>
          </dl>
        </div>
        ${yourMove}
      </div>

      <section class="entry-section" aria-labelledby="log-h">
        <h2 id="log-h">What dancers log</h2>
        <p class="entry-section-note">Entries, exits and combos from every dancer who logs ${entry.name}.</p>
        <dl class="detail-list">
          ${[['entries', 'Entries'], ['exits', 'Exits'], ['combos', 'Combos']].map(([field, label]) => html`<div class="detail-row">
            <dt>${label}</dt>
            <dd>${partsNote && field === 'entries' ? html`<span class="muted">${partsNote}</span>`
              : parts[field].length ? chipsOf(parts[field])
              : me.isAdmin ? none : ''}</dd>
            ${me.isAdmin || (partsNote && field === 'entries') ? '' : html`<button type="button" class="btn-text row-suggest"
              data-request-field="${field}" aria-label="Suggest ${label.toLowerCase()} for ${entry.name}">Suggest</button>`}
          </div>`)}
        </dl>
      </section>

      <section class="entry-section move-media" aria-labelledby="media-h">
        <h2 id="media-h">Photos &amp; videos from dancers</h2>
        <input type="file" id="media-file" accept="image/*,video/*" multiple hidden>
        ${frame}
      </section>

      ${levelSection(entry)}

      <section class="entry-section entry-changes" aria-labelledby="changes-h">
        <h2 id="changes-h">${me.isAdmin ? 'Change the dictionary entry' : 'Suggest a change'}</h2>
        <p class="entry-section-note">Changes here are seen by every dancer.</p>
        <button type="button" class="btn-text" data-request-field="name">${me.isAdmin ? 'Rename for everyone' : 'Suggest a new name'}</button>
        ${me.isAdmin ? html`<button type="button" class="btn-text danger" id="entry-delete">${trashIcon}<span>Delete trick from the dictionary</span></button>` : ''}
      </section>
    </article>
    <dialog class="sheet field-sheet" id="alias-dialog" aria-labelledby="alias-title">
      <div class="sheet-head">
      <h2 id="alias-title">Another name for ${entry.name}</h2>
        <button type="button" id="alias-cancel" class="sheet-x" aria-label="Close">${crossIcon}</button>
      </div>
      <form class="form" id="alias-form">
        <div class="field-bar">
          <input type="text" name="alias" maxlength="60" required autocomplete="off"
            placeholder="e.g. Allegra" aria-labelledby="alias-title">
          <button class="btn primary small" type="submit">Add name</button>
        </div>
      </form>
    </dialog>
  `);

  $$('[data-stage]').forEach((btn) => btn.addEventListener('click', () => {
    const m = media[Number(btn.dataset.stage)];
    if (!m) return;
    $('#media-stage').innerHTML = String(stageMedia(m, me));
    $$('[data-stage]').forEach((b) => {
      b.classList.toggle('is-on', b === btn);
      b.setAttribute('aria-pressed', String(b === btn));
    });
  }));
  $('#alias-add')?.addEventListener('click', () => {
    $('#alias-form').reset();
    $('#alias-dialog').showModal();
    $('#alias-form input').focus();
  });
  $('#alias-cancel')?.addEventListener('click', () => $('#alias-dialog').close());

  wireLevelVote(entry);
  $$('[data-request-field]').forEach((btn) => btn.addEventListener('click', () =>
    entryRequestDialog(entry, btn.dataset.requestField, parts)));
  wireMedia({ parent: { entryId: entry.id }, rows: media, refresh: () => route({ keepScroll: true }) });

  $('#alias-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(e.target);
    attempt(async () => {
      await store.addEntryAlias(entry.id, data.get('alias'));
      $('#alias-dialog').close();
      await route({ keepScroll: true });
    });
  });

  $$('[data-drop-alias]').forEach((btn) => btn.addEventListener('click', () => attempt(async () => {
    await store.removeEntryAlias(btn.dataset.dropAlias);
    await route({ keepScroll: true });
  })));

  /* Admins only: delete the trick from the dictionary, after saying exactly what goes with it. */
  $('#entry-delete')?.addEventListener('click', () => attempt(async () => {
    const yes = await confirmDialog({
      title: `Delete “${entry.name}” from the dictionary?`,
      body: 'Its other names, level votes and the photos and videos on its page are deleted too. '
        + 'Members who log it keep their move, without the dictionary link. This can’t be undone.',
      confirmLabel: 'Delete trick', cancelLabel: 'Keep it', danger: true,
    });
    if (!yes) return;
    await store.deleteEntry(entry.id);
    toast(`“${entry.name}” was deleted from the dictionary.`);
    go('#/dictionary');
  }));
}

//---------- community ----------

let feedFilter = 'all';
let memberQuery = '';          // kept across redraws

async function viewCommunity(query) {
  const tab = query.get('tab') === 'members' ? 'members' : 'feed';
  setTitle('Community');

  show(html`
    <div class="page-head">
    </div>
    <div class="seg seg-tabs" role="group" aria-label="What to show">
      <button type="button" class="seg-btn" data-tab="feed" aria-pressed="${tab === 'feed'}">Activity</button>
      <button type="button" class="seg-btn" data-tab="members" aria-pressed="${tab === 'members'}">Members</button>
    </div>
    <div id="community-body"></div>`);

  $$('[data-tab]').forEach((btn) => btn.addEventListener('click', () => {
    go(btn.dataset.tab === 'members' ? '#/community?tab=members' : '#/community');
  }));

  if (tab === 'feed') await drawFeed();
  else await drawmembers();
}

async function drawFeed() {
  const body = $('#community-body');
  const me = store.currentUser();
  const mine = store.followingIds();
  const keep = (ownerId) => feedFilter === 'all' || mine.has(ownerId);

  const onlyMine = feedFilter === 'following';
  const activity = (await store.feedActivity()).filter((it) => keep(it.owner.id));

  /* No heading over the list. The page is called Community and the tab says Activity, so "Updates"
   * was a third word for the same thing - and the one control on that row is a choice between two
   * audiences rather than a title, so it sits where the reading starts. */

  body.innerHTML = String(html`
    <div class="panel-head">
      ${store.socialEnabled() ? html`
        <div class="seg seg-sm" role="group" aria-label="Whose posts to show">
          <button type="button" class="seg-btn" data-feed="all" aria-pressed="${feedFilter === 'all'}">Everyone</button>
          <button type="button" class="seg-btn" data-feed="following" aria-pressed="${onlyMine}">Following (${mine.size})</button>
        </div>` : ''}
    </div>
    ${activity.length ? html`<ul class="list feed-list">
      ${activity.map((it) => html`<li class="feed-post">
        <a class="feed-who" href="#/user/${it.owner.id}">${avatarOf(it.owner, 'avatar-sm')}</a>
        <div class="card">${it.kind === 'move' ? trickPreview({
          href: `#/move/${it.move.id}`,
          name: it.move.name,
          /* What the dancer did, not only what it was done to: a name and a date under it says the
           * move exists, which the card already says, and leaves the reader to work out why it is
           * here. Every other post in this list names its verb; this one did not. The card carries no
           * level: the feed is about what somebody did, and the move's own page is where its rating
           * belongs. */
          detail: `${it.owner.username} logged a new move · ${dateText(it.at)}`,
        }) : it.kind === 'event' ? trickPreview({
          href: `#/move/${it.moveId}`,
          name: it.moveName,
          detail: `${it.owner.username} ${it.event === 'achieved'
            ? 'marked it as achieved' : 'added it to their goals'} · ${dateText(it.at)}`,
        }) : trickPreview({
          href: feedParentHref(it.media),
          name: it.media.parent.name,
          detail: `${it.owner.username} added a ${it.media.kind} · ${dateText(it.at)}`,
          extra: feedThumb(it.media),
          actions: it.media.ownerId === me.id ? html`<button type="button" class="btn small danger"
            data-remove="${it.media.id}"
            aria-label="Remove this ${it.media.kind}">Remove</button>` : '',
        })}</div>
      </li>`)}
    </ul>` : html`<div class="empty"><p>${onlyMine
      ? 'Nothing here.' : 'Nothing here.'}</p></div>`}
  `);

  $$('[data-feed]').forEach((btn) => btn.addEventListener('click', () => {
    feedFilter = btn.dataset.feed;
    drawFeed();
  }));
  wireMedia({
    parent: null,
    rows: activity.filter((it) => it.kind === 'media').map((it) => it.media),
    refresh: () => route({ keepScroll: true }),
  });
}

const feedParentHref = (m) => (m.parent.kind === 'move' ? `#/move/${m.parent.id}` : `#/dictionary/${m.parent.id}`);

/* A photo or a video in the feed, under the line that says what it is. Every update is now the same
 * kind of card - a move, a change of status, a clip - so the picture is part of the card rather than a
 * thumbnail parked at the end of a plain row, and the feed reads as one list rather than two. */
const feedThumb = (m) => html`<a class="feed-media" href="${feedParentHref(m)}">
  ${m.kind === 'video'
    ? html`<video src="${m.url}" preload="metadata" playsinline muted></video>`
    : html`<img src="${m.url}" alt="${m.caption || 'Photo'}" loading="lazy">`}
</a>`;

async function drawmembers() {
  const body = $('#community-body');
  const all = (await store.listOtherUsers())
    .sort((a, b) => a.username.localeCompare(b.username, undefined, { sensitivity: 'base' }));
  const sums = new Map(await Promise.all(all.filter((u) => !u.isPrivate)
    .map(async (u) => [u.id, await store.summary(u.id)])));

  body.innerHTML = String(html`
    <div class="filter-bar">
      <div class="search-box">
        ${searchIcon}
        <input id="member-search" type="search" placeholder="Search members or studios"
          aria-label="Search members by name or studio" autocomplete="off" value="${memberQuery}">
      </div>
    </div>
    <div id="member-list"></div>`);

  const list = $('#member-list');
  const draw = () => {
    const q = memberQuery.trim().toLowerCase();
    const users = q
      ? all.filter((u) => u.username.toLowerCase().includes(q)
        || store.studiosOf(u).some((s) => store.studioLabel(s).toLowerCase().includes(q)))
      : all;

    list.innerHTML = String(html`${users.length ? html`<ul class="list">
      ${users.map((u) => {
        if (u.isPrivate) {
          return html`<li class="row">
            <span class="feed-who">${avatarOf(u, 'avatar-sm')}</span>
            <div class="row-main"><strong>${u.username}</strong><span class="muted">Private account</span></div>
          </li>`;
        }
        const sum = sums.get(u.id);
        const following = store.isFollowing(u.id);
        const studio = store.studioOf(u);
        const place = studio ? studio.name : (u.city ?? '');
        return html`<li class="row">
          <a class="member-card-link" href="#/user/${u.id}">
            <span class="feed-who">${avatarOf(u, 'avatar-sm')}</span>
            <div class="row-main">
              <strong><span class="entry-link">${u.username}</span></strong>
              <span class="muted">${plural(sum.total, 'move')}${place ? ` · ${place}` : ''}${u.polingSince ? ` · Poler since ${u.polingSince}` : ''}${u.isAdmin ? ' · Admin' : ''}</span>
            </div>
          </a>
          ${store.socialEnabled() ? html`<div class="actions">
            <button type="button" class="btn small ${following ? '' : 'primary'}" data-follow="${u.id}"
              aria-pressed="${following}">${following ? 'Following' : 'Follow'}</button>
          </div>` : ''}
        </li>`;
      })}
    </ul>` : html`<div class="empty"><p>${q
      ? 'No users found' : 'No other members yet.'}</p></div>`}
    ${store.socialEnabled() ? '' : html`<p class="muted fineprint">Following needs
      <code>supabase/social.sql</code> run once in the Supabase SQL editor.</p>`}`);
    wireFollowActions(drawmembers);
  };

  $('#member-search').addEventListener('input', (e) => {
    memberQuery = e.target.value;
    draw();
  });
  draw();
}

//---------- profile ----------

async function viewUser(id) {
  const user = await store.userById(id);
  if (!user) return notFound('That dancer does not exist.');
  if (user.id === store.currentUser().id) return go('#/');
  setTitle(user.username);

  const visible = store.canView(user.id);
  const [names, cats, moves] = visible
    ? await Promise.all([catMap(user.id), store.listCategories(user.id), store.listMoves(user.id)])
    : [new Map(), [], []];

  let social = null;
  let socialNote = '';
  if (!store.socialEnabled()) {
    socialNote = 'Following is off until supabase/social.sql is run in the Supabase SQL editor.';
  } else {
    try { social = await store.followLists(user.id); }
    catch (err) { socialNote = err.message; }
  }
  const counts = social
    ? { followers: social.followers.length, following: social.friends.length + social.following.length }
    : null;
  const following = store.isFollowing(user.id);
  const studios = store.studiosOf(user);
  const place = joinText([
    studios.length ? html`Trains at ${studioLink(studios[0])}${studios.length > 1 ? studioMore(studios.slice(1)) : ''}` : '',
  ].filter(Boolean));

  show(html`
    ${backLink('#/community?tab=members', 'Members')}
    <div class="page-head profile-head no-pencil">
      <div class="who">
        ${avatarOf(user, 'avatar-lg')}
        <div>
          <div class="name-row">
            <h1>${user.username}</h1>
          </div>
          <div class="follow-row">
            ${followBars(social)}
            ${!counts ? '' : html`<button type="button" class="icon-btn follow-toggle" id="follow"
              aria-pressed="${following ? 'true' : 'false'}"
              aria-label="${following ? `Following ${user.username}` : `Follow ${user.username}`}"
>${following ? checkIcon : plusIcon}</button>`}
          </div>
          ${user.polingSince ? html`<p class="muted">Poler since ${user.polingSince}</p>` : ''}
          ${place.length ? html`<p class="muted">${place}</p>` : ''}
          ${user.instagram ? html`<p>${instagramLink(user.instagram)}</p>` : ''}
        </div>
      </div>
    </div>

    ${socialNote ? html`<p class="muted fineprint">${socialNote}</p>` : ''}

    ${visible ? html`
      ${cats.length ? html`<h2 class="subhead">Collections</h2>
        <div class="chips">${cats.map((c) => html`<a class="chip" href="#/collection/${c.id}">${c.name}</a>`)}</div>` : ''}
      <h2 class="subhead">Moves</h2>
      <div class="list-group">${moves.length ? moves.map((m) => moveCard(m, names))
        : html`<div class="empty"><p>No moves logged yet.</p></div>`}</div>`
      : html`<div class="empty"><h3>This account is private</h3>
        <p>Only ${user.username} can see their moves.</p></div>`}
  `);

  $('#follow')?.addEventListener('click', () => attempt(async () => {
    if (store.isFollowing(user.id)) await store.unfollow(user.id);
    else await store.follow(user.id);
    toast(store.isFollowing(user.id) ? `You follow ${user.username}.` : `You no longer follow ${user.username}.`);
    await route({ keepScroll: true });
  }));
  wireFollowActions(() => route({ keepScroll: true }));
}

//---------- flagging a page ----------

/* Anyone can ask an admin to look at a studio or a trick. A flag is not a second queue: it goes
 * through the same support message road as the contact form, so it lands in the support inbox and
 * the admin email, with the page it came from in the body. */
/* A trick belongs to everybody, so a change to it is a request: the same small overlay a move's
 * field opens, filled with what the trick says now, and Send request posts the difference to the
 * admins through the support inbox, the way Request edit always has. */
const ENTRY_REQUESTS = {
  name: { title: 'Suggest a new name', kind: 'text' },
  entries: { title: 'Suggest entries', kind: 'tags', placeholder: 'How you get in, e.g. Front hook' },
  exits: { title: 'Suggest exits', kind: 'tags', placeholder: 'How you get out, e.g. Floor sit' },
  combos: { title: 'Suggest combos', kind: 'tags', placeholder: 'Moves it flows into' },
};

function entryRequestDialog(entry, field, parts) {
  const admin = store.currentUser()?.isAdmin && field === 'name';
  const spec = admin ? { title: 'Rename trick', kind: 'text' } : ENTRY_REQUESTS[field];
  if (!spec) return;
  const current = spec.kind === 'tags' ? parts[field].map((it) => it.text) : [entry.name];
  let dialog = $('#entry-request-dialog');
  if (!dialog) {
    document.body.insertAdjacentHTML('beforeend',
      '<dialog class="sheet field-sheet" id="entry-request-dialog" aria-labelledby="entry-request-title"></dialog>');
    dialog = $('#entry-request-dialog');
  }
  dialog.innerHTML = String(html`
    <div class="sheet-head">
      <h2 id="entry-request-title">${spec.title}</h2>
      <button type="button" class="sheet-x" id="entry-request-x" aria-label="Close">${crossIcon}</button>
    </div>
    ${admin ? '' : html`<p class="muted subnote">${entry.name} is shared by everybody, so an admin looks at this before it changes.</p>`}
    <form class="form" id="entry-request-form">
      ${spec.kind === 'text' && admin
        ? html`<div class="field-bar">
            <input type="text" id="entry-request-name" maxlength="60" required autocomplete="off"
              value="${entry.name}" aria-labelledby="entry-request-title">
            <button class="btn primary small" type="submit">Save</button>
          </div>`
        : spec.kind === 'text'
        ? html`<input type="text" id="entry-request-name" maxlength="60" required autocomplete="off"
            value="${entry.name}" aria-labelledby="entry-request-title">`
        : html`<div class="tag-input" id="entry-request-tags" role="group" aria-labelledby="entry-request-title"></div>`}
      ${admin ? '' : html`<label class="field"><span class="label">Anything the admins should know? <small>(optional)</small></span>
        <textarea id="entry-request-note" rows="3" maxlength="1000"></textarea></label>`}
      ${spec.kind === 'text' && admin ? '' : html`<div class="actions">
        <button class="btn primary" type="submit">${admin ? 'Save' : 'Send request'}</button>
      </div>`}
    </form>`);

  const getTags = spec.kind === 'tags'
    ? tagInput($('#entry-request-tags', dialog), current, { label: field, placeholder: spec.placeholder })
    : null;
  $('#entry-request-x', dialog).addEventListener('click', () => dialog.close());
  const form = $('#entry-request-form', dialog);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const note = $('#entry-request-note', dialog)?.value.trim() ?? '';
    let change = '';
    if (admin) {
      const next = $('#entry-request-name', dialog).value.trim();
      if (!next || next === entry.name) { dialog.close(); return; }
      attempt(async () => {
        await store.renameEntry(entry.id, next);
        dialog.close();
        await route({ keepScroll: true });
      });
      return;
    }
    if (spec.kind === 'text') {
      const next = $('#entry-request-name', dialog).value.trim();
      if (!next || next === entry.name) { dialog.close(); return; }
      change = `Rename "${entry.name}" to "${next}".`;
    } else {
      const next = getTags();
      const added = next.filter((t) => !current.some((c) => c.toLowerCase() === t.toLowerCase()));
      const removed = current.filter((c) => !next.some((t) => t.toLowerCase() === c.toLowerCase()));
      if (!added.length && !removed.length && !note) { dialog.close(); return; }
      change = [
        added.length ? `Add to ${field}: ${added.join(', ')}` : '',
        removed.length ? `Remove from ${field}: ${removed.join(', ')}` : '',
      ].filter(Boolean).join('\n');
    }
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    attempt(async () => {
      try {
        const username = store.currentUser()?.username ?? 'a member';
        await store.sendSupportMessage({
          name: username,
          email: store.myEmail(),
          subject: `Edit request for trick: ${entry.name} (${field})`.slice(0, 120),
          message: `${change}${note ? `\n\nNote: ${note}` : ''}\n\nPage: ${location.href}\nRequested by: @${username}`.slice(0, 4000),
          website: '',
        });
        dialog.close();
        toast('Request sent to the admins.');
      } finally { button.disabled = false; }
    });
  });
  dialog.showModal();
  (spec.kind === 'text' ? $('#entry-request-name', dialog) : $('#entry-request-tags .tag-text', dialog))?.focus();
}

function flagDialog({ kind, name }) {
  return html`<dialog class="sheet" id="flag-dialog" aria-labelledby="flag-title">
    <form class="form" id="flag-form">
      <div class="sheet-head">
      <h2 id="flag-title">Request an edit to this ${kind}</h2>
        <button type="button" data-flag-cancel class="sheet-x" aria-label="Close">${crossIcon}</button>
      </div>
      <label class="field"><span>${kind === 'studio' ? 'Studio' : 'Trick'}: ${name}${REQ}</span>
        <textarea name="comment" rows="5" maxlength="2000" minlength="10" required
          placeholder="Wrong name, wrong account, something that should not be here..."></textarea>
      </label>
      <div class="actions">
        <button class="btn primary" type="submit">Submit</button>
      </div>
    </form>
  </dialog>`;
}

function wireFlagDialog({ kind, name }) {
  const dialog = $('#flag-dialog');
  const form = $('#flag-form');
  if (!dialog || !form) return;

  $('[data-flag-open]')?.addEventListener('click', () => dialog.showModal());
  $('[data-flag-cancel]')?.addEventListener('click', () => dialog.close());

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const button = form.querySelector('button[type="submit"]');
    const comment = String(new FormData(form).get('comment') ?? '').trim();
    if (!comment) return;
    attempt(async () => {
      button.disabled = true;
      try {
        const username = store.currentUser()?.username ?? 'a member';
        const receipt = await store.sendSupportMessage({
          name: username,
          email: store.myEmail(),
          subject: `Edit request for ${kind}: ${name}`.slice(0, 120),
          message: `${comment}\n\nPage: ${location.href}\nRequested by: @${username}`.slice(0, 4000),
          website: '',
        });
        dialog.close();
        form.reset();
        toast(receipt?.emailed === false
          ? 'Thank you - the request is saved for the admins.'
          : 'Thank you - the admins have been sent this.');
      } finally {
        button.disabled = false;
      }
    });
  });
}

//---------- studio ----------

async function viewStudio(id) {
  const studio = store.studioById(id);
  if (!studio) return notFound('That studio is not in the list.');
  setTitle(studio.name);

  const me = store.currentUser();
  const members = await store.membersAtStudio(studio.id).catch(() => []);
  const handle = studio.instagram;
  const instagramReady = store.studioInstagramEnabled();

  show(html`
    ${backLink('#/community?tab=members', 'Members')}
    <div class="page-head profile-head">
      <div class="who">
        ${avatarOf({ username: studio.name }, 'avatar-lg')}
        <div>
          <div class="name-row"><h1>${studio.name}</h1></div>
          <p class="muted">${studio.city ?? 'City not given'}</p>
        </div>
      </div>
      ${me.isAdmin
        ? html`<button type="button" class="icon-btn plain request-edit" id="studio-edit-open"
 aria-label="Edit ${studio.name}">${pencilIcon}</button>`
        : html`<button type="button" class="icon-btn plain request-edit" data-flag-open
 aria-label="Request an edit to ${studio.name}">${pencilIcon}</button>`}
    </div>

    <h2 class="subhead">Instagram</h2>
    ${!instagramReady ? html`<p class="muted">Studio accounts are not switched on for this project
      yet: run <code>supabase/studio-instagram.sql</code> in the Supabase SQL editor, then reload.</p>`
      : html`
      <div class="studio-instagram">
        ${handle
          ? html`${instagramLink(handle)}
            <button type="button" class="icon-btn plain" data-instagram-edit
              aria-label="Change the Instagram account for ${studio.name}"
>${pencilIcon}</button>`
          : html`<button type="button" class="icon-btn" data-instagram-add
              aria-label="Add an Instagram account for ${studio.name}"
>${plusIcon}</button>`}
      </div>
      <dialog class="sheet field-sheet" id="studio-instagram-dialog" aria-labelledby="studio-instagram-title">
        <div class="sheet-head">
          <h2 id="studio-instagram-title">Instagram for ${studio.name}</h2>
          <button type="button" class="sheet-x" data-instagram-cancel aria-label="Close">${crossIcon}</button>
        </div>
        <form class="form" id="studio-instagram-form">
          <div class="field-bar">
            <input type="text" name="handle" maxlength="60" autocapitalize="none" spellcheck="false"
              placeholder="@thestudio" value="${handle ?? ''}" required aria-labelledby="studio-instagram-title">
            <button class="btn primary small" type="submit">Save</button>
          </div>
          ${handle ? html`<div class="actions">
            <button class="btn-text danger" type="button" data-instagram-remove>${trashIcon}<span>Remove</span></button>
          </div>` : ''}
        </form>
      </dialog>`}
    ${me.isAdmin ? html`<dialog class="sheet field-sheet" id="studio-edit-dialog" aria-labelledby="studio-edit-title">
      <div class="sheet-head">
        <h2 id="studio-edit-title">Edit studio</h2>
        <button type="button" class="sheet-x" id="studio-edit-x" aria-label="Close">${crossIcon}</button>
      </div>
      <form class="form" id="studio-edit-form">
        <label class="field"><span class="label">Name${REQ}</span>
          <input type="text" name="name" maxlength="80" required autocomplete="off" value="${studio.name}"></label>
        <label class="field"><span class="label">City</span>
          <input type="text" name="city" maxlength="80" autocomplete="off" value="${studio.city ?? ''}"></label>
        <div class="actions"><button class="btn primary" type="submit">Save</button></div>
      </form>
    </dialog>` : ''}

    <h2 class="subhead">${plural(members.length, 'member')}</h2>
    ${members.length ? html`<div class="studio-members" role="group" aria-label="Studio members">
      ${members.map((u) => html`<a href="#/user/${u.id}"
        aria-label="${u.username}">${avatarOf(u, 'avatar-sm')}</a>`)}
    </div>` : html`<div class="empty"><p>Nobody has picked this studio yet.</p></div>`}

    ${flagDialog({ kind: 'studio', name: studio.name })}
  `);

  const instagramDialog = $('#studio-instagram-dialog');
  const instagramForm = $('#studio-instagram-form');
  const openInstagram = () => {
    if (!instagramDialog) return;
    instagramDialog.showModal();
    instagramForm.querySelector('input[name="handle"]').focus();
  };
  $('[data-instagram-add]')?.addEventListener('click', openInstagram);
  $('[data-instagram-edit]')?.addEventListener('click', openInstagram);
  $('[data-instagram-cancel]')?.addEventListener('click', () => instagramDialog.close());

  instagramForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = e.target.querySelector('input[name="handle"]');
    attempt(async () => {
      await store.setStudioInstagram(studio.id, input.value);
      instagramDialog.close();
      await route({ keepScroll: true });
    });
  });

  /* An admin corrects the studio itself; everybody else asks through Request edit. */
  const editDialog = $('#studio-edit-dialog');
  $('#studio-edit-open')?.addEventListener('click', () => {
    editDialog.showModal();
    $('#studio-edit-form input[name="name"]').focus();
  });
  $('#studio-edit-x')?.addEventListener('click', () => editDialog.close());
  $('#studio-edit-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(e.target);
    attempt(async () => {
      await store.updateStudio(studio.id, { name: data.get('name'), city: data.get('city') });
      editDialog.close();
      await route({ keepScroll: true });
    });
  });

  $('[data-instagram-remove]')?.addEventListener('click', () => attempt(async () => {
    if (!handle) return;
    const yes = await confirmDialog({
      title: 'Remove the Instagram account?',
      body: `@${handle} stops being listed for ${studio.name}.`,
      confirmLabel: 'Remove',
      danger: true,
    });
    if (!yes) return;
    await store.setStudioInstagram(studio.id, '');
    instagramDialog?.close();
    await route({ keepScroll: true });
  }));

  wireFlagDialog({ kind: 'studio', name: studio.name });
  wireFollowActions(() => route({ keepScroll: true }));
}

//---------- review queue ----------

async function viewReview() {
  if (!store.currentUser()?.isAdmin) return notFound('Admins only.');
  setTitle('Review');
  const pending = await store.listPending();

  show(html`
    ${backLink(backTo('#/account'), 'Back')}
    <div class="page-head">
      <div><p class="eyebrow">Admin</p><h1>Review queue</h1></div>
      <span class="count">${pending.length}</span>
    </div>
    ${!pending.length ? html`<div class="empty">
      <p>Nothing here</p></div>` : html`
      <h2 class="subhead">New tricks</h2>
      <ul class="list review-list">
        ${pending.map((e) => html`
          <li class="row">
            <div class="row-main">
              <strong>${e.name}</strong>
              <span class="muted">Suggested by ${store.usernameOf(e.submittedBy)} on ${dateText(e.createdAt)}</span>
            </div>
            <div class="actions">
              <button type="button" class="btn small primary" data-approve-entry="${e.id}">Approve</button>
              <button type="button" class="btn small danger" data-reject-entry="${e.id}">Reject</button>
            </div>
          </li>`)}
      </ul>`}`);

  const decide = (id, approve) => attempt(async () => {
    await store.reviewEntry(id, approve);
    toast(approve ? 'Approved and published.' : 'Rejected.');
    await route({ keepScroll: true });
  });
  $$('[data-approve-entry]').forEach((b) => b.addEventListener('click', () => decide(b.dataset.approveEntry, true)));
  $$('[data-reject-entry]').forEach((b) => b.addEventListener('click', () => decide(b.dataset.rejectEntry, false)));
}

//---------- account ----------

let openEditor = null;

let studioDraft = null;
/* What has been typed into the studio picker's search. Kept beside the draft rather than in the field
 * so a redraw of the sheet - a studio taken off, one added - does not lose it. */
let studioQuery = '';

async function viewAccount() {
  setTitle('Account');
  const me = store.currentUser();
  const thisYear = new Date().getFullYear();
  const pending = me.isAdmin ? store.pendingCount() : 0;

  const where = placeLine(me);

  let social = null;
  if (store.socialEnabled()) {
    try { social = await store.followLists(me.id); } catch { social = null; }
  }

  show(html`
    <div class="page-head profile-head">
      <div class="who">
        <span class="avatar-wrap">
          ${avatarOf(me, 'avatar-lg')}
          ${store.socialEnabled() ? html`<button type="button" class="avatar-cam" id="change-avatar"
 aria-label="Change avatar">${cameraIcon}</button>` : ''}
        </span>
        <div>
          <div class="name-row">
            <h1>${me.username}</h1>
            ${me.isAdmin ? html`<span class="role-chip">Admin</span>` : ''}
          </div>
          ${followBars(social, { own: true })}
          ${where.length ? html`<p class="muted">${where}</p>`
            : html`<p class="muted"></p>`}
          ${me.instagram ? html`<p>${instagramLink(me.instagram)}</p>` : ''}
        </div>
      </div>
      <button type="button" class="icon-btn plain profile-edit" id="edit-profile"
 aria-label="Edit profile">${pencilIcon}</button>
    </div>

    ${profileEditor(me, thisYear)}

    <div class="menu-group">
      <label class="menu-row">
        <span class="menu-text"><strong>Private account</strong>
          <small>Only you see your moves and collections</small></span>
        <input type="checkbox" class="switch" id="private" ${me.isPrivate ? raw('checked') : ''}>
      </label>
    </div>

    <div class="menu-group">
      ${!me.isAdmin ? '' : html`
      <a class="menu-row" href="#/review">
        ${checkIcon}
        <span class="menu-text"><strong>Review</strong></span>
        ${pending ? html`<span class="count">${pending}</span>` : ''}
        ${chevronIcon}
      </a>
      <a class="menu-row" href="#/support/inbox">
        ${supportIcon}
        <span class="menu-text"><strong>Support inbox</strong></span>
        ${chevronIcon}
      </a>`}
      <a class="menu-row" href="#/support">
        ${supportIcon}
        <span class="menu-text"><strong>Contact support</strong></span>
        ${chevronIcon}
      </a>
      <a class="menu-row" href="#/settings">
        ${settingsIcon}
        <span class="menu-text"><strong>Settings</strong></span>
        ${chevronIcon}
      </a>
    </div>

    <div class="account-actions">
      <button type="button" class="btn block" id="logout">Log out</button>
    </div>`);

  $('#private').addEventListener('change', (e) => {
    attempt(async () => {
      await store.setPrivacy(e.target.checked);
      toast(e.target.checked ? 'Your account is now private.' : 'Your account is now public.');
    });
  });
  $('#logout').addEventListener('click', () => {
    attempt(async () => { await store.logout(); go('#/auth'); });
  });

  $$('#profile-dialog, #avatar-dialog').forEach((d) => d.addEventListener('close', () => {
    openEditor = null;
    studioDraft = null;
    studioQuery = '';
  }));
  $('#edit-profile').addEventListener('click', () => {
    openEditor = 'profile';
    studioDraft = store.studiosOf(me).map((s) => s.id);
    studioQuery = '';
    drawStudios();
    $('#profile-dialog').showModal();
  });
  $('#profile-cancel').addEventListener('click', () => $('#profile-dialog').close());
  $('#change-avatar')?.addEventListener('click', () => {
    openEditor = 'avatar';
    $('#avatar-dialog').showModal();
  });
  $('#avatar-cancel').addEventListener('click', () => $('#avatar-dialog').close());
  $('#avatar-upload')?.addEventListener('click', () => $('#avatar-file').click());
  $('#avatar-file')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    /* The rules are only shown when a photo breaks them, next to the circle that was pressed. */
    const refused = $('#avatar-refused');
    const allowed = /^image\/(jpeg|png|webp|gif)$/.test(file.type);
    const fits = file.size <= store.MAX_AVATAR_BYTES;
    if (!allowed || !fits) {
      refused.textContent = `${!allowed ? 'That file is not a photo we can use.' : `That photo is ${(file.size / 1048576).toFixed(1)} MB.`} Use a JPG, PNG, WebP or GIF, up to ${megabytes(store.MAX_AVATAR_BYTES)} MB.`;
      refused.hidden = false;
      return;
    }
    refused.hidden = true;
    attempt(async () => {
      await store.uploadAvatar(file);
      /* Clearing this before the route matters: `close` is delivered in a later task, so a redraw
       * that happened first would read the old value and open the dialog again. */
      openEditor = null;
      $('#avatar-dialog').close();
      toast('Avatar saved.');
      await route({ keepScroll: true });
    });
  });
  if (openEditor) $(`#${openEditor}-dialog`)?.showModal();

  /* Picking an avatar saves it at once (owner decision: no Save button). Picking the one already
   * chosen just closes the sheet. */
  $$('[data-avatar]').forEach((btn) => btn.addEventListener('click', () => {
    if (btn.getAttribute('aria-pressed') === 'true') { openEditor = null; $('#avatar-dialog').close(); return; }
    $$('[data-avatar]').forEach((other) => other.setAttribute('aria-pressed', String(other === btn)));
    attempt(async () => {
      await store.saveProfile({ avatar: btn.dataset.avatar || null });
      openEditor = null;
      $('#avatar-dialog').close();
      toast('Avatar saved.');
      await route({ keepScroll: true });
    });
  }));

//---------- home studios ----------

  /* The studios to choose from, behind the +. Every studio is drawn - one already in the list says
   * so and cannot be pressed - because a dancer who is not sure whether they added a place should be
   * able to look, and a panel that hid it would leave them guessing. What can still be added comes
   * first; the ones already there collect at the bottom. */
  const drawStudioPicker = () => {
    const list = $('#studio-picker-list');
    if (!list || !studioDraft) return;
    const studios = store.studiosEnabled() ? store.listStudios() : [];
    const q = studioQuery.trim().toLowerCase();
    const matches = studios.filter((s) => !q || store.studioLabel(s).toLowerCase().includes(q));
    const added = (s) => studioDraft.includes(s.id);
    const rows = [...matches.filter((s) => !added(s)), ...matches.filter(added)];
    list.innerHTML = rows.length ? rows.map((s) => {
      const already = added(s);
      return String(html`<li><button type="button" class="studio-picker-row${already ? ' is-added' : ''}"
        data-studio-pick="${s.id}"
        ${already ? raw('disabled') : ''}>
        <span class="studio-picker-name">${s.name}</span>
        ${s.city ? html`<span class="studio-picker-city">${s.city}</span>` : ''}
        ${already ? html`<span class="studio-picker-added">Added</span>` : ''}
      </button></li>`);
    }).join('') : String(html`<li class="studio-picker-empty muted">${studios.length
      ? 'No studios match that.' : 'No studios here yet - add the first one below.'}</li>`);
  };

  const drawStudios = () => {
    const list = $('#studio-draft');
    if (!studioDraft || !list) return;

    list.innerHTML = studioDraft.length ? studioDraft.map((id, i) => {
      const studio = store.studioById(id);
      if (!studio) return '';
      const label = store.studioLabel(studio);
      /* The top row is the studio a profile shows, so it is where it is: no arrows on it, and the
       * row under it cannot climb into that place either. The bottom row has nothing under it, so it
       * only ever carries the arrow that can do something. */
      const up = i > 1;
      const down = i > 0 && i < studioDraft.length - 1;
      return String(html`<li class="studio-draft-row">
        <span class="studio-draft-name">${label}</span>
        ${i === 0 ? html`<span class="tag">On my profile</span>` : ''}
        <span class="studio-draft-actions">
          ${up ? html`<button type="button" class="icon-btn plain" data-studio-up="${id}"
            aria-label="Move ${label} up">${arrowUpIcon}</button>` : ''}
          ${down ? html`<button type="button" class="icon-btn plain" data-studio-down="${id}"
            aria-label="Move ${label} down">${arrowDownIcon}</button>` : ''}
          <button type="button" class="btn small" data-studio-drop="${id}"
            aria-label="Remove ${label} from my list">Remove</button>
        </span>
      </li>`);
    }).join('') : String(html`<li class="studio-draft-row muted">None yet - add where you train below.</li>`);

    const row = $('#studio-add-row');
    if (row) row.hidden = true;
    drawStudioPicker();
  };

  const moveStudio = (id, by) => {
    const from = studioDraft.indexOf(id);
    const to = from + by;
    if (from < 0 || to < 0 || to >= studioDraft.length) return;
    [studioDraft[from], studioDraft[to]] = [studioDraft[to], studioDraft[from]];
    drawStudios();
  };

  $('#studio-draft')?.addEventListener('click', (e) => {
    const up = e.target.closest('[data-studio-up]');
    const down = e.target.closest('[data-studio-down]');
    const drop = e.target.closest('[data-studio-drop]');
    if (up) moveStudio(up.dataset.studioUp, -1);
    else if (down) moveStudio(down.dataset.studioDown, 1);
    else if (drop) {
      studioDraft = studioDraft.filter((s) => s !== drop.dataset.studioDrop);
      drawStudios();
    }
  });

  const picker = $('#studio-picker');
  const pickerBtn = $('#studio-pick-open');
  const closePicker = () => {
    if (!picker || picker.hidden) return;
    picker.hidden = true;
    pickerBtn?.setAttribute('aria-expanded', 'false');
  };
  const openPicker = () => {
    if (!picker || !pickerBtn) return;
    drawStudioPicker();
    /* The + sits low in the sheet, which on a phone fills the screen, so the panel opens upwards
     * when that is where the room is. The 330 is the stylesheet's max height plus the gap it keeps
     * from the button, and it is only flipped when both sides fit. */
    const rect = pickerBtn.getBoundingClientRect();
    const below = window.innerHeight - rect.bottom;
    picker.classList.toggle('opens-up', below < 330 && rect.top > below);
    picker.hidden = false;
    pickerBtn.setAttribute('aria-expanded', 'true');
    $('#studio-search')?.focus();
  };
  pickerBtn?.addEventListener('click', () => {
    if (!picker) return;
    if (picker.hidden) openPicker(); else closePicker();
  });

  $('#studio-search')?.addEventListener('input', (e) => {
    studioQuery = e.target.value;
    drawStudioPicker();
  });

  $('#studio-picker')?.addEventListener('click', (e) => {
    const row = e.target.closest('[data-studio-pick]');
    if (!row || row.disabled) return;
    if (!studioDraft.includes(row.dataset.studioPick)) studioDraft = [...studioDraft, row.dataset.studioPick];
    drawStudios();
    $('#studio-search')?.focus();
  });

  /* A press anywhere else in the editor puts the picker away, the way a tap outside a menu does. */
  $('#profile-dialog')?.addEventListener('click', (e) => {
    if (!picker || picker.hidden) return;
    /* A press that added a studio has already replaced the row it landed on, so the node has no
     * ancestors left to ask - and the press was inside the picker, not outside it. */
    if (!e.target.isConnected) return;
    if (e.target.closest('.studio-pick-wrap')) return;
    closePicker();
  });

  /* While the picker is open, Escape belongs to it and not to the editor behind it. */
  $('#profile-dialog')?.addEventListener('cancel', (e) => {
    if (!picker || picker.hidden) return;
    e.preventDefault();
    closePicker();
    pickerBtn?.focus();
  });

  $('#studio-add-toggle')?.addEventListener('click', () => {
    const row = $('#studio-add-row');
    if (!row) return;
    row.hidden = false;
    $('#studio-name')?.focus();
    /* The form is the last thing in a panel with a fixed height, so the button that submits it is
     * brought into view rather than left below the fold of a list the dancer is not looking at. */
    row.scrollIntoView({ block: 'nearest' });
  });

  $('#studio-add')?.addEventListener('click', () => attempt(async () => {
    const studio = await store.addStudio({ name: $('#studio-name').value, city: $('#studio-city').value });
    if (!studioDraft.includes(studio.id)) studioDraft = [...studioDraft, studio.id];
    $('#studio-add-row').hidden = true;
    studioQuery = '';
    $('#studio-name').value = '';
    $('#studio-city').value = '';
    await route({ keepScroll: true });
    toast(`${store.studioLabel(studio)} is in the list now. Save to make it yours.`);
  }));

  drawStudios();

  $('#profile-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(e.target);
    attempt(async () => {
      const username = String(data.get('username') ?? '').trim();
      if (username !== store.currentUser().username) await store.renameMe(username);

      const patch = { polingSince: String(data.get('polingSince') ?? '').trim() };
      if (store.homeStudiosEnabled()) patch.homeStudioIds = studioDraft ?? [];
      if (store.instagramEnabled()) patch.instagram = String(data.get('instagram') ?? '').trim();
      await store.saveProfile(patch);

      $('#profile-dialog').close();
      toast('Profile saved.');
      await route({ keepScroll: true });
    });
  });

  $('#avatar-form').addEventListener('submit', (e) => e.preventDefault());

  wireFollowActions(() => route({ keepScroll: true }));
}

function profileEditor(me, thisYear) {
  const studios = store.studiosEnabled() ? store.listStudios() : null;
  return html`
    <dialog class="sheet" id="profile-dialog" aria-labelledby="profile-title">
      <div class="sheet-head">
      <h2 id="profile-title">Edit profile</h2>
        <button type="button" id="profile-cancel" class="sheet-x" aria-label="Close">${crossIcon}</button>
      </div>

      <form class="form" id="profile-form">
        <div class="set-block">
          <label class="set-label" for="username-input">Username</label>
          <input type="text" id="username-input" name="username" value="${me.username}" minlength="3"
            maxlength="24" autocapitalize="none" spellcheck="false">
          <small class="muted field-help">3-24 characters: letters, numbers, dots, dashes or underscores.
          </small>
        </div>

        <div class="set-block">
          <label class="set-label" for="poling">Poler since</label>
          <input type="number" id="poling" name="polingSince" inputmode="numeric" min="1900"
            max="${thisYear}" placeholder="e.g. 2021" value="${me.polingSince ?? ''}">

        </div>

        <div class="set-block">
          <label class="set-label" for="instagram">Instagram</label>
          <input type="text" id="instagram" name="instagram" maxlength="60" autocapitalize="none"
            spellcheck="false" placeholder="yourhandle" value="${me.instagram ?? ''}">

        </div>

        <div class="set-block">
          <strong class="set-label" id="studios-label">Home studios</strong>
          ${!studios
            ? html`<p class="muted field-help">Optional, and needs <code>supabase/studios.sql</code> run once
                in the Supabase SQL editor.</p>`
          : html`
            <ul class="studio-draft" id="studio-draft" aria-labelledby="studios-label"></ul>
            <div class="studio-pick-wrap">
              <button type="button" class="icon-btn plain" id="studio-pick-open"
                aria-haspopup="true" aria-expanded="false" aria-controls="studio-picker"
                aria-label="Add a studio">${plusIcon}</button>
              <div class="studio-picker" id="studio-picker" hidden>
                <div class="search-box">
                  ${searchIcon}
                  <input type="search" id="studio-search" aria-label="Search studios"
                    autocomplete="off" placeholder="Search studios" value="${studioQuery}">
                </div>
                <ul class="studio-picker-list" id="studio-picker-list" aria-label="Studios"></ul>
                <button type="button" class="btn small" id="studio-add-toggle">
                  Add a studio that is not listed</button>
                <div class="field-row" id="studio-add-row" hidden>
                  <input type="text" id="studio-name" maxlength="80" placeholder="Name of the studio">
                  <input type="text" id="studio-city" maxlength="80" placeholder="City">
                  <button type="button" class="btn small" id="studio-add">Add new studio</button>
                </div>
              </div>
            </div>
            <small class="muted field-help">${store.homeStudiosEnabled()
              ? html``
              : html`One studio can be saved for now; a whole list of them needs
                  <code>supabase/home-studios.sql</code> run once in the Supabase SQL editor. Today the
                  top one is the one saved.`}</small>`}
        </div>

        <div class="actions">
          <button type="submit" class="btn primary">Save</button>
        </div>
      </form>
    </dialog>

    <dialog class="sheet" id="avatar-dialog" aria-labelledby="avatar-title">
      <form class="form" id="avatar-form">
        <div class="sheet-head">
        <h2 id="avatar-title">Change avatar</h2>
          <button type="button" id="avatar-cancel" class="sheet-x" aria-label="Close">${crossIcon}</button>
        </div>
        <input type="file" id="avatar-file" accept="image/*" hidden>
        <div class="avatar-picker" role="group" aria-labelledby="avatar-title">
          <button type="button" class="avatar-opt avatar-opt-upload" id="avatar-upload"
            aria-label="Upload a photo"><span class="avatar avatar-md avatar-upload-disc">${cameraIcon}</span></button>
          ${store.isUploadedAvatar(me.avatar) ? html`
            <button type="button" class="avatar-opt" data-avatar="${me.avatar}" aria-pressed="true"
              aria-label="My uploaded photo">${avatarOf({ avatar: me.avatar }, 'avatar-md')}</button>` : ''}
          ${store.AVATARS.map((key) => html`
            <button type="button" class="avatar-opt" data-avatar="${key}" aria-pressed="${me.avatar === key}"
              aria-label="Avatar: ${key.replace('pleaser-', '').replace(/[-_]/g, ' ')}">${avatarOf({ avatar: key }, 'avatar-md')}</button>`)}
          <button type="button" class="avatar-opt" data-avatar="" aria-pressed="${!me.avatar}"
            aria-label="My initial">${avatarOf({ username: me.username }, 'avatar-md')}</button>
        </div>
        <p class="upload-refused" id="avatar-refused" role="alert" hidden></p>
      </form>
    </dialog>`;
}

//---------- settings and support ----------

function viewSettings() {
  setTitle('Settings');
  const me = store.currentUser();
  const pref = themePref();
  show(html`
    ${backLink('#/account', 'Back')}
    <div class="page-head">
      <div><p class="eyebrow">Account</p><h1>Settings</h1></div>
    </div>

    <div class="set-grid">
      <section class="set-card">
        <h2 class="set-title">Appearance</h2>
        <p class="set-help">Applies to this device only</p>
        <div class="seg" role="group" aria-label="Colour theme">
          ${THEMES.map((t) => html`<button type="button" class="seg-btn" data-theme-pick="${t.value}"
            aria-pressed="${pref === t.value}">${t.label}</button>`)}
        </div>
      </section>

      <section class="set-card">
        <h2 class="set-title">Your data</h2>
        <p class="set-help">Every move you have logged, with its notes, entries, exits, combos and
          collections, as a document you can read, print or keep.</p>
        <div class="set-actions">
          <button type="button" class="btn" id="export-pdf">Download my data (PDF)</button>
          <button type="button" class="btn-text" id="export">JSON file</button>
        </div>
      </section>

      <section class="set-card">
        <h2 class="set-title">Delete my account</h2>
        <p class="set-help">
          Type your username to confirm.</p>
        <div class="set-actions">
          <input type="text" id="confirm-name" placeholder="${me.username}" autocomplete="off"
            aria-label="Type your username to confirm">
          <button type="button" class="btn danger" id="delete-account" disabled>Delete account</button>
        </div>
      </section>
    </div>`);

  $$('[data-theme-pick]').forEach((btn) => btn.addEventListener('click', () => {
    applyTheme(btn.dataset.themePick);
    $$('[data-theme-pick]').forEach((other) =>
      other.setAttribute('aria-pressed', String(other === btn)));
  }));

  $('#export-pdf').addEventListener('click', () => attempt(async () => {
    printReport(dataReport(await store.exportMine()), `mypolemagazine-${me.username}`);
  }));

  $('#export').addEventListener('click', () => {
    attempt(async () => {
      const blob = new Blob([JSON.stringify(await store.exportMine(), null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `mypolemagazine-${me.username}.json`;
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
  });

  const confirmName = $('#confirm-name');
  const deleteButton = $('#delete-account');
  confirmName.addEventListener('input', () => {
    deleteButton.disabled = confirmName.value.trim().toLowerCase() !== me.username.toLowerCase();
  });
  deleteButton.addEventListener('click', () => {
    attempt(async () => {
      await store.deleteAccount();
      toast('Your account and its data have been deleted.');
      go('#/auth');
    });
  });
}

function viewSupport() {
  setTitle('Support');
  const me = store.currentUser();
  show(html`
    ${backLink(backTo(me ? '#/account' : '#/auth'), 'Back')}
    <div class="page-head">
      <div><h1>Support</h1></div>
    </div>
    <p class="lede">Question or Comment? Write to me.</p>

    <form class="form card" id="support-form">
      <input type="text" name="website" class="hp" tabindex="-1" autocomplete="off"
        aria-hidden="true">
      <label class="field"><span>Your name</span>
        <input type="text" name="name" maxlength="80" autocomplete="name"
          value="${me?.username ?? ''}" placeholder="Optional"></label>
      <label class="field"><span>Email${REQ}</span>
        <input type="email" name="email" maxlength="160" autocomplete="email" required
          value="${store.myEmail()}">
        </label>
      <label class="field"><span>Subject${REQ}</span>
        <input type="text" name="subject" maxlength="120" required placeholder="Subject"></label>
      <label class="field"><span>Message${REQ}</span>
        <textarea name="message" rows="6" maxlength="4000" required
          placeholder="your message..."></textarea>
        </label>
      <button class="btn primary block" type="submit">Submit</button>
    </form>
`);

  $('#support-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.target;
    const data = new FormData(form);
    const button = form.querySelector('button[type="submit"]');
    attempt(async () => {
      button.disabled = true;
      try {
        const receipt = await store.sendSupportMessage({
          name: data.get('name'),
          email: data.get('email'),
          subject: data.get('subject'),
          message: data.get('message'),
          website: data.get('website'),
        });
        toast(receipt?.emailed === false
          ? 'Thank you - your message is saved, and it is waiting in the support inbox.'
          : 'Thank you - your message has been received.');
        await route({ keepScroll: true });
      } finally {
        button.disabled = false;
      }
    });
  });
}

//---------- your data, readable ----------

/* Download my data as a person would want to read it: a printable document, not a JSON file. It is
 * drawn into a hidden frame and handed to the browser's print dialog, whose "Save as PDF" makes the
 * file (on an iPhone: Print, then Share, then Save to Files). No PDF library is needed, the text stays
 * selectable, and it works offline. */
function dataReport(data) {
  const moves = [...(data.moves ?? [])].sort((a, b) => a.name.localeCompare(b.name));
  const statusOf = (v) => (store.STATUSES.find((st) => st.value === v) ?? store.STATUSES[0]).label;
  const count = (v) => moves.filter((m) => (m.status ?? 'goal') === v).length;
  const list = (items) => (items?.length ? items.join(', ') : '');
  const day = (iso) => (iso ? new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : '');
  const fact = (label, value) => (value ? html`<div class="fact"><dt>${label}</dt><dd>${value}</dd></div>` : '');

  return html`<!doctype html><html lang="en"><head><meta charset="utf-8">
<title>myPoleMagazine - ${data.username}</title>
<style>
  @page { size: A4; margin: 18mm 16mm; }
  * { box-sizing: border-box; }
  body { margin: 0; color: #0f0e1a; font: 10.5pt/1.5 "IBM Plex Sans", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
  .brand { font: 600 13pt/1 "IBM Plex Sans", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
  .brand em { color: #d1006a; font-weight: 400; }
  h1 { margin: 14px 0 2px; font: 600 24pt/1.1 "IBM Plex Sans", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
  .meta { margin: 0; color: #6b6773; }
  .summary { display: flex; gap: 22px; margin: 16px 0 6px; padding: 10px 0; border-top: 1px solid #e3e1e8; border-bottom: 1px solid #e3e1e8; }
  .summary b { display: block; font-size: 15pt; }
  .summary span { color: #6b6773; font-size: 9pt; }
  .move { padding: 12px 0; border-bottom: 1px solid #e3e1e8; break-inside: avoid; page-break-inside: avoid; }
  .move h2 { margin: 0 0 2px; font: 600 13pt/1.3 "IBM Plex Sans", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
  .line { margin: 0 0 6px; color: #6b6773; }
  dl { margin: 0; display: grid; gap: 3px; }
  .fact { display: grid; grid-template-columns: 30mm 1fr; gap: 8px; }
  dt { color: #6b6773; font-size: 8pt; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; padding-top: 2px; }
  dd { margin: 0; }
  .notes { white-space: pre-wrap; }
  .empty { color: #6b6773; padding: 20px 0; }
  footer { margin-top: 14px; color: #8a8692; font-size: 8.5pt; }
</style></head><body>
  <div class="brand"><em>my</em>PoleMagazine</div>
  <h1>${data.username}'s moves</h1>
  <p class="meta">Exported ${day(data.exportedAt)}</p>
  <div class="summary">
    <div><b>${moves.length}</b><span>moves logged</span></div>
    ${store.STATUSES.map((st) => html`<div><b>${count(st.value)}</b><span>${st.label.toLowerCase()}</span></div>`)}
  </div>
  ${moves.length ? moves.map((m) => html`<section class="move">
    <h2>${m.name}</h2>
    <p class="line">${[store.difficultyLabel(m.difficulty), statusOf(m.status),
      m.achievedAt ? `achieved ${day(m.achievedAt)}` : ''].filter(Boolean).join(' · ')}</p>
    <dl>
      ${fact('Dictionary', m.dictionaryEntry ?? '')}
      ${fact('Collections', list(m.collections))}
      ${fact('Entries', list(m.entries))}
      ${fact('Exits', list(m.exits))}
      ${fact('Combos', list(m.combos))}
      ${m.notes ? html`<div class="fact"><dt>Notes</dt><dd class="notes">${m.notes}</dd></div>` : ''}
    </dl>
  </section>`) : html`<p class="empty">No moves logged yet.</p>`}
  <footer>myPoleMagazine · ${moves.length} ${moves.length === 1 ? 'move' : 'moves'}</footer>
</body></html>`;
}

function printReport(doc, title) {
  $('#print-frame')?.remove();
  const frame = document.createElement('iframe');
  frame.id = 'print-frame';
  frame.title = 'Your data';
  frame.setAttribute('aria-hidden', 'true');
  frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';
  frame.srcdoc = String(doc);
  frame.addEventListener('load', () => {
    /* The PDF's file name comes from the page title while the dialog is open. */
    const was = document.title;
    document.title = title;
    try { frame.contentWindow.focus(); frame.contentWindow.print(); }
    finally { setTimeout(() => { document.title = was; }, 1000); }
  }, { once: true });
  document.body.append(frame);
}

//---------- support inbox ----------

async function viewSupportInbox() {
  if (!store.currentUser()?.isAdmin) return notFound('Admins only.');
  setTitle('Support inbox');
  let messages = [];
  let note = '';
  try { messages = await store.listSupportMessages(); }
  catch (err) { note = err.message; }
  const waiting = messages.filter((m) => !m.handled).length;
  const unsent = messages.filter((m) => !m.emailed).length;

  show(html`
    ${backLink('#/account', 'Back')}
    <div class="page-head">
      <div><p class="eyebrow">Support</p><h1>Support inbox</h1></div>
      <span class="count">${waiting}</span>
    </div>

    ${note ? '' : messages.length ? html`<ul class="list">
      ${messages.map((m) => html`
        <li class="row support-row">
          <div class="row-main">
            <strong>${m.subject || 'No subject'}</strong>
            <span class="muted">${m.name || 'a visitor'}${m.username ? ` (@${m.username})` : ''} ·
              <a class="entry-link" href="mailto:${m.email}">${m.email}</a> ·
              ${dateText(m.createdAt)}</span>
            <div class="notes">${m.message}</div>
            <span class="muted fineprint">${m.emailed
              ? 'Also sent to mayato223@gmail.com' : `Not emailed: ${m.emailError || 'email is switched off'}`}</span>
          </div>
          <div class="actions">
            <button type="button" class="btn small ${m.handled ? '' : 'primary'}" data-handled="${m.id}"
              data-state="${m.handled ? 'no' : 'yes'}"
              aria-pressed="${m.handled ? 'true' : 'false'}">${m.handled ? 'Handled' : 'Mark handled'}</button>
          </div>
        </li>`)}
    </ul>` : html`<div class="empty"><h3>No messages</h3></div>`}
  `);

  $$('[data-handled]').forEach((btn) => btn.addEventListener('click', () => attempt(async () => {
    const handled = btn.dataset.state === 'yes';
    await store.setSupportMessageHandled(btn.dataset.handled, handled);
    await route({ keepScroll: true });
  })));
}

//---------- start ----------

function emailLink() {
  const hash = new URLSearchParams(location.hash.replace(/^#/, ''));
  return {
    isLink: /[?&#](access_token|code|error|error_description)=/.test(location.href),
    error: new URLSearchParams(location.search).get('error_description') ?? hash.get('error_description'),
  };
}

function startupHint(message) {
  const denied = /permission denied for table "?(\w+)"?/i.exec(message);
  if (denied) {
    return html`The role this session runs as has no privileges on the "${denied[1]}" table. That is a
      GRANT problem, which is separate from row-level security: a missing policy returns no rows,
      while a missing privilege throws this error. In the Supabase SQL editor run:
      grant usage on schema public to authenticated; and then
      grant select, insert, update, delete on all tables in schema public to authenticated;`;
  }
  if (/jwt|token/i.test(message)) {
    return html`The session token was rejected. Log in again, and check the project URL and publishable
      key in js/supabase.js belong to this project.`;
  }
  if (/does not exist|Could not find the table/i.test(message)) {
    return html`A table the app expects is missing, or it is not exposed to the API. Compare the
      tables named in README.md with the ones in the Supabase table editor.`;
  }
  return html`Usually that means the Supabase project was unreachable, the account has no row in the
    profiles table yet, or the URL this page was opened from is not in the project's redirect allow
    list.`;
}

function showFatal(err) {
  console.error(err);
  show(html`
    <div class="empty">
      <h3>myPoleMagazine could not start</h3>
      <p>${err.message}</p>
      <p class="muted fineprint">${startupHint(err.message)}</p>
      <a class="btn" href="#/auth">Go to the login screen</a>
    </div>`);
}

const resetLink = new URLSearchParams(location.search).get('reset') === '1';

async function start() {
  const link = emailLink();

  store.watchForPasswordRecovery(() => { location.hash = '#/reset'; });

  try {
    const { error } = await store.completeEmailLink();
    if (error && !link.error) link.error = error;
    await store.init();
  } catch (err) {
    showFatal(err);
    return;
  }

  if (link.isLink) {
    history.replaceState(null, '', location.pathname);
    if (link.error) toast(`That email link did not work: ${link.error}`, true);
    else if (resetLink) toast('Choose a new password.');
    else if (store.currentUser()) toast('Email confirmed - you are logged in.');
  }

  if (resetLink || store.isRecoveryPending()) location.hash = '#/reset';

  applyTheme(themePref());
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme(themePref()));

  window.addEventListener('hashchange', () => route());
  await route();

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch((err) => console.warn('Service worker failed', err));
  }
}
///---------- the tool bar: Warm-up, Conditioning, Journal ----------

/* Run 3, the owner's frame: a dark bar along the bottom with a tip and three round tools. It replaces
 * the floating journal button (and its drag, snap and stored position). It shows on every signed-in
 * page except the full-page forms, which keep their own sticky action bar, and it hides while any
 * dialog is open (css/style.css), so there is only ever one bar at the bottom and it never sits on a
 * control: the page leaves room for it under the last one.
 *
 * The icons are the owner's files in docs/project3/figma-models/icons (stretch, dumbbell, notepad),
 * inlined path for path so they take the tool's ink. Each tool has its word under it. */
const stretchIcon = html`<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor"
  stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <circle cx="12" cy="4.5" r="2"/><path d="M12 20V9"/><path d="M5.5 6.5 12 13l6.5-6.5"/><path d="M2 20h20"/></svg>`;
const dumbbellIcon = html`<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor"
  stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M8.5 12h7"/><rect x="5" y="5" width="3.5" height="14" rx="1.25"/>
  <rect x="15.5" y="5" width="3.5" height="14" rx="1.25"/><path d="M2 9v6M22 9v6"/></svg>`;
const notepadIcon = html`<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor"
  stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M7 4h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"/>
  <path d="M9 2v4M15 2v4"/><path d="M8.5 11h7M8.5 15.5h4"/></svg>`;

const TOOLS = [
  { key: 'warmup', name: 'Warm-up', icon: stretchIcon, tint: 'tint-ice' },
  { key: 'conditioning', name: 'Conditioning', icon: dumbbellIcon, tint: 'tint-lilac' },
  { key: 'journal', name: 'Journal', icon: notepadIcon, tint: 'tint-lime' },
];

let toolbarQuietUntil = 0;

//---------- the sidebar ("Hi, …") and where the tool bar goes ----------

/* The lilac sidebar from the owner's Home frame - the greeting, the avatar in its ice dotted frame,
 * the "Back to the POLE" sticker, how many goals are on the list and the heart line - stays beside
 * every page except My profile (owner, 2026-12-01). On a phone it shows on Home only, as the greeting
 * window above the goals.
 *
 * The tool bar sits under the page on Home, as the frame draws it, and is a vertical column on the
 * right of every other page except My profile, where it stays a bar under the page. */
const goalsCountText = (n) => (n ? `${n === 1 ? 'goal' : 'goals'} to work towards` : '');
function sideCount(n) {
  const side = $('#side');
  if (!side || side.hidden) return;
  const big = String(n).padStart(2, '0');
  const stat = $('.side-stat-line', side);
  const greet = $('.home-hi-count', side);
  if (stat) stat.innerHTML = String(n ? html`<b class="home-stat-num">${big}</b><span>${goalsCountText(n)}</span>`
    : html`<span>Nothing on your list yet</span>`);
  if (greet) greet.innerHTML = String(n ? html`<b>${big}</b> ${goalsCountText(n)}` : html`Nothing on your list yet`);
}

function renderSide(me, show) {
  const side = $('#side');
  document.body.classList.toggle('has-side', !!side && show);
  if (!side) return;
  side.hidden = !show;
  if (!show) { side.innerHTML = ''; return; }
  side.innerHTML = String(html`
    <p class="home-hi">Hi, ${me.username}</p>
    <div class="win-inner home-avatar">${avatarOf(me, 'avatar-home')}</div>
    <div class="home-hi-count" aria-hidden="true"></div>
    <div class="home-sticker in-side"><img src="assets/figma/back-to-the-pole.svg" alt="" width="218" height="148"></div>
    <div class="win-inner home-stat">
      <p class="home-eyebrow">On your list</p>
      <p class="home-stat-line side-stat-line"></p>
    </div>
    <div class="in-side"><p class="home-heart">You are my other me <span class="heart" aria-hidden="true">&#x2665;&#xFE0E;</span></p></div>`);
  /* Home fills the count from the goals it has just loaded; every other page asks for it here, without
   * holding the page up. */
  if (document.body.classList.contains('on-home')) return;
  (async () => {
    try {
      const goals = await store.ensureGoalsCategory();
      const moves = await store.listMoves(me.id);
      sideCount(moves.filter((m) => m.categoryIds.includes(goals.id)).length);
    } catch { /* no Current goals yet: the line stays empty */ }
  })();
}

/* The × in the header's title strip logs out, after asking (owner, 2026-12-01). The other two boxes
 * stay decoration. */
$('#win-logout')?.addEventListener('click', () => attempt(async () => {
  const yes = await confirmDialog({
    title: 'Log out?',
    body: '',
    confirmLabel: 'Log out', cancelLabel: 'Cancel', closeX: true,
  });
  if (!yes) return;
  await store.logout();
  go('#/auth');
}));

function toolBar() {
  const existing = $('#toolbar');
  if (existing) return existing;
  app.insertAdjacentHTML('afterend', String(html`
    <div class="toolbar-wrap" id="toolbar" hidden>
      <div class="toolbar" role="group" aria-label="Training tools">
        <p class="toolbar-tip">Remember to practice both sides.</p>
        <div class="toolbar-tools">
          ${TOOLS.map((t) => html`<button type="button" class="tool" data-tool="${t.key}" aria-haspopup="dialog">
            <span class="tool-disc ${t.tint}">${t.icon}</span><span class="tool-name">${t.name}</span>
          </button>`)}
        </div>
      </div>
    </div>`));
  const bar = $('#toolbar');
  bar.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-tool]');
    if (!btn) return;
    if (performance.now() < toolbarQuietUntil) return;
    if (btn.dataset.tool === 'journal') openJournal();
    else openNotepad(btn.dataset.tool);
  });
  return bar;
}

//---------- notepads: Warm-up and Conditioning ----------

/* Two standing notes, not diaries: the routine a dancer reads before class and the strength plan with
 * its current numbers. One component, two sets of words (only the copy and the stored kind differ).
 *
 * It opens on the saved text with the keyboard closed, because reading is the main job; tapping the
 * text is all it takes to edit. It can hold several boxes, each with a title (see PAD_MAX_BOXES). It saves by itself 1.5 s after the last keystroke, when the box loses
 * focus, and on close, and says which of those states it is in at the top, where a phone keyboard
 * never covers it. Every change is also kept on the device until the server confirms it, so a dropped
 * connection loses nothing. Until supabase/notepads.sql has been run, the drawer explains that instead. */
const NOTEPADS = {
  warmup: {
    title: 'Warm-up', line: 'Your routine, ready before every class.', icon: stretchIcon, tint: 'tint-ice',
    placeholder: 'One exercise per line, for example:\nWrist circles · 10 each way\nShoulder rolls · 10\nCat-cow · 8\nLunge stretch · 30 s each side\nSplits prep · 3 × 30 s, left side first',
    boxTitle: 'Title, e.g. Shoulders', morePlaceholder: 'One exercise per line',
  },
  conditioning: {
    title: 'Conditioning', line: 'Your strength plan and current numbers.', icon: dumbbellIcon, tint: 'tint-lilac',
    placeholder: 'One exercise per line, for example:\nPole sits · 3 × 20 s\nInverts (spotted) · 3 × 5\nHollow hold · 3 × 20 s\nLeg lifts · 2 × 8 each side\nBand pull-aparts · red band',
    boxTitle: 'Title, e.g. Day A', morePlaceholder: 'One exercise per line',
  },
};
const PAD_SAVE_AFTER = 1500;
/* A notepad is a stack of boxes, each with an optional title and its own text: "Shoulders", "Legs",
 * "Day A", "Day B" (owner, 2026-12-01). Up to PAD_MAX_BOXES, each up to PAD_BOX_MAX characters. */
const PAD_MAX_BOXES = 8;
const PAD_BOX_MAX = 2000;
const PAD_TITLE_MAX = 60;
const padDraftKey = (kind) => `mpm.notepad.draft.${kind}`;
const readPadDraft = (kind) => { try { return localStorage.getItem(padDraftKey(kind)); } catch { return null; } };
const writePadDraft = (kind, text) => { try { localStorage.setItem(padDraftKey(kind), text); } catch { /* private mode */ } };
const clearPadDraft = (kind) => { try { localStorage.removeItem(padDraftKey(kind)); } catch { /* private mode */ } };

/* Stored form: one untitled box is kept as its plain text (so notes saved before boxes existed load as
 * the first box), anything more as {"boxes":[{"title","text"}]} in the same body column. */
function parsePad(body) {
  const text = String(body ?? '');
  if (text.startsWith('{"boxes"')) {
    try {
      const boxes = JSON.parse(text).boxes
        .filter((b) => b && typeof b === 'object')
        .slice(0, PAD_MAX_BOXES)
        .map((b) => ({ title: String(b.title ?? '').slice(0, PAD_TITLE_MAX), text: String(b.text ?? '').slice(0, PAD_BOX_MAX) }));
      if (boxes.length) return boxes;
    } catch { /* not ours after all: show it as text */ }
  }
  return [{ title: '', text }];
}
function serializePad(boxes) {
  if (boxes.length === 1 && !boxes[0].title.trim()) return boxes[0].text;
  return JSON.stringify({ boxes: boxes.map((b) => ({ title: b.title, text: b.text })) });
}

/* The notepad on show: { kind, root, savedBody, updatedAt, saving, again, timer, ready }. */
let pad = null;

function padDialog() {
  let dialog = $('#notepad-drawer');
  if (dialog) return dialog;
  document.body.insertAdjacentHTML('beforeend',
    '<dialog class="drawer notepad-drawer" id="notepad-drawer" aria-labelledby="notepad-title" tabindex="-1"></dialog>');
  dialog = $('#notepad-drawer');
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
    if (e.target.closest('#notepad-close')) dialog.close();
    if (e.target.closest('[data-pad-retry]')) savePadNow({ force: true });
    if (e.target.closest('[data-pad-reload]') && pad) loadNotepad(pad.kind);
    if (e.target.closest('#pad-add')) addPadBox();
    const del = e.target.closest('[data-pad-del]');
    if (del) deletePadBox(del.closest('.pad-box'));
  });
  /* Closing never loses typed text: whatever is unsaved goes now. */
  dialog.addEventListener('close', () => {
    if (pad?.ready) savePadNow();
  });
  return dialog;
}

function padState(text, { error = false, action = '', title = '' } = {}) {
  const box = $('#notepad-state');
  if (!box) return;
  box.classList.toggle('is-error', error);
  box.innerHTML = String(html`${error ? html`<span class="err-mark" aria-hidden="true">!</span>` : ''}<span>${text}</span>${action === 'retry'
    ? html`<button type="button" class="btn secondary btn-sm" data-pad-retry>Retry</button>`
    : action === 'save' ? html`<button type="button" class="btn secondary btn-sm" data-pad-retry>Save now</button>`
      : action === 'reload' ? html`<button type="button" class="btn secondary btn-sm" data-pad-reload>Retry</button>` : ''}`);
}

const fullDate = (iso) => (iso ? new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '');

/* The boxes as they stand on screen. */
function padBoxes() {
  return $$('.pad-box', pad?.root ?? document).map((box) => ({
    title: $('.pad-title', box).value, text: $('.pad-text', box).value,
  }));
}
const padValue = () => serializePad(padBoxes());

async function savePadNow({ force = false } = {}) {
  const p = pad;
  if (!p?.ready || !p.root) return;
  clearTimeout(p.timer);
  if (p.saving) { p.again = true; return; }
  const text = padValue();
  if (!force && text === p.savedBody) {
    clearPadDraft(p.kind);
    return;
  }
  p.saving = true;
  if (pad === p) padState('Saving…');
  p.root.setAttribute('aria-busy', 'true');
  try {
    const { updatedAt } = await store.saveNotepad(p.kind, text);
    p.savedBody = text;
    p.updatedAt = updatedAt;
    if (readPadDraft(p.kind) === text) clearPadDraft(p.kind);
    if (pad === p && padValue() === text) padState('Saved · updated just now', { title: fullDate(updatedAt) });
  } catch (err) {
    if (pad === p) padState(err.setup ? err.message : 'Couldn’t save. Your changes are kept on this device.', { error: true, action: 'retry' });
  } finally {
    p.saving = false;
    p.root.removeAttribute('aria-busy');
    if (p.again) { p.again = false; savePadNow(); }
  }
}

/* Any change: keep it on the device now, save it to the account shortly. */
function padChanged() {
  const p = pad;
  if (!p?.ready) return;
  writePadDraft(p.kind, padValue());
  padState('Editing…');
  clearTimeout(p.timer);
  p.timer = setTimeout(() => savePadNow(), PAD_SAVE_AFTER);
}

function drawPadBody(kind, html_) {
  const body = $('#notepad-body');
  if (body) body.innerHTML = String(html_);
}

function padBoxHtml(kind, box, i) {
  const n = NOTEPADS[kind];
  const id = `pad-${i}-${Math.random().toString(36).slice(2, 7)}`;
  return html`<section class="pad-box" aria-label="${box.title || `Box ${i + 1}`}">
    <div class="pad-box-head">
      <label class="sr-only" for="${id}-t">Box title</label>
      <input type="text" id="${id}-t" class="pad-title" maxlength="${PAD_TITLE_MAX}" value="${box.title}"
        placeholder="${n.boxTitle}" autocomplete="off">
      <button type="button" class="icon-btn pad-del" data-pad-del aria-label="Delete this box">${crossIcon}</button>
    </div>
    <label class="sr-only" for="${id}-x">${box.title || n.title} notes</label>
    <textarea id="${id}-x" class="pad-text" maxlength="${PAD_BOX_MAX}" spellcheck="true"
      placeholder="${i === 0 ? n.placeholder : n.morePlaceholder}" aria-describedby="notepad-state">${box.text}</textarea>
  </section>`;
}

/* One box can't be deleted (it is the notepad), so its × only shows once there are two; the add
 * button goes once the notepad is full. */
function padTidy() {
  const boxes = $$('.pad-box', pad.root);
  pad.root.classList.toggle('is-single', boxes.length < 2);
  const add = $('#pad-add');
  if (add) add.hidden = boxes.length >= PAD_MAX_BOXES;
}

function addPadBox() {
  const p = pad;
  if (!p?.ready) return;
  const list = $('#pad-boxes');
  const count = $$('.pad-box', list).length;
  if (count >= PAD_MAX_BOXES) return;
  list.insertAdjacentHTML('beforeend', String(padBoxHtml(p.kind, { title: '', text: '' }, count)));
  padTidy();
  $('.pad-box:last-child .pad-title', list).focus();
  padChanged();
}

async function deletePadBox(box) {
  const p = pad;
  if (!p?.ready || !box || $$('.pad-box', p.root).length < 2) return;
  const title = $('.pad-title', box).value.trim();
  if ($('.pad-text', box).value.trim()) {
    const ok = await confirmDialog({
      title: title ? `Delete “${title}”?` : 'Delete this box?',
      body: 'Its notes go too.', confirmLabel: 'Delete', cancelLabel: 'Keep it', danger: true,
    });
    if (!ok || pad !== p || !box.isConnected) return;
  }
  const next = box.nextElementSibling ?? box.previousElementSibling;
  box.remove();
  padTidy();
  $('.pad-title', next)?.focus();
  padChanged();
}

async function loadNotepad(kind) {
  const n = NOTEPADS[kind];
  const p = { kind, root: null, savedBody: '', updatedAt: null, saving: false, again: false, timer: 0, ready: false };
  pad = p;
  padState('Loading…');
  drawPadBody(kind, html`<div class="pad-loading" aria-hidden="true"></div>`);
  let saved = null;
  try {
    saved = await store.getNotepad(kind);
  } catch (err) {
    if (pad !== p) return;
    if (err.setup) {
      padState('');
      drawPadBody(kind, html`<div class="win-inner pad-setup">
        <h3>Notepads aren’t switched on yet</h3>
        <p>Run <code>supabase/notepads.sql</code> once in the Supabase SQL editor, then reload. Your journal works without it.</p>
      </div>`);
    } else {
      padState('Couldn’t load this notepad.', { error: true, action: 'reload' });
      drawPadBody(kind, '');
    }
    return;
  }
  if (pad !== p) return;
  p.savedBody = saved?.body ?? '';
  p.updatedAt = saved?.updatedAt ?? null;
  const draft = readPadDraft(kind);
  const unsaved = draft !== null && draft !== p.savedBody;
  const boxes = parsePad(unsaved ? draft : p.savedBody);
  drawPadBody(kind, html`
    <div class="pad-boxes" id="pad-boxes">${boxes.map((b, i) => padBoxHtml(kind, b, i))}</div>
    <button type="button" class="btn secondary pad-add" id="pad-add">${plusIcon}</button>`);
  p.root = $('#notepad-body');
  p.ready = true;
  padTidy();
  if (unsaved) padState('Not saved yet', { error: true, action: 'save' });
  else if (draft !== null) { clearPadDraft(kind); padState(p.updatedAt ? updatedLabel(p.updatedAt) : 'Nothing saved yet', { title: fullDate(p.updatedAt) }); }
  else padState(p.updatedAt ? updatedLabel(p.updatedAt) : 'Nothing saved yet', { title: fullDate(p.updatedAt) });
  p.root.addEventListener('input', (e) => { if (e.target.matches('.pad-title, .pad-text')) padChanged(); });
  p.root.addEventListener('focusout', (e) => {
    if (e.target.matches('.pad-title, .pad-text') && !p.root.contains(e.relatedTarget)) savePadNow();
  });
}

function openNotepad(kind) {
  const n = NOTEPADS[kind];
  if (!n) return;
  const dialog = padDialog();
  dialog.innerHTML = String(html`
    <div class="win-strip drawer-strip">
      <span class="tool-disc tool-disc-sm ${n.tint}">${n.icon}</span>
      <h2 id="notepad-title">${n.title}</h2>
      <button type="button" class="icon-btn strip-x" id="notepad-close" aria-label="Close ${n.title}">${crossIcon}</button>
    </div>
    <div class="drawer-body">
      <p class="drawer-line">${n.line}</p>
      ${hintChip('private-notes', 'Private: only you can see this.', { keepSpace: false })}
      <div class="drawer-meta">
        <span class="pad-state" id="notepad-state" aria-live="polite"></span>
      </div>
      <div class="pad-body" id="notepad-body"></div>
    </div>`);
  wireHints(dialog);
  if (!dialog.open) dialog.showModal();
  /* No autofocus: reading comes first, so the phone keyboard stays closed until the text is tapped.
   * The drawer itself takes focus; Tab goes on to the close button and the note. */
  dialog.focus();
  loadNotepad(kind);
}

//---------- journal ----------

const pad2 = (n) => String(n).padStart(2, '0');
const localDay = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const dayLabel = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const today = localDay();
  const yesterday = localDay(new Date(Date.now() - 864e5));
  if (iso === today) return 'Today';
  if (iso === yesterday) return 'Yesterday';
  return date.toLocaleDateString(undefined, {
    weekday: 'short', day: 'numeric', month: 'short',
    ...(y === new Date().getFullYear() ? {} : { year: 'numeric' }),
  });
};

/* A day for an entry: today or any day before it, never one that has not happened yet. The native
 * picker does the choosing (it is the best one on a phone), drawn as one rounded field with a
 * calendar mark so it reads as a control rather than a line of text. */
const dateField = ({ id, name, value, label }) => html`<label class="date-field" for="${id}">
  ${calendarIcon}
  <span class="sr-only">${label}</span>
  <input type="date" id="${id}" name="${name}" value="${value}" max="${localDay()}" required>
</label>`;

/* Files chosen for the entry being written. They live until the form is submitted or the drawer is
 * reopened, so picking a photo and then writing a longer note does not lose it. */
let journalPicked = [];
/* The entry being edited in place, if any, so a redraw keeps it open. */
let journalEditing = null;

function drawJournalPicked() {
  const list = $('#journal-file-list');
  if (!list) return;
  list.innerHTML = journalPicked.map((f, i) => String(html`
    <li class="file-chip">
      <span class="file-chip-name">${f.name}</span>
      <span class="file-chip-size">${fileSize(f.size)}</span>
      <button type="button" class="file-chip-x" data-journal-unpick="${i}"
        aria-label="Remove ${f.name}">${crossIcon}</button>
    </li>`)).join('');
}

function journalDrawer() {
  return html`
    <dialog class="drawer journal-drawer" id="journal-drawer" aria-labelledby="journal-title">
      <div class="win-strip drawer-strip">
        <span class="tool-disc tool-disc-sm tint-lime">${notepadIcon}</span>
        <h2 id="journal-title">Journal</h2>
        <button type="button" class="icon-btn strip-x" id="journal-close" aria-label="Close Journal"
>${crossIcon}</button>
      </div>
      <div class="drawer-body">
      ${hintChip('private-notes', 'Private: only you can see this.', { keepSpace: false })}
      <form class="journal-compose" id="journal-form">
        ${dateField({ id: 'journal-date', name: 'date', value: localDay(), label: 'Date of this entry' })}
        <textarea name="body" id="journal-body" rows="4" maxlength="2000"
          aria-label="What did you work on?" placeholder="What did you work on?"
          aria-describedby="journal-error"></textarea>
        <p class="journal-error" id="journal-error" role="alert" hidden>Write what you worked on, or add a photo or video.</p>
        <ul class="file-list" id="journal-file-list"></ul>
        <input type="file" id="journal-files" accept="image/*,video/*" multiple hidden>
        <div class="journal-compose-bar">
          <button type="button" class="icon-btn plain" id="journal-files-add"
            aria-label="Add photo or video">${cameraIcon}</button>
          <button type="submit" class="btn primary small">Add entry</button>
        </div>
      </form>
      <label class="search-box journal-search" id="journal-search" hidden>${searchIcon}
        <input type="search" id="journal-q" placeholder="Search your journal" aria-label="Search your journal"
          autocomplete="off">
      </label>
      <ol class="journal-list" id="journal-list" aria-label="Past entries"></ol>
      </div>
    </dialog>`;
}

/* A date typed or picked past today is turned back rather than saved: the journal is a record of
 * what happened. */
function checkJournalDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error('Pick a date for the entry.');
  if (value > localDay()) throw new Error('Journal entries can be dated today or earlier.');
  return value;
}

function showJournalError(on) {
  $('#journal-error').hidden = !on;
  $('#journal-form').classList.toggle('has-error', on);
  $('#journal-body').setAttribute('aria-invalid', on ? 'true' : 'false');
}

function mountJournal() {
  if ($('#journal-drawer')) return;
  document.body.insertAdjacentHTML('beforeend', String(journalDrawer()));
  const drawer = $('#journal-drawer');
  wireHints(drawer);
  $('#journal-close').addEventListener('click', () => drawer.close());
  /* A tap on the dimmed page beside the drawer closes it, the way a sheet does on a phone. */
  drawer.addEventListener('click', (e) => { if (e.target === drawer) drawer.close(); });
  $('#journal-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const body = $('#journal-body').value;
    const files = [...journalPicked];
    /* Text is optional when a photo or video comes with the entry; with neither there is nothing to
     * log, and the box says so in place rather than in a toast. */
    if (!body.trim() && !files.length) {
      showJournalError(true);
      $('#journal-body').focus();
      return;
    }
    showJournalError(false);
    attempt(async () => {
      const date = checkJournalDate($('#journal-date').value);
      const entry = await store.addJournalEntry({ date, body, withMedia: files.length > 0 });
      let failed = null;
      for (const file of files) {
        try { await store.uploadJournalMedia(file, entry.id); }
        catch (err) { failed = { file, err }; break; }
      }
      journalPicked = [];
      $('#journal-form').reset();
      $('#journal-date').value = localDay();
      drawJournalPicked();
      /* The new entry appearing in the list is the confirmation; only a failed upload is said aloud. */
      if (failed) toast(`${failed.file.name}: ${failed.err.message}`, true);
      await drawJournal();
    });
  });
  $('#journal-body').addEventListener('input', () => showJournalError(false));
  $('#journal-files-add').addEventListener('click', () => $('#journal-files').click());
  $('#journal-files').addEventListener('change', (e) => {
    const files = [...e.target.files];
    e.target.value = '';
    const tooBig = files.filter((f) => f.size > store.MAX_UPLOAD_BYTES);
    if (tooBig.length) {
      toast(`${tooBig.map((f) => f.name).join(', ')} is over the ${megabytes(store.MAX_UPLOAD_BYTES)} MB limit.`, true);
    }
    if (files.length) showJournalError(false);
    journalPicked = journalPicked.concat(files.filter((f) => f.size <= store.MAX_UPLOAD_BYTES));
    drawJournalPicked();
  });
  $('#journal-file-list').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-journal-unpick]');
    if (!btn) return;
    journalPicked.splice(Number(btn.dataset.journalUnpick), 1);
    drawJournalPicked();
  });

  /* Search filters what is already loaded, so it answers on every keystroke. */
  $('#journal-q').addEventListener('input', drawJournalList);

  /* Every control on a past entry is delegated from the list, since the list is redrawn. */
  const list = $('#journal-list');
  list.addEventListener('click', (e) => {
    const del = e.target.closest('[data-journal-delete]');
    const edit = e.target.closest('[data-journal-edit]');
    const cancel = e.target.closest('[data-journal-cancel]');
    if (edit) {
      journalEditing = edit.dataset.journalEdit;
      attempt(drawJournal);
    } else if (cancel) {
      journalEditing = null;
      attempt(drawJournal);
    } else if (del) {
      attempt(async () => {
        const yes = await confirmDialog({
          title: 'Delete this entry?',
          body: 'The entry and what you wrote in it are gone from your journal.',
          confirmLabel: 'Delete',
          danger: true,
        });
        if (!yes) return;
        await store.deleteJournalEntry(del.dataset.journalDelete);
        journalEditing = null;
        toast('Entry deleted.');
        await drawJournal();
      });
    }
  });
  list.addEventListener('submit', (e) => {
    const editForm = e.target.closest('[data-journal-form]');
    if (!editForm) return;
    e.preventDefault();
    attempt(async () => {
      const date = checkJournalDate(editForm.elements.date.value);
      const body = editForm.elements.body.value.trim();
      if (!body) throw new Error('Write what you worked on first.');
      await store.updateJournalEntry(editForm.dataset.journalForm, { date, body });
      journalEditing = null;
      toast('Entry updated.');
      await drawJournal();
    });
  });
}

const journalMedia = (rows) => (rows?.length ? html`<div class="media-grid journal-media">
  ${rows.map((m) => html`
    <figure class="media-item">
      ${m.kind === 'video'
        ? html`<video src="${m.url}" controls preload="metadata" playsinline></video>`
        : html`<img src="${m.url}" alt="Journal photo" loading="lazy">`}
    </figure>`)}
</div>` : '');

const journalEntry = (e) => (journalEditing === e.id ? html`
  <li class="journal-entry is-editing">
    <form class="journal-edit" data-journal-form="${e.id}">
      ${dateField({ id: `journal-date-${e.id}`, name: 'date', value: e.date, label: 'Date of this entry' })}
      <textarea name="body" rows="4" maxlength="2000" required aria-label="Entry">${e.body}</textarea>
      <div class="journal-compose-bar">
        <button type="button" class="btn-text danger" data-journal-delete="${e.id}">${trashIcon}<span>Delete</span></button>
        <span class="spacer"></span>
        <button type="button" class="btn small" data-journal-cancel="${e.id}">Cancel</button>
        <button type="submit" class="btn small primary">Save</button>
      </div>
    </form>
  </li>` : html`
  <li class="journal-entry">
    <div class="journal-entry-head">
      <time datetime="${e.date}">${dayLabel(e.date)}</time>
      <button type="button" class="icon-btn plain" data-journal-edit="${e.id}"
 aria-label="Edit the entry from ${dayLabel(e.date)}">${pencilIcon}</button>
    </div>
    ${e.body ? html`<p class="journal-entry-body">${e.body}</p>` : ''}
    ${journalMedia(e.media)}
  </li>`);

/* The entries last loaded, so a search can filter them without asking the store again. */
let journalEntries = [];

/* A search matches what was written or the day it was written on ("Yesterday", "12 Nov", "2026-11"). */
const journalMatches = (e, q) => {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const hay = `${e.body || ''} ${dayLabel(e.date)} ${e.date}`.toLowerCase();
  return words.every((w) => hay.includes(w));
};

function drawJournalList() {
  const list = $('#journal-list');
  const q = $('#journal-q').value.trim();
  $('#journal-search').hidden = !journalEntries.length;
  const shown = q ? journalEntries.filter((e) => journalMatches(e, q)) : journalEntries;
  list.innerHTML = shown.length
    ? shown.map((e) => String(journalEntry(e))).join('')
    : String(html`<li class="journal-empty">${journalEntries.length ? `No entries match “${q}”.` : 'Nothing logged yet.'}</li>`);
}

async function drawJournal() {
  const list = $('#journal-list');
  journalEntries = await store.listJournal();
  drawJournalList();
  const editing = list.querySelector('.journal-edit textarea');
  if (editing) { editing.focus(); editing.setSelectionRange(editing.value.length, editing.value.length); }
}

async function openJournal() {
  mountJournal();
  const drawer = $('#journal-drawer');
  $('#journal-form').reset();
  $('#journal-q').value = '';
  /* The picker's latest day is today's, worked out each time it opens, so a drawer left open past
   * midnight still offers the new day. */
  $('#journal-date').max = localDay();
  $('#journal-date').value = localDay();
  journalPicked = [];
  journalEditing = null;
  drawJournalPicked();
  drawer.showModal();
  $('#journal-body').focus();
  await attempt(drawJournal);
}

start();
