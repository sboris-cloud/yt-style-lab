/* LiveVibe — nucleo: utilità, stato persistente, modello dati, UI condivisa, router. */
window.LV = window.LV || {};

/* ---------- Utilità ---------- */
LV.util = (() => {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const d = (iso) => new Date(iso.length <= 10 ? iso + 'T12:00:00' : iso);
  const fmtDate = (iso, o = { day: 'numeric', month: 'long', year: 'numeric' }) => d(iso).toLocaleDateString('it-IT', o);
  const fmtShort = (iso) => d(iso).toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const num = (n) => Number(n).toLocaleString('it-IT');
  const compact = (n) => n >= 1e6 ? (n / 1e6).toLocaleString('it-IT', { maximumFractionDigits: 1 }) + 'M'
    : n >= 1e4 ? Math.round(n / 1e3) + 'k' : num(n);
  const euro = (n) => n.toLocaleString('it-IT', { style: 'currency', currency: 'EUR' });
  const secs = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  function rel(ts, base) {
    const diff = (base - d(ts)) / 60000;
    if (diff < 1) return 'adesso';
    if (diff < 60) return `${Math.round(diff)} min fa`;
    if (diff < 60 * 24) return `${Math.round(diff / 60)} ore fa`.replace(/^1 ore/, '1 ora');
    if (diff < 60 * 48) return 'ieri';
    if (diff < 60 * 24 * 7) return `${Math.round(diff / 1440)} giorni fa`;
    return fmtDate(ts, { day: 'numeric', month: 'short' });
  }
  function hav(a, b) {
    const R = 6371, rad = Math.PI / 180;
    const dLat = (b.lat - a.lat) * rad, dLon = (b.lon - a.lon) * rad;
    const x = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(x));
  }
  const daysBetween = (a, b) => Math.ceil((d(b) - a) / 86400000);
  return { esc, d, fmtDate, fmtShort, num, compact, euro, secs, rel, hav, daysBetween };
})();

/* ---------- Stato persistente (solo nel browser di chi usa la demo) ---------- */
LV.store = (() => {
  const KEY = 'livevibe:v1';
  const defaults = () => ({
    onboarded: false,
    tastes: { genres: [], artists: [] },
    liked: {}, saved: {}, hidden: {},
    followed: { coldplay: true, vasco: true, maneskin: true },
    going: { u1: true },
    joined: {}, chat: {}, sentMsgs: 0,
    tips: {}, tipVotes: {}, reviews: {},
    myPosts: [], myVideos: [], videoEdits: {}, deletedVideos: {},
    memories: [], contests: {}, extraMeetups: {}, comments: {},
    premium: false, plan: 'year',
    prefs: { defaultVis: 'private', notifChat: true, notifDates: true, notifMemories: true },
    queue: [], nowPlaying: null, playing: false,
    spotify: true, apple: false, exported: {},
  });
  let state;
  try { state = Object.assign(defaults(), JSON.parse(localStorage.getItem(KEY) || '{}')); }
  catch { state = defaults(); }
  return {
    get s() { return state; },
    save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage non disponibile */ } },
    reset() { state = defaults(); state.onboarded = true; this.save(); },
  };
})();

/* ---------- Modello ---------- */
LV.m = (() => {
  const D = LV.data, U = LV.util;
  const S = () => LV.store.s;
  const artist = (id) => D.artists[id] || { name: id, hue: 280, genre: '', setlist: [] };
  const venue = (id) => D.venues[id];
  const user = (id) => id === 'me' ? D.me : D.users[id];
  const events = () => D.events.concat(S().memories);
  const event = (id) => events().find((e) => e.id === id);
  const isPast = (e) => U.d(e.date) <= LV.NOW;
  const attended = () => events().filter((e) => e.attended && isPast(e)).sort((a, b) => a.date.localeCompare(b.date));
  const upcoming = () => events().filter((e) => !isPast(e)).sort((a, b) => a.date.localeCompare(b.date));
  const review = (e) => S().reviews[e.id] || e.review || null;
  const km = (e) => Math.round(U.hav(LV.HOME, venue(e.venue)) * 2 * 1.2);
  const videoSecs = (v) => v.secs;

  function videos() {
    const edits = S().videoEdits, del = S().deletedVideos;
    return D.videos.concat(S().myVideos)
      .filter((v) => !del[v.id])
      .map((v) => Object.assign({}, v, edits[v.id] || {}));
  }
  const video = (id) => videos().find((v) => v.id === id);
  const storageGB = () => D.storageBaseGB + S().myVideos.reduce((a, v) => a + v.secs * 0.0016, 0);

  function stats() {
    const att = attended();
    const artists = new Set(), cities = new Set(), byArtist = {}, byVenue = {};
    let kmTot = 0, hours = 0, photos = 0, abroad = 0, reviews = 0;
    for (const e of att) {
      artists.add(artist(e.artist).name);
      (e.lineup || []).forEach((n) => artists.add(n));
      const v = venue(e.venue);
      cities.add(v.city);
      if (v.abroad) abroad++;
      kmTot += km(e);
      hours += e.hours || 2.5;
      photos += e.photos || 0;
      if (review(e)) reviews++;
      byArtist[e.artist] = (byArtist[e.artist] || 0) + 1;
      byVenue[e.venue] = (byVenue[e.venue] || 0) + 1;
    }
    const top = (o) => Object.entries(o).sort((a, b) => b[1] - a[1])[0] || [null, 0];
    const [topArtist, topArtistN] = top(byArtist);
    const [topVenue, topVenueN] = top(byVenue);
    return {
      concerts: att.length, festivals: att.filter((e) => e.festival).length,
      artists: artists.size, cities: cities.size, cityList: [...cities],
      km: kmTot, hours, photos, videos: videos().length, abroad, reviews,
      topArtist, topArtistN, topVenue, topVenueN, byArtist,
      first: att[0], since: att[0] ? U.d(att[0].date).getFullYear() : LV.NOW.getFullYear(),
    };
  }

  const BADGES = [
    { id: 'first', name: 'Primo concerto', icon: 'ticket', c: ['#FFB547', '#FF6A3D'], desc: 'Registra il tuo primo concerto.', metric: (s) => s.concerts, target: 1 },
    { id: 'c10', name: '10 Concerti', icon: 'star', c: ['#FF7A59', '#F2306B'], desc: 'Dieci concerti nel tuo passaporto.', metric: (s) => s.concerts, target: 10 },
    { id: 'c100', name: '100 Concerti', icon: 'trophy', c: ['#FFD166', '#F59E0B'], desc: 'Il traguardo dei veri veterani.', metric: (s) => s.concerts, target: 100 },
    { id: 'fest1', name: 'Primo festival', icon: 'sparkle', c: ['#C084FC', '#7C3AED'], desc: 'Una giornata intera di musica dal vivo.', metric: (s) => s.festivals, target: 1 },
    { id: 'fest10', name: '10 Festival', icon: 'flag', c: ['#A78BFA', '#6D28D9'], desc: 'Dieci festival: tende, fango e line-up infinite.', metric: (s) => s.festivals, target: 10 },
    { id: 'superfan', name: 'Superfan', icon: 'heart', c: ['#FB7185', '#E11D48'], desc: 'Vedi lo stesso artista dal vivo tre volte.', metric: (s) => s.topArtistN, target: 3 },
    { id: 'city15', name: '15 Città', icon: 'pin', c: ['#5EEAD4', '#0EA5E9'], desc: 'Concerti in quindici città diverse.', metric: (s) => s.cities, target: 15 },
    { id: 'globe', name: 'Globetrotter', icon: 'globe', c: ['#67E8F9', '#3B82F6'], desc: '25.000 km percorsi per andare ai concerti.', metric: (s) => s.km, target: 25000, unit: 'km' },
    { id: 'abroad', name: 'Oltre confine', icon: 'map', c: ['#86EFAC', '#16A34A'], desc: 'Un concerto fuori dall’Italia.', metric: (s) => s.abroad, target: 1 },
    { id: 'critic', name: 'Recensore', icon: 'edit', c: ['#FDBA74', '#EA580C'], desc: 'Scrivi dieci recensioni nel tuo diario.', metric: (s) => s.reviews, target: 10 },
    { id: 'archivist', name: 'Archivista', icon: 'camera', c: ['#F0ABFC', '#C026D3'], desc: 'Mille foto salvate nei tuoi diari.', metric: (s) => s.photos, target: 1000 },
    { id: 'community', name: 'Voce della community', icon: 'comment', c: ['#93C5FD', '#6366F1'], desc: 'Scrivi cinque messaggi nelle chat degli eventi.', metric: () => S().sentMsgs, target: 5 },
  ];
  function badges() {
    const s = stats();
    return BADGES.map((b) => {
      const value = Math.min(b.metric(s), b.target);
      const earned = b.metric(s) >= b.target;
      let note = earned ? 'Completato' : `${U.num(value)} / ${U.num(b.target)}${b.unit ? ' ' + b.unit : ''}`;
      if (b.id === 'first' && s.first) note = U.fmtShort(s.first.date);
      let name = b.name;
      if (b.id === 'superfan' && s.topArtist) name = earned ? `Fan di ${artist(s.topArtist).name}` : b.name;
      return Object.assign({}, b, { name, value, earned, note, pct: Math.round((value / b.target) * 100) });
    });
  }

  // Concerti per città (mappa)
  function byCity(filter = 'all') {
    const out = {};
    let list = events();
    if (filter === 'mine') list = attended();
    if (filter === 'next') list = upcoming();
    if (filter === 'all') list = list.filter((e) => isPast(e));
    for (const e of list) {
      const v = venue(e.venue);
      (out[v.city] = out[v.city] || { city: v.city, abroad: !!v.abroad, events: [] }).events.push(e);
    }
    Object.values(out).forEach((c) => c.events.sort((a, b) => b.date.localeCompare(a.date)));
    return out;
  }

  // Brano riconosciuto in un video (se non già noto: scelto dalla scaletta in modo stabile)
  function recognize(v) {
    if (v.song) return v.song;
    const e = event(v.event), list = artist(e.artist).setlist;
    return list[LV.art.hash(v.id) % list.length];
  }

  return { artist, venue, user, events, event, isPast, attended, upcoming, review, km, videos, video, videoSecs, storageGB, stats, badges, byCity, recognize };
})();

/* ---------- Componenti UI condivisi ---------- */
LV.ui = (() => {
  const { esc } = LV.util;
  const A = LV.art;
  const ic = A.icon;

  const avatar = (id, size = 36, ring = false) => {
    const u = LV.m.user(id) || { name: '?', hue: 0 };
    const initials = u.name.slice(0, 1).toUpperCase();
    return `<span class="avatar${ring ? ' ring' : ''}" style="--s:${size}px;--h:${u.hue}" aria-label="${esc(u.name)}">${initials}</span>`;
  };
  const artistAvatar = (id, size = 44, ring = false) => {
    const a = LV.m.artist(id);
    return `<img class="avatar img${ring ? ' ring' : ''}" style="--s:${size}px" src="${A.portrait(id, a.hue)}" alt="${esc(a.name)}">`;
  };
  const sceneImg = (seed, hue, cls = '', alt = '') => `<img class="scene ${cls}" src="${A.scene(seed, hue)}" alt="${esc(alt)}" loading="lazy">`;
  const stars = (n, size = '') => `<span class="stars ${size}" aria-label="${n} stelle su 5">${[1, 2, 3, 4, 5].map((i) => ic('star', i <= n ? 'on' : '')).join('')}</span>`;
  const verified = () => `<span class="verified" title="Verificato">${ic('verified')}</span>`;
  const back = (fallback = '#home') => `<button class="icon-btn" data-act="back" data-fallback="${fallback}" aria-label="Indietro">${ic('back')}</button>`;
  const empty = (icon, title, text, cta = '') => `<div class="empty">${ic(icon)}<h3>${esc(title)}</h3><p>${text}</p>${cta}</div>`;

  /* Toast */
  let toastTimer;
  function toast(msg) {
    const t = document.getElementById('toast');
    t.innerHTML = msg;
    t.hidden = false;
    t.classList.remove('show'); void t.offsetWidth; t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.classList.remove('show'); setTimeout(() => (t.hidden = true), 250); }, 2600);
  }

  /* Bottom sheet */
  let lastFocus = null;
  function sheet(html, { onMount, cls = '' } = {}) {
    closeSheet(true);
    lastFocus = document.activeElement;
    const wrap = document.getElementById('overlay');
    wrap.innerHTML = `<div class="sheet-backdrop" data-act="close-sheet"></div>
      <section class="sheet ${cls}" role="dialog" aria-modal="true">
        <div class="sheet-grip" aria-hidden="true"></div>
        <button class="icon-btn sheet-x" data-act="close-sheet" aria-label="Chiudi">${ic('x')}</button>
        <div class="sheet-body">${html}</div>
      </section>`;
    wrap.hidden = false;
    requestAnimationFrame(() => wrap.classList.add('open'));
    const el = wrap.querySelector('.sheet');
    onMount && onMount(el);
    const first = el.querySelector('input, textarea, select, button:not(.sheet-x)');
    first && first.focus({ preventScroll: true });
    return el;
  }
  function closeSheet(instant = false) {
    const wrap = document.getElementById('overlay');
    if (!wrap || wrap.hidden) return;
    wrap.classList.remove('open');
    wrap.dispatchEvent(new Event('lv-close'));
    const done = () => { wrap.hidden = true; wrap.innerHTML = ''; };
    instant ? done() : setTimeout(done, 220);
    lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true });
  }

  return { avatar, artistAvatar, sceneImg, stars, verified, back, empty, toast, sheet, closeSheet, ic };
})();

/* ---------- Azioni (event delegation) e router ---------- */
LV.actions = {};
LV.screens = {};

LV.app = (() => {
  const { ic } = LV.ui;
  let current = null;

  const routes = [
    [/^(home)?$/, 'home'],
    [/^events$/, 'events'],
    [/^event-([\w-]+)$/, 'event'],
    [/^artist-([\w-]+)$/, 'artist'],
    [/^map$/, 'map'],
    [/^profile$/, 'profile'],
    [/^history$/, 'history'],
    [/^badges$/, 'badges'],
    [/^videos$/, 'videos'],
    [/^playlists$/, 'playlists'],
    [/^store$/, 'store'],
    [/^premium$/, 'premium'],
    [/^account$/, 'account'],
    [/^notifications$/, 'notifications'],
    [/^inbox$/, 'inbox'],
  ];

  function resolve() {
    const h = decodeURIComponent(location.hash.slice(1));
    if (!LV.store.s.onboarded) return { name: 'onboarding', arg: null, hash: h };
    for (const [re, name] of routes) {
      const m = h.match(re);
      if (m) return { name, arg: m[1] && name !== 'home' ? m[1] : null, hash: h };
    }
    return { name: 'home', arg: null, hash: h };
  }

  function render(keepScroll = false) {
    const r = resolve();
    const screenEl = document.getElementById('screen');
    const prevScroll = screenEl.scrollTop;
    const view = (LV.screens[r.name] || LV.screens.home)(r.arg);
    document.getElementById('app').dataset.chrome = view.chrome || 'full';
    screenEl.innerHTML = view.html;
    screenEl.scrollTop = keepScroll && current === r.hash ? prevScroll : 0;
    current = r.hash;
    tabbar(view.tab);
    player();
    view.mount && view.mount(screenEl);
  }

  function tabbar(active) {
    const tabs = [['home', 'home', 'Home'], ['events', 'calendar', 'Eventi'], ['create', 'plus', 'Crea'], ['map', 'map', 'Mappa'], ['profile', 'user', 'Profilo']];
    document.getElementById('tabbar').innerHTML = tabs.map(([id, icon, label]) => id === 'create'
      ? `<button class="tab create" data-act="create" aria-label="Crea">${ic('plus')}</button>`
      : `<a class="tab${active === id ? ' active' : ''}" href="#${id}" ${active === id ? 'aria-current="page"' : ''}>${ic(icon)}<span>${label}</span></a>`).join('');
  }

  function player() {
    const s = LV.store.s, el = document.getElementById('player');
    document.getElementById('app').classList.toggle('has-player', !!s.nowPlaying);
    if (!s.nowPlaying) { el.hidden = true; return; }
    const np = s.nowPlaying, a = LV.m.artist(np.artist);
    el.hidden = false;
    el.innerHTML = `<img src="${LV.art.portrait(np.artist, a.hue)}" alt="">
      <div class="np-text"><b>${LV.util.esc(np.title)}</b><span>${LV.util.esc(a.name)} · ${s.queue.length > 1 ? `${s.queue.length - 1} in coda su Spotify` : 'In riproduzione su Spotify'}</span></div>
      <button class="icon-btn" data-act="np-next" aria-label="Brano successivo">${ic('chev')}</button>
      <button class="icon-btn" data-act="np-toggle" aria-label="${s.playing ? 'Pausa' : 'Riproduci'}">${ic(s.playing ? 'pause' : 'play')}</button>
      <div class="np-bar${s.playing ? ' on' : ''}"></div>`;
  }

  function init() {
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[data-tab]');
      if (link) { LV.view.eventTab = link.dataset.tab; LV.view.eventTabForce = true; }
      const el = e.target.closest('[data-act]');
      if (!el) return;
      const fn = LV.actions[el.dataset.act];
      if (fn) { e.preventDefault(); fn(el, e); }
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') LV.ui.closeSheet(); });
    window.addEventListener('hashchange', () => { LV.ui.closeSheet(true); render(); });
    render();
  }

  return { init, render, rerender: () => render(true), player };
})();

/* Azioni globali */
Object.assign(LV.actions, {
  'close-sheet': () => LV.ui.closeSheet(),
  back: (el) => {
    if (history.length > 1 && document.referrer !== undefined && LV._navCount > 0) history.back();
    else location.hash = el.dataset.fallback || '#home';
  },
  go: (el) => { location.hash = el.dataset.href; },
  queue: (el) => {
    const s = LV.store.s;
    if (!s.spotify) { LV.ui.toast('Collega Spotify dalle impostazioni per mettere i brani in coda'); return; }
    const item = { title: el.dataset.song, artist: el.dataset.artist };
    s.queue.push(item);
    if (!s.nowPlaying) { s.nowPlaying = item; s.playing = true; }
    LV.store.save(); LV.app.player();
    LV.ui.toast(`<b>${LV.util.esc(item.title)}</b> aggiunta alla coda di Spotify`);
  },
  'np-toggle': () => { const s = LV.store.s; s.playing = !s.playing; LV.store.save(); LV.app.player(); },
  'np-next': () => {
    const s = LV.store.s;
    s.queue.shift();
    s.nowPlaying = s.queue[0] || null; s.playing = !!s.nowPlaying;
    LV.store.save(); LV.app.player();
    if (!s.nowPlaying) LV.ui.toast('Coda finita');
  },
  partner: (el) => LV.ui.toast(`${LV.util.esc(el.dataset.label)}: apriremmo il sito partner con link di affiliazione.`),
});

LV._navCount = 0;
window.addEventListener('hashchange', () => { LV._navCount++; });
