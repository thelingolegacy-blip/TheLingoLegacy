const state = {
  token: sessionStorage.getItem('lingotalent.preview.token') || '',
  me: null,
  view: 'feed',
  library: null,
  audio: null,
  uiSound: localStorage.getItem('lingotalent.uiSound') === 'on',
  motionPaused: localStorage.getItem('lingotalent.motion') === 'paused',
};

function icon(name) {
  return `<svg class="icon" aria-hidden="true"><use href="/lingotalent/icons.svg#lt-${name}"></use></svg>`;
}

function motionAllowed() {
  return !state.motionPaused && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function applyChrome() {
  document.body.classList.toggle('motion-paused', state.motionPaused || window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const soundBtn = $('[data-sound-toggle]');
  const motionBtn = $('[data-motion-toggle]');
  if (soundBtn) {
    soundBtn.setAttribute('aria-pressed', String(state.uiSound));
    soundBtn.querySelector('span').textContent = state.uiSound ? 'Sound on' : 'Sound off';
  }
  if (motionBtn) {
    motionBtn.setAttribute('aria-pressed', String(state.motionPaused));
    motionBtn.querySelector('span').textContent = state.motionPaused ? 'Resume motion' : 'Pause motion';
  }
}

function playUiSound(kind) {
  if (!state.uiSound) return;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  const ctx = state.audio && state.audio.state !== 'closed' ? state.audio : new AudioCtx();
  state.audio = ctx;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  const tones = { click: 520, like: 660, follow: 440, rate: 587, send: 392 };
  osc.type = 'sine';
  osc.frequency.setValueAtTime(tones[kind] || 500, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.05, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
  osc.start(now);
  osc.stop(now + 0.18);
}

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

async function api(path, { method = 'GET', body, headers } = {}) {
  const requestHeaders = { ...(headers || {}) };
  if (state.token) requestHeaders.authorization = `Bearer ${state.token}`;
  if (body && !(body instanceof Blob) && !requestHeaders['content-type']) {
    requestHeaders['content-type'] = 'application/json';
  }
  const response = await fetch(path, {
    method,
    headers: requestHeaders,
    body: body instanceof Blob ? body : body ? JSON.stringify(body) : undefined,
  });
  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json') ? await response.json() : null;
  if (!response.ok) {
    const error = new Error(payload?.error || 'Request failed');
    error.payload = payload;
    error.status = response.status;
    throw error;
  }
  return payload;
}

function show(el, on) { el.classList.toggle('hidden', !on); }

function setView(view) {
  state.view = view;
  $$('[data-panel]').forEach((panel) => show(panel, panel.dataset.panel === view));
  $$('[data-view]').forEach((btn) => {
    if (btn.dataset.view === view) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  });
  renderView();
}

function escapeHtml(value) {
  return String(value || '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[char]));
}

function backgroundUrl(profile) {
  if (profile.background_kind === 'upload' && profile.background_media_key) {
    return `/api/lingotalent/media/${encodeURIComponent(profile.background_media_key)}`;
  }
  const map = {
    'crimson-veil': '/lingotalent/backgrounds/crimson-veil.svg',
    'gold-atelier': '/lingotalent/backgrounds/gold-atelier.svg',
    'night-grid': '/lingotalent/backgrounds/night-grid.svg',
  };
  return map[profile.background_id] || '';
}

function profileHeroClass(profile) {
  return [
    'profile-hero',
    `theme-${profile.theme_id || 'obsidian'}`,
    `bg-${profile.background_id || 'crimson-veil'}`,
    `frame-${profile.frame_id || 'gold-line'}`,
    `accent-${profile.accent_id || 'crimson'}`,
  ].join(' ');
}

function profileHeroStyle(profile) {
  const url = backgroundUrl(profile);
  return url ? `background-image:url('${url}')` : '';
}

function playLibrarySound(soundId) {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  if (state.audio) state.audio.close();
  const ctx = new AudioCtx();
  state.audio = ctx;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  if (soundId === 'studio-pulse') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(146, now);
    osc.frequency.exponentialRampToValueAtTime(196, now + 0.4);
  } else if (soundId === 'night-reel') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(174, now + 0.6);
  } else if (soundId === 'house-lights') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(196, now);
    osc.frequency.exponentialRampToValueAtTime(330, now + 0.5);
  } else if (soundId === 'cue-bell') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(784, now);
    osc.frequency.exponentialRampToValueAtTime(988, now + 0.12);
  } else if (soundId === 'warm-room') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.linearRampToValueAtTime(130, now + 0.7);
  } else {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(392, now);
    osc.frequency.setValueAtTime(523, now + 0.18);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.08, now + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);
  osc.start(now);
  osc.stop(now + 0.85);
}

async function enterApp() {
  const status = await api('/api/lingotalent/status');
  show($('[data-landing]'), false);
  show($('[data-sample-banner]'), true);
  if (!state.token) {
    show($('[data-gate]'), true);
    const box = $('[data-preview-login]');
    if (status.identity.preview_identity) {
      box.innerHTML = `
        <p>Open a labeled SAMPLE preview session. This is not public LINGO ID login.</p>
        <div class="row">
          ${['mira.voss', 'andre.cole', 'jordan.hale', 'riley.poster', 'public.member', 'mod.preview']
            .map((handle) => `<button class="ghost" type="button" data-preview-handle="${handle}">SAMPLE ${handle}</button>`).join('')}
        </div>`;
      $$('[data-preview-handle]').forEach((btn) => btn.addEventListener('click', () => startPreview(btn.dataset.previewHandle)));
    } else {
      box.innerHTML = `<p>Public LINGO ID login is still gated. <a href="/lingo-id/">Review LINGO ID status</a>.</p>`;
    }
    return;
  }
  try {
    state.me = await api('/api/lingotalent/me');
    state.library = await api('/api/lingotalent/library');
    show($('[data-gate]'), false);
    show($('[data-app]'), true);
    show($('[data-bottom]'), true);
    document.body.classList.add('app-open');
    $$('[data-enter]').forEach((btn) => { btn.hidden = true; });
    $('[data-session-label]').textContent = `${state.me.account.display_name} · @${state.me.account.handle}${state.me.under_18 ? ' · under-18 mature filter on' : ''}`;
    setView(state.view);
  } catch (error) {
    state.token = '';
    sessionStorage.removeItem('lingotalent.preview.token');
    show($('[data-gate]'), true);
    $('[data-preview-login]').innerHTML = `<p>${escapeHtml(error.message)}</p>`;
  }
}

async function startPreview(handle) {
  const session = await api('/api/lingotalent/preview/session', { method: 'POST', body: { handle } });
  state.token = session.token;
  sessionStorage.setItem('lingotalent.preview.token', session.token);
  await enterApp();
}

async function renderView() {
  const panel = $(`[data-panel="${state.view}"]`);
  panel.innerHTML = '<p class="muted">Loading…</p>';
  try {
    if (state.view === 'feed') await renderFeed(panel);
    if (state.view === 'discover') await renderDiscover(panel);
    if (state.view === 'scoreboard') await renderScoreboard(panel);
    if (state.view === 'opportunities') await renderOpportunities(panel);
    if (state.view === 'messages') await renderMessages(panel);
    if (state.view === 'profile') await renderProfile(panel);
    if (state.view === 'moderation') await renderModeration(panel);
  } catch (error) {
    panel.innerHTML = `<p>${escapeHtml(error.message)}</p>`;
  }
}

async function renderFeed(panel) {
  const feed = await api('/api/lingotalent/feed');
  panel.innerHTML = `
    <form class="card stack" data-compose>
      <h2>Feed</h2>
      <label>New post<textarea name="body" required maxlength="500" placeholder="Share work, a reel note, or a credit."></textarea></label>
      <label>Content rating
        <select name="content_rating"><option value="general">General</option><option value="mature">Mature theme / language</option></select>
      </label>
      <label>Image or video<input name="media" type="file" accept="image/png,image/jpeg,image/webp,video/mp4,video/webm"></label>
      <button class="talent-btn" type="submit">${icon('send')} Post</button>
    </form>
    <div class="grid">${feed.posts.map(postCard).join('') || '<p class="muted">No posts in this view.</p>'}</div>`;
  $('[data-compose]', panel).addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    let media_key;
    let media_type;
    const file = form.media.files[0];
    if (file) {
      const uploaded = await fetch('/api/lingotalent/media', {
        method: 'POST',
        headers: { authorization: `Bearer ${state.token}`, 'content-type': file.type },
        body: file,
      }).then((response) => response.json());
      media_key = uploaded.media_key;
      media_type = uploaded.media_type;
    }
    await api('/api/lingotalent/posts', { method: 'POST', body: { body: form.body.value, content_rating: form.content_rating.value, media_key, media_type } });
    playUiSound('send');
    await renderFeed(panel);
  });
  $$('[data-like]', panel).forEach((btn) => btn.addEventListener('click', async () => {
    btn.classList.add('is-on');
    playUiSound('like');
    await api(`/api/lingotalent/posts/${btn.dataset.like}/like`, { method: 'POST', body: {} });
    await renderFeed(panel);
  }));
  $$('[data-reply-form]', panel).forEach((form) => form.addEventListener('submit', async (event) => {
    event.preventDefault();
    await api(`/api/lingotalent/posts/${form.dataset.replyForm}/replies`, { method: 'POST', body: { body: form.body.value } });
    await renderFeed(panel);
  }));
  $$('[data-report]', panel).forEach((btn) => btn.addEventListener('click', async () => {
    await api('/api/lingotalent/reports', { method: 'POST', body: { target_type: 'post', target_id: btn.dataset.report, reason: btn.dataset.reason } });
    btn.textContent = 'Reported';
  }));
}

function postCard(post) {
  const mediaLabel = `Post media from ${post.author?.display_name || 'a LINGOtalent member'}`;
  const media = post.media_key
    ? (String(post.media_type || '').startsWith('video')
      ? `<video controls aria-label="${escapeHtml(mediaLabel)}" src="/api/lingotalent/media/${encodeURIComponent(post.media_key)}"></video>`
      : `<img alt="${escapeHtml(mediaLabel)}" src="/api/lingotalent/media/${encodeURIComponent(post.media_key)}">`)
    : '';
  return `<article class="card post">
    <div class="row"><strong>${escapeHtml(post.author?.display_name)}</strong><span class="muted">@${escapeHtml(post.author?.handle)}</span>
    ${post.sample ? '<span class="pill">SAMPLE</span>' : ''}<span class="pill">${escapeHtml(post.content_rating)}</span></div>
    <p>${escapeHtml(post.body)}</p>${media}
    <div class="row">
      <button class="ghost like-btn${post.liked ? ' is-on' : ''}" type="button" data-like="${post.post_id}">${icon('like')} Like · ${post.like_count}</button>
      <button class="ghost" type="button" data-report="${post.post_id}" data-reason="sexual_content">${icon('report')} Report sexual content</button>
      <button class="ghost" type="button" data-report="${post.post_id}" data-reason="harassment">${icon('report')} Report</button>
    </div>
    <div class="stack">${(post.replies || []).map((reply) => `<p class="muted"><strong>@${escapeHtml(reply.author?.handle)}</strong> ${escapeHtml(reply.body)}</p>`).join('')}</div>
    <form class="row" data-reply-form="${post.post_id}"><input name="body" required maxlength="280" placeholder="Reply"><button class="ghost" type="submit">${icon('reply')} Reply</button></form>
  </article>`;
}

async function renderDiscover(panel) {
  const data = await api('/api/lingotalent/discover');
  panel.innerHTML = `<div class="card"><h2>Discover opted-in talent</h2><p class="muted">Only talent who created a profile and opted in appear here. There is no covert people search.</p></div>
    <div class="grid">${data.results.map((row) => `<article class="card"><h3>${escapeHtml(row.account.display_name)}</h3><p class="muted">@${escapeHtml(row.account.handle)}</p><p>${escapeHtml(row.headline)}</p><button class="ghost" type="button" data-open-profile="${escapeHtml(row.account.handle)}">Open portfolio</button></article>`).join('')}</div>`;
  $$('[data-open-profile]', panel).forEach((btn) => btn.addEventListener('click', () => {
    state.view = 'profile';
    state.openHandle = btn.dataset.openProfile;
    setView('profile');
  }));
}

async function renderScoreboard(panel) {
  const data = await api('/api/lingotalent/scoreboard');
  panel.innerHTML = `<div class="card stack">
      <h2>Scoreboard</h2>
      <p class="muted">Everyone can rate opted-in talent. Scores are weighted and explained.</p>
      <form class="row" data-compare>
        <input name="a" placeholder="handle a" value="mira.voss">
        <input name="b" placeholder="handle b" value="andre.cole">
        <button class="talent-btn" type="submit">${icon('compare')} Compare</button>
      </form>
    </div>
    <div class="grid">${data.scoreboard.map((row) => `<article class="card">
      <div class="row"><span class="pill">#${row.rank}</span>${row.sample ? '<span class="pill">SAMPLE</span>' : ''}</div>
      <h3>${escapeHtml(row.account.display_name)}</h3>
      <p class="score">${row.weighted_score}</p>
      <p class="muted">${row.rating_count} ratings · raw ${row.raw_average}</p>
      <ul class="why">${row.why.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
      <form class="row" data-rate="${escapeHtml(row.handle)}"><input name="score" type="number" min="1" max="10" required placeholder="1-10"><button class="ghost rate-btn" type="submit">${icon('rate')} Rate</button></form>
    </article>`).join('')}</div>`;
  const compareOut = document.createElement('div');
  compareOut.className = 'compare';
  compareOut.dataset.compareOut = '';
  panel.querySelector('.card.stack')?.after(compareOut);
  $('[data-compare]', panel).addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const compared = await api(`/api/lingotalent/compare?a=${encodeURIComponent(form.a.value)}&b=${encodeURIComponent(form.b.value)}`);
    $('[data-compare-out]', panel).innerHTML = [compared.left, compared.right].map(profileSummary).join('');
  });
  $$('[data-rate]', panel).forEach((form) => form.addEventListener('submit', async (event) => {
    event.preventDefault();
    form.querySelector('button')?.classList.add('is-on');
    playUiSound('rate');
    await api('/api/lingotalent/ratings', { method: 'POST', body: { handle: form.dataset.rate, score: Number(form.score.value) } });
    await renderScoreboard(panel);
  }));
}

function profileSummary(profile) {
  return `<article class="card">
    <h3>${escapeHtml(profile.account.display_name)}</h3>
    <p class="score">${profile.score?.weighted_score ?? '—'}</p>
    <p>${escapeHtml(profile.headline)}</p>
    <p class="muted">${(profile.skills || []).map(escapeHtml).join(' · ')}</p>
    <ul class="why">${(profile.score?.why || []).map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
  </article>`;
}

async function renderOpportunities(panel) {
  const data = await api('/api/lingotalent/opportunities');
  panel.innerHTML = `<div class="card"><h2>Opportunity board</h2><p class="muted">Verified posters only. Public openings are labeled. Talent never pays to apply. No listing is an official studio partnership.</p></div>
    <div class="grid">${data.opportunities.map((item) => `<article class="card">
      <span class="pill">${escapeHtml(item.label)}</span>
      ${item.sample ? '<span class="pill">SAMPLE</span>' : ''}
      <h3>${escapeHtml(item.title)}</h3>
      <p>${escapeHtml(item.body)}</p>
      ${item.public_url ? `<p><a href="${escapeHtml(item.public_url)}" rel="noopener noreferrer">Public opening link</a></p>` : ''}
      <div class="row">
        <button class="talent-btn" type="button" data-apply="${item.opportunity_id}">${icon('apply')} Apply free</button>
        <button class="ghost" type="button" data-fake="${item.opportunity_id}">${icon('report')} Report fake casting</button>
      </div>
    </article>`).join('')}</div>`;
  $$('[data-apply]', panel).forEach((btn) => btn.addEventListener('click', async () => {
    await api(`/api/lingotalent/opportunities/${btn.dataset.apply}/apply`, { method: 'POST', body: { note: 'Preview application' } });
    btn.textContent = 'Applied';
  }));
  $$('[data-fake]', panel).forEach((btn) => btn.addEventListener('click', async () => {
    await api('/api/lingotalent/reports', { method: 'POST', body: { target_type: 'opportunity', target_id: btn.dataset.fake, reason: 'fake_casting' } });
    btn.textContent = 'Reported';
  }));
}

async function renderMessages(panel) {
  const data = await api('/api/lingotalent/messages');
  panel.innerHTML = `<form class="card stack" data-dm>
      <h2>Messages</h2>
      <p class="muted">DMs always use real account identity. Anonymous mode is not in this MVP.</p>
      <label>To handle<input name="handle" required placeholder="mira.voss"></label>
      <label>Message<textarea name="body" required maxlength="500"></textarea></label>
      <button class="talent-btn" type="submit">${icon('send')} Send</button>
    </form>
    <div class="grid">${data.threads.map((thread) => `<article class="card"><h3>@${escapeHtml(thread.with?.handle)}</h3>${thread.messages.map((message) => `<p>${escapeHtml(message.body)}</p>`).join('')}</article>`).join('') || '<p class="muted">No messages yet.</p>'}</div>`;
  $('[data-dm]', panel).addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    await api('/api/lingotalent/messages', { method: 'POST', body: { handle: form.handle.value, body: form.body.value } });
    playUiSound('send');
    await renderMessages(panel);
  });
}

async function renderProfile(panel) {
  const handle = state.openHandle || state.me.account.handle;
  state.openHandle = '';
  const data = await api(`/api/lingotalent/profiles/${encodeURIComponent(handle)}`);
  const profile = data.profile;
  const mine = profile.account.handle === state.me.account.handle;
  panel.innerHTML = `
    <section class="${profileHeroClass(profile)}" style="${profileHeroStyle(profile)}">
      <span class="pill">${profile.sample ? 'SAMPLE portfolio' : 'Portfolio'}</span>
      ${profile.badge_id && profile.badge_id !== 'none' ? `<span class="pill">${icon('badge')} ${escapeHtml(profile.badge_id.replace(/-/g, ' '))}</span>` : ''}
      <h2>${escapeHtml(profile.account.display_name)}</h2>
      <p>@${escapeHtml(profile.account.handle)} · ${escapeHtml(profile.headline)}</p>
    </section>
    <article class="card stack">
      <p>${escapeHtml(profile.bio)}</p>
      <p class="muted">${(profile.skills || []).map(escapeHtml).join(' · ')}</p>
      <p class="muted">${(profile.credits || []).map(escapeHtml).join(' · ')}</p>
      <p>Availability: ${escapeHtml(profile.availability)}</p>
      ${profile.score ? `<p class="score">${profile.score.weighted_score}</p><ul class="why">${profile.score.why.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>` : ''}
      <div class="row">
        <button class="ghost follow-btn" type="button" data-follow="${escapeHtml(profile.account.handle)}">${icon('follow')} Follow</button>
        ${profile.sound_id ? `<button class="ghost" type="button" data-play-sound="${escapeHtml(profile.sound_id)}">${icon('play')} Play profile sound</button>` : ''}
      </div>
      <p class="muted">Profile sound never autoplays. Playback starts only after you press play.</p>
    </article>
    ${mine ? customizeForm(profile) : ''}`;
  $('[data-follow]', panel)?.addEventListener('click', async (event) => {
    const button = event.currentTarget;
    await api('/api/lingotalent/follow', { method: 'POST', body: { handle: profile.account.handle } });
    button.classList.add('is-on');
    button.innerHTML = `${icon('follow')} Following`;
    playUiSound('follow');
  });
  $('[data-play-sound]', panel)?.addEventListener('click', (event) => {
    if (!profile.sound_opt_in && mine) {
      event.currentTarget.textContent = 'Sound is saved as opt-in; playing now because you pressed play';
    }
    playLibrarySound(event.currentTarget.dataset.playSound);
  });
  $('[data-customize]', panel)?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    let background_media_key = profile.background_media_key || null;
    const upload = form.background_upload.files[0];
    if (upload) {
      const uploaded = await fetch('/api/lingotalent/media', {
        method: 'POST',
        headers: { authorization: `Bearer ${state.token}`, 'content-type': upload.type },
        body: upload,
      }).then((response) => response.json());
      background_media_key = uploaded.media_key;
    }
    await api('/api/lingotalent/profile', {
      method: 'PUT',
      body: {
        headline: form.headline.value,
        bio: form.bio.value,
        skills: form.skills.value.split(',').map((item) => item.trim()).filter(Boolean),
        credits: form.credits.value.split(',').map((item) => item.trim()).filter(Boolean),
        availability: form.availability.value,
        discoverable: form.discoverable.checked,
        theme_id: form.theme_id.value,
        background_id: form.background_id.value,
        background_media_key,
        accent_id: form.accent_id.value,
        frame_id: form.frame_id.value,
        badge_id: form.badge_id.value,
        sound_id: form.sound_id.value,
        sound_opt_in: form.sound_opt_in.checked,
      },
    });
    playUiSound('click');
    await renderProfile(panel);
  });
}

function customizeForm(profile) {
  const lib = state.library;
  return `<form class="card stack" data-customize>
    <h3>Customize portfolio</h3>
    <label>Headline<input name="headline" value="${escapeHtml(profile.headline)}"></label>
    <label>Bio<textarea name="bio">${escapeHtml(profile.bio)}</textarea></label>
    <label>Skills<input name="skills" value="${escapeHtml((profile.skills || []).join(', '))}"></label>
    <label>Credits<input name="credits" value="${escapeHtml((profile.credits || []).join(', '))}"></label>
    <label>Availability<input name="availability" value="${escapeHtml(profile.availability)}"></label>
    <label>Theme<select name="theme_id">${lib.themes.map((theme) => `<option value="${theme.id}" ${theme.id === profile.theme_id ? 'selected' : ''}>${theme.name}</option>`).join('')}</select></label>
    <label>Background<select name="background_id">${lib.backgrounds.map((item) => `<option value="${item.id}" ${item.id === profile.background_id ? 'selected' : ''}>${item.name} · ${item.kind}</option>`).join('')}</select></label>
    <label>Upload background image<input name="background_upload" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml"></label>
    <label>Accent color<select name="accent_id">${lib.accents.map((item) => `<option value="${item.id}" ${item.id === profile.accent_id ? 'selected' : ''}>${item.name}</option>`).join('')}</select></label>
    <div class="swatch-row" aria-hidden="true">${lib.accents.map((item) => `<span class="swatch" style="background:${item.value}"></span>`).join('')}</div>
    <label>Frame<select name="frame_id">${lib.frames.map((item) => `<option value="${item.id}" ${item.id === profile.frame_id ? 'selected' : ''}>${item.name}</option>`).join('')}</select></label>
    <label>Badge<select name="badge_id">${lib.badges.map((item) => `<option value="${item.id}" ${item.id === profile.badge_id ? 'selected' : ''}>${item.name}</option>`).join('')}</select></label>
    <label>Profile sound<select name="sound_id"><option value="">None</option>${lib.sounds.map((sound) => `<option value="${sound.id}" ${sound.id === profile.sound_id ? 'selected' : ''}>${sound.name}</option>`).join('')}</select></label>
    <label><input name="sound_opt_in" type="checkbox" ${profile.sound_opt_in ? 'checked' : ''}> Opt in to profile sound</label>
    <label><input name="discoverable" type="checkbox" ${profile.discoverable ? 'checked' : ''}> Opt in to discovery</label>
    <button class="talent-btn" type="submit">Save profile</button>
  </form>`;
}

async function renderModeration(panel) {
  if (state.me.account.role !== 'moderator' && state.me.account.role !== 'admin') {
    panel.innerHTML = '<p class="muted">The report queue is limited to moderators. Use SAMPLE mod.preview to review it.</p>';
    return;
  }
  const data = await api('/api/lingotalent/moderation/queue');
  panel.innerHTML = `<div class="card"><h2>Report queue</h2></div>
    <div class="grid">${data.reports.map((report) => `<article class="card"><p>${escapeHtml(report.reason)} · ${escapeHtml(report.target_type)} ${escapeHtml(report.target_id)}</p><p class="muted">${escapeHtml(report.details)}</p><button class="ghost" type="button" data-resolve="${report.report_id}">Mark actioned</button></article>`).join('') || '<p class="muted">Queue is empty.</p>'}</div>`;
  $$('[data-resolve]', panel).forEach((btn) => btn.addEventListener('click', async () => {
    await api('/api/lingotalent/moderation/resolve', { method: 'POST', body: { report_id: btn.dataset.resolve, status: 'actioned' } });
    await renderModeration(panel);
  }));
}

$$('[data-enter]').forEach((btn) => btn.addEventListener('click', enterApp));
$$('[data-view]').forEach((btn) => btn.addEventListener('click', () => setView(btn.dataset.view)));
$('[data-sound-toggle]')?.addEventListener('click', () => {
  state.uiSound = !state.uiSound;
  localStorage.setItem('lingotalent.uiSound', state.uiSound ? 'on' : 'off');
  applyChrome();
  playUiSound('click');
});
$('[data-motion-toggle]')?.addEventListener('click', () => {
  state.motionPaused = !state.motionPaused;
  localStorage.setItem('lingotalent.motion', state.motionPaused ? 'paused' : 'on');
  applyChrome();
});
applyChrome();
