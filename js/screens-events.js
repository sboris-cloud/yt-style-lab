/* LiveVibe — eventi, pagina evento (diario, setlist, playlist, info, community), artista, mappa. */
(() => {
  const { esc, fmtDate, fmtShort, num, compact, euro, secs, d, daysBetween } = LV.util;
  const { avatar, artistAvatar, sceneImg, stars, verified, ic, toast, sheet, closeSheet, empty, back } = LV.ui;
  const D = LV.data, M = LV.m;
  const S = () => LV.store.s;
  const save = () => LV.store.save();
  LV.view = LV.view || {};

  const city = (e) => M.venue(e.venue).city;
  const dateBlock = (e) => {
    const dt = d(e.date);
    return `<span class="date-block"><b>${dt.getDate()}</b><small>${dt.toLocaleDateString('it-IT', { month: 'short' }).replace('.', '')}</small><small>${dt.getFullYear()}</small></span>`;
  };

  /* ---------- Lista eventi ---------- */
  function eventCard(e) {
    const a = M.artist(e.artist), v = M.venue(e.venue), going = !!S().going[e.id];
    return `<article class="event-card">
      <a class="ec-media" href="#event-${e.id}">${sceneImg(e.id, a.hue, '', a.name)}${dateBlock(e)}${e.festival ? '<span class="pill solid">Festival</span>' : ''}</a>
      <div class="ec-body">
        <a href="#event-${e.id}"><h3>${esc(a.name)}</h3><p class="muted">${esc(e.title)}</p></a>
        <p class="muted sm">${ic('pin')} ${esc(v.name)}, ${esc(v.city)}</p>
        <div class="row between">
          <span class="muted sm">${ic('users')} ${compact(e.fans + (going ? 1 : 0))} ci vanno</span>
          <button class="btn sm${going ? ' on' : ' ghost'}" data-act="going" data-event="${e.id}" aria-pressed="${going}">${going ? ic('check') + ' Ci vado' : 'Ci vado'}</button>
        </div>
      </div>
    </article>`;
  }

  LV.screens.events = () => {
    const tab = LV.view.eventsTab || 'next';
    const q = (LV.view.eventsQuery || '').toLowerCase();
    const tastes = S().tastes;
    const match = (e) => !q || [M.artist(e.artist).name, city(e), M.venue(e.venue).name, e.title].join(' ').toLowerCase().includes(q);
    let content;
    if (tab === 'next') {
      const list = M.upcoming().filter(match);
      const score = (e) => (tastes.artists.includes(e.artist) || S().followed[e.artist] ? 2 : 0) + (tastes.genres.includes(M.artist(e.artist).genre) ? 1 : 0);
      const forYou = list.filter((e) => score(e) > 0).sort((a, b) => score(b) - score(a) || a.date.localeCompare(b.date));
      const rest = list.filter((e) => !forYou.includes(e));
      content = list.length ? `
        ${forYou.length ? `<h2 class="section-title">Consigliati per te</h2><p class="section-note">In base ai tuoi gusti e agli artisti che segui.</p><div class="event-list">${forYou.map(eventCard).join('')}</div>` : ''}
        ${rest.length ? `<h2 class="section-title">Altri concerti</h2><div class="event-list">${rest.map(eventCard).join('')}</div>` : ''}`
        : empty('search', 'Nessun concerto trovato', 'Prova con un altro artista o un’altra città.');
    } else if (tab === 'mine') {
      const list = M.attended().filter(match).reverse();
      content = list.length ? `<ul class="list">${list.map((e) => histRow(e)).join('')}</ul>` : empty('ticket', 'Nessun concerto', 'Aggiungi il tuo primo concerto con il pulsante +.');
    } else {
      const list = M.events().filter((e) => !e.attended && M.isPast(e)).filter(match).sort((a, b) => b.date.localeCompare(a.date));
      content = `<p class="section-note">Concerti recenti raccontati dalla community.</p><ul class="list">${list.map((e) => histRow(e, true)).join('')}</ul>`;
    }
    return {
      tab: 'events',
      html: `<header class="topbar"><h1 class="title big">Eventi</h1><a class="icon-btn" href="#inbox" aria-label="Chat degli eventi">${ic('comment')}</a></header>
        <div class="pad"><label class="search">${ic('search')}<input id="event-search" type="search" placeholder="Artista, città o locale" value="${esc(LV.view.eventsQuery || '')}" aria-label="Cerca eventi"></label></div>
        <div class="tabs pad" role="tablist">
          ${[['next', 'Prossimi'], ['mine', 'I miei concerti'], ['community', 'Recenti']].map(([id, l]) => `<button role="tab" class="tab-btn${tab === id ? ' active' : ''}" aria-selected="${tab === id}" data-act="events-tab" data-tab="${id}">${l}</button>`).join('')}
        </div>
        <div class="pad">${content}</div>`,
      mount: (root) => {
        const inp = root.querySelector('#event-search');
        inp.addEventListener('input', () => {
          LV.view.eventsQuery = inp.value;
          const pos = inp.selectionStart;
          LV.app.rerender();
          const n = document.getElementById('event-search');
          n.focus(); n.setSelectionRange(pos, pos);
        });
      },
    };
  };

  function histRow(e, community = false) {
    const a = M.artist(e.artist), v = M.venue(e.venue);
    return `<li><a class="list-item" href="#event-${e.id}">
      <img class="thumb" src="${LV.art.scene(e.id, a.hue)}" alt="">
      <span class="li-text"><b>${esc(a.name)}</b><small class="muted">${esc(v.name)}, ${esc(v.city)}</small><small class="muted">${fmtShort(e.date)}${community ? ` · ${num(e.fans)} fan presenti` : ''}</small></span>
      ${ic('chev', 'muted')}</a></li>`;
  }
  LV.ui.histRow = histRow;

  /* ---------- Pagina evento ---------- */
  LV.screens.event = (id) => {
    const e = M.event(id);
    if (!e) return { tab: 'events', html: `<header class="topbar">${back('#events')}</header>${empty('calendar', 'Evento non trovato', 'Forse è stato rimosso.')}` };
    const a = M.artist(e.artist), v = M.venue(e.venue);
    const past = M.isPast(e), mine = past && e.attended;
    const tabs = mine ? [['diary', 'Diario'], ['setlist', 'Setlist'], ['playlist', 'Playlist'], ['info', 'Info']]
      : past ? [['fans', 'Ricordi dei fan'], ['setlist', 'Setlist'], ['playlist', 'Playlist'], ['info', 'Info']]
        : [['plan', 'Organizza'], ['community', 'Community'], ['setlist', 'Scaletta'], ['info', 'Info']];
    let tab = LV.view.eventTabFor === id || LV.view.eventTabForce ? LV.view.eventTab : null;
    LV.view.eventTabForce = false;
    if (tab === 'community' && past) tab = null;
    if (!tabs.some(([t]) => t === tab)) tab = tabs[0][0];
    LV.view.eventTab = tab;
    LV.view.eventTabFor = id;

    const body = { diary: tabDiary, setlist: tabSetlist, playlist: tabPlaylist, info: tabInfo, fans: tabFans, plan: tabPlan, community: tabCommunity }[tab](e);
    return {
      tab: 'events',
      html: `<div class="event-hero">
          ${sceneImg(e.id + 'hero', a.hue, '', `${a.name} a ${v.city}`)}
          <div class="hero-bar">${back(mine ? '#history' : '#events')}<span class="spacer"></span>
            <button class="icon-btn glass" data-act="share" aria-label="Condividi">${ic('share')}</button></div>
        </div>
        <div class="event-head">
          <a href="#artist-${e.artist}">${artistAvatar(e.artist, 64, true)}</a>
          <div class="eh-text">
            <h1><a href="#artist-${e.artist}">${esc(a.name)}</a> ${a.verified ? verified() : ''}</h1>
            <p>${esc(e.title)}</p>
            <p class="muted sm">${ic('pin')} ${esc(v.name)}, ${esc(v.city)}</p>
            <p class="muted sm">${ic('calendar')} ${fmtDate(e.date)}${e.time ? ` · ore ${e.time}` : ''}</p>
          </div>
        </div>
        ${e.festival && e.lineup ? `<p class="lineup pad"><span class="eyebrow">Line-up</span> ${e.lineup.map(esc).join(' · ')}</p>` : ''}
        <div class="tabs pad sticky-tabs" role="tablist">${tabs.map(([t, l]) => `<button role="tab" class="tab-btn${t === tab ? ' active' : ''}" aria-selected="${t === tab}" data-act="event-tab" data-tab="${t}">${l}</button>`).join('')}</div>
        <div class="pad tab-body">${body.html}</div>`,
      mount: (root) => body.mount && body.mount(root, e),
    };
  };

  /* Diario (solo concerti a cui eri) */
  function tabDiary(e) {
    const a = M.artist(e.artist);
    const r = M.review(e);
    const vids = M.videos().filter((v) => v.event === e.id);
    const nPhotos = e.photos || 0;
    const shown = Math.min(nPhotos, 5);
    const photos = Array.from({ length: shown }, (_, i) => `<div class="ph${i === 0 ? ' big' : ''}">${sceneImg(e.id + 'p' + i, a.hue + i * 12)}${i === shown - 1 && nPhotos > shown ? `<span class="more">+${nPhotos - shown}</span>` : ''}</div>`).join('');
    const withList = e.with || [];
    const setlistN = a.setlist.length;
    return {
      html: `
        ${nPhotos ? `<div class="photo-grid">${photos}</div>` : `<div class="empty-inline">${ic('camera')} Nessuna foto ancora. <button class="link" data-act="new-post">Aggiungine</button></div>`}
        ${vids.length ? `<h3 class="sub-title">I tuoi video <a class="link" href="#videos">Vedi tutti</a></h3>
          <div class="hscroll">${vids.map((v) => `<button class="vthumb sm" data-act="open-video" data-video="${v.id}">${sceneImg(v.id, a.hue)}<span class="dur">${secs(v.secs)}</span>${visIcon(v.vis)}</button>`).join('')}</div>` : ''}
        <section class="card review">
          <div class="row between"><h3>La mia recensione</h3><button class="link" data-act="edit-review" data-event="${e.id}">${r ? 'Modifica' : 'Scrivi'}</button></div>
          ${r ? `${stars(r.stars)}<p>${esc(r.text || '')}</p>` : '<p class="muted">Ancora nessuna recensione. Fissala finché il ricordo è fresco.</p>'}
        </section>
        <div class="rows">
          <div class="info-row">${ic('users')}<span>Persone con cui eri</span><span class="avatars">${withList.slice(0, 3).map((u) => avatar(u, 26)).join('')}${withList.length > 3 ? `<i>+${withList.length - 3}</i>` : ''}${!withList.length ? '<small class="muted">Nessuno</small>' : ''}</span></div>
          <div class="info-row">${ic('pin')}<span>Posizione</span><small class="muted">${esc(e.seat || 'Non indicata')}</small></div>
          ${e.ticket ? `<button class="info-row" data-act="ticket" data-event="${e.id}">${ic('ticket')}<span>Biglietto</span><small class="muted">Vedi biglietto digitale</small>${ic('chev', 'muted')}</button>` : ''}
        </div>
        <section class="card recap">
          <span class="eyebrow">${ic('sparkle')} Pagina ricordo · creata automaticamente</span>
          <h3>${esc(a.name)} · ${esc(city(e))} ${d(e.date).getFullYear()}</h3>
          <div class="kpis">
            <div><b>${setlistN}</b><small>brani in scaletta</small></div>
            <div><b>${num(nPhotos)}</b><small>foto</small></div>
            <div><b>${vids.length}</b><small>video</small></div>
            <div><b>${num(M.km(e))}</b><small>km percorsi</small></div>
            <div><b>${String(e.hours || 2.5).replace('.', ',')} h</b><small>di musica live</small></div>
            <div><b>${num(e.fans)}</b><small>fan LiveVibe presenti</small></div>
          </div>
          <div class="row gap-8 wrap">
            <button class="btn sm" data-act="event-tab" data-tab="playlist">${ic('music')} Playlist</button>
            <button class="btn sm ghost" data-act="share">${ic('share')} Condividi il ricordo</button>
          </div>
        </section>`,
    };
  }

  const visIcon = (vis) => `<span class="vis">${ic(vis === 'public' ? 'globe' : vis === 'friends' ? 'users' : 'lock')}</span>`;
  LV.ui.visIcon = visIcon;

  /* Setlist */
  function tabSetlist(e) {
    const a = M.artist(e.artist);
    const past = M.isPast(e);
    const recognized = new Set(M.videos().filter((v) => v.event === e.id).map((v) => M.recognize(v)));
    return {
      html: `<p class="source">${ic('verified')} ${past ? 'Setlist ufficiale pubblicata dall’artista' : 'Scaletta probabile, basata sulle ultime date del tour'}</p>
        <ol class="setlist">${a.setlist.map((song, i) => `<li>
          <span class="num">${i + 1}</span>
          <span class="song"><b>${esc(song)}</b>${recognized.has(song) ? `<small class="ok">${ic('video')} Hai una clip</small>` : ''}</span>
          <button class="icon-btn sm" data-act="queue" data-song="${esc(song)}" data-artist="${e.artist}" aria-label="Metti in coda ${esc(song)}">${ic('plus')}</button>
        </li>`).join('')}</ol>`,
    };
  }

  /* Playlist: brani ufficiali, riconosciuti dai video */
  function tabPlaylist(e) {
    const a = M.artist(e.artist);
    const mine = e.attended;
    const recognized = new Set(M.videos().filter((v) => v.event === e.id).map((v) => M.recognize(v)));
    const name = `${a.name} · ${city(e)} ${d(e.date).getFullYear()}`;
    const exported = S().exported[e.id];
    return {
      html: `<div class="playlist-head">
          <div class="pl-cover lg">${sceneImg(e.id + 'pl', a.hue)}<span>${esc(name)}</span></div>
          <div><h3>${mine ? 'La mia scaletta' : 'La scaletta della serata'}</h3>
          <p class="muted sm">${mine ? `${recognized.size} brani riconosciuti dai tuoi video · ${a.setlist.length} in totale` : `${a.setlist.length} brani, versioni ufficiali`}</p></div>
        </div>
        <ol class="tracks">${a.setlist.map((song, i) => `<li>
          <img src="${LV.art.scene(e.id + song, a.hue + i * 15)}" alt="">
          <span class="song"><b>${i + 1}. ${esc(song)}</b><small class="muted">${esc(a.name)}</small></span>
          ${recognized.has(song) ? `<span class="check-dot" title="Riconosciuta da un tuo video">${ic('check')}</span>` : ''}
          <button class="icon-btn sm" data-act="queue" data-song="${esc(song)}" data-artist="${e.artist}" aria-label="Metti in coda ${esc(song)}">${ic('plus')}</button>
        </li>`).join('')}</ol>
        <div class="stack-8">
          <button class="btn block spotify" data-act="export" data-event="${e.id}" data-to="Spotify">${ic('music')} ${exported === 'Spotify' ? 'Salvata su Spotify' : 'Salva su Spotify'}</button>
          <button class="btn block ghost" data-act="export" data-event="${e.id}" data-to="Apple Music">${ic('music')} ${exported === 'Apple Music' ? 'Esportata su Apple Music' : 'Esporta su Apple Music'}</button>
        </div>
        <p class="fineprint">Le playlist usano solo le versioni ufficiali in streaming: l’audio registrato ai concerti non viene mai estratto né condiviso.</p>`,
    };
  }

  /* Info sul luogo: trasporti, parcheggi, ingressi, consigli della community */
  function tabInfo(e) {
    const v = M.venue(e.venue);
    const tips = v.tips.concat(S().tips[e.venue] || []);
    const votes = S().tipVotes;
    return {
      html: `<section class="card venue">
          <h3>${esc(v.name)}</h3><p class="muted sm">${esc(v.city)} · capienza ${num(v.cap)}</p>
          ${e.doors ? `<p class="muted sm">${ic('clock')} Apertura porte ${e.doors} · inizio ${e.time}</p>` : ''}
        </section>
        <div class="info-blocks">
          <div class="info-block">${ic('train')}<div><b>Come arrivare</b><p>${esc(v.transit)}</p></div></div>
          <div class="info-block">${ic('car')}<div><b>Parcheggi</b><p>${esc(v.parking)}</p></div></div>
          <div class="info-block">${ic('door')}<div><b>Ingressi</b><p>${esc(v.entrances)}</p></div></div>
        </div>
        <h3 class="sub-title">Consigli della community</h3>
        <ul class="tips">${tips.length ? tips.map((t, i) => { const key = `${e.venue}:${i}`; return `<li>${avatar(t.u, 30)}<div><b>${esc(M.user(t.u).name)}</b><p>${esc(t.t)}</p></div>
          <button class="vote${votes[key] ? ' on' : ''}" data-act="vote-tip" data-key="${key}" aria-pressed="${!!votes[key]}">${ic('thumb')} ${t.v + (votes[key] ? 1 : 0)}</button></li>`; }).join('')
          : '<li class="muted">Nessun consiglio ancora: sii il primo.</li>'}</ul>
        <form class="composer" id="tip-form"><input id="tip-input" type="text" maxlength="240" placeholder="Condividi un consiglio su questo luogo…" aria-label="Consiglio"><button class="icon-btn send-btn" aria-label="Pubblica consiglio">${ic('send')}</button></form>`,
      mount: (root, ev) => root.querySelector('#tip-form').addEventListener('submit', (x) => {
        x.preventDefault();
        const t = root.querySelector('#tip-input').value.trim();
        if (!t) return;
        (S().tips[ev.venue] = S().tips[ev.venue] || []).push({ u: 'me', t, v: 0 });
        save(); LV.app.rerender(); toast('Consiglio pubblicato. Grazie!');
      }),
    };
  }

  /* Ricordi dei fan (concerti a cui non eri) */
  function tabFans(e) {
    const a = M.artist(e.artist);
    const posts = D.posts.filter((p) => p.event === e.id && p.kind !== 'official');
    const grid = Array.from({ length: 9 }, (_, i) => `<div class="ph">${sceneImg(e.id + 'f' + i, a.hue + i * 10)}</div>`).join('');
    return {
      html: `<div class="kpis inline"><div><b>${num(e.fans)}</b><small>fan presenti</small></div><div><b>${String(e.rating).replace('.', ',')}</b><small>voto medio</small></div><div><b>${a.setlist.length}</b><small>brani</small></div></div>
        <h3 class="sub-title">Foto condivise</h3><div class="photo-grid nine">${grid}</div>
        ${posts.length ? `<h3 class="sub-title">Racconti</h3><div class="feed flush">${posts.map(LV.ui.postCard).join('')}</div>` : ''}
        <button class="btn block ghost" data-act="new-memory">${ic('plus')} C’eri anche tu? Aggiungilo al passaporto</button>`,
      mount: (root) => LV.ui.mountCarousels(root),
    };
  }

  /* Organizza (eventi futuri): conto alla rovescia, biglietti e servizi partner */
  function tabPlan(e) {
    const a = M.artist(e.artist), v = M.venue(e.venue);
    const days = daysBetween(LV.NOW, e.date);
    const going = !!S().going[e.id];
    const friends = Object.keys(D.users).filter((u) => (LV.art.hash(u + e.id) % 3) === 0);
    return {
      html: `<section class="countdown">
          <div><b>${days}</b><small>${days === 1 ? 'giorno' : 'giorni'} al concerto</small></div>
          <button class="btn${going ? ' on' : ' grad'}" data-act="going" data-event="${e.id}" aria-pressed="${going}">${going ? ic('check') + ' Ci vado' : 'Ci vado'}</button>
        </section>
        ${friends.length ? `<div class="info-row plain">${ic('users')}<span>${friends.map((u) => esc(M.user(u).name)).join(', ')} ci ${friends.length === 1 ? 'va' : 'vanno'}</span><span class="avatars">${friends.map((u) => avatar(u, 26)).join('')}</span></div>` : ''}
        <h3 class="sub-title">Prepara il viaggio <small class="muted">link partner</small></h3>
        <div class="partner-grid">
          <button class="partner" data-act="partner" data-label="Biglietti ufficiali">${ic('ticket')}<b>Biglietti</b><small>da ${euro(e.price)}</small></button>
          <button class="partner" data-act="partner" data-label="Hotel vicino a ${esc(v.name)}">${ic('bed')}<b>Hotel vicini</b><small>da ${euro(Math.round(e.price * 1.3))} a notte</small></button>
          <button class="partner" data-act="partner" data-label="Treni per ${esc(v.city)}">${ic('train')}<b>Treni</b><small>da Roma per ${esc(v.city)}</small></button>
          <button class="partner" data-act="partner" data-label="Merch ufficiale ${esc(a.name)}">${ic('shirt')}<b>Merch</b><small>ritiro al concerto</small></button>
        </div>
        <button class="info-row" data-act="event-tab" data-tab="community">${ic('comment')}<span>Chat dell’evento</span><small class="pill">${e.online} online</small>${ic('chev', 'muted')}</button>`,
    };
  }

  /* Community: chat, incontri tra fan */
  function tabCommunity(e) {
    const sub = LV.view.commTab || 'chat';
    const msgs = (D.chats[e.id] || []).concat(S().chat[e.id] || []);
    const meetups = (D.meetups[e.id] || []).concat(S().extraMeetups[e.id] || []);
    const members = Object.keys(D.users).slice(0, 4);
    const chatHtml = `<div class="chat" id="chat-log" aria-live="polite">
        ${msgs.length ? msgs.map(bubble).join('') : '<p class="muted center">Nessun messaggio. Rompi il ghiaccio!</p>'}
      </div>
      <form class="composer sticky-composer" id="chat-form"><input id="chat-input" type="text" maxlength="400" placeholder="Scrivi un messaggio…" autocomplete="off" aria-label="Messaggio"><button class="icon-btn send-btn" aria-label="Invia">${ic('send')}</button></form>`;
    const meetHtml = `<ul class="meetups">${meetups.map((m) => { const j = !!S().joined[m.id]; return `<li class="card">
        <div><b>${esc(m.title)}</b><p class="muted sm">${ic('pin')} ${esc(m.where)} · ${ic('clock')} ${esc(m.when)}</p><p class="muted sm">Organizza ${esc(M.user(m.host).name)} · ${m.people + (j ? 1 : 0)} partecipanti</p></div>
        <button class="btn sm${j ? ' on' : ' ghost'}" data-act="join" data-id="${m.id}" aria-pressed="${j}">${j ? ic('check') + ' Ci sono' : 'Partecipa'}</button></li>`; }).join('') || '<li class="muted">Nessun incontro ancora.</li>'}</ul>
      <button class="btn block ghost" data-act="new-meetup" data-event="${e.id}">${ic('plus')} Proponi un incontro</button>`;
    return {
      html: `<div class="comm-head"><span class="avatars">${members.map((u) => avatar(u, 26)).join('')}</span><small class="muted">${e.online} membri online · ${num(e.fans)} nel gruppo</small></div>
        <div class="seg-tabs" role="tablist">
          <button role="tab" class="${sub === 'chat' ? 'active' : ''}" aria-selected="${sub === 'chat'}" data-act="comm-tab" data-tab="chat">Chat</button>
          <button role="tab" class="${sub === 'meet' ? 'active' : ''}" aria-selected="${sub === 'meet'}" data-act="comm-tab" data-tab="meet">Incontri</button>
        </div>
        ${sub === 'chat' ? chatHtml : meetHtml}`,
      mount: (root, ev) => {
        const form = root.querySelector('#chat-form');
        if (!form) return;
        const log = root.querySelector('#chat-log');
        const scroller = document.getElementById('screen');
        const toBottom = (smooth = true) => scroller.scrollTo({ top: scroller.scrollHeight, behavior: smooth ? 'smooth' : 'auto' });
        toBottom(false);
        form.addEventListener('submit', (x) => {
          x.preventDefault();
          const inp = root.querySelector('#chat-input');
          const t = inp.value.trim();
          if (!t) return;
          const now = new Date();
          const at = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
          const list = (S().chat[ev.id] = S().chat[ev.id] || []);
          list.push({ u: 'me', t, at });
          S().sentMsgs++;
          save();
          if (log.querySelector('.center')) log.innerHTML = '';
          log.insertAdjacentHTML('beforeend', bubble({ u: 'me', t, at }));
          inp.value = '';
          toBottom();
          // Risposta simulata di un altro fan
          const replies = ['Ci sta! 🙌', 'Io ci sono, scrivimi quando arrivi', 'Grande, ci vediamo lì!', 'Qualcuno sa se si può entrare con la borraccia?', 'Che ansia, manca pochissimo 🔥'];
          const who = Object.keys(D.users)[(list.length + t.length) % 6];
          setTimeout(() => {
            if (!log.isConnected) return;
            log.insertAdjacentHTML('beforeend', `<div class="typing">${avatar(who, 22)}<span><i></i><i></i><i></i></span></div>`);
            toBottom();
            setTimeout(() => {
              if (!log.isConnected) return;
              log.querySelector('.typing')?.remove();
              const msg = { u: who, t: replies[list.length % replies.length], at };
              list.push(msg); save();
              log.insertAdjacentHTML('beforeend', bubble(msg));
              toBottom();
            }, 1400);
          }, 900);
        });
      },
    };
  }
  function bubble(m) {
    const me = m.u === 'me';
    return `<div class="msg${me ? ' me' : ''}">${me ? '' : avatar(m.u, 30)}<div class="bubble">${me ? '' : `<b>${esc(M.user(m.u).name)}</b>`}<p>${esc(m.t)}</p><small>${esc(m.at)}${me ? ' ✓✓' : ''}</small></div></div>`;
  }

  /* ---------- Pagina artista verificata ---------- */
  LV.screens.artist = (id) => {
    const a = M.artist(id);
    const followed = !!S().followed[id];
    const next = M.upcoming().filter((e) => e.artist === id);
    const seen = M.attended().filter((e) => e.artist === id);
    const posts = D.posts.filter((p) => p.kind === 'official' && p.artist === id);
    const merch = D.merch.filter((m) => m.artist === id);
    const lastPast = M.events().filter((e) => e.artist === id && M.isPast(e)).sort((x, y) => y.date.localeCompare(x.date))[0];
    return {
      tab: 'events',
      html: `<div class="artist-hero">${sceneImg(id + 'banner', a.hue)}<div class="hero-bar">${back('#events')}<span class="spacer"></span><button class="icon-btn glass" data-act="share" aria-label="Condividi">${ic('share')}</button></div></div>
        <div class="artist-head">
          ${artistAvatar(id, 84, true)}
          <div><h1>${esc(a.name)} ${verified()}</h1><p class="ok sm">${ic('verified')} Artista verificato</p><p class="muted sm">${esc(a.genre)}</p></div>
          <button class="btn sm${followed ? ' ghost' : ' grad'}" data-act="follow" data-artist="${id}" aria-pressed="${followed}">${followed ? 'Segui già' : 'Segui'}</button>
        </div>
        <div class="kpis inline pad"><div><b>${next.length}</b><small>Prossimi eventi</small></div><div><b>${compact(a.followers + (followed ? 1 : 0))}</b><small>Fan</small></div><div><b>${posts.length + 16}</b><small>Post</small></div></div>
        <p class="sample-note pad">Pagina di esempio: in produzione la gestiscono l’artista o il suo team.</p>
        ${posts.length ? `<h2 class="section-title pad">Annunci</h2><div class="feed">${posts.map(LV.ui.postCard).join('')}</div>` : ''}
        <h2 class="section-title pad">Prossimi eventi</h2>
        <div class="hscroll pad">${next.length ? next.map((e) => `<a class="mini-event" href="#event-${e.id}">${sceneImg(e.id, a.hue)}<span><b>${esc(city(e))}</b><small>${esc(M.venue(e.venue).name)}</small><small>${fmtShort(e.date)}</small></span></a>`).join('') : '<p class="muted">Nessuna data annunciata.</p>'}</div>
        ${lastPast ? `<h2 class="section-title pad">Ultima setlist ufficiale</h2><p class="section-note">${esc(city(lastPast))}, ${fmtDate(lastPast.date)}</p>
          <ol class="setlist pad">${a.setlist.slice(0, 6).map((s, i) => `<li><span class="num">${i + 1}</span><span class="song"><b>${esc(s)}</b></span><button class="icon-btn sm" data-act="queue" data-song="${esc(s)}" data-artist="${id}" aria-label="Metti in coda ${esc(s)}">${ic('plus')}</button></li>`).join('')}</ol>
          <a class="link pad" href="#event-${lastPast.id}" data-tab="setlist">Setlist completa</a>` : ''}
        ${merch.length ? `<h2 class="section-title pad">Merch ufficiale</h2><div class="merch-grid pad">${merch.map(merchCard).join('')}</div>` : ''}
        ${seen.length ? `<h2 class="section-title pad">L’hai visto dal vivo ${seen.length} ${seen.length === 1 ? 'volta' : 'volte'}</h2><ul class="list pad">${seen.map((e) => histRow(e)).join('')}</ul>` : ''}`,
      mount: (root) => LV.ui.mountCarousels(root),
    };
  };
  function merchCard(m) {
    const a = M.artist(m.artist);
    return `<article class="merch"><div class="merch-img" style="--h:${a.hue}">${ic('shirt')}</div><b>${esc(m.name)}</b><small class="muted">${esc(a.name)}</small>
      <div class="row between"><span>${euro(m.price)}</span><button class="btn xs" data-act="partner" data-label="Store ufficiale ${esc(a.name)}">Acquista</button></div></article>`;
  }
  LV.ui.merchCard = merchCard;

  /* ---------- Mappa ---------- */
  LV.screens.map = () => {
    const I = LV.ITALY;
    const filter = LV.view.mapFilter || 'all';
    const cities = M.byCity(filter);
    const list = Object.values(cities);
    let sel = LV.view.mapCity;
    if (!cities[sel]) sel = cities.Roma ? 'Roma' : (list.find((c) => !c.abroad) || list[0] || {}).city;
    LV.view.mapCity = sel;
    const max = Math.max(1, ...list.map((c) => c.events.length));
    const markers = list.filter((c) => I.cities[c.city]).map((c) => {
      const [x, y] = I.cities[c.city];
      const n = c.events.length, r = 9 + (n / max) * 9;
      return `<g class="marker${c.city === sel ? ' sel' : ''}" data-act="map-city" data-city="${esc(c.city)}" tabindex="0" role="button" aria-label="${esc(c.city)}: ${n} concerti">
        <circle class="halo" cx="${x}" cy="${y}" r="${r + 7}"/><circle class="dot" cx="${x}" cy="${y}" r="${r}"/>
        <text x="${x}" y="${y + 4}">${n}</text></g>`;
    }).join('');
    const abroad = list.filter((c) => c.abroad);
    const c = cities[sel];
    let card = '';
    if (c) {
      const last = c.events[0], a = M.artist(last.artist);
      const fans = c.events.reduce((s, e) => s + (e.fans || 0), 0);
      const rated = c.events.filter((e) => e.rating);
      const avg = rated.length ? rated.reduce((s, e) => s + e.rating, 0) / rated.length : 0;
      card = `<section class="map-card">
        <div class="row between"><div><h2>${esc(c.city)}</h2>
          <p class="muted sm">${filter === 'next' ? 'Prossimo concerto' : 'Ultimo concerto'}: <b>${esc(a.name)}</b> · ${num(last.fans)} ${filter === 'next' ? 'ci vanno' : 'fan presenti'}</p></div>
          <span class="pin-badge">${ic('pin')}</span></div>
        <div class="hscroll strip">${c.events.slice(0, 6).map((e) => `<a href="#event-${e.id}">${sceneImg(e.id, M.artist(e.artist).hue, '', M.artist(e.artist).name)}</a>`).join('')}</div>
        <div class="kpis inline small"><div><b>${c.events.length}</b><small>concerti</small></div><div><b>${compact(fans)}</b><small>fan</small></div>${avg ? `<div><b>${avg.toFixed(1).replace('.', ',')}</b><small>voto medio</small></div>` : ''}</div>
        <h3 class="sub-title">Storico eventi</h3>
        <ul class="list">${c.events.map((e) => histRow(e, !e.attended)).join('')}</ul>
      </section>`;
    }
    return {
      tab: 'map',
      html: `<header class="topbar"><h1 class="title big">Mappa</h1></header>
        <div class="chips pad">${[['all', 'Tutti i concerti'], ['mine', 'I miei'], ['next', 'Prossimi']].map(([id, l]) => `<button class="chip${filter === id ? ' on' : ''}" data-act="map-filter" data-filter="${id}" aria-pressed="${filter === id}">${l}</button>`).join('')}</div>
        <div class="map-wrap">
          <svg class="italy" viewBox="0 0 ${I.w} ${I.h}" role="img" aria-label="Mappa dei concerti in Italia">
            <defs><radialGradient id="mapglow" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="var(--brand-2)" stop-opacity=".18"/><stop offset="1" stop-color="var(--brand-2)" stop-opacity="0"/></radialGradient></defs>
            <rect width="${I.w}" height="${I.h}" fill="url(#mapglow)"/>
            <path class="land" d="${I.d}"/>
            ${markers}
          </svg>
          ${abroad.length ? `<div class="abroad">${abroad.map((x) => `<button class="chip${x.city === sel ? ' on' : ''}" data-act="map-city" data-city="${esc(x.city)}">${ic('globe')} ${esc(x.city)} · ${x.events.length}</button>`).join('')}</div>` : ''}
        </div>
        <div class="pad">${card || empty('map', 'Nessun concerto', 'Non ci sono concerti per questo filtro.')}</div>`,
      mount: (root) => root.querySelectorAll('.marker').forEach((m) => m.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); m.dispatchEvent(new MouseEvent('click', { bubbles: true })); } })),
    };
  };

  /* ---------- Sheet: biglietto, recensione, nuovo incontro ---------- */
  function openTicket(e) {
    const a = M.artist(e.artist), v = M.venue(e.venue);
    sheet(`<div class="ticket">
        <div class="ticket-top">${sceneImg(e.id + 'tk', a.hue)}<div><span class="eyebrow">Biglietto digitale</span><h2>${esc(a.name)}</h2><p>${esc(e.title)}</p></div></div>
        <div class="ticket-grid">
          <div><small>Luogo</small><b>${esc(v.name)}</b></div><div><small>Data</small><b>${fmtShort(e.date)}</b></div>
          <div class="wide"><small>Posto</small><b>${esc(e.seat || 'Posto unico')}</b></div>
        </div>
        <div class="ticket-code">${LV.art.barcode(e.ticket)}<small>${esc(e.ticket)}</small></div>
      </div>
      <p class="fineprint">Copia d’archivio conservata nel diario. Per l’ingresso vale il biglietto del circuito ufficiale.</p>`);
  }
  function openReview(e) {
    const r = M.review(e) || { stars: 0, text: '' };
    sheet(`<h2 class="sheet-title">La tua recensione</h2>
      <form id="review-form" class="form">
        <div class="star-wrap">${LV.ui.starPicker(r.stars)}</div>
        <label class="field"><span>Com’è stato?</span><textarea id="review-text" rows="4" maxlength="500">${esc(r.text || '')}</textarea></label>
        <button class="btn block grad">Salva</button>
      </form>`, {
      onMount: (el) => {
        el.querySelector('.star-pick').dataset.value = r.stars;
        LV.ui.bindStars(el);
        el.querySelector('#review-form').addEventListener('submit', (x) => {
          x.preventDefault();
          const st = Number(el.querySelector('.star-pick').dataset.value || 0);
          if (!st) { toast('Scegli da 1 a 5 stelle'); return; }
          S().reviews[e.id] = { stars: st, text: el.querySelector('#review-text').value.trim() };
          save(); closeSheet(); LV.app.rerender(); toast('Recensione salvata');
        });
      },
    });
  }
  function openNewMeetup(e) {
    sheet(`<h2 class="sheet-title">Proponi un incontro</h2>
      <form id="meet-form" class="form">
        <label class="field"><span>Cosa proponi</span><input id="meet-title" type="text" required maxlength="60" placeholder="Es. Pizza prima del concerto"></label>
        <div class="field-row">
          <label class="field"><span>Dove</span><input id="meet-where" type="text" required maxlength="60" placeholder="Luogo d’incontro"></label>
          <label class="field"><span>Ora</span><input id="meet-time" type="time" required value="18:00"></label>
        </div>
        <button class="btn block grad">Pubblica nella community</button>
      </form>`, {
      onMount: (el) => el.querySelector('#meet-form').addEventListener('submit', (x) => {
        x.preventDefault();
        const id = 'mx' + Date.now().toString(36);
        const day = d(e.date).toLocaleDateString('it-IT', { day: 'numeric', month: 'short' }).replace('.', '');
        (S().extraMeetups[e.id] = S().extraMeetups[e.id] || []).push({
          id, title: el.querySelector('#meet-title').value.trim(), where: el.querySelector('#meet-where').value.trim(),
          when: `${day} · ${el.querySelector('#meet-time').value}`, host: 'me', people: 0,
        });
        S().joined[id] = true;
        save(); closeSheet(); LV.app.rerender(); toast('Incontro pubblicato');
      }),
    });
  }

  /* ---------- Azioni ---------- */
  Object.assign(LV.actions, {
    'events-tab': (el) => { LV.view.eventsTab = el.dataset.tab; LV.app.rerender(); },
    'event-tab': (el) => { LV.view.eventTab = el.dataset.tab; LV.app.rerender(); document.querySelector('.sticky-tabs')?.scrollIntoView({ block: 'start' }); },
    'comm-tab': (el) => { LV.view.commTab = el.dataset.tab; LV.app.rerender(); },
    going: (el) => {
      const id = el.dataset.event, s = S();
      s.going[id] = !s.going[id]; if (!s.going[id]) delete s.going[id];
      save(); LV.app.rerender();
      toast(s.going[id] ? 'Aggiunto ai tuoi prossimi concerti. Ti avvisiamo quando si apre la chat.' : 'Rimosso dai tuoi prossimi concerti');
    },
    follow: (el) => {
      const id = el.dataset.artist, s = S();
      s.followed[id] = !s.followed[id]; if (!s.followed[id]) delete s.followed[id];
      save(); LV.app.rerender();
      toast(s.followed[id] ? `Segui ${esc(M.artist(id).name)}: riceverai nuove date e annunci` : `Non segui più ${esc(M.artist(id).name)}`);
    },
    join: (el) => {
      const id = el.dataset.id, s = S();
      s.joined[id] = !s.joined[id]; if (!s.joined[id]) delete s.joined[id];
      save(); LV.app.rerender();
    },
    'vote-tip': (el) => {
      const k = el.dataset.key, s = S();
      s.tipVotes[k] = !s.tipVotes[k]; if (!s.tipVotes[k]) delete s.tipVotes[k];
      save(); LV.app.rerender();
    },
    export: (el) => {
      const e = M.event(el.dataset.event), to = el.dataset.to;
      if (to === 'Spotify' && !S().spotify) { toast('Collega Spotify dalle impostazioni'); return; }
      S().exported[e.id] = to; save(); LV.app.rerender();
      toast(`Playlist “${esc(M.artist(e.artist).name)} · ${esc(city(e))} ${d(e.date).getFullYear()}” creata su ${to}`);
    },
    ticket: (el) => openTicket(M.event(el.dataset.event)),
    'edit-review': (el) => openReview(M.event(el.dataset.event)),
    'new-meetup': (el) => openNewMeetup(M.event(el.dataset.event)),
    'map-filter': (el) => { LV.view.mapFilter = el.dataset.filter; LV.app.rerender(); },
    'map-city': (el) => { LV.view.mapCity = el.dataset.city; LV.app.rerender(); },
  });
})();
