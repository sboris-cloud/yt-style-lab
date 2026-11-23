/* LiveVibe — timeline, storie, commenti, creazione contenuti, notifiche. */
(() => {
  const { esc, rel, fmtDate, num, compact, secs } = LV.util;
  const { avatar, artistAvatar, sceneImg, stars, verified, ic, toast, sheet, closeSheet, empty } = LV.ui;
  const D = LV.data, M = LV.m;
  const S = () => LV.store.s;
  const save = () => LV.store.save();
  LV.view = LV.view || { homeTab: 'foryou' };
  LV.blobs = LV.blobs || {}; // URL dei file caricati in questa sessione (non persistiti)

  const allPosts = () => S().myPosts.concat(D.posts);
  const postById = (id) => allPosts().find((p) => p.id === id);
  const eventLine = (e) => { const v = M.venue(e.venue); return `${v.name}, ${v.city}`; };

  /* ---------- Card di un post ---------- */
  function postCard(p) {
    const s = S();
    const e = M.event(p.event);
    const base = p.mine ? new Date() : LV.NOW;
    const liked = !!s.liked[p.id], saved = !!s.saved[p.id];
    const a = e ? M.artist(e.artist) : null;
    const likeCount = p.likes + (liked ? 1 : 0);
    const commentCount = p.comments + (s.comments[p.id] || []).length;

    let head, media = '', body = '';
    if (p.kind === 'official') {
      const ar = M.artist(p.artist);
      head = `<a href="#artist-${p.artist}">${artistAvatar(p.artist, 38)}</a>
        <div class="who"><a class="name" href="#artist-${p.artist}">${esc(ar.name)} ${verified()}</a><span class="meta">Annuncio ufficiale · ${rel(p.ts, base)}</span></div>`;
      media = `<a class="media single" href="#event-${e.id}">${sceneImg(p.id, ar.hue, '', `Annuncio di ${ar.name}`)}</a>`;
      body = `<p class="caption">${esc(p.text)}</p>
        <div class="row gap-8"><a class="btn sm" href="#event-${e.id}">${ic('calendar')} Vedi evento</a>
        <button class="btn sm ghost" data-act="partner" data-label="Biglietti ${esc(ar.name)}">${ic('ticket')} Biglietti</button></div>`;
    } else {
      const u = M.user(p.user);
      const sub = p.kind === 'playlist' ? `<span class="meta accent">${ic('music')} Ascolta insieme</span>`
        : `<span class="meta">${rel(p.ts, base)}${e ? ' · ' + esc(M.venue(e.venue).city) : ''}</span>`;
      head = `${avatar(p.user, 38)}<div class="who"><span class="name">${esc(u.handle || u.name)}</span>${sub}</div>`;

      if (p.kind === 'memory') {
        const slides = [];
        if (p.clip) slides.push(`<div class="slide">${sceneImg(p.id + 'clip', a.hue)}<button class="play-over" data-act="clip" data-post="${p.id}" aria-label="Riproduci la clip">${ic('play')}</button><span class="dur">${secs(p.clip)}</span></div>`);
        for (let i = 0; i < (p.photos || 0); i++) slides.push(`<div class="slide">${sceneImg(p.id + 'ph' + i, a.hue + i * 9)}</div>`);
        if (!slides.length) slides.push(`<div class="slide">${sceneImg(p.id, a.hue)}</div>`);
        media = `<div class="media"><div class="carousel" data-count="${slides.length}">${slides.join('')}</div>
          ${slides.length > 1 ? `<span class="counter">1/${slides.length}</span>` : ''}
          <a class="event-chip" href="#event-${e.id}">${artistAvatar(e.artist, 28)}<span><b>${esc(a.name)}</b><small>${esc(e.title)}</small></span></a></div>`;
        body = `${p.stars ? stars(p.stars, 'sm') : ''}<p class="caption"><b>${esc(u.handle || u.name)}</b> ${esc(p.text)}</p>
          <a class="link" href="#event-${e.id}" data-tab="setlist">Visualizza setlist</a>`;
      } else if (p.kind === 'playlist') {
        const list = a.setlist;
        media = `<div class="playlist-card">
          <div class="pl-cover">${sceneImg(p.id, a.hue)}<span>${esc(p.title)}</span></div>
          <div class="pl-info"><h3>${esc(p.title)}</h3><span class="muted">Playlist pubblica · ${list.length} brani</span>
            <p>${esc(p.text)}</p><span class="muted sm">${ic('play')} ${num(p.saves)} salvataggi</span></div>
          <button class="fab-play" data-act="queue" data-song="${esc(list[0])}" data-artist="${e.artist}" aria-label="Ascolta la playlist">${ic('play')}</button>
        </div>
        <div class="listeners">${p.listeners.map((l) => avatar(l, 24)).join('')}<span>${p.listeners.map((l) => esc(M.user(l).handle)).join(', ')} e altri 12</span></div>`;
      } else if (p.kind === 'tip') {
        const v = M.venue(p.venue);
        media = `<div class="tip-card">${ic('pin')}<div><b>${esc(v.name)}</b><span class="muted">Consiglio per ${esc(a.name)} · ${fmtDate(e.date, { day: 'numeric', month: 'short', year: 'numeric' })}</span><p>${esc(p.text)}</p></div></div>`;
      }
    }

    const recognizeBtn = p.clip ? `<button class="icon-btn" data-act="recognize-post" data-post="${p.id}" aria-label="Che canzone è?">${ic('wave')}</button>` : '';
    return `<article class="post" id="post-${p.id}">
      <header class="post-head">${head}<button class="icon-btn" data-act="post-menu" data-post="${p.id}" aria-label="Altre opzioni">${ic('more')}</button></header>
      ${media}
      <div class="post-actions">
        <button class="icon-btn like${liked ? ' on' : ''}" data-act="like" data-post="${p.id}" aria-pressed="${liked}" aria-label="Mi piace">${ic('heart')}<span>${compact(likeCount)}</span></button>
        <button class="icon-btn" data-act="comments" data-post="${p.id}" aria-label="Commenti">${ic('comment')}<span>${compact(commentCount)}</span></button>
        <button class="icon-btn" data-act="share" data-post="${p.id}" aria-label="Condividi">${ic('send')}</button>
        ${recognizeBtn}
        <span class="spacer"></span>
        <button class="icon-btn save${saved ? ' on' : ''}" data-act="save" data-post="${p.id}" aria-pressed="${saved}" aria-label="Salva">${ic('bookmark')}</button>
      </div>
      <div class="post-body">${body}</div>
    </article>`;
  }
  LV.ui.postCard = postCard;

  /* ---------- Home ---------- */
  LV.screens.home = () => {
    const s = S();
    const tab = LV.view.homeTab;
    let posts = allPosts().filter((p) => p.feeds.includes(tab) && !s.hidden[p.id]);
    if (tab === 'following') posts = posts.filter((p) => p.kind !== 'official' || s.followed[p.artist]);
    posts.sort((a, b) => (b.mine ? 1 : 0) - (a.mine ? 1 : 0) || b.ts.localeCompare(a.ts));

    const storyUsers = [...new Set(D.posts.filter((p) => p.user).map((p) => p.user))];
    const unread = D.notifications.length;
    const tabs = [['foryou', 'Per te'], ['friends', 'Amici'], ['following', 'Seguiti']];
    return {
      tab: 'home',
      html: `<header class="topbar sticky">
          <div class="brand">${LV.art.logoMark(26)}<span class="wordmark">LiveVibe</span></div>
          <div class="top-actions">
            <a class="icon-btn dot" href="#notifications" aria-label="Notifiche, ${unread} nuove">${ic('bell')}</a>
            <a class="icon-btn" href="#inbox" aria-label="Chat degli eventi">${ic('send')}</a>
          </div>
        </header>
        <div class="stories" role="list">
          <button class="story" data-act="create" role="listitem"><span class="story-ring mine">${avatar('me', 62)}<i>${ic('plus')}</i></span><span>La tua storia</span></button>
          ${storyUsers.map((u) => `<button class="story" data-act="story" data-user="${u}" role="listitem"><span class="story-ring">${avatar(u, 62)}</span><span>${esc(M.user(u).handle)}</span></button>`).join('')}
        </div>
        <div class="tabs-row">
          <div class="tabs" role="tablist">${tabs.map(([id, l]) => `<button role="tab" class="tab-btn${tab === id ? ' active' : ''}" aria-selected="${tab === id}" data-act="home-tab" data-tab="${id}">${l}</button>`).join('')}</div>
          <a class="icon-btn" href="#events" aria-label="Filtra per evento">${ic('sliders')}</a>
        </div>
        <div class="feed">${posts.length ? posts.map(postCard).join('') : empty('users', 'Ancora niente qui', 'Segui altri fan e artisti per riempire questa sezione.')}</div>
        <p class="end-note">Hai visto tutto. <a href="#events">Scopri i prossimi concerti</a></p>`,
      mount: mountCarousels,
    };
  };

  function mountCarousels(root) {
    root.querySelectorAll('.carousel').forEach((c) => {
      const counter = c.parentElement.querySelector('.counter');
      if (!counter) return;
      c.addEventListener('scroll', () => {
        const i = Math.round(c.scrollLeft / c.clientWidth) + 1;
        counter.textContent = `${i}/${c.dataset.count}`;
      }, { passive: true });
    });
  }
  LV.ui.mountCarousels = mountCarousels;

  /* ---------- Storie ---------- */
  function openStory(userId) {
    const users = [...new Set(D.posts.filter((p) => p.user).map((p) => p.user))];
    let ui = users.indexOf(userId), timer;
    const wrap = document.getElementById('overlay');
    const show = () => {
      clearTimeout(timer);
      const u = users[ui];
      if (ui === Infinity) return;
      if (!u) { close(); return; }
      const p = D.posts.find((x) => x.user === u);
      const e = M.event(p.event), a = M.artist(e.artist);
      wrap.innerHTML = `<div class="story-view" role="dialog" aria-modal="true" aria-label="Storia di ${esc(M.user(u).name)}">
        <img class="scene" src="${LV.art.scene(p.id + 'story', a.hue)}" alt="">
        <div class="story-bars">${users.map((_, i) => `<span class="${i < ui ? 'done' : i === ui ? 'run' : ''}"></span>`).join('')}</div>
        <header>${avatar(u, 34)}<b>${esc(M.user(u).handle)}</b><span class="when">${rel(p.ts, LV.NOW)}</span><button class="icon-btn" data-story="close" aria-label="Chiudi">${ic('x')}</button></header>
        <button class="story-nav prev" data-story="prev" aria-label="Storia precedente"></button>
        <button class="story-nav next" data-story="next" aria-label="Storia successiva"></button>
        <footer><span class="pill">${ic('pin')} ${esc(eventLine(e))}</span><h2>${esc(a.name)}</h2><p>${esc(p.text)}</p>
          <a class="btn" href="#event-${e.id}">Vai all’evento</a></footer>
      </div>`;
      wrap.hidden = false; wrap.classList.add('open');
      timer = setTimeout(() => { ui++; show(); }, 5000);
    };
    const cleanup = () => { clearTimeout(timer); timer = null; ui = Infinity; wrap.removeEventListener('click', onClick); };
    const close = () => { cleanup(); closeSheet(true); };
    const onClick = (ev) => {
      const t = ev.target.closest('[data-story], a');
      if (!t) return;
      if (t.tagName === 'A') { close(); return; }
      const act = t.dataset.story;
      if (act === 'close') close();
      if (act === 'next') { ui++; show(); }
      if (act === 'prev') { ui = Math.max(0, ui - 1); show(); }
    };
    closeSheet(true);
    wrap.addEventListener('click', onClick);
    show();
    wrap.addEventListener('lv-close', cleanup, { once: true });
  }

  /* ---------- Commenti ---------- */
  function openComments(pid) {
    const p = postById(pid);
    const list = () => (D.comments[pid] || []).concat(S().comments[pid] || []);
    const render = () => list().length
      ? list().map((c) => `<li>${avatar(c.u, 30)}<div><b>${esc(M.user(c.u).handle)}</b> ${esc(c.t)}</div></li>`).join('')
      : '<li class="muted">Nessun commento visibile. Scrivi il primo.</li>';
    sheet(`<h2 class="sheet-title">Commenti</h2>
      <p class="muted sm">${num(p.comments)} commenti in totale, ecco i più recenti</p>
      <ul class="comments">${render()}</ul>
      <form class="composer" id="comment-form"><input id="comment-input" type="text" placeholder="Aggiungi un commento…" maxlength="300" autocomplete="off" aria-label="Commento"><button class="icon-btn send-btn" aria-label="Invia">${ic('send')}</button></form>`, {
      onMount: (el) => {
        el.querySelector('#comment-form').addEventListener('submit', (ev) => {
          ev.preventDefault();
          const inp = el.querySelector('#comment-input');
          const t = inp.value.trim();
          if (!t) return;
          (S().comments[pid] = S().comments[pid] || []).push({ u: 'me', t });
          save();
          inp.value = '';
          el.querySelector('.comments').innerHTML = render();
          const btn = document.querySelector(`[data-act="comments"][data-post="${pid}"] span`);
          if (btn) btn.textContent = compact(p.comments + S().comments[pid].length);
        });
      },
    });
  }

  /* ---------- Menu del post: segnalazione e richiesta di rimozione ---------- */
  function openPostMenu(pid) {
    sheet(`<h2 class="sheet-title">Opzioni</h2>
      <div class="menu-list">
        <button class="menu-item" data-act="hide-post" data-post="${pid}">${ic('x')}<span><b>Non mi interessa</b><small>Nascondi questo post dalla timeline</small></span></button>
        <button class="menu-item" data-act="report" data-post="${pid}" data-kind="rights">${ic('flag')}<span><b>Richiesta di rimozione per diritti</b><small>Per artisti, etichette e titolari dei diritti</small></span></button>
        <button class="menu-item" data-act="report" data-post="${pid}" data-kind="abuse">${ic('info')}<span><b>Segnala contenuto</b><small>Spam, contenuti offensivi o concerto intero</small></span></button>
      </div>`);
  }
  function openReport(pid, kind) {
    const rights = kind === 'rights';
    sheet(`<h2 class="sheet-title">${rights ? 'Richiesta di rimozione' : 'Segnala contenuto'}</h2>
      <p class="muted">${rights ? 'Le richieste dei titolari dei diritti vengono esaminate entro 24 ore. Il contenuto resta nascosto durante la verifica.' : 'Grazie: le segnalazioni sono anonime per chi ha pubblicato il contenuto.'}</p>
      <form id="report-form" class="form">
        ${rights ? `<label class="field"><span>Chi sei</span><select id="report-role"><option>Artista o management</option><option>Etichetta discografica</option><option>Organizzatore dell’evento</option><option>Editore musicale</option></select></label>` : ''}
        <label class="field"><span>Motivo</span><select id="report-reason">${rights
          ? '<option>Registrazione non autorizzata</option><option>Durata oltre il limite</option><option>Concerto completo</option>'
          : '<option>Concerto intero o quasi</option><option>Spam o pubblicità</option><option>Contenuto offensivo</option><option>Altro</option>'}</select></label>
        <label class="field"><span>Dettagli (facoltativo)</span><textarea id="report-notes" rows="3" maxlength="500"></textarea></label>
        <button class="btn block">Invia ${rights ? 'richiesta' : 'segnalazione'}</button>
      </form>`, {
      onMount: (el) => el.querySelector('#report-form').addEventListener('submit', (ev) => {
        ev.preventDefault();
        S().hidden[pid] = true; save();
        closeSheet(); LV.app.rerender();
        toast(rights ? 'Richiesta inviata. Il contenuto è nascosto finché non viene verificato.' : 'Segnalazione inviata. Grazie.');
      }),
    });
  }

  /* ---------- Riconoscimento brano ---------- */
  function recognizeSheet(song, artistId, eventId, videoId) {
    const a = M.artist(artistId);
    sheet(`<div class="recog">
        <div class="recog-wave" aria-hidden="true">${Array.from({ length: 24 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div>
        <h2 class="sheet-title">Ascolto il brano…</h2>
        <p class="muted">Confronto l’audio della clip con la scaletta di ${esc(a.name)}</p>
      </div>`, {
      onMount: (el) => setTimeout(() => {
        if (!el.isConnected) return;
        if (videoId) { const v = M.video(videoId); if (v && !v.song) { S().videoEdits[videoId] = Object.assign({}, S().videoEdits[videoId], { song }); save(); } }
        el.querySelector('.sheet-body').innerHTML = `<div class="recog-result">
          <span class="eyebrow">${ic('wave')} Brano riconosciuto</span>
          <div class="song-card">${artistAvatar(artistId, 64)}<div><h2>${esc(song)}</h2><p>${esc(a.name)}</p><span class="pill ok">${ic('check')} Corrisponde alla scaletta</span></div></div>
          <div class="stack-8">
            <button class="btn block spotify" data-act="queue" data-song="${esc(song)}" data-artist="${artistId}">${ic('music')} Metti in coda su Spotify</button>
            <button class="btn block ghost" data-act="add-to-playlist" data-event="${eventId}" data-song="${esc(song)}">${ic('plus')} Aggiungi alla playlist del concerto</button>
            <button class="btn block ghost" data-act="partner" data-label="Apple Music">${ic('music')} Apri in Apple Music</button>
          </div>
          <p class="fineprint">LiveVibe non estrae né ridistribuisce l’audio dei concerti: riconosce il brano e ti porta alla versione ufficiale.</p>
        </div>`;
      }, 1700),
    });
  }
  LV.ui.recognizeSheet = recognizeSheet;

  function openRecognizePicker() {
    const vids = M.videos().slice().reverse().slice(0, 9);
    sheet(`<h2 class="sheet-title">Quale canzone c’è in questo video?</h2>
      <p class="muted">Scegli una clip: riconosciamo il brano e lo aggiungiamo alla playlist ufficiale.</p>
      <div class="video-grid compact">${vids.map((v) => { const e = M.event(v.event), a = M.artist(e.artist); return `
        <button class="vthumb" data-act="recognize-video" data-video="${v.id}">${sceneImg(v.id, a.hue)}<span class="dur">${secs(v.secs)}</span><small>${esc(a.name)}</small></button>`; }).join('')}</div>`);
  }

  /* ---------- Crea ---------- */
  function openCreate() {
    sheet(`<h2 class="sheet-title">Cosa vuoi aggiungere?</h2>
      <div class="create-grid">
        <button class="create-opt" data-act="new-memory">${ic('ticket')}<b>Un concerto</b><small>Aggiungilo al passaporto e crea il diario</small></button>
        <button class="create-opt" data-act="new-video">${ic('video')}<b>Un video</b><small>Privato, per amici o pubblico (max 60 s)</small></button>
        <button class="create-opt" data-act="recognize-pick">${ic('wave')}<b>Riconosci brano</b><small>Dalla clip alla playlist ufficiale</small></button>
        <button class="create-opt" data-act="new-post">${ic('image')}<b>Un post</b><small>Foto, recensione e scaletta in timeline</small></button>
      </div>`);
  }

  const eventOptions = (list, sel) => list.slice().reverse().map((e) => `<option value="${e.id}"${e.id === sel ? ' selected' : ''}>${esc(M.artist(e.artist).name)} · ${esc(M.venue(e.venue).city)} · ${fmtDate(e.date, { month: 'short', year: 'numeric' })}</option>`).join('');
  const friendChips = (name) => Object.entries(D.users).map(([id, u]) => `<label class="chip"><input type="checkbox" name="${name}" value="${id}"><span>${esc(u.name)}</span></label>`).join('');
  const starPicker = (n = 0) => `<div class="star-pick" role="radiogroup" aria-label="Voto">${[1, 2, 3, 4, 5].map((i) => `<button type="button" role="radio" aria-checked="${i === n}" data-star="${i}" class="${i <= n ? 'on' : ''}" aria-label="${i} stelle">${ic('star')}</button>`).join('')}</div>`;
  function bindStars(el) {
    let val = Number(el.querySelector('.star-pick').dataset.value || 0);
    el.querySelectorAll('[data-star]').forEach((b) => b.addEventListener('click', () => {
      val = Number(b.dataset.star);
      el.querySelectorAll('[data-star]').forEach((x) => { x.classList.toggle('on', Number(x.dataset.star) <= val); x.setAttribute('aria-checked', Number(x.dataset.star) === val); });
      el.querySelector('.star-pick').dataset.value = val;
    }));
  }
  LV.ui.starPicker = starPicker; LV.ui.bindStars = bindStars;
  function bindPhotos(el, inputSel, previewSel) {
    const inp = el.querySelector(inputSel), prev = el.querySelector(previewSel);
    inp && inp.addEventListener('change', () => {
      prev.innerHTML = [...inp.files].slice(0, 8).map((f) => `<img src="${URL.createObjectURL(f)}" alt="">`).join('')
        + (inp.files.length > 8 ? `<span class="more">+${inp.files.length - 8}</span>` : '');
    });
  }

  function openNewMemory() {
    const artists = Object.entries(D.artists).sort((a, b) => a[1].name.localeCompare(b[1].name));
    const venues = Object.entries(D.venues).sort((a, b) => a[1].city.localeCompare(b[1].city));
    sheet(`<h2 class="sheet-title">Aggiungi un concerto</h2>
      <p class="muted">Creiamo il diario dell’evento e aggiorniamo passaporto, mappa e badge.</p>
      <form id="memory-form" class="form">
        <label class="field"><span>Artista</span><select id="mem-artist" required>${artists.map(([id, a]) => `<option value="${id}">${esc(a.name)}</option>`).join('')}</select></label>
        <label class="field"><span>Tour o festival (facoltativo)</span><input id="mem-title" type="text" maxlength="80" placeholder="Es. Tour 2026"></label>
        <div class="field-row">
          <label class="field"><span>Data</span><input id="mem-date" type="date" required max="2026-11-23" value="2026-11-01"></label>
          <label class="field"><span>Luogo</span><select id="mem-venue">${venues.map(([id, v]) => `<option value="${id}">${esc(v.city)} · ${esc(v.name)}</option>`).join('')}</select></label>
        </div>
        <label class="check"><input id="mem-fest" type="checkbox"><span>Era un festival</span></label>
        <label class="field"><span>Posizione nello stadio o palazzetto</span><input id="mem-seat" type="text" maxlength="60" placeholder="Es. Settore 28B · Fila 12 · Posto 15"></label>
        <fieldset class="field"><legend>Con chi eri</legend><div class="chips">${friendChips('mem-with')}</div></fieldset>
        <fieldset class="field"><legend>La tua recensione</legend>${starPicker(0)}<textarea id="mem-review" rows="3" maxlength="400" placeholder="Com’è stato?"></textarea></fieldset>
        <label class="field upload"><span>${ic('camera')} Foto della serata</span><input id="mem-photos" type="file" accept="image/*" multiple><div class="photo-preview" id="mem-preview"></div></label>
        <label class="check"><input id="mem-ticket" type="checkbox" checked><span>Salva il biglietto digitale nel diario</span></label>
        <p class="form-error" id="mem-error" role="alert" hidden></p>
        <button class="btn block grad">Crea il diario</button>
      </form>`, {
      onMount: (el) => {
        bindStars(el); bindPhotos(el, '#mem-photos', '#mem-preview');
        el.querySelector('#memory-form').addEventListener('submit', (ev) => {
          ev.preventDefault();
          const date = el.querySelector('#mem-date').value;
          const err = el.querySelector('#mem-error');
          if (!date || date > '2026-11-23') { err.textContent = 'Scegli una data passata: i concerti futuri li trovi in Eventi.'; err.hidden = false; return; }
          const artist = el.querySelector('#mem-artist').value;
          const stars = Number(el.querySelector('.star-pick').dataset.value || 0);
          const text = el.querySelector('#mem-review').value.trim();
          const id = 'm' + Date.now().toString(36);
          const photos = el.querySelector('#mem-photos').files.length;
          S().memories.push({
            id, artist, attended: true, mine: true, date,
            title: el.querySelector('#mem-title').value.trim() || 'Live',
            venue: el.querySelector('#mem-venue').value,
            festival: el.querySelector('#mem-fest').checked,
            seat: el.querySelector('#mem-seat').value.trim() || null,
            with: [...el.querySelectorAll('input[name="mem-with"]:checked')].map((i) => i.value),
            review: stars || text ? { stars: stars || 5, text } : null,
            photos, fans: 1, rating: stars || 4.5, hours: 2.5,
            ticket: el.querySelector('#mem-ticket').checked ? `LV-${artist.slice(0, 3).toUpperCase()}-${date.replace(/-/g, '').slice(2)}-${id.slice(-4).toUpperCase()}` : null,
          });
          save(); closeSheet();
          location.hash = '#event-' + id;
          toast('Diario creato. Passaporto, mappa e badge sono aggiornati.');
        });
      },
    });
  }

  function openNewVideo() {
    const att = M.attended();
    const defVis = S().prefs.defaultVis;
    sheet(`<h2 class="sheet-title">Carica un video</h2>
      <form id="video-form" class="form">
        <label class="field upload"><span>${ic('video')} Scegli il file</span><input id="vid-file" type="file" accept="video/*"><small class="muted" id="vid-file-info">Leggiamo la durata dal file. Puoi anche inserirla a mano qui sotto.</small></label>
        <div class="field-row">
          <label class="field"><span>Durata (secondi)</span><input id="vid-secs" type="number" min="1" max="7200" value="45" inputmode="numeric"></label>
          <label class="field"><span>Concerto</span><select id="vid-event">${eventOptions(att)}</select></label>
        </div>
        <fieldset class="field"><legend>Chi può vederlo</legend>
          <div class="segmented" role="radiogroup">
            ${[['private', 'lock', 'Privato'], ['friends', 'users', 'Amici'], ['public', 'globe', 'Pubblico']].map(([v, i, l]) => `<label><input type="radio" name="vid-vis" value="${v}"${v === defVis ? ' checked' : ''}><span>${ic(i)} ${l}</span></label>`).join('')}
          </div>
          <p class="vis-help" id="vis-help"></p>
        </fieldset>
        <fieldset class="field" id="vid-friends" hidden><legend>Condividi con</legend><div class="chips">${friendChips('vid-share')}</div></fieldset>
        <div class="rules" id="vid-rules" hidden>
          <b>${ic('info')} Regole dei video pubblici</b>
          <ul><li>Durata massima 60 secondi</li><li>Niente concerti completi o quasi completi</li><li>Artisti e titolari dei diritti possono chiederne la rimozione</li></ul>
          <label class="check"><input id="vid-confirm" type="checkbox"><span>Confermo che è un estratto breve e non un concerto completo</span></label>
        </div>
        <p class="form-error" id="vid-error" role="alert" hidden></p>
        <button class="btn block grad">Carica</button>
      </form>`, {
      onMount: (el) => {
        const help = {
          private: 'Solo tu. Come un archivio personale: nessun limite di durata, conta solo lo spazio.',
          friends: 'Solo le persone che scegli. Nessuno può ricondividerlo.',
          public: 'Visibile a tutti nella timeline e nella pagina dell’evento.',
        };
        let blobUrl = null;
        const sync = () => {
          const vis = el.querySelector('input[name="vid-vis"]:checked').value;
          el.querySelector('#vis-help').textContent = help[vis];
          el.querySelector('#vid-friends').hidden = vis !== 'friends';
          el.querySelector('#vid-rules').hidden = vis !== 'public';
          el.querySelector('#vid-error').hidden = true;
        };
        el.querySelectorAll('input[name="vid-vis"]').forEach((r) => r.addEventListener('change', sync));
        sync();
        el.querySelector('#vid-file').addEventListener('change', (ev) => {
          const f = ev.target.files[0];
          if (!f) return;
          blobUrl = URL.createObjectURL(f);
          const probe = document.createElement('video');
          probe.preload = 'metadata';
          probe.onloadedmetadata = () => {
            const d = Math.round(probe.duration);
            if (isFinite(d) && d > 0) { el.querySelector('#vid-secs').value = d; el.querySelector('#vid-file-info').textContent = `${f.name} · ${secs(d)}`; }
          };
          probe.onerror = () => { el.querySelector('#vid-file-info').textContent = `${f.name} · durata non leggibile, inseriscila a mano`; };
          probe.src = blobUrl;
        });
        el.querySelector('#video-form').addEventListener('submit', (ev) => {
          ev.preventDefault();
          const vis = el.querySelector('input[name="vid-vis"]:checked').value;
          const n = Number(el.querySelector('#vid-secs').value);
          const err = el.querySelector('#vid-error');
          const fail = (m) => { err.textContent = m; err.hidden = false; };
          const shared = [...el.querySelectorAll('input[name="vid-share"]:checked')].map((i) => i.value);
          if (!n || n < 1) return fail('Inserisci la durata del video in secondi.');
          if (vis === 'public' && n > 60) return fail(`I video pubblici durano al massimo 60 secondi (questo ne dura ${n}). Taglia la clip oppure scegli Amici o Privato.`);
          if (vis === 'public' && !el.querySelector('#vid-confirm').checked) return fail('Conferma che si tratta di un estratto breve per pubblicarlo.');
          if (vis === 'friends' && !shared.length) return fail('Scegli almeno un amico con cui condividerlo.');
          const id = 'mv' + Date.now().toString(36);
          S().myVideos.push({ id, event: el.querySelector('#vid-event').value, secs: n, vis, shared, views: 0, mine: true });
          if (blobUrl) LV.blobs[id] = blobUrl;
          save(); closeSheet();
          location.hash = '#videos';
          LV.view.videoTab = vis;
          LV.app.rerender();
          toast(vis === 'public' ? 'Video pubblicato.' : vis === 'friends' ? `Video condiviso con ${shared.length} ${shared.length === 1 ? 'amico' : 'amici'}.` : 'Video salvato nel tuo archivio privato.');
        });
      },
    });
  }

  function openNewPost() {
    const list = M.attended();
    sheet(`<h2 class="sheet-title">Nuovo post</h2>
      <form id="post-form" class="form">
        <label class="field"><span>Concerto</span><select id="post-event">${eventOptions(list)}</select></label>
        <label class="field"><span>Didascalia</span><textarea id="post-text" rows="3" maxlength="400" required placeholder="Racconta la serata…"></textarea></label>
        <fieldset class="field"><legend>Voto</legend>${starPicker(0)}</fieldset>
        <label class="field upload"><span>${ic('camera')} Foto</span><input id="post-photos" type="file" accept="image/*" multiple><div class="photo-preview" id="post-preview"></div></label>
        <button class="btn block grad">Pubblica</button>
      </form>`, {
      onMount: (el) => {
        bindStars(el); bindPhotos(el, '#post-photos', '#post-preview');
        el.querySelector('#post-form').addEventListener('submit', (ev) => {
          ev.preventDefault();
          const text = el.querySelector('#post-text').value.trim();
          if (!text) return;
          S().myPosts.unshift({
            id: 'mp' + Date.now().toString(36), kind: 'memory', user: 'me', mine: true,
            event: el.querySelector('#post-event').value, ts: new Date().toISOString(),
            photos: Math.max(1, el.querySelector('#post-photos').files.length),
            stars: Number(el.querySelector('.star-pick').dataset.value || 0), text, likes: 0, comments: 0, feeds: ['foryou', 'friends'],
          });
          save(); closeSheet();
          LV.view.homeTab = 'foryou';
          if (location.hash === '#home' || location.hash === '') LV.app.render(); else location.hash = '#home';
          toast('Post pubblicato nella timeline.');
        });
      },
    });
  }

  /* ---------- Notifiche e chat ---------- */
  LV.screens.notifications = () => ({
    tab: 'home',
    html: `<header class="topbar">${LV.ui.back()}<h1 class="title">Notifiche</h1><span class="icon-btn"></span></header>
      <ul class="list">${D.notifications.map((n) => `<li><a class="list-item" href="${n.href || '#notifications'}"><span class="li-icon">${ic(n.icon)}</span><span class="li-text"><span>${n.text}</span></span><small class="muted">${n.ago}</small></a></li>`).join('')}</ul>`,
  });

  LV.screens.inbox = () => {
    const chats = M.upcoming().filter((e) => D.chats[e.id] || S().chat[e.id] || S().going[e.id]);
    return {
      tab: 'home',
      html: `<header class="topbar">${LV.ui.back()}<h1 class="title">Chat degli eventi</h1><span class="icon-btn"></span></header>
        <p class="section-note">Ogni concerto ha la sua chat: organizzati per viaggi, parcheggi e incontri prima dello show.</p>
        <ul class="list">${chats.map((e) => {
          const a = M.artist(e.artist);
          const msgs = (D.chats[e.id] || []).concat(S().chat[e.id] || []);
          const last = msgs[msgs.length - 1];
          return `<li><a class="list-item" href="#event-${e.id}" data-tab="community">${artistAvatar(e.artist, 46)}
            <span class="li-text"><b>${esc(a.name)} · ${esc(M.venue(e.venue).city)}</b><small class="muted">${last ? `${esc(M.user(last.u).name)}: ${esc(last.t)}` : 'Nessun messaggio, scrivi tu il primo'}</small></span>
            <small class="pill">${e.online} online</small></a></li>`;
        }).join('')}</ul>`,
    };
  };

  /* ---------- Azioni ---------- */
  Object.assign(LV.actions, {
    'home-tab': (el) => { LV.view.homeTab = el.dataset.tab; LV.app.rerender(); },
    like: (el) => {
      const id = el.dataset.post, s = S();
      s.liked[id] = !s.liked[id]; if (!s.liked[id]) delete s.liked[id]; save();
      const p = postById(id);
      el.classList.toggle('on', !!s.liked[id]);
      el.setAttribute('aria-pressed', !!s.liked[id]);
      el.querySelector('span').textContent = compact(p.likes + (s.liked[id] ? 1 : 0));
    },
    save: (el) => {
      const id = el.dataset.post, s = S();
      s.saved[id] = !s.saved[id]; if (!s.saved[id]) delete s.saved[id]; save();
      el.classList.toggle('on', !!s.saved[id]);
      el.setAttribute('aria-pressed', !!s.saved[id]);
      toast(s.saved[id] ? 'Salvato nei preferiti' : 'Rimosso dai preferiti');
    },
    share: async () => {
      try { await navigator.clipboard.writeText(location.href); toast('Link copiato'); }
      catch { toast('Copia il link dalla barra degli indirizzi per condividerlo'); }
    },
    comments: (el) => openComments(el.dataset.post),
    'post-menu': (el) => openPostMenu(el.dataset.post),
    'hide-post': (el) => { S().hidden[el.dataset.post] = true; save(); closeSheet(); LV.app.rerender(); toast('Post nascosto'); },
    report: (el) => openReport(el.dataset.post, el.dataset.kind),
    story: (el) => openStory(el.dataset.user),
    clip: (el) => {
      const p = postById(el.dataset.post);
      toast(`Clip di ${secs(p.clip)} · nella versione finale parte il video`);
    },
    'recognize-post': (el) => {
      const p = postById(el.dataset.post), e = M.event(p.event), list = M.artist(e.artist).setlist;
      recognizeSheet(list[LV.art.hash(p.id) % list.length], e.artist, e.id);
    },
    'recognize-pick': () => openRecognizePicker(),
    'recognize-video': (el) => {
      const v = M.video(el.dataset.video), e = M.event(v.event);
      recognizeSheet(M.recognize(v), e.artist, e.id, v.id);
    },
    'add-to-playlist': (el) => {
      const e = M.event(el.dataset.event);
      toast(`<b>${esc(el.dataset.song)}</b> aggiunta a “${esc(M.artist(e.artist).name)} · ${esc(M.venue(e.venue).city)} ${LV.util.d(e.date).getFullYear()}”`);
    },
    create: () => openCreate(),
    'new-memory': () => openNewMemory(),
    'new-video': () => openNewVideo(),
    'new-post': () => openNewPost(),
  });
})();
