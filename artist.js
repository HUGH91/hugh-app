// Public data comes from this app's Worker. HUGHniversal remains authoritative for publication and orders.
let artistFeed;
let feedError = false;

async function loadArtist() {
  feedError = false;
  try {
    const response = await fetch('/api/artist', { cache: 'no-store' });
    if (!response.ok) throw new Error('Artist feed unavailable');
    artistFeed = await response.json();
    if (!artistFeed.artist || !artistFeed.labelOrigin) throw new Error('Invalid artist feed');
    if (/^#[0-9a-f]{6}$/i.test(artistFeed.artist.accent)) document.documentElement.style.setProperty('--blue', artistFeed.artist.accent);
  } catch {
    artistFeed = undefined;
    feedError = true;
  }
  render();
}

function emptySection(message) {
  if (feedError) return '<p role="status">Artist information is unavailable. <button class="textbtn" onclick="loadArtist()">Try again</button></p>';
  return '<p class="muted">' + esc(message) + '</p>';
}

function publicUrl(value) {
  if (!value || !artistFeed) return '';
  try {
    const url = new URL(value, artistFeed.labelOrigin);
    return ['https:', 'http:'].includes(url.protocol) ? esc(url.href) : '';
  } catch { return ''; }
}

function actionLink(value, label) {
  const url = publicUrl(value);
  return url ? '<a class="textbtn" href="' + url + '">' + esc(label) + ' ↗</a>' : '';
}

function cards() {
  if (!artistFeed?.releases.length) return emptySection('Releases will appear here when published.');
  return '<div class="cards">' + artistFeed.releases.map((r, i) => {
    const cover = r.image ? '<img class="recordphoto" alt="" src="' + publicUrl(r.image) + '">' : '<div class="title">' + esc(r.title) + '</div>';
    return `<article class="card"><div class="cover">${cover}</div><div class="row"><div><h3>${esc(r.title)}</h3><span class="muted">${esc(r.type)}</span></div><button class="round" aria-label="View ${esc(r.title)}" onclick="release(${i})">↗</button></div></article>`;
  }).join('') + '</div>';
}

function release(index) {
  const r = artistFeed.releases[index];
  show(`<h2>${esc(r.title)}</h2><p>${esc([r.type, r.date].filter(Boolean).join(' · '))}</p>${actionLink(r.link, 'Release page')} <button class="btn" onclick="save(artistFeed.releases[${index}].title)">Save to my collection</button>`);
}

function shop() {
  const heading = intro('Shop / H Star universe', 'Wear the world.', '');
  if (!artistFeed?.products.length) return heading + emptySection('No items on sale right now.');
  return heading + '<div class="cards">' + artistFeed.products.map((p, i) =>
    `<article>${p.image ? '<img class="recordphoto" src="' + publicUrl(p.image) + '" alt="">' : ''}<h3>${esc(p.name)}</h3><p>${esc(p.description || '')}</p><p>${new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(p.cents / 100)} · ${esc(p.availability || 'Available')}</p>${actionLink(p.page,'View item')} <button class="textbtn" onclick="save(artistFeed.products[${i}].name)">Save to wishlist</button></article>`
  ).join('') + '</div>';
}

function shows() {
  const heading = intro('Shows / In real life','See you in the crowd.','');
  if (!artistFeed?.shows.length) return heading + emptySection('No upcoming shows announced.');
  return heading + artistFeed.shows.map(s =>
    `<article class="feeditem"><p>${esc([s.date,s.time].filter(Boolean).join(' · '))}</p><h3>${esc(s.venue)}</h3><p>${esc(s.city)}</p><p>${esc(s.note || '')}</p>${s.soldOut ? 'Sold out' : actionLink(s.ticketUrl,'Tickets')}</article>`
  ).join('');
}

function updates() {
  const heading = intro('Updates / From Hugh','Stay in the loop.','');
  return heading + (artistFeed?.posts.length ? artistFeed.posts.map(p =>
    `<article class="feeditem">${p.pinned ? '<span class="tag">Pinned</span>' : ''}<h3>${esc(p.title)}</h3><p style="white-space:pre-line">${esc(p.body)}</p></article>`
  ).join('') : emptySection('No updates published yet.')) + mailingList();
}

function mailingList() {
  if (!artistFeed?.artist.collectEmails) return '';
  return `<form id="artistSignup" class="panel"><h2>Get news from Hugh</h2><label>Email<input class="field" name="email" required type="email" autocomplete="email" maxlength="254"></label><label>City (optional)<input class="field" name="city" maxlength="100"></label><label>Interest (optional)<select name="interest" class="field"><option value="">Choose</option><option>Shows</option><option>Music</option><option>Merch</option></select></label><input hidden name="website" tabindex="-1" autocomplete="off"><p>Music, shows and merch updates from Hugh Augustine. Unsubscribe any time.</p><button class="btn">Join the list</button><p role="status"></p></form>`;
}

function bindSignup() {
  const form = document.getElementById('artistSignup');
  if (!form) return;
  form.onsubmit = async event => {
    event.preventDefault();
    const button = form.querySelector('button');
    button.disabled = true;
    const body = new URLSearchParams(new FormData(form));
    body.set('placement', new URLSearchParams(location.search).get('utm_source') || 'hugh-app');
    const status = form.querySelector('[role=status]');
    try {
      const response = await fetch('/api/artist', { method: 'POST', body });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.error || 'Please try again.');
      status.textContent = 'You’re on the list.';
      form.reset();
    } catch (error) {
      status.textContent = error.message || 'Unable to join. Please try again.';
    } finally { button.disabled = false; }
  };
}

// ---- Everything below reads the portal's Website → Custom site settings. Blank keeps the built-in wording. ----
const SOCIAL_NAMES = { instagram: 'Instagram', tiktok: 'TikTok', youtube: 'YouTube', spotify: 'Spotify', apple: 'Apple Music', soundcloud: 'SoundCloud', x: 'X', facebook: 'Facebook', website: 'Website' };
const content = () => artistFeed?.content || {};
function txt(id, fallback) { return content().text?.[id] || fallback; }
function lines(value) { return esc(value).replace(/\n/g, '<br>'); }
function photo(which, fallback) { return publicUrl(content().photos?.[which]) || fallback; }
function artistName() { return artistFeed?.artist.name || 'Hugh Augustine'; }
function storeOpen() { return artistFeed?.artist.storeOpen !== false; }
function supportUrl() { return artistFeed?.artist.socials?.support || ''; }
function messageEmail() { return content().messageEmail || ''; }
function videoList() {
  const list = Array.isArray(content().videos) ? content().videos : [];
  if (list.length) return list;
  const featured = artistFeed?.artist.socials?.featuredVideo;
  return featured ? [{ title: 'Featured video', url: featured }] : [];
}
function embedUrl(value) {
  try {
    const url = new URL(value);
    const host = url.hostname.replace(/^www\.|^m\./, '');
    let id = '';
    if (host === 'youtu.be') id = url.pathname.slice(1);
    else if (host.endsWith('youtube.com')) id = url.searchParams.get('v') || (url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/) || [])[1] || '';
    if (/^[\w-]{6,20}$/.test(id)) return 'https://www.youtube-nocookie.com/embed/' + id;
    const vimeo = host.endsWith('vimeo.com') && url.pathname.match(/\/(\d+)/);
    if (vimeo) return 'https://player.vimeo.com/video/' + vimeo[1];
  } catch {}
  return '';
}
function socialLinks() {
  const socials = artistFeed?.artist.socials || {};
  const items = Object.entries(socials).filter(([key]) => SOCIAL_NAMES[key]).map(([key, url]) => actionLink(url, SOCIAL_NAMES[key]));
  return items.length ? '<div class="sociallinks">' + items.join('') + '</div>' : '';
}
function applyChrome() {
  const set = (id, value) => { const el = document.getElementById(id); if (el && value) el.textContent = value; };
  set('topBar', txt('topBar', ''));
  set('footerLeft', txt('footerLeft', ''));
  set('footerRight', txt('footerRight', ''));
  const socials = document.getElementById('footerSocials');
  if (socials) socials.innerHTML = socialLinks();
}
async function postForm(kind, form) {
  const body = new URLSearchParams(new FormData(form));
  body.set('form', kind);
  const response = await fetch('/api/artist', { method: 'POST', body });
  let result = {};
  try { result = await response.json(); } catch {}
  if (!response.ok || !result.ok) throw new Error(result.error || 'Please try again.');
}
function bookingForm() {
  if (!artistFeed?.artist.bookingOpen) return '';
  return `<form id="bookingForm" class="panel" style="margin-top:40px"><span class="eyebrow">Booking</span><h2>Book ${esc(artistName())}.</h2><p class="muted">Shows, festivals, private events, features and brand work. Send the details and the team will get back to you.</p><input hidden name="website" tabindex="-1" autocomplete="off"><label>Your name<input class="field" name="name" required maxlength="120" autocomplete="name"></label><label>Email<input class="field" name="email" type="email" required maxlength="254" autocomplete="email"></label><label>Company (optional)<input class="field" name="company" maxlength="120"></label><label>What kind of event<select class="field" name="eventType"><option>Show</option><option>Festival</option><option>Private event</option><option>Brand or sync</option><option>Feature</option><option>Press</option><option>Other</option></select></label><label>Date (optional)<input class="field" name="eventDate" type="date"></label><label>Where (optional)<input class="field" name="location" maxlength="160"></label><label>Budget (optional)<input class="field" name="budget" maxlength="60"></label><label>Details<textarea class="field" name="message" required minlength="10" maxlength="4000"></textarea></label><button class="btn">Send request</button><p role="status"></p></form>`;
}
function bindBooking() {
  const form = document.getElementById('bookingForm');
  if (!form) return;
  form.onsubmit = async event => {
    event.preventDefault();
    const button = form.querySelector('button'), status = form.querySelector('[role=status]');
    button.disabled = true;
    try { await postForm('booking', form); status.textContent = 'Thanks, your request was sent.'; form.reset(); }
    catch (error) { status.textContent = error.message; }
    finally { button.disabled = false; }
  };
}
