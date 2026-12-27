(function () {
  var P = window.PORTFOLIO;
  var app = document.getElementById('app');
  var nav = document.getElementById('nav');

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function url(u) { return /^https:\/\//.test(u || '') ? u : ''; }
  function ext(href, text) { return href ? '<a href="' + esc(href) + '" target="_blank" rel="noopener noreferrer">' + text + '</a>' : ''; }
  function evDone(p) { return p.evidence.filter(function (e) { return e.done; }).length; }
  function status(s) { return { done: 'Done', progress: 'In progress', planned: 'Planned' }[s]; }
  function pid(i) { return 'P' + (i + 1); }

  var routes = [{ id: 'overview', label: 'Overview' }].concat(P.projects.map(function (p) { return { id: p.id, label: p.title }; }));
  nav.innerHTML = routes.map(function (r) { return '<a href="#' + esc(r.id) + '" data-r="' + esc(r.id) + '">' + esc(r.label) + '</a>'; }).join('');

  function lab(n, t) { return '<p class="lab"><b>' + n + '</b>' + esc(t) + '</p>'; }

  function overview() {
    var c = P.contact;
    var side = '<aside class="side"><h1>' + esc(P.name) + '</h1><p class="role">' + esc(P.role) + '<br>' + esc(P.location) + '</p><ul>' +
      '<li>' + ext(url(c.github), 'GitHub') + '</li><li>' + ext(url(c.linkedin), 'LinkedIn') + '</li>' +
      (url(c.docs) ? '<li>' + ext(url(c.docs), 'Documentation') + '</li>' : '') +
      (c.email ? '<li><a href="mailto:' + esc(c.email) + '">' + esc(c.email) + '</a></li>' : '') + '</ul>' +
      '<p class="open">' + esc(P.openTo) + '</p></aside>';

    var m = '<div>';
    m += '<section>' + lab('01', 'Summary') + '<p class="lead">' + esc(P.summary) + '</p></section>';

    m += '<section>' + lab('02', 'Projects') + '<div class="rows">' + P.projects.map(function (p, i) {
      return '<a class="row" href="#' + esc(p.id) + '"><span class="id">' + pid(i) + '</span><div><h3>' + esc(p.title) + '</h3>' +
        '<div>' + esc(p.subtitle) + '</div><p>' + esc(p.summary) + '</p><div class="stack">' + esc(p.stack.join(' · ')) + '</div></div>' +
        '<div class="state"><i class="mk' + (p.status === 'done' ? ' done' : '') + '"></i>' + status(p.status) + '<span>' + evDone(p) + ' of ' + p.evidence.length + ' evidence items</span></div></a>';
    }).join('') + '</div></section>';

    m += '<section>' + lab('03', 'Latest test run') + '<pre>' + P.terminal.map(function (l) {
      var cls = l.charAt(0) === '✔' ? 'p' : l.charAt(0) === '$' ? 'c' : '';
      return '<span class="' + cls + '">' + esc(l) + '</span>';
    }).join('\n') + '</pre><p class="cap">Output of the Payment Gateway Lab test suite.</p></section>';

    m += '<section>' + lab('04', 'Skills') + '<dl>' + P.skills.map(function (g) {
      return '<div><dt>' + esc(g.group) + '</dt><dd>' + esc(g.items.join(', ')) + '</dd></div>';
    }).join('') + '</dl></section>';

    m += '<section>' + lab('05', 'Background') + '<div class="bg">' + P.background.map(function (b) {
      return '<div><b>' + esc(b.role) + '</b>, ' + esc(b.org) + '<span class="when">' + esc([b.dates, b.place].filter(Boolean).join(' · ')) + '</span>' + (b.note ? '<span>' + esc(b.note) + '</span>' : '') + '</div>';
    }).join('') + '</div></section>';

    m += '<section>' + lab('06', 'Contact') + '<p class="lead">Email <a href="mailto:' + esc(c.email) + '">' + esc(c.email) + '</a>, or find me on ' +
      ext(url(c.linkedin), 'LinkedIn') + ' and ' + ext(url(c.github), 'GitHub') + '.</p></section></div>';
    return '<div class="layout">' + side + m + '</div>';
  }

  function project(p, i) {
    var proof = p.proof && p.proof.length
      ? '<div class="shots">' + p.proof.map(function (s) { return '<figure><button type="button" class="shot" aria-haspopup="dialog" aria-label="Enlarge image: ' + esc(s.caption) + '"><img loading="lazy" src="' + esc(s.src) + '" alt="' + esc(s.caption) + '"></button><figcaption>' + esc(s.caption) + '</figcaption></figure>'; }).join('') + '</div>'
      : '<div class="empty">No screenshots yet. They are added as each step is completed.</div>';
    return '<a class="back" href="#overview">&larr; All projects</a><div class="ph"><p class="meta">' + pid(i) + ' · <i class="mk' + (p.status === 'done' ? ' done' : '') + '"></i>' + status(p.status) + '</p>' +
      '<h1>' + esc(p.title) + '</h1><p class="lead">' + esc(p.subtitle) + '. ' + esc(p.summary) + '</p>' +
      '<p class="stack" style="font:13px var(--mono);color:var(--mute);margin:14px 0 0">' + esc(p.stack.join(' · ')) + '</p>' +
      (url(p.repo) ? '<p style="margin:14px 0 0">' + ext(url(p.repo), 'View code on GitHub &rarr;') + '</p>' : '') + '</div>' +
      '<div class="facts">' + p.metrics.map(function (m) { return '<div><b>' + esc(m.value) + '</b>' + esc(m.label) + '</div>'; }).join('') + '</div>' +
      '<div class="two" style="margin-top:40px"><section>' + lab('01', 'Highlights') + '<ul class="hi">' + p.highlights.map(function (h) { return '<li><span class="box y">+</span><span>' + esc(h) + '</span></li>'; }).join('') + '</ul></section>' +
      '<section>' + lab('02', 'Evidence, ' + evDone(p) + ' of ' + p.evidence.length) + '<ul class="ev">' + p.evidence.map(function (e) { return '<li><span class="box ' + (e.done ? 'y' : '') + '" aria-hidden="true">' + (e.done ? '[x]' : '[ ]') + '</span><span>' + esc(e.text) + '<span style="position:absolute;left:-9999px">' + (e.done ? ' (done)' : ' (not yet)') + '</span></span></li>'; }).join('') + '</ul></section></div>' +
      '<section>' + lab('03', 'What is covered') + '<div class="tw"><table><thead><tr><th>ID</th><th>Check</th><th>Type</th></tr></thead><tbody>' +
      p.cases.map(function (r) { return '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td></tr>'; }).join('') + '</tbody></table></div></section>' +
      '<section>' + lab('04', 'Proof') + proof + '</section>';
  }

  // Proof image popup. The native dialog handles Esc, focus trapping and focus return.
  var viewer = document.getElementById('viewer');
  var viewerImg = viewer.querySelector('img');
  app.addEventListener('click', function (e) {
    var shot = e.target.closest('.shot');
    if (!shot) return;
    var img = shot.querySelector('img');
    viewerImg.src = img.getAttribute('src');
    viewerImg.alt = img.alt;
    viewer.querySelector('p').textContent = img.alt;
    viewer.showModal();
  });
  viewer.addEventListener('click', function (e) {
    // A click on the dialog element itself is a click on the area around the image.
    if (e.target === viewer || e.target.closest('.close')) viewer.close();
  });

  function render() {
    if (viewer.open) viewer.close();
    var id = (location.hash || '#overview').slice(1);
    var idx = -1;
    P.projects.forEach(function (x, i) { if (x.id === id) idx = i; });
    app.innerHTML = idx >= 0 ? project(P.projects[idx], idx) : overview();
    document.title = (idx >= 0 ? P.projects[idx].title + ' · ' : '') + P.name + ' · QA and Security Portfolio';
    Array.prototype.forEach.call(nav.querySelectorAll('a'), function (a) {
      a.setAttribute('aria-current', String(a.getAttribute('data-r') === (idx >= 0 ? id : 'overview')));
    });
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', render);
  render();
})();
