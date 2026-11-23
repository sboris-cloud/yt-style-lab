/* LiveVibe — grafica generata: icone, scene di concerto, ritratti, badge, logo.
   Le immagini sono SVG procedurali (nessuna foto esterna): ogni seme produce sempre la stessa scena. */
window.LV = window.LV || {};

LV.art = (() => {
  const cache = new Map();
  let uid = 0;

  function hash(s) {
    let h = 2166136261;
    for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rng(seed) {
    let a = seed;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const uri = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  const f1 = (n) => Math.round(n * 10) / 10;

  /* Scena di concerto: fasci di luce, palco, folla in controluce con telefoni accesi. */
  function scene(seed, hue = 280) {
    const key = `s|${seed}|${hue}`;
    if (cache.has(key)) return cache.get(key);
    const r = rng(hash(seed));
    const W = 400, H = 300;
    const h2 = (hue + (r() < 0.5 ? 45 : -55) + 360) % 360;
    let defs = `<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="hsl(${hue},55%,10%)"/><stop offset="1" stop-color="#040306"/></linearGradient>`
      + `<radialGradient id="hz" cx="50%" cy="66%" r="62%"><stop offset="0" stop-color="hsl(${hue},95%,60%)" stop-opacity=".8"/><stop offset=".45" stop-color="hsl(${h2},90%,45%)" stop-opacity=".28"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>`
      + `<radialGradient id="dt"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`
      + `<radialGradient id="ph"><stop offset="0" stop-color="#e8f1ff" stop-opacity=".9"/><stop offset="1" stop-color="#e8f1ff" stop-opacity="0"/></radialGradient>`;
    let body = `<rect width="${W}" height="${H}" fill="url(#bg)"/><rect width="${W}" height="${H}" fill="url(#hz)"/>`;

    // LED wall
    if (r() < 0.6) {
      const ww = 120 + r() * 90, wx = (W - ww) / 2;
      defs += `<linearGradient id="led" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${h2},95%,62%)"/><stop offset="1" stop-color="hsl(${hue},95%,55%)"/></linearGradient>`;
      body += `<rect x="${f1(wx)}" y="120" width="${f1(ww)}" height="74" rx="3" fill="url(#led)" opacity=".42"/>`;
    }
    // Fasci di luce
    const n = 5 + Math.floor(r() * 5);
    for (let i = 0; i < n; i++) {
      const col = r() < 0.15 ? '#ffffff' : `hsl(${i % 2 ? hue : h2},100%,${68 + r() * 12}%)`;
      const x0 = 30 + r() * 340, y0 = 8 + r() * 18;
      const x1 = x0 + (r() - 0.5) * 380, y1 = H, w = 18 + r() * 60;
      defs += `<linearGradient id="b${i}" gradientUnits="userSpaceOnUse" x1="${f1(x0)}" y1="${f1(y0)}" x2="${f1(x1)}" y2="${y1}"><stop offset="0" stop-color="${col}" stop-opacity=".85"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient>`;
      body += `<polygon points="${f1(x0 - 2)},${f1(y0)} ${f1(x0 + 2)},${f1(y0)} ${f1(x1 + w)},${y1} ${f1(x1 - w)},${y1}" fill="url(#b${i})" opacity="${f1(0.3 + r() * 0.35)}"/>`;
    }
    // Truss e fari
    body += `<rect x="0" y="14" width="${W}" height="3" fill="#000" opacity=".5"/>`;
    const lamps = 6 + Math.floor(r() * 6);
    for (let i = 0; i < lamps; i++) {
      const x = 20 + (i + 0.5) * (360 / lamps) + (r() - 0.5) * 10;
      body += `<circle cx="${f1(x)}" cy="16" r="${f1(5 + r() * 7)}" fill="url(#dt)" opacity="${f1(0.6 + r() * 0.4)}"/>`;
    }
    // Linea del palco
    body += `<rect x="40" y="203" width="320" height="3" fill="hsl(${h2},90%,72%)" opacity=".7"/>`;
    // Pulviscolo
    for (let i = 0; i < 26; i++) body += `<circle cx="${f1(r() * W)}" cy="${f1(r() * 210)}" r="${f1(r() * 1.4 + 0.3)}" fill="#fff" opacity="${f1(r() * 0.5)}"/>`;

    // Folla: due file per dare profondità
    const crowd = (baseY, scale, fill) => {
      let s = `<g fill="${fill}">`;
      let x = -12;
      while (x < W + 12) {
        x += (7 + r() * 9) * scale;
        const hy = baseY + r() * 16 * scale, hr = (6 + r() * 4) * scale;
        s += `<circle cx="${f1(x)}" cy="${f1(hy)}" r="${f1(hr)}"/>`;
        s += `<ellipse cx="${f1(x)}" cy="${f1(hy + hr + 9 * scale)}" rx="${f1(14 * scale)}" ry="${f1(9 * scale)}"/>`;
        if (r() < 0.2) {
          const tx = x + (r() - 0.5) * 22 * scale, ty = hy - (34 + r() * 22) * scale;
          s += `<line x1="${f1(x + 4 * scale)}" y1="${f1(hy + 8 * scale)}" x2="${f1(tx)}" y2="${f1(ty)}" stroke="${fill}" stroke-width="${f1(4.5 * scale)}" stroke-linecap="round"/>`;
          if (r() < 0.55) {
            s += `</g><circle cx="${f1(tx)}" cy="${f1(ty - 4)}" r="${f1(9 * scale)}" fill="url(#ph)"/><rect x="${f1(tx - 3 * scale)}" y="${f1(ty - 9 * scale)}" width="${f1(6 * scale)}" height="${f1(9 * scale)}" rx="1" fill="#eaf2ff" opacity=".95"/><g fill="${fill}">`;
          }
        }
      }
      s += `<rect x="0" y="${f1(baseY + 24 * scale)}" width="${W}" height="${H}"/></g>`;
      return s;
    };
    body += crowd(222, 0.75, '#0d0912');
    body += crowd(246, 1, '#040306');

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><defs>${defs}</defs>${body}</svg>`;
    const out = uri(svg);
    cache.set(key, out);
    return out;
  }

  /* Ritratto di artista: silhouette con luce di contorno. */
  function portrait(seed, hue = 280) {
    const key = `p|${seed}|${hue}`;
    if (cache.has(key)) return cache.get(key);
    const r = rng(hash(seed));
    const h2 = (hue + 40) % 360;
    const tilt = (r() - 0.5) * 10;
    const hair = r() < 0.5
      ? `<path d="M64 80c0-26 16-42 38-42s36 16 36 40c-6-8-14-14-26-16-14-2-28 4-48 18z"/>`
      : `<path d="M62 92c-4-34 14-56 40-56s42 20 38 54c-4-16-10-24-20-28-14 6-34 8-58 30z"/>`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs>`
      + `<radialGradient id="g" cx="${f1(40 + r() * 30)}%" cy="30%" r="80%"><stop offset="0" stop-color="hsl(${hue},85%,52%)"/><stop offset=".55" stop-color="hsl(${h2},70%,22%)"/><stop offset="1" stop-color="#07050b"/></radialGradient>`
      + `</defs><rect width="200" height="200" fill="url(#g)"/>`
      + `<g transform="rotate(${f1(tilt)} 100 120)" fill="#0a0710" stroke="hsl(${h2},100%,72%)" stroke-opacity=".55" stroke-width="2">`
      + `<path d="M24 210c0-48 32-74 76-74s76 26 76 74z"/><circle cx="100" cy="88" r="36"/>${hair}</g></svg>`;
    const out = uri(svg);
    cache.set(key, out);
    return out;
  }

  /* Icone a tratto (24×24). */
  const ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
    calendar: '<rect x="3" y="4.5" width="18" height="16" rx="2"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    map: '<path d="M9 4 3 6.5V20l6-2.5 6 2.5 6-2.5V4l-6 2.5z"/><path d="M9 4v13.5M15 6.5V20"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
    bell: '<path d="M6 16v-5a6 6 0 1 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    send: '<path d="M21 3 10 14"/><path d="m21 3-7 18-4-7-7-4z"/>',
    heart: '<path d="M12 20.5s-8-4.9-8-11A4.5 4.5 0 0 1 12 6.6a4.5 4.5 0 0 1 8 2.9c0 6.1-8 11-8 11z"/>',
    comment: '<path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.6L3 20.5l1.4-5.1A8.5 8.5 0 1 1 21 11.5z"/>',
    bookmark: '<path d="M6 3.5h12v17l-6-4-6 4z"/>',
    share: '<path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',
    more: '<circle cx="5" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.4" fill="currentColor" stroke="none"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    chev: '<path d="m9 5 7 7-7 7"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    play: '<path d="M7 4.5v15l13-7.5z" fill="currentColor" stroke="none"/>',
    pause: '<path d="M7 4.5h3.5v15H7zM13.5 4.5H17v15h-3.5z" fill="currentColor" stroke="none"/>',
    check: '<path d="m4.5 12.5 5 5 10-11"/>',
    music: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    pin: '<path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    ticket: '<path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4z"/><path d="M14.5 6.5v11" stroke-dasharray="2 2.2"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.3c2.1.7 3.5 2.8 3.5 5.7"/>',
    camera: '<path d="M4 7.5h3l2-2.5h6l2 2.5h3a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8.5a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/>',
    video: '<rect x="2.5" y="6" width="13" height="12" rx="2"/><path d="m15.5 10.5 6-3.5v10l-6-3.5z"/>',
    lock: '<rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5v-3a4 4 0 0 1 8 0v3"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/>',
    star: '<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>',
    trophy: '<path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4v1.5A3.5 3.5 0 0 0 7.5 11M17 6h3v1.5a3.5 3.5 0 0 1-3.5 3.5M12 14v3.5M9 20.5h6"/>',
    bag: '<path d="M5 7.5h14l-1 13H6z"/><path d="M9 10V6.5a3 3 0 0 1 6 0V10"/>',
    crown: '<path d="m3 8 4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20.5 20.5-4.5-4.5"/>',
    sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    wave: '<path d="M3 10v4M7 7v10M11 4v16M15 8v8M19 6v12"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    train: '<rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 11h14M8.5 21l2-4M15.5 21l-2-4"/>',
    bed: '<path d="M3 19V6M3 15h18v4M21 15v-3a3 3 0 0 0-3-3h-7v6"/><circle cx="7" cy="11" r="2"/>',
    shirt: '<path d="M8 3.5 3 6.5l2 4 2-1V21h10V9.5l2 1 2-4-5-3a4 4 0 0 1-8 0z"/>',
    gift: '<rect x="3.5" y="8" width="17" height="4" rx="1"/><path d="M5 12v8.5h14V12M12 8v12.5M12 8C10 4 6.5 4.5 7.5 7c.5 1 4.5 1 4.5 1zM12 8c2-4 5.5-3.5 4.5-1-.5 1-4.5 1-4.5 1z"/>',
    sparkle: '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5L5 20"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
    verified: '<path d="m12 2.5 2.4 1.8 3 .1.9 2.8 2.4 1.8-.9 2.9.9 2.9-2.4 1.8-.9 2.8-3 .1L12 21.5l-2.4-1.8-3-.1-.9-2.8-2.4-1.8.9-2.9-.9-2.9 2.4-1.8.9-2.8 3-.1z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
    history: '<path d="M3.5 12a8.5 8.5 0 1 0 2.5-6L3.5 8.5"/><path d="M3.5 4v4.5H8M12 7.5V12l3 2"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.5v.5"/>',
    car: '<path d="M5 16.5V12l2-5h10l2 5v4.5"/><path d="M3.5 12h17v4.5h-17z"/><circle cx="7.5" cy="16.5" r="1.5"/><circle cx="16.5" cy="16.5" r="1.5"/>',
    door: '<path d="M6 21V4h10v17M3 21h18M13 12.5v.5"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    thumb: '<path d="M7 11v9H4v-9zM7 11l4-8a2 2 0 0 1 2 2v4h6a2 2 0 0 1 2 2.3l-1.2 7A2 2 0 0 1 17.8 20H7"/>',
    cast: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
  };
  function icon(name, cls = '') {
    return `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ''}</svg>`;
  }

  /* Logo LiveVibe: segnaposto con onde sonore. */
  function logoMark(size = 32) {
    const id = 'lg' + (++uid);
    const left = [[4, 18], [10, 26], [16, 34], [22, 44], [28, 30], [34, 40]];
    const right = [[66, 40], [72, 30], [78, 44], [84, 34], [90, 26], [96, 18]];
    const bar = ([x, h], c) => `<rect x="${x - 1.4}" y="${36 - h / 2}" width="2.8" height="${h}" rx="1.4" fill="${c}"/>`;
    const lc = ['#FF9A1F', '#FF7A2B', '#FF5A3D', '#F63C58', '#F2306B', '#E62C7C'];
    const rc = ['#B42BD0', '#A52CD8', '#962DDE', '#8A2EE3', '#7E30E8', '#7431EC'];
    return `<svg class="logo-mark" width="${size * 1.4}" height="${size}" viewBox="0 0 100 72" aria-hidden="true"><defs>`
      + `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFA41F"/><stop offset=".5" stop-color="#FF5E3A"/><stop offset="1" stop-color="#9B1FC0"/></linearGradient></defs>`
      + left.map((b, i) => bar(b, lc[i])).join('') + right.map((b, i) => bar(b, rc[i])).join('')
      + `<path d="M50 6a22 22 0 0 1 22 22c0 14-13 23-22 40-9-17-22-26-22-40A22 22 0 0 1 50 6z" fill="url(#${id})"/>`
      + `<circle cx="50" cy="28" r="9" fill="#fff"/></svg>`;
  }

  /* Badge esagonale. */
  function badge(iconName, colors, earned) {
    const id = 'bd' + (++uid);
    const [a, b] = colors;
    const stroke = earned ? `url(#${id})` : 'var(--line-strong)';
    return `<svg class="badge-svg${earned ? '' : ' locked'}" viewBox="0 0 100 100" aria-hidden="true"><defs>`
      + `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`
      + `<radialGradient id="${id}g" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="${a}" stop-opacity="${earned ? 0.35 : 0}"/><stop offset="1" stop-color="${a}" stop-opacity="0"/></radialGradient></defs>`
      + `<polygon points="50,4 91,27 91,73 50,96 9,73 9,27" fill="var(--surface-2)" stroke="${stroke}" stroke-width="4"/>`
      + `<polygon points="50,14 82,32 82,68 50,86 18,68 18,32" fill="url(#${id}g)" stroke="${stroke}" stroke-width="1.2" opacity=".8"/>`
      + `<g transform="translate(29 29) scale(1.75)" fill="none" stroke="${earned ? `url(#${id})` : 'var(--muted-2)'}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ICONS[iconName] || ''}</g></svg>`;
  }

  /* Codice a barre del biglietto. */
  function barcode(code) {
    const r = rng(hash(code));
    let x = 0, bars = '';
    while (x < 300) {
      const w = 1 + Math.floor(r() * 4);
      if (r() > 0.4) bars += `<rect x="${x}" y="0" width="${w}" height="60"/>`;
      x += w + 1;
    }
    return `<svg class="barcode" viewBox="0 0 300 60" preserveAspectRatio="none" aria-label="Codice a barre ${code}"><g fill="currentColor">${bars}</g></svg>`;
  }

  return { scene, portrait, icon, logoMark, badge, barcode, hash, rng };
})();
