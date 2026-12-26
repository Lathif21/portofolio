(function () {
  var P = window.PORTFOLIO;
  var app = document.getElementById('app');
  var nav = document.getElementById('nav');
  var LABEL = { done: 'Done', progress: 'In progress', planned: 'Planned' };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function badge(s) { return '<span class="badge ' + esc(s) + '">' + LABEL[s] + '</span>'; }
  function chips(a) { return '<div class="chips">' + a.map(function (x) { return '<span class="chip">' + esc(x) + '</span>'; }).join('') + '</div>'; }
  function pct(p) {
    var d = p.evidence.filter(function (e) { return e.done; }).length;
    return Math.round((d / p.evidence.length) * 100);
  }
  function safeUrl(u) { return /^https:\/\//.test(u || '') ? u : ''; }

  var routes = [{ id: 'overview', label: 'Overview' }].concat(P.projects.map(function (p) { return { id: p.id, label: p.title }; }));
  nav.innerHTML = routes.map(function (r) { return '<a href="#' + esc(r.id) + '" data-r="' + esc(r.id) + '">' + esc(r.label) + '</a>'; }).join('');

  function overview() {
    var done = 0, total = 0;
    P.projects.forEach(function (p) { p.evidence.forEach(function (e) { total++; if (e.done) done++; }); });
    var c = P.contact, links = '';
    if (c.email) links += '<a class="btn" href="mailto:' + esc(c.email) + '">Email me</a>';
    if (safeUrl(c.github)) links += '<a class="btn alt" href="' + esc(c.github) + '" rel="noopener">GitHub</a>';
    if (safeUrl(c.linkedin)) links += '<a class="btn alt" href="' + esc(c.linkedin) + '" rel="noopener">LinkedIn</a>';
    return '<h1>' + esc(P.name) + '</h1><p class="lead"><b>' + esc(P.role) + '</b> · ' + esc(P.location) + '</p><p class="lead">' + esc(P.summary) + '</p><p>' + links + '</p>' +
      '<div class="tiles"><div class="tile"><b>' + P.projects.length + '</b><span>Projects</span></div>' +
      '<div class="tile"><b>38</b><span>Automated checks written</span></div>' +
      '<div class="tile"><b>' + done + '/' + total + '</b><span>Evidence items complete</span></div></div>' +
      '<h3>Projects</h3><div class="grid g3">' + P.projects.map(function (p) {
        return '<a class="card cardlink" href="#' + esc(p.id) + '" style="text-decoration:none;color:inherit"><div>' + badge(p.status) + '</div>' +
          '<h2 style="margin-top:8px">' + esc(p.title) + '</h2><p class="lead" style="margin-bottom:8px">' + esc(p.subtitle) + '</p>' +
          '<div class="progressbar" aria-hidden="true"><i style="width:' + pct(p) + '%"></i></div>' +
          '<p style="font-size:14px;margin:0">' + esc(p.summary) + '</p></a>';
      }).join('') + '</div>';
  }

  function project(p) {
    var repo = safeUrl(p.repo) ? '<a class="btn" href="' + esc(p.repo) + '" rel="noopener">View code</a>' : '';
    return '<h1>' + esc(p.title) + ' ' + badge(p.status) + '</h1><p class="lead">' + esc(p.subtitle) + '</p>' + chips(p.stack) +
      '<p class="lead">' + esc(p.summary) + '</p><p>' + repo + '</p>' +
      '<div class="tiles">' + p.metrics.map(function (m) { return '<div class="tile"><b>' + esc(m.value) + '</b><span>' + esc(m.label) + '</span></div>'; }).join('') + '</div>' +
      '<div class="grid g2"><div class="card"><h2>Highlights</h2><ul class="plain">' +
      p.highlights.map(function (h) { return '<li><span class="dot">•</span><span>' + esc(h) + '</span></li>'; }).join('') + '</ul></div>' +
      '<div class="card"><h2>Evidence</h2><div class="progressbar" aria-hidden="true"><i style="width:' + pct(p) + '%"></i></div><ul class="plain">' +
      p.evidence.map(function (e) { return '<li><span class="dot" aria-hidden="true">' + (e.done ? '✓' : '○') + '</span><span>' + esc(e.text) + ' <span class="sr" style="position:absolute;left:-9999px">' + (e.done ? '(done)' : '(not yet)') + '</span></span></li>'; }).join('') + '</ul></div></div>' +
      '<h3>What is covered</h3><div class="card tablewrap"><table><thead><tr><th>ID</th><th>Check</th><th>Type</th></tr></thead><tbody>' +
      p.cases.map(function (r) { return '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td></tr>'; }).join('') + '</tbody></table></div>';
  }

  function render() {
    var id = (location.hash || '#overview').slice(1);
    var p = P.projects.filter(function (x) { return x.id === id; })[0];
    app.innerHTML = p ? project(p) : overview();
    document.title = (p ? p.title + ' · ' : '') + P.name + ' · Portfolio';
    Array.prototype.forEach.call(nav.querySelectorAll('a'), function (a) {
      a.setAttribute('aria-current', String(a.getAttribute('data-r') === (p ? p.id : 'overview')));
    });
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', render);
  render();
})();
