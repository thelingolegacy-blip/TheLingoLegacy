/* LINGOtalent MVP client. Talks to /api/lingotalent on the same origin. */
(function () {
  'use strict';

  var AGE_KEY = 'lingotalent.age';
  var RATER_KEY = 'lingotalent.rater';
  var API = '/api/lingotalent';

  function store(kind) {
    try { return kind === 'local' ? window.localStorage : window.sessionStorage; } catch (e) { return null; }
  }
  function getAge() {
    var s = store('session');
    var v = s && s.getItem(AGE_KEY);
    var n = v === null || v === undefined ? NaN : Number(v);
    return Number.isInteger(n) && n >= 0 && n <= 120 ? n : null;
  }
  function setAge(n) { var s = store('session'); if (s) s.setItem(AGE_KEY, String(n)); }
  function clearAge() { var s = store('session'); if (s) s.removeItem(AGE_KEY); }
  function band(age) { if (age === null || age < 16) return 'blocked'; return age < 18 ? 'minor' : 'adult'; }

  function raterId() {
    var s = store('local');
    var id = s && s.getItem(RATER_KEY);
    if (!id || !/^[a-z0-9_-]{8,64}$/i.test(id)) {
      var bytes = new Uint8Array(12);
      (window.crypto || {}).getRandomValues ? window.crypto.getRandomValues(bytes) : bytes.forEach(function (_, i) { bytes[i] = Math.floor(Math.random() * 256); });
      id = 'r-' + Array.prototype.map.call(bytes, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
      if (s) s.setItem(RATER_KEY, id);
    }
    return id;
  }

  function api(path, options) {
    options = options || {};
    var headers = Object.assign({ accept: 'application/json' }, options.headers || {});
    var age = getAge();
    if (age !== null) headers['x-lingotalent-age'] = String(age);
    return fetch(API + path, Object.assign({}, options, { headers: headers })).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (body) { return { status: res.status, body: body }; });
    });
  }

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'class') node.className = attrs[k];
      else if (k === 'text') node.textContent = attrs[k];
      else if (attrs[k] !== null && attrs[k] !== undefined) node.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { if (c) node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return node;
  }
  function pill(text, kind) { return el('span', { class: 'pill' + (kind ? ' ' + kind : ''), text: text }); }
  function initials(name) { return String(name || '?').split(/\s+/).map(function (p) { return p[0]; }).join('').slice(0, 2).toUpperCase(); }
  function artFor(id) { var arts = ['art-crimson', 'art-gold', 'art-night']; var h = 0; String(id).split('').forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) >>> 0; }); return arts[h % 3]; }
  function fmt(n) { return n === null || n === undefined ? '—' : Number(n).toFixed(2); }
  function profileHref(id) { return '/lingotalent/talent/profile/?id=' + encodeURIComponent(id); }

  // ----- Age gate -----
  var gate = document.querySelector('[data-gate]');
  var main = document.getElementById('main');

  function renderGate(mode, message) {
    if (!gate) return;
    gate.hidden = false;
    gate.innerHTML = '';
    var card = el('div', { class: 'gate-card', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'gate-title' });
    card.appendChild(el('p', { class: 'eyebrow', text: 'LINGOtalent · Ages 16+' }));
    if (mode === 'blocked') {
      card.appendChild(el('h2', { id: 'gate-title', text: 'LINGOtalent is for ages 16 and up' }));
      card.appendChild(el('p', { text: 'Thanks for stopping by. LINGOtalent is not open to visitors under 16.' }));
      card.appendChild(el('div', { class: 'actions' }, [
        el('a', { class: 'btn primary', href: '/', text: 'Back to The Lingo Legacy' }),
        el('button', { class: 'btn', type: 'button', 'data-gate-reset': '', text: 'I entered the wrong age' }),
      ]));
    } else {
      card.appendChild(el('h2', { id: 'gate-title', text: 'Confirm your age' }));
      card.appendChild(el('p', { text: 'LINGOtalent is for people 16 and older. Visitors aged 16–17 always see a filtered view with mature content hidden.' }));
      var form = el('form', { 'data-gate-form': '', novalidate: '' });
      form.appendChild(el('label', { for: 'gate-age', text: 'Your age' }));
      form.appendChild(el('input', { id: 'gate-age', name: 'age', type: 'number', min: '1', max: '120', inputmode: 'numeric', autocomplete: 'off', required: '' }));
      var check = el('label', { class: 'check' }, [el('input', { type: 'checkbox', name: 'policy', required: '' }), el('span', { text: 'I understand LINGOtalent allows R-rated language but never sexual content, and I agree to the content policy.' })]);
      form.appendChild(check);
      form.appendChild(el('p', { class: 'status err', 'data-gate-error': '', role: 'alert', text: message || '' }));
      form.appendChild(el('div', { class: 'actions' }, [
        el('button', { class: 'btn primary', type: 'submit', text: 'Enter LINGOtalent' }),
        el('a', { class: 'btn', href: '/lingotalent/policy/', text: 'Read the content policy' }),
      ]));
      card.appendChild(form);
    }
    gate.appendChild(card);
    var focusTarget = card.querySelector('input, button, a');
    if (focusTarget) focusTarget.focus();
  }

  function applyAgeState() {
    var age = getAge();
    var b = band(age);
    document.documentElement.setAttribute('data-age-band', b);
    var chip = document.querySelector('[data-age-chip]');
    if (chip) {
      chip.textContent = '';
      if (b === 'minor') chip.appendChild(document.createTextNode('Ages 16–17 · mature filter on '));
      else if (b === 'adult') chip.appendChild(document.createTextNode('18+ · '));
      if (b !== 'blocked') chip.appendChild(el('button', { type: 'button', 'data-age-change': '', text: 'Change' }));
    }
    document.querySelectorAll('[data-minor-notice]').forEach(function (n) { n.hidden = b !== 'minor'; });
    if (main) main.inert = b === 'blocked' && !!gate;
    if (!gate) return b;
    if (age === null) renderGate('ask');
    else if (b === 'blocked') renderGate('blocked');
    else gate.hidden = true;
    return b;
  }

  document.addEventListener('submit', function (e) {
    var form = e.target.closest('[data-gate-form]');
    if (!form) return;
    e.preventDefault();
    var err = form.querySelector('[data-gate-error]');
    var raw = form.elements.age.value.trim();
    if (!/^\d{1,3}$/.test(raw) || Number(raw) > 120) { err.textContent = 'Enter your age as a whole number.'; return; }
    if (!form.elements.policy.checked) { err.textContent = 'Please confirm you agree to the content policy.'; return; }
    setAge(Number(raw));
    var b = applyAgeState();
    if (b !== 'blocked') loadPage();
  });
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-gate-reset]') || e.target.closest('[data-age-change]')) {
      clearAge();
      applyAgeState();
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Tab' && gate && !gate.hidden) {
      var f = gate.querySelectorAll('input, button, a');
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  var menu = document.querySelector('[data-menu]');
  if (menu) menu.addEventListener('click', function () {
    var links = document.getElementById('navlinks');
    var open = links.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(open));
  });

  // ----- Rendering helpers -----
  function scoreBlock(score) {
    var wrap = el('div', { class: 'score-row' });
    wrap.appendChild(el('b', { text: fmt(score.talent_score) }));
    wrap.appendChild(el('span', { text: 'Talent Score · ' + score.rating_count + ' rating' + (score.rating_count === 1 ? '' : 's') + ' · avg ' + fmt(score.rating_count ? score.raw_average : null) }));
    return wrap;
  }

  function talentCard(t) {
    var card = el('a', { class: 'card talent-card link', href: profileHref(t.talent_id) });
    var head = el('div', { class: 'talent-head' });
    head.appendChild(el('div', { class: 'avatar ' + artFor(t.talent_id), 'aria-hidden': 'true', text: initials(t.display_name) }));
    var meta = el('div');
    meta.appendChild(el('h3', { text: t.display_name }));
    meta.appendChild(el('div', { class: 'meta', text: t.discipline }));
    head.appendChild(meta);
    card.appendChild(head);
    var pills = el('div', { class: 'pills' }, [pill('Sample profile', 'sample')]);
    if (t.content_rating === 'mature') pills.appendChild(pill('Mature · 18+', 'mature'));
    card.appendChild(pills);
    card.appendChild(el('p', { text: t.headline }));
    card.appendChild(scoreBlock(t.score || t));
    return card;
  }

  function showError(target, res) {
    target.textContent = '';
    var msg = (res && res.body && res.body.error) || 'Could not load this right now.';
    target.appendChild(el('p', { class: 'empty', text: msg }));
  }

  // ----- Pages -----
  function loadTalentGrid(target, limit) {
    return api('/talents').then(function (res) {
      target.textContent = '';
      if (res.status !== 200) return showError(target, res);
      var list = res.body.talents.slice().sort(function (a, b) { return (b.score.talent_score || 0) - (a.score.talent_score || 0); });
      if (limit) list = list.slice(0, limit);
      list.forEach(function (t) { target.appendChild(talentCard(t)); });
      if (!list.length) target.appendChild(el('p', { class: 'empty', text: 'No profiles to show.' }));
      var hidden = document.querySelector('[data-hidden-mature]');
      if (hidden) {
        hidden.hidden = !(res.body.hidden_mature > 0);
        hidden.textContent = res.body.hidden_mature > 0 ? res.body.hidden_mature + ' mature profile(s) hidden by the under-18 filter.' : '';
      }
    });
  }

  function loadScoreboard(target) {
    return api('/scoreboard').then(function (res) {
      target.textContent = '';
      if (res.status !== 200) return showError(target, res);
      var table = el('table', { class: 'table' });
      var thead = el('thead', {}, [el('tr', {}, ['Rank', 'Talent', 'Discipline', 'Talent Score', 'Raw average', 'Ratings'].map(function (h) { return el('th', { scope: 'col', text: h }); }))]);
      table.appendChild(thead);
      var tbody = el('tbody');
      res.body.scoreboard.forEach(function (t) {
        tbody.appendChild(el('tr', {}, [
          el('td', { class: 'rank', text: String(t.rank) }),
          el('td', {}, [el('a', { href: profileHref(t.talent_id), text: t.display_name }), ' ', pill('Sample', 'sample')]),
          el('td', { text: t.discipline }),
          el('td', { text: fmt(t.talent_score) }),
          el('td', { text: fmt(t.rating_count ? t.raw_average : null) }),
          el('td', { text: String(t.rating_count) }),
        ]));
      });
      table.appendChild(tbody);
      target.appendChild(table);
    });
  }

  function renderRules(target, rules) {
    target.textContent = '';
    (rules || []).forEach(function (r) { target.appendChild(el('li', { text: r })); });
  }

  function loadOpportunities(target, filter) {
    return api('/opportunities').then(function (res) {
      target.textContent = '';
      if (res.status !== 200) return showError(target, res);
      var items = res.body.opportunities.filter(function (o) { return !filter || filter === 'all' || o.source_type === filter; });
      items.forEach(function (o) {
        var card = el('article', { class: 'card' });
        var pills = el('div', { class: 'pills' }, [
          pill(o.source_label, o.source_type === 'verified_poster' ? 'verified' : 'public'),
          pill('Free to apply', 'free'),
          pill('Sample', 'sample'),
        ]);
        if (o.content_rating === 'mature') pills.appendChild(pill('Mature · 18+', 'mature'));
        card.appendChild(pills);
        card.appendChild(el('h3', { text: o.title }));
        card.appendChild(el('p', { text: o.organization + ' · ' + o.partnership }));
        card.appendChild(el('p', { text: o.summary }));
        var meta = [o.location, 'Closes ' + o.closes].concat(o.disciplines || []).join(' · ');
        card.appendChild(el('p', { class: 'hint', text: meta }));
        if (o.source_type === 'public_opening') card.appendChild(el('p', { class: 'hint', text: 'Public source: ' + o.public_source_url }));
        var status = el('p', { class: 'status', role: 'status' });
        var btn = el('button', { class: 'btn', type: 'button', text: 'Apply for free (demo)' });
        btn.addEventListener('click', function () {
          api('/opportunities/' + encodeURIComponent(o.opportunity_id) + '/apply', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' }).then(function (r) {
            status.textContent = r.body.message || r.body.error || '';
            status.className = 'status ' + (r.status === 200 ? 'ok' : 'err');
          });
        });
        card.appendChild(el('div', { class: 'actions' }, [btn]));
        card.appendChild(status);
        target.appendChild(card);
      });
      if (!items.length) target.appendChild(el('p', { class: 'empty', text: 'No opportunities to show.' }));
    });
  }

  function renderProfile(root, data) {
    var t = data.talent;
    var s = data.score;
    root.textContent = '';
    document.title = t.display_name + ' (SAMPLE) — LINGOtalent';

    var head = el('section', { class: 'panel' });
    var hero = el('div', { class: 'profile-hero' });
    hero.appendChild(el('div', { class: 'avatar ' + artFor(t.talent_id), 'aria-hidden': 'true', text: initials(t.display_name) }));
    var info = el('div');
    var pills = el('div', { class: 'pills' }, [pill('Sample profile', 'sample')]);
    if (t.content_rating === 'mature') pills.appendChild(pill('Mature · 18+', 'mature'));
    if (data.mature_filter) pills.appendChild(pill('Under-18 filter on', 'public'));
    info.appendChild(pills);
    info.appendChild(el('h1', { text: t.display_name, style: 'font-size:clamp(2rem,4.5vw,3.4rem);margin:10px 0 6px' }));
    info.appendChild(el('p', { class: 'hint', text: '@' + t.handle + ' · ' + t.discipline + ' · ' + t.location }));
    info.appendChild(el('p', { text: t.headline, style: 'margin:8px 0 0' }));
    hero.appendChild(info);
    head.appendChild(hero);
    head.appendChild(el('p', { text: t.bio, style: 'color:var(--muted)' }));
    head.appendChild(el('h2', { text: 'Skills', style: 'font-size:1.05rem;margin:14px 0 10px' }));
    var skills = el('ul', { class: 'skills', 'aria-label': 'Skills' });
    t.skills.forEach(function (k) { skills.appendChild(el('li', { text: k })); });
    head.appendChild(skills);

    var credits = el('section', { class: 'panel' }, [el('h2', { text: 'Credits' })]);
    var cl = el('ul', { class: 'list' });
    t.credits.forEach(function (c) {
      var li = el('li');
      var left = el('div', {}, [el('strong', { text: c.title }), el('span', { class: 'sub', text: c.role })]);
      li.appendChild(left);
      var right = el('div', { class: 'pills' }, [el('span', { class: 'hint', text: String(c.year) })]);
      if (c.content_rating === 'mature') right.appendChild(pill('Mature', 'mature'));
      li.appendChild(right);
      cl.appendChild(li);
    });
    if (!t.credits.length) cl.appendChild(el('li', { text: 'No credits listed.' }));
    credits.appendChild(cl);

    var media = el('section', { class: 'panel' }, [el('h2', { text: 'Media' }), el('p', { class: 'hint', text: 'Demo placeholders. Sample media only; nothing is uploaded in this MVP.' })]);
    var mg = el('div', { class: 'media-grid', style: 'margin-top:12px' });
    t.media.forEach(function (m) {
      var tile = el('div', { class: 'media ' + artFor(m.title), role: 'img', 'aria-label': m.title + ' (' + m.kind + ', sample)' });
      tile.appendChild(el('span', { class: 'kind pill', text: m.kind }));
      if (m.duration) tile.appendChild(el('span', { class: 'play', 'aria-hidden': 'true', text: '▶' }));
      tile.appendChild(el('strong', { text: m.title }));
      if (m.duration) tile.appendChild(el('small', { text: m.duration }));
      if (m.content_rating === 'mature') tile.appendChild(pill('Mature · 18+', 'mature'));
      mg.appendChild(tile);
    });
    media.appendChild(mg);

    // Score panel
    var score = el('section', { class: 'panel', 'aria-labelledby': 'score-title' });
    score.appendChild(el('h2', { id: 'score-title', text: 'Talent Score' }));
    var big = el('div', { class: 'score-big' });
    big.appendChild(el('div', { class: 'value', text: fmt(s.talent_score) }));
    var sub = el('div');
    sub.appendChild(el('div', { text: 'out of 10' }));
    sub.appendChild(el('div', { class: 'sub', text: 'Raw average ' + fmt(s.rating_count ? s.raw_average : null) + ' · Weighted average ' + fmt(s.rating_count ? s.weighted_average : null) + ' · ' + s.rating_count + ' rating' + (s.rating_count === 1 ? '' : 's') }));
    big.appendChild(sub);
    score.appendChild(big);
    var bars = el('div', { class: 'bars', 'aria-label': 'Rating distribution' });
    var max = Math.max.apply(null, Object.keys(s.distribution).map(function (k) { return s.distribution[k]; }).concat([1]));
    for (var v = 10; v >= 1; v -= 1) {
      var count = s.distribution[v] || 0;
      bars.appendChild(el('div', { class: 'bar' }, [el('span', { text: String(v) }), el('span', { class: 'track' }, [el('i', { style: 'width:' + (count / max * 100) + '%' })]), el('span', { text: String(count) })]));
    }
    score.appendChild(bars);
    var det = el('details', { class: 'explain', open: '' });
    det.appendChild(el('summary', { text: 'How this score is calculated' }));
    var f = s.formula;
    det.appendChild(el('p', { class: 'hint', text: 'Talent Score = ' + f.expression + ' = (3 × 7.0 + ' + f.weighted_total + ') / (3 + ' + f.weight_sum + ')' + (s.talent_score === null ? '' : ' = ' + fmt(s.talent_score)) }));
    var notes = el('ul');
    (s.notes || []).forEach(function (n) { notes.appendChild(el('li', { text: n })); });
    det.appendChild(notes);
    var rules = el('ol');
    renderRules(rules, data.score_rules);
    det.appendChild(rules);
    score.appendChild(det);

    // Rating form
    var rate = el('section', { class: 'panel', 'aria-labelledby': 'rate-title' });
    rate.appendChild(el('h2', { id: 'rate-title', text: 'Rate ' + t.display_name }));
    rate.appendChild(el('p', { class: 'hint', text: 'Everyone 16+ can rate, free. One rating per person; rating again replaces your earlier score. You cannot rate yourself.' }));
    var form = el('form', { class: 'rate', novalidate: '' });
    var fs = el('fieldset', { class: 'scale' });
    fs.appendChild(el('legend', { text: 'Score (1 = low, 10 = outstanding)' }));
    for (var i = 1; i <= 10; i += 1) {
      var id = 'score-' + i;
      fs.appendChild(el('label', { for: id }, [el('input', { type: 'radio', name: 'score', id: id, value: String(i) }), el('span', { text: String(i) })]));
    }
    form.appendChild(fs);
    form.appendChild(el('label', { for: 'rate-comment', text: 'Comment (optional)' }));
    form.appendChild(el('textarea', { id: 'rate-comment', name: 'comment', maxlength: '280', placeholder: 'What stood out? R-rated language is fine. No sexual content.' }));
    form.appendChild(el('p', { class: 'hint', text: 'Up to 280 characters. Comments are checked for sexual content.' }));
    form.appendChild(el('button', { class: 'btn primary', type: 'submit', text: 'Submit rating' }));
    var status = el('p', { class: 'status', role: 'status', 'data-rate-status': '' });
    form.appendChild(status);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var chosen = form.querySelector('input[name=score]:checked');
      if (!chosen) { status.textContent = 'Choose a score from 1 to 10.'; status.className = 'status err'; return; }
      api('/talents/' + encodeURIComponent(t.talent_id) + '/ratings', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-lingotalent-rater': raterId() },
        body: JSON.stringify({ score: Number(chosen.value), comment: form.elements.comment.value }),
      }).then(function (r) {
        status.textContent = r.body.message || r.body.error || 'Could not submit rating.';
        status.className = 'status ' + (r.status < 300 ? 'ok' : 'err');
        if (r.status < 300) loadProfile(root, true);
      });
    });
    rate.appendChild(form);

    var comments = el('section', { class: 'panel', 'aria-labelledby': 'comments-title' }, [el('h2', { id: 'comments-title', text: 'Ratings and comments' })]);
    var commentList = el('ul', { class: 'list', 'data-comments': '' });
    comments.appendChild(commentList);

    var left = el('div', { class: 'stack' }, [head, credits, media]);
    var right = el('div', { class: 'stack' }, [score, rate, comments]);
    var layout = el('div', { class: 'profile' }, [left, right]);
    root.appendChild(el('p', {}, [el('a', { href: '/lingotalent/talent/', class: 'hint', text: '← All talent' })]));
    root.appendChild(layout);

    api('/talents/' + encodeURIComponent(t.talent_id) + '/ratings').then(function (r) {
      commentList.textContent = '';
      if (r.status !== 200) return;
      var items = r.body.ratings.filter(function (x) { return x.comment; });
      items.forEach(function (x) {
        var li = el('li');
        li.appendChild(el('div', {}, [el('strong', { text: x.comment }), el('span', { class: 'sub', text: x.rater_label + (x.verified_rater ? ' · verified rater' : '') })]));
        var p = el('div', { class: 'pills' }, [pill(x.score + '/10')]);
        if (x.sample) p.appendChild(pill('Sample', 'sample'));
        li.appendChild(p);
        commentList.appendChild(li);
      });
      if (!items.length) commentList.appendChild(el('li', { text: 'No comments yet.' }));
    });
  }

  function loadProfile(root, keepScroll) {
    var id = new URLSearchParams(location.search).get('id') || '';
    if (!/^[a-z0-9._-]{1,64}$/i.test(id)) {
      root.textContent = '';
      root.appendChild(el('p', { class: 'empty', text: 'Choose a profile from the talent directory.' }));
      root.appendChild(el('p', {}, [el('a', { class: 'btn', href: '/lingotalent/talent/', text: 'Open talent directory' })]));
      return Promise.resolve();
    }
    var y = window.scrollY;
    return api('/talents/' + encodeURIComponent(id)).then(function (res) {
      if (res.status !== 200) {
        root.textContent = '';
        root.appendChild(el('p', { class: 'empty', text: res.status === 404 ? 'This profile is not available.' : (res.body.error || 'Could not load this profile.') }));
        root.appendChild(el('p', {}, [el('a', { class: 'btn', href: '/lingotalent/talent/', text: 'Back to talent directory' })]));
        return;
      }
      var statusText = keepScroll ? (root.querySelector('[data-rate-status]') || {}).textContent : '';
      var statusClass = keepScroll ? (root.querySelector('[data-rate-status]') || {}).className : '';
      var checked = keepScroll ? (root.querySelector('input[name=score]:checked') || {}).value : null;
      renderProfile(root, res.body);
      if (keepScroll) {
        var st = root.querySelector('[data-rate-status]');
        if (st) { st.textContent = statusText; st.className = statusClass; }
        if (checked) { var c = root.querySelector('input[name=score][value="' + checked + '"]'); if (c) c.checked = true; }
        window.scrollTo(0, y);
      }
    });
  }

  var loaded = false;
  function loadPage() {
    var b = band(getAge());
    if (b === 'blocked') return;
    var featured = document.querySelector('[data-featured]');
    if (featured) loadTalentGrid(featured, 3);
    var dir = document.querySelector('[data-directory]');
    if (dir) loadTalentGrid(dir, 0);
    var board = document.querySelector('[data-scoreboard]');
    if (board) loadScoreboard(board);
    var rules = document.querySelector('[data-score-rules]');
    if (rules) api('/policy').then(function (r) { if (r.status === 200) renderRules(rules, r.body.score_rules); });
    var opps = document.querySelector('[data-opportunities]');
    if (opps) {
      var current = 'all';
      loadOpportunities(opps, current);
      document.querySelectorAll('[data-opp-filter]').forEach(function (btn) {
        if (btn.dataset.bound) return;
        btn.dataset.bound = '1';
        btn.addEventListener('click', function () {
          current = btn.getAttribute('data-opp-filter');
          document.querySelectorAll('[data-opp-filter]').forEach(function (b2) { b2.setAttribute('aria-pressed', String(b2 === btn)); });
          loadOpportunities(opps, current);
        });
      });
    }
    var profile = document.querySelector('[data-profile]');
    if (profile) loadProfile(profile, false);
    loaded = true;
  }

  applyAgeState();
  if (!loaded) loadPage();
})();
