(function () {
  var P = window.PORTFOLIO;
  var app = document.getElementById('app');
  var nav = document.getElementById('nav');
  var LABEL = { done: 'Done', progress: 'In progress', planned: 'Planned' };
  var ICON = { qa: '🧪', security: '🛡️', payment: '💳' };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function url(u) { return /^https:\/\//.test(u || '') ? u : ''; }
  function badge(s) { return '<span class="badge ' + esc(s) + '">' + LABEL[s] + '</span>'; }
  function chips(a) { return '<div class="chips">' + a.map(function (x) { return '<span class="chip">' + esc(x) + '</span>'; }).join('') + '</div>'; }
  function pct(p) { return Math.round(p.evidence.filter(function (e) { return e.done; }).length / p.evidence.length * 100); }
  function btn(href, text, cls, ext) {
    return href ? '<a class="btn ' + (cls || '') + '" href="' + esc(href) + '"' + (ext ? ' target="_blank" rel="noopener noreferrer"' : '') + '>' + text + '</a>' : '';
  }
  function links() {
    var c = P.contact;
    return btn('#qa', 'View projects', 'p') + btn(url(c.github), 'GitHub', '', true) + btn(url(c.linkedin), 'LinkedIn', '', true) +
      (c.email ? btn('mailto:' + c.email, 'Email me') : '');
  }

  var routes = [{ id: 'overview', label: 'Home' }].concat(P.projects.map(function (p) { return { id: p.id, label: p.title }; }));
  nav.innerHTML = routes.map(function (r) { return '<a href="#' + esc(r.id) + '" data-r="' + esc(r.id) + '">' + esc(r.label) + '</a>'; }).join('');

  function terminal() {
    return '<div class="term" aria-label="Output of the payment gateway test run"><div class="h"><b></b><b></b><b></b><span>03-payment-gateway</span></div><pre>' +
      P.terminal.map(function (l, i) {
        var cls = l.charAt(0) === '✔' ? 'ok' : l.charAt(0) === '$' ? 'cmd' : 'sum';
        return '<div class="' + cls + '" style="animation-delay:' + (0.5 + i * 0.45).toFixed(2) + 's">' + esc(l) + '</div>';
      }).join('') + '</pre><div class="cap">Real output from the project\'s own test suite.</div></div>';
  }

  function overview() {
    var done = 0, total = 0;
    P.projects.forEach(function (p) { p.evidence.forEach(function (e) { total++; if (e.done) done++; }); });
    var h = '<section class="hero"><div><span class="pill"><i></i>' + esc(P.openTo) + '</span>' +
      '<h1>' + esc(P.headline).replace(/^(.*?),(.*)$/, '<span class="grad">$1,</span>$2') + '</h1>' +
      '<p class="who">' + esc(P.name) + ' · ' + esc(P.role) + ' · ' + esc(P.location) + '</p>' +
      '<p class="sub">' + esc(P.summary) + '</p><div class="cta">' + links() + '</div></div>' + terminal() + '</section>' +
      '<div class="stats rev"><div class="stat"><b>' + esc(P.years) + '</b><span>years in software</span></div>' +
      '<div class="stat"><b>' + P.projects.length + '</b><span>hands-on projects</span></div>' +
      '<div class="stat"><b>38</b><span>automated checks written</span></div>' +
      '<div class="stat"><b>20/20</b><span>payment API tests passing</span></div></div>';

    h += '<h2 class="sec">Projects</h2><div class="grid g3">' + P.projects.map(function (p) {
      return '<a class="card rev" href="#' + esc(p.id) + '"><div class="ico" aria-hidden="true">' + (ICON[p.id] || '★') + '</div>' + badge(p.status) +
        '<h3 style="margin-top:10px">' + esc(p.title) + '</h3><div class="small">' + esc(p.subtitle) + '</div><p>' + esc(p.summary) + '</p>' +
        chips(p.stack.slice(0, 3)) + '<div class="bar2" aria-hidden="true"><i style="width:' + pct(p) + '%"></i></div><div class="small">' + pct(p) + '% of evidence added</div></a>';
    }).join('') + '</div>';

    h += '<h2 class="sec">Skills</h2><div class="grid g2 skills" style="grid-template-columns:repeat(auto-fit,minmax(230px,1fr))">' + P.skills.map(function (g) {
      return '<div class="card rev"><h3>' + esc(g.group) + '</h3>' + chips(g.items) + '</div>';
    }).join('') + '</div>';

    h += '<h2 class="sec">Background</h2><div class="exp">' + P.background.map(function (b) {
      return '<div class="card rev"><span class="dot"></span><div><h3>' + esc(b.role) + '</h3><div class="org">' + esc(b.org) + '</div>' + (b.note ? '<p class="small">' + esc(b.note) + '</p>' : '') + '</div></div>';
    }).join('') + '</div>';

    h += '<div class="cta2 rev"><h2>Let\'s talk about quality</h2><p>Looking for a QA or security role? I would like to hear about it.</p><div class="cta">' +
      btn('mailto:' + P.contact.email, 'Email me', 'p') + btn(url(P.contact.linkedin), 'LinkedIn', '', true) + btn(url(P.contact.github), 'GitHub', '', true) + '</div></div>';
    return h;
  }

  function project(p) {
    var proof = p.proof && p.proof.length
      ? '<div class="shots">' + p.proof.map(function (s) { return '<figure><img loading="lazy" src="' + esc(s.src) + '" alt="' + esc(s.caption) + '"><figcaption>' + esc(s.caption) + '</figcaption></figure>'; }).join('') + '</div>'
      : '<div class="empty">Screenshots and reports are being added as I complete each step.</div>';
    return '<a class="back" href="#overview">← Back to all projects</a><div class="ph"><div class="ico" aria-hidden="true">' + (ICON[p.id] || '★') + '</div>' + badge(p.status) +
      '<h1>' + esc(p.title) + '</h1><p class="sub">' + esc(p.subtitle) + '. ' + esc(p.summary) + '</p>' + chips(p.stack) +
      '<div class="cta">' + btn(url(p.repo), 'View code on GitHub', 'p', true) + '</div></div>' +
      '<div class="stats">' + p.metrics.map(function (m) { return '<div class="stat"><b>' + esc(m.value) + '</b><span>' + esc(m.label) + '</span></div>'; }).join('') + '</div>' +
      '<div class="grid g2" style="margin-top:16px"><div class="card"><h3>Highlights</h3><ul class="plain">' +
      p.highlights.map(function (x) { return '<li><span class="dotc y">✓</span><span>' + esc(x) + '</span></li>'; }).join('') + '</ul></div>' +
      '<div class="card"><h3>Evidence <span class="small">· ' + pct(p) + '% added</span></h3><div class="bar2" aria-hidden="true"><i style="width:' + pct(p) + '%"></i></div><ul class="plain">' +
      p.evidence.map(function (e) { return '<li><span class="dotc ' + (e.done ? 'y' : 'n') + '" aria-hidden="true">' + (e.done ? '✓' : '') + '</span><span>' + esc(e.text) + '<span style="position:absolute;left:-9999px">' + (e.done ? ' (done)' : ' (not yet)') + '</span></span></li>'; }).join('') + '</ul></div></div>' +
      '<h2 class="sec">What is covered</h2><div class="card tw"><table><thead><tr><th>ID</th><th>Check</th><th>Type</th></tr></thead><tbody>' +
      p.cases.map(function (r) { return '<tr><td><b>' + esc(r[0]) + '</b></td><td>' + esc(r[1]) + '</td><td><span class="tag' + (r[2] === 'Manual' ? ' m' : '') + '">' + esc(r[2]) + '</span></td></tr>'; }).join('') + '</tbody></table></div>' +
      '<h2 class="sec">Proof</h2>' + proof;
  }

  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('v'); io.unobserve(e.target); } });
  }, { threshold: 0.08 }) : null;

  function render() {
    var id = (location.hash || '#overview').slice(1);
    var p = P.projects.filter(function (x) { return x.id === id; })[0];
    app.innerHTML = p ? project(p) : overview();
    document.title = (p ? p.title + ' · ' : '') + P.name + ' · QA and Security Portfolio';
    Array.prototype.forEach.call(nav.querySelectorAll('a'), function (a) {
      a.setAttribute('aria-current', String(a.getAttribute('data-r') === (p ? p.id : 'overview')));
    });
    Array.prototype.forEach.call(app.querySelectorAll('.rev'), function (el) { if (io) io.observe(el); else el.classList.add('v'); });
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', render);
  render();
})();
