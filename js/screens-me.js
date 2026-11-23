/* LiveVibe — profilo/passaporto, storia, badge, video, playlist, store e contest, premium, account, onboarding. */
(() => {
  const { esc, fmtDate, fmtShort, num, compact, euro, secs, d } = LV.util;
  const { avatar, artistAvatar, sceneImg, ic, toast, sheet, closeSheet, empty, back } = LV.ui;
  const D = LV.data, M = LV.m, A = LV.art;
  const S = () => LV.store.s;
  const save = () => LV.store.save();
  LV.view = LV.view || {};

  /* ---------- Profilo / Passaporto ---------- */
  LV.screens.profile = () => {
    const st = M.stats();
    const badges = M.badges();
    const earned = badges.filter((b) => b.earned);
    const fav = Object.entries(st.byArtist).sort((a, b) => b[1] - a[1]).map(([id]) => id);
    S().tastes.artists.forEach((id) => { if (!fav.includes(id)) fav.push(id); });
    const firstByCity = {};
    M.attended().forEach((e) => { const c = M.venue(e.venue).city; if (!firstByCity[c]) firstByCity[c] = e; });
    const stampColors = ['var(--brand-1)', 'var(--brand-2)', 'var(--brand-3)', 'var(--ok)'];
    const going = M.upcoming().filter((e) => S().going[e.id]);
    const me = D.me;
    return {
      tab: 'profile',
      html: `<header class="topbar"><button class="icon-btn" data-act="share" aria-label="Condividi profilo">${ic('share')}</button>
          <h1 class="title">${esc(me.handle)}</h1><a class="icon-btn" href="#account" aria-label="Impostazioni">${ic('gear')}</a></header>
        <div class="profile-head">
          <span class="big-avatar">${avatar('me', 92, true)}${S().premium ? `<i class="crown">${ic('crown')}</i>` : ''}</span>
          <h2>Passaporto dei concerti</h2>
          <p class="muted sm">${esc(me.name)} · ${esc(me.city)} · in giro dal ${st.since}</p>
        </div>
        <div class="stat-grid pad">
          <div><b>${st.concerts}</b><small>Concerti</small></div>
          <div><b>${st.artists}</b><small>Artisti</small></div>
          <div><b>${st.festivals}</b><small>Festival</small></div>
          <div><b>${st.cities}</b><small>Città</small></div>
        </div>

        <h3 class="sub-title pad">Timbri</h3>
        <div class="hscroll pad stamps">${Object.entries(firstByCity).map(([c, e], i) => {
          const rot = (A.hash(c) % 24) - 12;
          return `<a class="stamp" href="#event-${e.id}" style="--rot:${rot}deg;--c:${stampColors[i % 4]}"><small>LiveVibe</small><b>${esc(c)}</b><small>${d(e.date).getFullYear()}</small></a>`;
        }).join('')}</div>

        <div class="row between pad"><h3 class="sub-title">Artisti preferiti</h3><a class="link" href="#history">Vedi tutti</a></div>
        <div class="hscroll pad fav">${fav.slice(0, 8).map((id) => `<a href="#artist-${id}">${artistAvatar(id, 64, true)}<small>${esc(M.artist(id).name)}</small></a>`).join('')}</div>

        <h3 class="sub-title pad">Le mie statistiche</h3>
        <ul class="stat-list pad">
          <li>${ic('map')}<span>Distanza percorsa</span><b>${num(st.km)} km</b></li>
          <li>${ic('clock')}<span>Ore di musica live</span><b>${num(Math.round(st.hours))} h</b></li>
          <li>${ic('camera')}<span>Foto scattate</span><b>${num(st.photos)}</b></li>
          <li>${ic('video')}<span>Video registrati</span><b>${num(st.videos)}</b></li>
          ${st.topArtist ? `<li>${ic('heart')}<span>Artista più visto</span><b>${esc(M.artist(st.topArtist).name)} ×${st.topArtistN}</b></li>` : ''}
          ${st.topVenue ? `<li>${ic('pin')}<span>Luogo del cuore</span><b>${esc(M.venue(st.topVenue).name)}</b></li>` : ''}
        </ul>

        <div class="row between pad"><h3 class="sub-title">Badge <small class="muted">${earned.length} su ${badges.length}</small></h3><a class="link" href="#badges">Vedi tutti</a></div>
        <div class="hscroll pad badge-row">${badges.slice().sort((a, b) => b.earned - a.earned).slice(0, 6).map((b) => `<a href="#badges" class="badge-mini" title="${esc(b.name)}">${A.badge(b.icon, b.c, b.earned)}</a>`).join('')}</div>

        ${going.length ? `<h3 class="sub-title pad">Prossimi concerti</h3><ul class="list pad">${going.map((e) => LV.ui.histRow(e)).join('')}</ul>` : ''}

        <ul class="menu-list pad">
          <li><a class="menu-item" href="#history">${ic('history')}<span><b>La mia storia</b><small>Tutti i concerti, anno per anno</small></span>${ic('chev', 'muted')}</a></li>
          <li><a class="menu-item" href="#videos">${ic('video')}<span><b>I miei video</b><small>Privati, amici e pubblici</small></span>${ic('chev', 'muted')}</a></li>
          <li><a class="menu-item" href="#playlists">${ic('music')}<span><b>Playlist dei concerti</b><small>Le scalette in versione ufficiale</small></span>${ic('chev', 'muted')}</a></li>
          <li><a class="menu-item" href="#store">${ic('gift')}<span><b>Store e contest</b><small>Merch ufficiale e premi per i fan</small></span>${ic('chev', 'muted')}</a></li>
          <li><a class="menu-item" href="#premium">${ic('crown')}<span><b>${S().premium ? 'Sei Premium' : 'Passa a Premium'}</b><small>Spazio illimitato e video 4K</small></span>${ic('chev', 'muted')}</a></li>
        </ul>`,
    };
  };

  /* ---------- La mia storia (My Concert History) ---------- */
  LV.screens.history = () => {
    const st = M.stats();
    const byYear = {};
    M.attended().forEach((e) => { (byYear[d(e.date).getFullYear()] = byYear[d(e.date).getFullYear()] || []).push(e); });
    const years = Object.keys(byYear).sort((a, b) => b - a);
    return {
      tab: 'profile',
      html: `<header class="topbar">${back('#profile')}<h1 class="title">La mia storia</h1><button class="icon-btn" data-act="share" aria-label="Condividi la storia">${ic('share')}</button></header>
        <p class="history-sum pad">Dal <b>${st.since}</b> · <b>${st.concerts}</b> concerti · <b>${st.cities}</b> città · <b>${num(st.km)}</b> km</p>
        <div class="timeline pad">${years.map((y) => `<section class="year">
          <h2><span>${y}</span><small>${byYear[y].length} ${byYear[y].length === 1 ? 'concerto' : 'concerti'}</small></h2>
          ${byYear[y].slice().reverse().map((e) => { const a = M.artist(e.artist), v = M.venue(e.venue); return `<a class="tl-item" href="#event-${e.id}">
            <img src="${A.scene(e.id, a.hue)}" alt="">
            <span><b>${esc(a.name)}</b>${e.festival ? `<small class="pill">${esc(e.title)}</small>` : ''}<small class="muted">${esc(v.name)}, ${esc(v.city)}</small><small class="muted">${fmtShort(e.date)}</small></span></a>`; }).join('')}
        </section>`).join('')}</div>
        <div class="pad"><button class="btn block ghost" data-act="new-memory">${ic('plus')} Aggiungi un concerto passato</button></div>`,
    };
  };

  /* ---------- Badge ---------- */
  LV.screens.badges = () => {
    const list = M.badges();
    return {
      tab: 'profile',
      html: `<header class="topbar">${back('#profile')}<h1 class="title">I miei badge</h1><span class="icon-btn"></span></header>
        <p class="section-note">${list.filter((b) => b.earned).length} sbloccati su ${list.length}. Si aggiornano da soli quando aggiungi concerti, recensioni e messaggi.</p>
        <div class="badge-grid pad">${list.map((b) => `<button class="badge-cell" data-act="badge" data-id="${b.id}">
          ${A.badge(b.icon, b.c, b.earned)}<b>${esc(b.name)}</b>
          ${b.earned ? `<small class="ok">${esc(b.note)}</small>` : `<span class="progress" aria-hidden="true"><i style="width:${b.pct}%"></i></span><small class="muted">${esc(b.note)}</small>`}
        </button>`).join('')}</div>`,
    };
  };

  /* ---------- I miei video ---------- */
  LV.screens.videos = () => {
    const tab = LV.view.videoTab || 'private';
    const all = M.videos();
    const list = all.filter((v) => v.vis === tab);
    const used = M.storageGB(), total = S().premium ? null : 50;
    const labels = { private: 'Privati', friends: 'Amici', public: 'Pubblici' };
    const notes = {
      private: 'Solo tu li vedi. Il tuo archivio personale, senza limiti di durata.',
      friends: 'Condivisi solo con le persone che hai scelto.',
      public: 'Visibili a tutti. Massimo 60 secondi, niente concerti completi: i titolari dei diritti possono chiederne la rimozione.',
    };
    return {
      tab: 'profile',
      html: `<header class="topbar">${back('#profile')}<h1 class="title">I miei video</h1><button class="icon-btn" data-act="new-video" aria-label="Carica video">${ic('upload')}</button></header>
        <div class="tabs pad" role="tablist">${Object.entries(labels).map(([id, l]) => `<button role="tab" class="tab-btn${tab === id ? ' active' : ''}" aria-selected="${tab === id}" data-act="video-tab" data-tab="${id}">${l} <small>${all.filter((v) => v.vis === id).length}</small></button>`).join('')}</div>
        <p class="section-note">${notes[tab]}</p>
        <div class="video-grid pad">${list.length ? list.map((v) => { const e = M.event(v.event), a = M.artist(e.artist); return `
          <button class="vthumb" data-act="open-video" data-video="${v.id}" aria-label="${esc(a.name)}, ${secs(v.secs)}">${sceneImg(v.id, a.hue)}<span class="dur">${secs(v.secs)}</span>${v.vis === 'public' ? `<span class="views">${ic('play')} ${compact(v.views || 0)}</span>` : ''}</button>`; }).join('') : `<p class="muted">Nessun video ${labels[tab].toLowerCase()}.</p>`}</div>
        <section class="storage pad">
          <div class="row between"><span>Spazio utilizzato</span>${total ? `<a class="link" href="#premium">Aumenta</a>` : '<span class="ok sm">Premium · illimitato</span>'}</div>
          <b>${used.toFixed(1).replace('.', ',')} GB${total ? ` / ${total} GB` : ''}</b>
          ${total ? `<span class="progress"><i style="width:${Math.min(100, (used / total) * 100)}%"></i></span>` : ''}
        </section>`,
    };
  };

  function openVideo(id) {
    const v = M.video(id), e = M.event(v.event), a = M.artist(e.artist);
    const blob = LV.blobs[id];
    const song = v.song || null;
    sheet(`<div class="video-view">
        ${blob ? `<video src="${blob}" controls playsinline></video>` : `<div class="vv-media">${sceneImg(v.id, a.hue)}<span class="play-over static">${ic('play')}</span><span class="dur">${secs(v.secs)}</span></div>`}
        <div class="vv-meta"><a href="#event-${e.id}"><b>${esc(a.name)}</b></a><span class="muted sm">${esc(M.venue(e.venue).name)} · ${fmtShort(e.date)}</span>
          ${song ? `<span class="pill">${ic('music')} ${esc(song)}</span>` : ''}</div>
        <fieldset class="field"><legend>Chi può vederlo</legend>
          <div class="segmented" role="radiogroup">${[['private', 'lock', 'Privato'], ['friends', 'users', 'Amici'], ['public', 'globe', 'Pubblico']].map(([val, i, l]) => `<label><input type="radio" name="vv-vis" value="${val}"${v.vis === val ? ' checked' : ''}><span>${ic(i)} ${l}</span></label>`).join('')}</div>
        </fieldset>
        <p class="form-error" id="vv-error" role="alert" hidden></p>
        ${v.vis === 'friends' && v.shared ? `<p class="muted sm">${ic('users')} Condiviso con ${v.shared.map((u) => esc(M.user(u).name)).join(', ')}</p>` : ''}
        ${v.vis === 'public' ? `<p class="muted sm">${ic('play')} ${num(v.views || 0)} visualizzazioni · le richieste di rimozione dei titolari dei diritti sono gestite entro 24 ore</p>` : ''}
        <div class="stack-8">
          <button class="btn block" data-act="recognize-video" data-video="${v.id}">${ic('wave')} ${song ? 'Aggiungi il brano a Spotify' : 'Che canzone è?'}</button>
          <button class="btn block ghost danger" id="vv-delete">${ic('trash')} Elimina video</button>
        </div>
      </div>`, {
      onMount: (el) => {
        el.querySelectorAll('input[name="vv-vis"]').forEach((r) => r.addEventListener('change', () => {
          const vis = r.value, err = el.querySelector('#vv-error');
          if (vis === 'public' && v.secs > 60) {
            err.textContent = `Questo video dura ${secs(v.secs)}: per renderlo pubblico deve durare al massimo 60 secondi.`;
            err.hidden = false;
            el.querySelector(`input[value="${v.vis}"]`).checked = true;
            return;
          }
          if (vis === 'friends' && !(v.shared && v.shared.length)) S().videoEdits[id] = Object.assign({}, S().videoEdits[id], { shared: ['giulia', 'luca'] });
          S().videoEdits[id] = Object.assign({}, S().videoEdits[id], { vis });
          save(); closeSheet(); LV.view.videoTab = vis; LV.app.rerender();
          toast(vis === 'public' ? 'Ora il video è pubblico' : vis === 'friends' ? 'Ora il video è visibile agli amici scelti' : 'Ora il video è privato');
        }));
        const del = el.querySelector('#vv-delete');
        del.addEventListener('click', () => {
          if (!del.dataset.armed) { del.dataset.armed = '1'; del.innerHTML = `${ic('trash')} Tocca di nuovo per eliminare`; return; }
          if (v.mine) S().myVideos = S().myVideos.filter((x) => x.id !== id); else S().deletedVideos[id] = true;
          save(); closeSheet(); LV.app.rerender(); toast('Video eliminato');
        });
      },
    });
  }

  /* ---------- Playlist dei concerti ---------- */
  LV.screens.playlists = () => {
    const list = M.attended().slice().reverse();
    return {
      tab: 'profile',
      html: `<header class="topbar">${back('#profile')}<h1 class="title">Playlist dei concerti</h1><span class="icon-btn"></span></header>
        <p class="section-note">Ogni concerto diventa una playlist con le versioni ufficiali dei brani in scaletta. I segni di spunta indicano i brani riconosciuti dai tuoi video.</p>
        <ul class="list pad">${list.map((e) => {
          const a = M.artist(e.artist);
          const rec = new Set(M.videos().filter((v) => v.event === e.id).map((v) => M.recognize(v))).size;
          const ex = S().exported[e.id];
          return `<li class="pl-row"><a class="list-item" href="#event-${e.id}" data-tab="playlist">
            <span class="pl-cover sm">${sceneImg(e.id + 'pl', a.hue)}</span>
            <span class="li-text"><b>${esc(a.name)} · ${esc(M.venue(e.venue).city)} ${d(e.date).getFullYear()}</b><small class="muted">${a.setlist.length} brani${rec ? ` · ${rec} dai tuoi video` : ''}${ex ? ` · su ${ex}` : ''}</small></span></a>
            <button class="icon-btn" data-act="queue" data-song="${esc(a.setlist[0])}" data-artist="${e.artist}" aria-label="Ascolta">${ic('play')}</button></li>`;
        }).join('')}</ul>`,
    };
  };

  /* ---------- Store e contest ---------- */
  LV.screens.store = () => {
    const tab = LV.view.storeTab || 'contest';
    const html = tab === 'merch'
      ? `<p class="section-note">Merch ufficiale degli artisti che segui, venduto dagli store partner.</p><div class="merch-grid pad">${D.merch.map(LV.ui.merchCard).join('')}</div>`
      : `<p class="section-note">Partecipa con le tue clip e foto: i premi li mettono in palio artisti e organizzatori.</p>
        <div class="contest-list pad">${D.contests.map((k) => { const inn = S().contests[k.id]; const days = LV.util.daysBetween(LV.NOW, k.until); return `<article class="contest">
          <div class="contest-media">${sceneImg(k.id, k.hue)}<span class="pill solid">${ic('clock')} ${days} giorni</span></div>
          <div class="contest-body"><h3>${esc(k.title)}</h3><p>${ic('gift')} ${esc(k.prize)}</p>
          <div class="row between"><small class="muted">${num(k.entries + (inn ? 1 : 0))} partecipanti · fino al ${fmtDate(k.until, { day: 'numeric', month: 'short' })}</small>
          <button class="btn sm${inn ? ' on' : ' grad'}" data-act="contest" data-id="${k.id}" aria-pressed="${!!inn}">${inn ? ic('check') + ' Partecipi' : 'Partecipa'}</button></div>
          ${inn && inn !== true ? `<small class="ok">Con la tua clip: ${esc(inn)}</small>` : ''}</div></article>`; }).join('')}</div>`;
    return {
      tab: 'profile',
      html: `<header class="topbar">${back('#profile')}<h1 class="title">Store e contest</h1><span class="icon-btn"></span></header>
        <div class="tabs pad" role="tablist">${[['contest', 'Contest'], ['merch', 'Merch']].map(([id, l]) => `<button role="tab" class="tab-btn${tab === id ? ' active' : ''}" aria-selected="${tab === id}" data-act="store-tab" data-tab="${id}">${l}</button>`).join('')}</div>
        ${html}`,
    };
  };

  function enterContest(id) {
    const k = D.contests.find((x) => x.id === id);
    if (S().contests[id]) { delete S().contests[id]; save(); LV.app.rerender(); toast('Partecipazione ritirata'); return; }
    if (!k.needsClip) { S().contests[id] = true; save(); LV.app.rerender(); toast('Sei in gara. In bocca al lupo!'); return; }
    const clips = M.videos().filter((v) => v.vis === 'public');
    sheet(`<h2 class="sheet-title">${esc(k.title)}</h2><p class="muted">Scegli una delle tue clip pubbliche (massimo 60 secondi).</p>
      ${clips.length ? `<div class="video-grid compact">${clips.map((v) => { const e = M.event(v.event), a = M.artist(e.artist); return `<button class="vthumb" data-act="contest-clip" data-id="${id}" data-video="${v.id}">${sceneImg(v.id, a.hue)}<span class="dur">${secs(v.secs)}</span><small>${esc(a.name)}</small></button>`; }).join('')}</div>`
        : `<p>Non hai ancora clip pubbliche.</p><button class="btn block" data-act="new-video">${ic('upload')} Carica una clip</button>`}`);
  }

  /* ---------- Premium ---------- */
  LV.screens.premium = () => {
    const s = S(), plan = s.plan;
    const feats = ['Spazio cloud illimitato', 'Video in alta qualità (4K)', 'Statistiche avanzate e “Anno in musica”', 'Backup automatico di foto e video', 'Accesso anticipato alle nuove funzioni', 'Nessuna pubblicità'];
    return {
      tab: 'profile',
      html: `<header class="topbar">${back('#profile')}<h1 class="title">Premium</h1><span class="icon-btn"></span></header>
        <div class="premium pad">
          <span class="crown-big">${ic('crown')}</span>
          <h2>LiveVibe Premium</h2>
          <p class="muted">Il tuo archivio di concerti, senza limiti.</p>
          <ul class="feat">${feats.map((f) => `<li>${ic('check')} ${f}</li>`).join('')}</ul>
          ${s.premium ? `<div class="card center"><b>Sei Premium</b><p class="muted sm">Piano ${plan === 'year' ? 'annuale' : 'mensile'} attivo (demo)</p><button class="btn ghost sm" data-act="premium-off">Annulla abbonamento</button></div>`
            : `<div class="plans" role="radiogroup" aria-label="Piano">
              <button class="plan${plan === 'month' ? ' on' : ''}" role="radio" aria-checked="${plan === 'month'}" data-act="plan" data-plan="month"><b>${euro(4.99)}</b><small>al mese</small></button>
              <button class="plan${plan === 'year' ? ' on' : ''}" role="radio" aria-checked="${plan === 'year'}" data-act="plan" data-plan="year"><b>${euro(49.99)}</b><small>all’anno</small><span class="pill ok">Risparmi 17%</span></button>
            </div>
            <button class="btn block grad lg" data-act="premium-on">Inizia ora</button>
            <p class="fineprint">Prototipo: nessun pagamento reale viene effettuato.</p>`}
        </div>`,
    };
  };

  /* ---------- Account e impostazioni ---------- */
  LV.screens.account = () => {
    const s = S(), p = s.prefs;
    const toggle = (key, label, sub) => `<label class="toggle-row"><span><b>${label}</b><small class="muted">${sub}</small></span><input type="checkbox" class="switch" data-pref="${key}"${p[key] ? ' checked' : ''}></label>`;
    return {
      tab: 'profile',
      html: `<header class="topbar">${back('#profile')}<h1 class="title">Account</h1><span class="icon-btn"></span></header>
        <div class="pad stack-16">
          <section class="card"><h3>Gusti musicali</h3>
            <div class="chips">${s.tastes.genres.map((g) => `<span class="chip on">${esc(g)}</span>`).join('') || '<span class="muted sm">Nessun genere scelto</span>'}</div>
            <div class="chips">${s.tastes.artists.map((a) => `<span class="chip">${esc(M.artist(a).name)}</span>`).join('')}</div>
            <button class="btn sm ghost" data-act="edit-tastes">${ic('edit')} Modifica</button></section>
          <section class="card"><h3>Privacy</h3>
            <p class="muted sm">Visibilità predefinita dei nuovi video</p>
            <div class="segmented" role="radiogroup">${[['private', 'lock', 'Privato'], ['friends', 'users', 'Amici'], ['public', 'globe', 'Pubblico']].map(([v, i, l]) => `<label><input type="radio" name="def-vis" value="${v}"${p.defaultVis === v ? ' checked' : ''}><span>${ic(i)} ${l}</span></label>`).join('')}</div></section>
          <section class="card"><h3>Notifiche</h3>
            ${toggle('notifChat', 'Chat degli eventi', 'Messaggi nei concerti a cui vai')}
            ${toggle('notifDates', 'Nuove date', 'Quando un artista che segui annuncia un concerto')}
            ${toggle('notifMemories', 'Ricordi', '“Un anno fa eri a…”')}</section>
          <section class="card"><h3>Musica collegata</h3>
            <label class="toggle-row"><span><b>Spotify</b><small class="muted">Coda e playlist dei concerti</small></span><input type="checkbox" class="switch" data-link="spotify"${s.spotify ? ' checked' : ''}></label>
            <label class="toggle-row"><span><b>Apple Music</b><small class="muted">Esporta le playlist</small></span><input type="checkbox" class="switch" data-link="apple"${s.apple ? ' checked' : ''}></label></section>
          <section class="card"><h3>Linee guida dei contenuti</h3>
            <p class="muted sm">Video pubblici fino a 60 secondi, niente concerti completi, rimozione su richiesta dei titolari dei diritti. L’audio dei concerti non viene mai estratto: riconosciamo i brani e rimandiamo alle versioni ufficiali.</p></section>
          <a class="menu-item card" href="#premium">${ic('crown')}<span><b>Abbonamento</b><small>${s.premium ? 'Premium attivo' : 'Piano gratuito · 50 GB'}</small></span>${ic('chev', 'muted')}</a>
          <button class="btn block ghost" data-act="replay-onboarding">${ic('refresh')} Rivedi l’onboarding</button>
          <button class="btn block ghost danger" id="reset-demo">${ic('trash')} Ripristina i dati della demo</button>
        </div>`,
      mount: (root) => {
        root.querySelectorAll('[data-pref]').forEach((c) => c.addEventListener('change', () => { S().prefs[c.dataset.pref] = c.checked; save(); }));
        root.querySelectorAll('[data-link]').forEach((c) => c.addEventListener('change', () => {
          S()[c.dataset.link] = c.checked; save();
          toast(`${c.dataset.link === 'spotify' ? 'Spotify' : 'Apple Music'} ${c.checked ? 'collegato' : 'scollegato'}`);
        }));
        root.querySelectorAll('input[name="def-vis"]').forEach((r) => r.addEventListener('change', () => { S().prefs.defaultVis = r.value; save(); toast('Preferenza salvata'); }));
        const reset = root.querySelector('#reset-demo');
        reset.addEventListener('click', () => {
          if (!reset.dataset.armed) { reset.dataset.armed = '1'; reset.innerHTML = `${ic('trash')} Tocca di nuovo per confermare`; return; }
          LV.store.reset(); LV.view.homeTab = 'foryou'; location.hash = '#home'; LV.app.render(); toast('Dati della demo ripristinati');
        });
      },
    };
  };

  /* ---------- Onboarding ---------- */
  const ob = { step: 0, genres: [], artists: [] };
  LV.screens.onboarding = () => {
    const step = ob.step;
    let html;
    if (step === 0) {
      html = `<div class="splash">
        <img class="scene" src="${A.scene('splash-crowd', 280)}" alt="">
        <div class="splash-inner">
          <div class="splash-logo">${A.logoMark(64)}<h1 class="wordmark xl">LiveVibe</h1></div>
          <p class="tagline">Ogni concerto.<br><span>Un ricordo per sempre.</span></p>
          <div class="stack-8 w-100">
            <button class="btn block grad lg" data-act="ob-next">Inizia il viaggio</button>
            <button class="btn block text" data-act="ob-skip">Ho già un account</button>
          </div>
          <p class="fineprint">Prototipo con dati dimostrativi</p>
        </div></div>`;
    } else if (step === 1) {
      html = `<div class="ob">
        <div class="ob-steps"><i class="on"></i><i></i><i></i></div>
        <h1>Che musica ascolti?</h1><p class="muted">Scegli almeno un genere: ti consigliamo concerti e community giuste per te.</p>
        <div class="chips big">${D.genres.map((g) => `<button class="chip${ob.genres.includes(g) ? ' on' : ''}" data-act="ob-genre" data-g="${esc(g)}" aria-pressed="${ob.genres.includes(g)}">${esc(g)}</button>`).join('')}</div>
        <div class="ob-foot"><button class="btn block grad" data-act="ob-next"${ob.genres.length ? '' : ' disabled'}>Continua</button></div></div>`;
    } else if (step === 2) {
      const ids = Object.keys(D.artists).sort((a, b) => (ob.genres.includes(D.artists[b].genre) ? 1 : 0) - (ob.genres.includes(D.artists[a].genre) ? 1 : 0));
      html = `<div class="ob">
        <div class="ob-steps"><i class="on"></i><i class="on"></i><i></i></div>
        <h1>I tuoi artisti</h1><p class="muted">Seguili per ricevere nuove date, setlist e annunci ufficiali.</p>
        <div class="artist-pick">${ids.map((id) => `<button class="ap${ob.artists.includes(id) ? ' on' : ''}" data-act="ob-artist" data-a="${id}" aria-pressed="${ob.artists.includes(id)}">${artistAvatar(id, 72)}<span>${esc(D.artists[id].name)}</span><i>${ic('check')}</i></button>`).join('')}</div>
        <div class="ob-foot"><button class="btn block grad" data-act="ob-next">${ob.artists.length ? `Segui ${ob.artists.length} artist${ob.artists.length === 1 ? 'a' : 'i'}` : 'Salta'}</button></div></div>`;
    } else {
      html = `<div class="ob">
        <div class="ob-steps"><i class="on"></i><i class="on"></i><i class="on"></i></div>
        <h1>Collega la tua musica</h1><p class="muted">Così le scalette dei concerti diventano playlist con le versioni ufficiali.</p>
        <div class="stack-8">
          <label class="toggle-row card"><span><b>Spotify</b><small class="muted">Metti in coda i brani dei concerti</small></span><input type="checkbox" class="switch" id="ob-spotify" checked></label>
          <label class="toggle-row card"><span><b>Apple Music</b><small class="muted">Esporta le playlist</small></span><input type="checkbox" class="switch" id="ob-apple"></label>
        </div>
        <div class="card"><b>${ic('lock')} I tuoi video restano tuoi</b><p class="muted sm">Di base ogni video è privato. Decidi tu cosa condividere con gli amici o pubblicare.</p></div>
        <div class="ob-foot"><button class="btn block grad" data-act="ob-done">Entra in LiveVibe</button></div></div>`;
    }
    return { chrome: 'none', html };
  };

  function finishOnboarding(spotify = true, apple = false) {
    const s = S();
    s.onboarded = true;
    s.tastes = { genres: ob.genres.slice(), artists: ob.artists.slice() };
    ob.artists.forEach((a) => { s.followed[a] = true; });
    s.spotify = spotify; s.apple = apple;
    save();
    ob.step = 0;
    location.hash = '#home';
    LV.app.render();
  }

  /* ---------- Azioni ---------- */
  Object.assign(LV.actions, {
    'video-tab': (el) => { LV.view.videoTab = el.dataset.tab; LV.app.rerender(); },
    'open-video': (el) => openVideo(el.dataset.video),
    'store-tab': (el) => { LV.view.storeTab = el.dataset.tab; LV.app.rerender(); },
    contest: (el) => enterContest(el.dataset.id),
    'contest-clip': (el) => {
      const v = M.video(el.dataset.video);
      S().contests[el.dataset.id] = `${M.artist(M.event(v.event).artist).name} · ${secs(v.secs)}`;
      save(); closeSheet(); LV.app.rerender(); toast('Clip inviata al contest. In bocca al lupo!');
    },
    badge: (el) => {
      const b = M.badges().find((x) => x.id === el.dataset.id);
      sheet(`<div class="badge-detail">${A.badge(b.icon, b.c, b.earned)}<h2>${esc(b.name)}</h2><p class="muted">${esc(b.desc)}</p>
        ${b.earned ? `<span class="pill ok">${ic('check')} ${esc(b.note)}</span>` : `<span class="progress lg"><i style="width:${b.pct}%"></i></span><p class="muted sm">${esc(b.note)} · ${b.pct}%</p>`}</div>`);
    },
    plan: (el) => { S().plan = el.dataset.plan; save(); LV.app.rerender(); },
    'premium-on': () => { S().premium = true; save(); LV.app.rerender(); toast('Benvenuto in Premium (demo, nessun addebito)'); },
    'premium-off': () => { S().premium = false; save(); LV.app.rerender(); toast('Abbonamento annullato'); },
    'edit-tastes': () => {
      ob.genres = S().tastes.genres.slice(); ob.artists = S().tastes.artists.slice(); ob.step = 1;
      S().onboarded = false; save(); LV.app.render();
    },
    'replay-onboarding': () => { ob.step = 0; ob.genres = S().tastes.genres.slice(); ob.artists = S().tastes.artists.slice(); S().onboarded = false; save(); LV.app.render(); },
    'ob-next': () => { ob.step++; LV.app.render(); },
    'ob-skip': () => { ob.genres = ['Pop', 'Rock italiano']; ob.artists = []; finishOnboarding(); },
    'ob-genre': (el) => { const g = el.dataset.g; ob.genres = ob.genres.includes(g) ? ob.genres.filter((x) => x !== g) : ob.genres.concat(g); LV.app.rerender(); },
    'ob-artist': (el) => { const a = el.dataset.a; ob.artists = ob.artists.includes(a) ? ob.artists.filter((x) => x !== a) : ob.artists.concat(a); LV.app.rerender(); },
    'ob-done': () => finishOnboarding(document.getElementById('ob-spotify').checked, document.getElementById('ob-apple').checked),
  });
})();
