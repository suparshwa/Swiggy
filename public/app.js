'use strict';
(() => {
  const { campuses, plans, places: DEMO } = window.DATA;
  const $ = (id) => document.getElementById(id);
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rs = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
  const hhmm = (m) => `${((Math.floor(m / 60) + 11) % 12) + 1}:${String(m % 60).padStart(2, '0')}`;
  const clock = (m) => `${hhmm(m)} ${m >= 720 ? 'PM' : 'AM'}`;
  const END = 18 * 60, START = 15 * 60;
  // Opened by double-clicking index.html instead of Start_Prototype.bat: the Swiggy login needs the localhost address.
  const AS_FILE = location.protocol === 'file:', HOME = AS_FILE ? 'http://localhost:4173' : '';

  // ---------- icons ----------
  const P = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>', back: '<path d="m15 5-7 7 7 7"/>', pin: '<path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    plug: '<path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4"/>', wifi: '<path d="M3 9a14 14 0 0 1 18 0M6 12.5a9 9 0 0 1 12 0M9 16a4.5 4.5 0 0 1 6 0"/><circle cx="12" cy="19.5" r=".8" fill="currentColor"/>', noise: '<path d="M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 0 1 0 6"/>',
    walk: '<circle cx="13" cy="4.5" r="1.8"/><path d="m9 21 3-6-2-3 1-5 4 3h3M12 15l3 2 1 4M11 7 7 9v3"/>', check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>', users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 5a3.5 3.5 0 0 1 0 6.5M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/>',
    star: '<path d="m12 3 2.7 5.8 6.3.7-4.7 4.3 1.3 6.2L12 16.8 6.4 20l1.3-6.2L3 9.5l6.3-.7z"/>', bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>', ticket: '<path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v3a2 2 0 0 0 0 4v1a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-1a2 2 0 0 0 0-4z"/>', rupee: '<path d="M7 4h10M7 8.5h10M7 4c7 0 7 9 0 9l7 7"/>', down: '<path d="m6 9 6 6 6-6"/>', food: '<path d="M4 11h16a8 8 0 0 1-16 0zM8 4v3M12 3v4M16 4v3M9 21h6"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', store: '<path d="M4 10v10h16V10M3 10l2-6h14l2 6a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0zM10 20v-5h4v5"/>',
  };
  const ic = (n, s = 18, c = 'currentColor', fill = 'none') => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="${fill}" stroke="${c}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;
  // A drawn cafe table, so demo places do not need photos of real restaurants.
  const scene = (h) => `<svg viewBox="0 0 320 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="320" height="170" fill="hsl(${h} 62% 90%)"/><rect x="26" y="18" width="84" height="62" rx="5" fill="hsl(${h} 45% 97%)"/><path d="M68 18v62M26 49h84" stroke="hsl(${h} 30% 78%)" stroke-width="3"/><path d="M214 0v30" stroke="#3a3a3a" stroke-width="3"/><path d="M190 50a24 24 0 0 1 48 0z" fill="hsl(${h} 70% 48%)"/><circle cx="214" cy="53" r="6" fill="#fff6cf"/><rect y="128" width="320" height="42" fill="hsl(${h} 35% 78%)"/><rect x="58" y="112" width="204" height="11" rx="5" fill="#7c4a2d"/><path d="M84 123v47M236 123v47" stroke="#5c351f" stroke-width="8"/><rect x="128" y="76" width="62" height="36" rx="4" fill="#2b2b2b"/><rect x="132" y="80" width="54" height="28" rx="2" fill="#ffb27a"/><rect x="118" y="109" width="82" height="4" rx="2" fill="#555"/><path d="M216 94h20v11a8 8 0 0 1-8 8h-4a8 8 0 0 1-8-8z" fill="#fff"/><path d="M236 97c8 0 8 9 0 9" fill="none" stroke="#fff" stroke-width="3"/><rect x="80" y="104" width="30" height="8" rx="2" fill="#fd5d04"/><rect x="84" y="97" width="24" height="7" rx="2" fill="#1b7f45"/></svg>`;
  const heroArt = '<svg viewBox="0 0 356 128" aria-hidden="true"><rect y="94" width="356" height="34" fill="#c93f00"/><rect x="34" y="76" width="288" height="13" rx="6" fill="#fff"/><path d="M66 89v39M290 89v39" stroke="#ffe1cf" stroke-width="9"/><rect x="142" y="34" width="72" height="42" rx="5" fill="#1c1c1c"/><rect x="147" y="39" width="62" height="32" rx="2" fill="#ffd9c2"/><rect x="130" y="72" width="96" height="5" rx="2" fill="#444"/><path d="M248 52h24v13a10 10 0 0 1-10 10h-4a10 10 0 0 1-10-10z" fill="#ffe1cf"/><path d="M272 56c10 0 10 11 0 11" fill="none" stroke="#ffe1cf" stroke-width="3"/><rect x="72" y="66" width="44" height="10" rx="2" fill="#ffe1cf"/><rect x="78" y="57" width="36" height="9" rx="2" fill="#1c1c1c"/></svg>';

  // ---------- state ----------
  const fresh = () => ({
    view: 'student', tab: 'find', screen: 'home', now: 14 * 60 + 30, campus: 0,
    text: '3 of us, 3 PM today, plug points, under ₹200', ask: null, results: [], places: JSON.parse(JSON.stringify(DEMO)), live: false,
    place: null, plan: null, item: 0, time: START, people: 3, bookings: [], quiet: { from: START, to: END }, rating: { plugs: 0, wifi: 0, noise: 0 }, log: [], problem: '', busy: false,
  });
  let S = fresh(), connected = false, demo = false; // demo: use demo places even when connected
  const log = (text, tool, live = false) => { S.log.unshift({ text, tool, live }); drawBehind(); };
  const current = () => S.bookings[S.bookings.length - 1];
  const tablesFor = (n) => Math.ceil(n / 4);
  const free = (p) => Math.max(0, p.offered - p.taken);

  // ---------- 1. read the request ----------
  const WORDS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8 };
  function read(text) {
    const t = text.toLowerCase().replace(/\b(one|two|three|four|five|six|seven|eight)\b/g, (w) => WORDS[w]);
    const a = { people: 1, time: START, day: /tomorrow/.test(t) ? 'Tomorrow' : 'Today', budget: null, needs: [], moved: false };
    const who = t.match(/(\d+)\s*(?:of us|people|persons|friends|students|members)/) || t.match(/(?:for|group of|we are)\s*(\d+)(?!\s*(?:pm|am|:|hour|hr))/);
    if (who) { a.people = Math.min(8, Math.max(1, +who[1])); a.big = +who[1] > 8; } else if (/\b(we|us|our|group|team)\b/.test(t)) a.people = 3;
    const range = t.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\s*(?:to|till|until|-)\s*\d{1,2}(?::\d{2})?\s*(am|pm)/);
    const when = (range && [range[0], range[1], range[2], range[3] || range[4]]) || t.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)/) || t.match(/\bat\s+(\d{1,2})(?::(\d{2}))?/);
    if (when) {
      let m = (+when[1] % 12) * 60 + (+when[2] || 0); if (when[3] !== 'am') m += 720;
      a.time = Math.min(17 * 60, Math.max(START, Math.round(m / 30) * 30)); a.moved = a.time !== m;
    }
    const money = t.match(/(?:under|below|within|max|up ?to|less than|₹|rs\.?)\s*(?:₹|rs\.?)?\s*(\d{2,4})/); if (money) a.budget = +money[1];
    if (/plug|charg|socket|laptop/.test(t)) a.needs.push('plugs');
    if (/wi-?fi|internet|call|meeting|online/.test(t)) a.needs.push('wifi');
    if (/quiet|silent|calm|focus|peace/.test(t)) a.needs.push('quiet');
    return a;
  }
  const NEED = { plugs: ['plug', 'Plug points'], wifi: ['wifi', 'Good Wi-Fi'], quiet: ['noise', 'Quiet place'] };

  // ---------- 2. rank the places ----------
  function rank(list, a) {
    const clip = (n) => Math.max(1, Math.min(5, n));
    return list.map((p) => {
      const cheapest = Math.min(...p.plans.map((k) => plans[k].price)), known = p.plugs != null;
      const part = {
        distance: clip(5 - (p.walk - 6) * 0.25),
        price: p.costN ? clip(5 - (p.costN - 400) / 250) : a.budget && cheapest > a.budget ? 1 : cheapest <= 149 ? 5 : 4,
        power: known ? (clip(p.plugs * 0.75) + clip(p.wifi / 9)) / 2 : 2.5,
        rating: clip(p.rating || 3),
        quiet: { Quiet: 5, Moderate: 3, Lively: 1.5 }[p.noise] || 2.5,
      };
      // Same base weights as the deck. What the student asks for gets extra weight.
      const w = { distance: 30, price: 25, power: 25, rating: 20, quiet: 0 };
      if (a.needs.includes('plugs')) w.power += 10; if (a.needs.includes('wifi')) w.power += 10; if (a.needs.includes('quiet')) w.quiet += 25;
      const sum = Object.values(w).reduce((x, y) => x + y), score = Object.keys(w).reduce((s, k) => s + part[k] * w[k], 0) / sum;
      const why = [];
      why.push([p.walk <= 18 ? 1 : 0, p.walk <= 25 ? `${p.walk} minute walk from campus` : `${p.dist} km from campus, a short auto ride`]);
      if (known) {
        if (a.needs.includes('plugs') || !a.needs.length) why.push([p.plugs >= tablesFor(a.people) * 3 ? 1 : 0, `${p.plugs} plug ${p.plugs === 1 ? 'point' : 'points'}, checked by students`]);
        if (a.needs.includes('wifi')) why.push([p.wifi >= 20 ? 1 : 0, `Wi-Fi speed is ${p.wifi} Mbps`]);
        if (a.needs.includes('quiet')) why.push([p.noise === 'Quiet' ? 1 : 0, `${p.noise} in the afternoon`]);
      } else why.push([0, 'Plugs and Wi-Fi not checked by students yet']);
      why.push(a.budget ? [cheapest <= a.budget ? 1 : 0, cheapest <= a.budget ? `${p.liveId ? 'Our proposed price fits' : 'Fits'} your ₹${a.budget} budget` : `Above your ₹${a.budget} budget`] : [1, `Starts at ₹${cheapest}, taxes included`]);
      return { p, score: Math.round(score * 100) / 100, why, full: free(p) < tablesFor(a.people) };
    }).sort((x, y) => (x.full - y.full) || (y.score - x.score));
  }

  async function post(path, body) {
    const r = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const j = await r.json(); if (!r.ok) throw new Error(j.error || 'Something went wrong.'); return j;
  }
  const place0 = (r, i) => {
    const km = parseFloat(String(r.distance || '').replace(/[^\d.]/g, '')); const metres = /\d\s*m\b/i.test(r.distance || '');
    const dist = isNaN(km) ? 9 : metres ? km / 1000 : km, costN = +String(r.costForTwo || '').replace(/[^\d]/g, '');
    return { dist, costN, id: 'live-' + r.id, liveId: r.id, name: r.name, kind: (r.cuisine || []).slice(0, 2).join(', ') || 'Restaurant', area: r.locality || r.area || 'Powai', walk: Math.max(2, Math.round((isNaN(km) ? 1 : metres ? km / 1000 : km) * 13)), rating: parseFloat(r.rating && r.rating.value) || 0, count: (r.rating && r.rating.count) || 0, cost: r.costForTwo, img: /^https:\/\//.test(r.imageUrl || '') ? r.imageUrl : '', plans: ['snack', 'meal'], plugs: null, wifi: null, noise: null, seats: 18, offered: 3, taken: 0, tone: (i * 47) % 360, snack: ['Snack of the day'], meal: ['Meal of the day'] };
  };

  async function search() {
    const a = S.ask; S.busy = true; S.screen = 'results'; S.problem = ''; draw();
    log(`Read the request: ${a.people} ${a.people === 1 ? 'person' : 'people'}, ${a.day.toLowerCase()} at ${clock(a.time)}${a.budget ? `, up to ₹${a.budget}` : ''}${a.needs.length ? ', ' + a.needs.map((n) => NEED[n][1].toLowerCase()).join(' and ') : ''}.`, 'Request reader');
    const wait = new Promise((ok) => setTimeout(ok, 750)), c = campuses[S.campus];
    if (connected && !demo) {
      try {
        // One search by area and one for coffee places, then keep what a student group can reach and afford.
        const seen = new Map(); let ms = 0;
        for (const query of [c.area.split(',')[0], 'coffee']) { const r = await post('/api/search', { query, latitude: c.lat, longitude: c.lng }); ms += r.ms; for (const x of r.data.restaurants || []) if (!seen.has(x.id)) seen.set(x.id, x); }
        const all = [...seen.values()].map(place0), list = all.filter((x) => x.dist <= 3 && x.costN && x.costN <= 1200 && x.rating >= 3.5);
        if (!list.length) throw new Error('Dineout found no suitable places nearby.');
        S.places = list; S.live = true; log(`Dineout returned ${all.length} real places in ${(ms / 1000).toFixed(1)} seconds. ${list.length} are within 3 km and cost up to ₹1,200 for two.`, 'search_restaurants_dineout', true);
      } catch (e) { S.problem = e.message; fallback(); await status(); }
    } else if (S.live || !S.places[0].snack && !S.places[0].meal) fallback(); else log(`Loaded ${S.places.length} demo places near ${c.name}.`, 'search_restaurants_dineout');
    await wait;
    S.results = rank(S.places, a); S.busy = false;
    log(`Ranked ${S.results.length} places by distance, price, plugs and Wi-Fi, and rating.`, 'Table ranking'); draw();
  }
  function fallback() { S.places = JSON.parse(JSON.stringify(DEMO)); S.live = false; log('Showing demo places.', 'search_restaurants_dineout'); }

  async function openPlace(id) {
    const r = S.results.find((x) => x.p.id === id); S.place = r.p; S.people = S.ask.people; S.time = S.ask.time; S.item = 0;
    const fit = r.p.plans.filter((k) => !S.ask.budget || plans[k].price <= S.ask.budget); S.plan = fit[0] || r.p.plans[0]; S.screen = 'place'; draw();
    if (!r.p.liveId) { log(`Opened ${r.p.name} and checked its tables from 3 to 6 PM.`, 'get_available_slots'); return; }
    const c = campuses[S.campus], at = { restaurantId: r.p.liveId, latitude: c.lat, longitude: c.lng };
    try { const d = await post('/api/details', at), x = d.data.data || d.data; r.p.amenities = (x.amenities || []).slice(0, 6); r.p.timings = x.restaurant && x.restaurant.timings; log(`Read details of ${r.p.name}.`, 'get_restaurant_details', true); } catch (e) { log(e.message, 'get_restaurant_details'); }
    try {
      const d = new Date(), day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const s = await post('/api/slots', { ...at, date: day, guests: S.people }), n = +((String(s.data.message || '').match(/found\s+(\d+)/i) || [])[1] || 0);
      r.p.open = n > 0; log(n ? `Dineout has open table slots at ${r.p.name}.` : 'Dineout shows no open slots for today.', 'get_available_slots', true);
    } catch (e) { log(e.message, 'get_available_slots'); }
    if (S.place === r.p && S.screen === 'place') draw();
  }

  // ---------- money ----------
  const total = (b) => plans[b.plan].price * b.people;
  const keeps = (t) => t / 1.05 * 0.65 - t * 0.1; // after 5% GST, 35% food cost and a 10% Swiggy fee

  // ---------- 3. screens ----------
  const top = (title, to) => `<header class="top"><button class="back" data-act="go" data-v="${to}" aria-label="Go back">${ic('back', 22)}</button><h2>${title}</h2></header>`;
  const thumb = (p) => p.img ? `<img src="${esc(p.img)}" alt="">` : scene(p.tone);
  const nav = () => `<nav class="nav" aria-label="Main"><button data-act="tab" data-v="find" ${S.tab === 'find' ? 'aria-current="page"' : ''}>${ic('search', 22)}Find a table</button><button data-act="tab" data-v="bookings" ${S.tab === 'bookings' ? 'aria-current="page"' : ''}>${ic('ticket', 22)}My bookings</button></nav>`;

  const home = () => { const c = campuses[S.campus]; return `<header class="top"><button class="place-line" data-act="campus">${ic('pin', 22, '#fd5d04')}<span><strong>${c.name} ▾</strong><small>${c.area}</small></span></button><span class="avatar" aria-hidden="true">You</span></header>
    <div class="scroll fade"><div class="hero"><h2>Find a table to sit and work</h2><p>Yours until 6 PM. One price, with food and taxes included.</p>${heroArt}</div>
    <form class="ask" id="ask"><label for="q" hidden>What do you need?</label><textarea id="q" rows="2" maxlength="140" placeholder="3 of us, 3 PM, plug points, under ₹200">${esc(S.text)}</textarea><button aria-label="Find tables">${ic('search', 22, '#1c1c1c')}</button></form>
    <p class="note">Write it the way you would tell a friend.</p>
    <h3 class="lab">Try one of these</h3><div class="sugg">${['Just me, quiet place with good wifi, 4 PM', 'Group of 5, project work at 3:30 pm, charging points', '2 of us for an online meeting, below ₹150'].map((t) => `<button data-act="try" data-v="${t}">${ic('clock', 18, '#b93e00')}${t}</button>`).join('')}</div>
    <h3 class="lab">How it works</h3><div class="how"><div>${ic('search', 22, '#b93e00')}Tell us what you need</div><div>${ic('rupee', 22, '#b93e00')}Pay one fixed price</div><div>${ic('clock', 22, '#b93e00')}Sit until 6 PM</div></div></div>${nav()}`; };

  const chips = (a) => `<div class="chips"><span class="chip">${ic('users', 15)}${a.people} ${a.people === 1 ? 'person' : 'people'}</span><span class="chip">${ic('clock', 15)}${a.day}, ${clock(a.time)}</span>${a.budget ? `<span class="chip">${ic('rupee', 15)}Up to ₹${a.budget}</span>` : ''}${a.needs.map((n) => `<span class="chip">${ic(NEED[n][0], 15)}${NEED[n][1]}</span>`).join('')}</div>`;
  const results = () => `${top('Tables near you', 'home')}<div class="scroll">${chips(S.ask)}${S.ask.moved ? '<p class="note" style="margin-bottom:12px">Study Tables run from 3 to 6 PM, so we picked the closest time.</p>' : ''}${S.ask.big ? '<p class="note" style="margin-bottom:12px">One booking can have up to 8 people, so we searched for 8.</p>' : ''}${S.problem ? `<p class="note" style="margin-bottom:12px">${esc(S.problem)} We are showing demo places.</p>` : ''}
    ${S.busy ? `<div class="spin"></div><p style="text-align:center">Finding tables that fit your group</p>` : `<div class="fade">${S.results.map((r, i) => card(r, i)).join('')}</div>`}</div>`;
  const card = ({ p, score, why, full }, i) => { const ks = p.plans, n = free(p); return `<button class="card ${i === 0 && !full ? 'best' : ''}" data-act="open" data-v="${esc(p.id)}" ${full ? 'disabled style="opacity:.55"' : ''}>${i === 0 && !full ? '<span class="bestlab">Best match</span>' : ''}<span class="row"><span class="thumb">${thumb(p)}</span><span style="flex:1;min-width:0"><h3>${esc(p.name)}</h3><span class="meta" style="display:block">${esc(p.kind)}, ${esc(p.area)}</span><span class="meta" style="display:flex;gap:5px;align-items:center">${ic('star', 14, '#1b7f45', '#1b7f45')}${p.rating || 'New'} ${p.count ? `(${esc(p.count)})` : ''}</span></span><span class="score"><b>${score.toFixed(1)}</b><small>match</small></span></span>
    <span class="why">${why.map(([ok, t]) => `<span class="${ok ? '' : 'mutbad'}">${ok ? ic('check', 16, '#1b7f45') : ic('clock', 16, '#8a8a8a')}${esc(t)}</span>`).join('')}</span>
    <span class="foot"><span class="${n <= 1 ? 'left' : ''}">${full ? 'No table for your group size' : `${n} ${n === 1 ? 'table' : 'tables'} left`}</span><b>${ks.map((k) => rs(plans[k].price)).join(' or ')}</b></span></button>`; };

  const place = () => { const p = S.place, t = total(S), slots = [START, START + 30, START + 60, START + 90], hours = (END - S.time) / 60, room = free(p) >= tablesFor(S.people), tax = t - t / 1.05;
    return `${top('', 'results')}<div class="scroll fade" id="pl"><div class="photo">${thumb(p)}</div><div class="title"><div><h2>${esc(p.name)}</h2><p class="meta">${esc(p.kind)}, ${p.walk <= 25 ? `${p.walk} minute walk` : `${p.dist} km away`}</p></div><span class="rate">${ic('star', 14, '#fff', '#fff')}${p.rating || 'New'}</span></div>
    ${p.plugs != null ? `<div class="checks"><div>${ic('plug', 20, '#1b7f45')}<b>${p.plugs}</b>plug points</div><div>${ic('wifi', 20, '#1b7f45')}<b>${p.wifi} Mbps</b>Wi-Fi speed</div><div>${ic('noise', 20, '#1b7f45')}<b>${p.noise}</b>3 to 6 PM</div></div><p class="note" style="margin-top:7px">Checked by students ${p.checked}</p>` : `<div class="checks no"><div>${ic('plug', 20)}<b>Pending</b>plug check</div><div>${ic('wifi', 20)}<b>Pending</b>Wi-Fi check</div><div>${ic('rupee', 20)}<b>Pending</b>price with restaurant</div></div><p class="note" style="margin-top:7px">Real Dineout restaurant. Study Tables plans below are our proposal.${p.open ? ' Dineout has open table slots here.' : ''}</p>${p.cost ? `<p class="note">Usual cost: ${esc(p.cost)}${p.timings ? `. ${esc(p.timings)}` : ''}</p>` : ''}${p.amenities && p.amenities.length ? `<p class="note">On Dineout: ${esc(p.amenities.join(', '))}</p>` : ''}`}
    <div class="until"><b>This table is yours until 6 PM</b><div class="track"><i style="left:${(S.time - START) / 180 * 100}%"></i></div><div class="ends"><span>3 PM</span><span>${hours} ${hours === 1 ? 'hour' : 'hours'} for you</span><span>6 PM</span></div></div>
    <h3 class="lab" id="l1">When will you reach?</h3><div class="seg" role="radiogroup" aria-labelledby="l1">${slots.map((m) => `<button role="radio" aria-checked="${S.time === m}" data-act="time" data-v="${m}">${hhmm(m)}</button>`).join('')}</div>
    <div class="step" style="margin-top:18px"><h3 class="lab" style="margin:0">How many people?</h3><div><button data-act="less" aria-label="One less" ${S.people <= 1 ? 'disabled' : ''}>-</button><output>${S.people}</output><button data-act="more" aria-label="One more" ${S.people >= 8 ? 'disabled' : ''}>+</button></div></div>
    <h3 class="lab" id="l2">Choose a plan</h3><div class="opts" role="radiogroup" aria-labelledby="l2">${p.plans.map((k) => `<button class="opt" role="radio" aria-checked="${S.plan === k}" data-act="plan" data-v="${k}"><i class="dot"></i><span><strong>${plans[k].name}</strong><small>${plans[k].gives}</small></span><b class="p">${rs(plans[k].price)}</b></button>`).join('')}</div>
    <h3 class="lab" id="l3">${S.plan === 'meal' ? 'Meal' : 'Snack'} for the group</h3><div class="seg" role="radiogroup" aria-labelledby="l3">${p[S.plan].map((n, i) => `<button role="radio" aria-checked="${S.item === i}" data-act="item" data-v="${i}">${esc(n)}</button>`).join('')}</div>
    <div class="bill"><p><span>${plans[S.plan].name} × ${S.people}</span><span>${rs(t - tax)}</span></p><p><span>GST at 5%</span><span>${rs(tax)}</span></p><p><span>Service charge</span><span>₹0</span></p><p class="tot"><span>Final price</span><span>${rs(t)}</span></p></div></div>
    <div class="cta">${p.liveId && p.open === false ? '<button class="btn" disabled>No open tables here today</button>' : room ? `<button class="btn" data-act="pay">Book and pay ${rs(t)}</button>` : '<button class="btn" disabled>Not enough tables for this group</button>'}</div>`; };

  const until = (b) => `<dl><div><dt>When</dt><dd>${b.day}, ${hhmm(b.time)} to 6 PM</dd></div><div><dt>Group</dt><dd>${b.people} ${b.people === 1 ? 'person' : 'people'}</dd></div><div><dt>Plan</dt><dd>${esc(b.item)} and a drink</dd></div><div><dt>Paid</dt><dd>${rs(total(b))}</dd></div></dl>`;
  function qr(code) { let h = 7; for (const c of code) h = (h * 131 + c.charCodeAt(0)) >>> 0; let s = ''; for (let y = 0; y < 11; y++) for (let x = 0; x < 11; x++) { h = (h * 1103515245 + 12345) >>> 0; const corner = (x < 3 && y < 3) || (x > 7 && y < 3) || (x < 3 && y > 7); if (corner ? !((x === 1 || x === 9) && (y === 1 || y === 9)) : (h >> 16) & 1) s += `<rect x="${x}" y="${y}" width="1.03" height="1.03"/>`; } return `<svg class="qr" viewBox="0 0 11 11" role="img" aria-label="Booking code pattern">${s}</svg>`; }
  const ticket = (b) => `<div class="ticket"><div class="a"><h3>${esc(b.place.name)}</h3><p class="meta">${esc(b.place.area)}, ${b.place.walk <= 25 ? `${b.place.walk} minute walk` : `${b.place.dist} km away`}</p>${until(b)}</div><div class="b">${qr(b.code)}<div><p class="note">Show this code at the door</p><p class="code">${b.code}</p></div></div></div>`;
  const booked = () => { const b = current(); return `<div class="scroll fade" style="padding-top:8px"><div class="done"><div class="tick">${ic('check', 34, '#fff')}</div><h2>Your table is booked</h2><p class="note">Leave by ${clock(b.time - (b.place.walk <= 25 ? b.place.walk + 2 : 20))} to reach on time.</p></div>${ticket(b)}
    <div class="line">${ic('bell', 20, '#b93e00')}<span>We will remind you at 5:45 PM, so you can finish on time.</span></div><div class="line">${ic('lock', 20, '#b93e00')}<span>If the table is not ready, you get a full refund.</span></div></div>
    <div class="cta"><button class="btn dark" data-act="copy">Copy details for the group</button><button class="btn ghost" data-act="tab" data-v="bookings">See my booking</button></div>`; };

  const bookings = () => { const b = current(); let body;
    if (!b) body = `<div class="empty">${ic('ticket', 44, '#b9b2ac')}<h3>No bookings yet</h3><p>Find a table and it will show up here.</p></div>`;
    else if (b.state === 'booked') body = `${ticket(b)}<p class="note" style="margin-top:12px">The restaurant will scan this code when you arrive.</p><button class="btn" style="margin-top:14px" data-act="arrive">I have reached</button>`;
    else if (b.state === 'seated') { const left = END - S.now, warn = left <= 15; body = `<div class="timer ${warn ? 'warn' : ''}">${warn ? 'Time to wrap up' : 'The table is yours for'}<b>${left >= 60 ? `${Math.floor(left / 60)} h ${left % 60} min` : `${left} min`}</b>until 6:00 PM</div>${ticket(b)}<div class="line">${ic('food', 20, '#b93e00')}<span>${esc(b.item)} and a drink for ${b.people} ${S.now - b.time < 30 ? 'are on the way' : 'were served'}.</span></div><div class="line">${ic('check', 20, '#1b7f45')}<span>Nobody will ask you to order more.</span></div><button class="btn ghost" style="margin-top:14px" data-act="finish">We are done</button>`; }
    else if (b.state === 'rate') body = `<h3 class="lab" style="margin-top:4px">How was ${esc(b.place.name)}?</h3><p class="note">Your answers help the next group choose.</p>${[['plugs', 'Plug points'], ['wifi', 'Wi-Fi'], ['noise', 'Quiet enough to work']].map(([k, n]) => `<div class="rr"><span>${n}</span><span class="stars" role="group" aria-label="${n}">${[1, 2, 3, 4, 5].map((i) => `<button data-act="star" data-k="${k}" data-v="${i}" aria-label="${i} of 5" aria-pressed="${S.rating[k] >= i}">${ic('star', 25, S.rating[k] >= i ? '#fd5d04' : '#c9c2bc', S.rating[k] >= i ? '#fd5d04' : 'none')}</button>`).join('')}</span></div>`).join('')}<button class="btn" style="margin-top:18px" data-act="sent" ${Object.values(S.rating).every(Boolean) ? '' : 'disabled'}>Send rating</button>`;
    else body = `<div class="done"><div class="tick">${ic('check', 34, '#fff')}</div><h2>Thanks for your rating</h2><p class="note">You worked for ${(b.worked / 60).toFixed(1).replace('.0', '')} hours and paid exactly ${rs(total(b))}.</p></div>${ticket(b)}<button class="btn" style="margin-top:14px" data-act="again">Book the same table again</button><button class="btn ghost" data-act="tab" data-v="find">Find another place</button>`;
    return `<header class="top"><h2>My bookings</h2></header><div class="scroll fade">${body}</div>${nav()}`; };

  // ---------- restaurant app ----------
  const partner = () => { const b = current(), p = b ? b.place : S.places.find((x) => x.id === 'p1') || S.places[0], mine = S.bookings.filter((x) => x.place.id === p.id), study = p.taken, income = mine.reduce((s, x) => s + keeps(total(x)), 0), regular = 3;
    return `<header class="top"><span style="flex:1"><strong style="font:600 18px var(--head)">${esc(p.name)}</strong><br><small class="note">Restaurant app, today</small></span>${ic('store', 26, '#fd5d04')}</header><div class="scroll fade">
    <div class="kpis"><div class="hot"><b>${study} of ${p.offered}</b>study tables filled</div><div><b>${rs(income)}</b>extra income today</div></div>
    <h3 class="lab">Your tables from 3 to 6 PM</h3><div class="tables" role="img" aria-label="${regular} regular, ${study} study, ${Math.max(0, p.offered - study)} open study tables">${Array.from({ length: p.seats }, (_, i) => `<i class="${i < regular ? 'r' : i < regular + study ? 's' : i < regular + p.offered ? 'o' : ''}"></i>`).join('')}</div><div class="key"><span><i class="r"></i>Regular guests</span><span><i class="s"></i>Study booked</span><span><i class="o"></i>Study open</span><span><i></i>Empty</span></div>
    <h3 class="lab">Quiet hours</h3><div class="step"><span>Tables for students</span><div><button data-act="offer" data-v="-1" aria-label="One less table" ${p.offered <= p.taken ? 'disabled' : ''}>-</button><output>${p.offered}</output><button data-act="offer" data-v="1" aria-label="One more table" ${p.offered >= 6 ? 'disabled' : ''}>+</button></div></div><p class="note" style="margin-top:6px">Weekdays from 3 to 6 PM. Tables are free again for dinner.</p>
    <h3 class="lab">Today’s bookings</h3>${mine.length ? mine.map((x) => `<div class="bk"><div class="h"><span>${x.people} ${x.people === 1 ? 'student' : 'students'}, ${clock(x.time)}</span><span class="pill ${x.state === 'booked' ? '' : 'g'}">${{ booked: 'Paid, not arrived', seated: 'At the table', rate: 'Finished', done: 'Finished' }[x.state]}</span></div><p class="meta" style="margin-top:6px">Prepare ${esc(x.item)} and a drink for ${x.people}. Code ${x.code}</p><p class="meta">You keep about ${rs(keeps(total(x)))} of ${rs(total(x))} after food, tax and the Swiggy fee.</p>${x.state === 'booked' ? '<button class="btn" data-act="scan">Scan code and seat the group</button>' : ''}</div>`).join('') : '<p class="note">No bookings yet. A booking from the student app shows up here.</p>'}</div>`; };

  // ---------- sheets ----------
  const sheets = {
    campus: () => `<div class="sheet" role="dialog" aria-modal="true" aria-label="Choose campus"><h2>Choose your campus</h2><p class="note">We open Study Tables campus by campus.</p><div class="opts">${campuses.map((c, i) => `<button class="opt" role="radio" aria-checked="${i === S.campus}" data-act="setcampus" data-v="${i}" ${c.open ? '' : 'disabled style="opacity:.6;cursor:default"'}><i class="dot"></i><span><strong>${c.name}</strong><small>${c.area}</small></span><span class="pill ${c.open ? 'g' : ''}" style="flex:none">${c.open ? 'Open now' : 'Coming next'}</span></button>`).join('')}</div><button class="btn ghost" data-act="close">Close</button></div>`,
    pay: () => `<div class="sheet" role="dialog" aria-modal="true" aria-label="Payment"><h2>Pay ${rs(total(S))}</h2><p class="note">This is a demo payment. No money will move.</p><div class="opts"><button class="opt" role="radio" aria-checked="true"><i class="dot"></i><span><strong>UPI</strong><small>Pay from any UPI app</small></span></button></div><button class="btn" data-act="confirm">Confirm demo payment</button><button class="btn ghost" data-act="close">Cancel</button></div>`,
    paying: () => '<div class="sheet" role="dialog" aria-modal="true" aria-label="Paying"><div class="spin"></div><h2 style="text-align:center">Holding your table</h2></div>',
  };
  const sheet = (n) => { $('sheet').innerHTML = n ? sheets[n]() : ''; if (n) { const f = $('sheet').querySelector('button'); if (f) f.focus({ preventScroll: true }); } };
  let tt; const toast = (title, text) => { $('toast').innerHTML = `<div>${ic('bell', 22, '#ffb27a')}<span><b>${title}</b>${text}</span></div>`; clearTimeout(tt); tt = setTimeout(() => { $('toast').innerHTML = ''; }, 5200); };

  // ---------- side panels ----------
  let shown = 0;
  function drawBehind() {
    $('behind').innerHTML = `<h2>Behind the screen</h2><p>Each step and the Dineout MCP tool it uses.</p><div class="log">${S.log.length ? S.log.map((e, i) => `<div class="ev ${i === 0 && S.log.length !== shown ? 'new' : ''}"><span class="k ${e.live ? 'live' : ''}">${e.live ? 'Live' : e.tool.includes('_') ? 'Simulated' : 'In the app'}</span><code>${esc(e.tool)}</code><br>${esc(e.text)}</div>`).join('') : '<p class="note">Search for a table to see the steps.</p>'}</div>
    <div class="src"><b class="${connected && !demo ? 'on' : ''}">${connected ? (demo ? 'Using demo places' : 'Connected to Swiggy Dineout') : 'Using demo places'}</b>${S.connectProblem ? `<span class="err">${esc(S.connectProblem)}</span>` : ''}${connected ? `<span class="note">${demo ? 'You are still logged in to Swiggy.' : 'Search, details and open slots are real. Booking and payment are simulated.'}</span><button class="btn dark" data-act="source">${demo ? 'Use live Dineout' : 'Use demo places'}</button><button class="btn ghost" data-act="logout">Log out of Swiggy</button>` : '<a class="btn dark" style="text-align:center;text-decoration:none" href="' + HOME + '/connect">Connect Swiggy</a>' + (AS_FILE ? '<span class="note">First double-click Start_Prototype.bat and keep its black window open.</span>' : '')}<button class="btn ghost" data-act="reset">Start again</button></div>`;
    shown = S.log.length;
  }
  function drawClock() {
    const b = current(), on = b && b.state !== 'done' && b.state !== 'rate';
    $('clock').innerHTML = `<h3>Move the clock</h3><div>${[[14 * 60 + 30, '2:30 PM, before the booking', true], [b ? b.time : START, `${clock(b ? b.time : START)}, the group arrives`, on], [17 * 60 + 45, '5:45 PM, the reminder', b && b.state === 'seated'], [END, '6:00 PM, the table ends', b && b.state === 'seated']].map(([m, t, ok]) => `<button data-act="clock" data-v="${m}" aria-pressed="${S.now === m}" ${ok && m >= S.now ? '' : 'disabled'}>${t}</button>`).join('')}</div>`;
  }
  const SCREENS = { home, results, place, booked };
  function draw() {
    const keep = $('pl') ? $('pl').scrollTop : 0, same = S.last === S.view + S.tab + S.screen;
    $('time').textContent = hhmm(S.now); $('app').innerHTML = S.view === 'partner' ? partner() : S.tab === 'bookings' ? bookings() : SCREENS[S.screen]();
    if ($('pl') && same) { $('pl').classList.remove('fade'); $('pl').scrollTop = keep; } S.last = S.view + S.tab + S.screen;
    for (const v of ['student', 'partner']) $('tab-' + v).setAttribute('aria-selected', S.view === v); drawClock(); drawBehind();
  }

  // ---------- actions ----------
  function seat(by) { const b = current(); b.state = 'seated'; if (S.now < b.time) S.now = b.time; log(`${by} The booking is marked as arrived.`, 'get_booking_status'); }
  function finish() { const b = current(); b.worked = Math.max(30, S.now - b.time); b.state = 'rate'; S.rating = { plugs: 0, wifi: 0, noise: 0 }; b.place.taken = Math.max(0, b.place.taken - b.tables); log('The table is free again for dinner guests.', 'Restaurant app'); }
  const go = (text) => { S.text = text.trim(); if (!S.text) return; S.ask = read(S.text); search(); };
  const act = {
    view: (v) => { S.view = v; sheet(); draw(); }, tab: (v) => { S.tab = v; if (v === 'find') S.screen = 'home'; draw(); }, go: (v) => { S.screen = v; draw(); }, try: (v) => go(v), open: (v) => openPlace(v),
    campus: () => sheet('campus'), setcampus: (v) => { S.campus = +v; sheet(); draw(); }, close: () => sheet(), pay: () => sheet('pay'),
    time: (v) => { S.time = +v; draw(); }, plan: (v) => { S.plan = v; S.item = 0; draw(); }, item: (v) => { S.item = +v; draw(); }, less: () => { S.people--; draw(); }, more: () => { S.people++; draw(); },
    confirm: () => { sheet('paying'); setTimeout(() => {
      const L = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', code = Array.from(crypto.getRandomValues(new Uint8Array(5)), (n) => L[n % L.length]).join('');
      const b = { place: S.place, plan: S.plan, people: S.people, time: S.time, day: S.ask.day, item: S.place[S.plan][S.item], code, state: 'booked', tables: tablesFor(S.people) };
      S.place.taken += b.tables; S.bookings.push(b); log(`Held ${b.tables === 1 ? 'one table' : b.tables + ' tables'} at ${b.place.name} until 6 PM.`, 'create_cart'); log(`Payment of ${rs(total(b))} confirmed and booking code sent.`, 'confirm_order'); sheet(); S.screen = 'booked'; draw(); }, 1300); },
    copy: async () => { const b = current(), t = `Study table booked at ${b.place.name}, ${b.day} ${hhmm(b.time)} to 6:00 PM. Code ${b.code}. ${b.place.walk <= 25 ? b.place.walk + ' minute walk' : b.place.dist + ' km away'}.`; try { await navigator.clipboard.writeText(t); toast('Copied', 'Paste it in your group chat.'); } catch { toast('Booking details', esc(t)); } },
    arrive: () => { seat('The group reached the restaurant.'); draw(); }, scan: () => { seat('The restaurant scanned the code.'); toast('Group seated', 'The kitchen has the set menu.'); draw(); }, finish: () => { finish(); draw(); },
    star: (v, k) => { S.rating[k] = +v; draw(); }, sent: () => { const b = current(); b.state = 'done'; if (b.place.checked) b.place.checked = 'just now'; log('Updated the plug, Wi-Fi and noise details for the next group.', 'Student checks'); draw(); },
    again: () => { const b = current(); S.ask = S.ask || read(S.text); S.ask.day = 'Tomorrow'; S.now = 14 * 60 + 30; S.place = b.place; S.plan = b.plan; S.people = b.people; S.time = b.time; S.item = Math.max(0, b.place[b.plan].indexOf(b.item)); S.tab = 'find'; S.screen = 'place'; log(`Opened ${b.place.name} again with the same choices.`, 'search_restaurants_dineout'); draw(); },
    offer: (v) => { const b = current(), p = b ? b.place : S.places.find((x) => x.id === 'p1') || S.places[0]; p.offered += +v; log(`${p.name} now offers ${p.offered} study tables.`, 'Restaurant app'); draw(); },
    clock: (v) => { const b = current(); S.now = +v; if (b && b.state === 'booked' && S.now >= b.time) seat('The group reached the restaurant.');
      if (b && b.state === 'seated' && S.now === 17 * 60 + 45) { toast('15 minutes left', 'Your table ends at 6:00 PM.'); log('Sent the 5:45 PM reminder to the group.', 'Reminder'); } if (b && b.state === 'seated' && S.now >= END) finish(); if (b && S.now >= b.time) S.tab = 'bookings'; draw(); },
    logout: async () => {
      try { const r = await post('/api/logout', {}); connected = r.connected; demo = false; act.reset(); toast('Logged out of Swiggy', r.ended ? 'Your account is no longer connected.' : 'This app has forgotten your login.'); } catch { toast('Could not log out', 'Close the black window to end the login.'); }
    },
    source: () => { demo = !demo; act.reset(); },
    reset: () => { const c = S.connectProblem; S = fresh(); S.connectProblem = c; sheet(); $('toast').innerHTML = ''; draw(); },
  };
  document.addEventListener('click', (e) => { if (e.target.id === 'sheet') return sheet(); const b = e.target.closest('[data-act]'); if (b && !b.disabled) act[b.dataset.act](b.dataset.v, b.dataset.k); });
  document.addEventListener('submit', (e) => { e.preventDefault(); go($('q').value); });
  document.addEventListener('keydown', (e) => { if (e.target.id === 'q' && e.key === 'Enter') { e.preventDefault(); go(e.target.value); } else if (e.key === 'Escape') sheet(); else if (e.key.toLowerCase() === 'h' && !/INPUT|TEXTAREA/.test(e.target.tagName) && !e.ctrlKey && !e.metaKey) document.body.classList.toggle('clean'); });
  async function status() { try { connected = (await (await fetch('/api/status')).json()).connected; } catch { connected = false; } drawBehind(); }

  const q = new URLSearchParams(location.search); if (q.get('problem')) S.connectProblem = q.get('problem'); if (location.search && !AS_FILE) history.replaceState(null, '', '/');
  draw(); if (!AS_FILE) status();
  window.__test = { read, rank, keeps, state: () => S };
})();
