(function () {
  const data = window.__MANOVA__;
  if (!data) return;

  const base = data.base || "";
  const app = document.getElementById("app");

  function link(path) {
    return `${base}${path}`;
  }

  function pill(level, label) {
    return `<span class="pill ${level}">${label}</span>`;
  }

  function nav(active) {
    return `
      <nav class="admin-nav">
        <a href="${link("/")}" class="${active === "dashboard" ? "active" : ""}">Dashboard</a>
        <a href="${link("/#/hr")}" class="${active === "hr" ? "active" : ""}">HR gaps</a>
      </nav>`;
  }

  function renderDashboard() {
    const bars = data.documents
      .map(
        (doc) => `
      <a class="bar-row" href="${link("/#/hr/" + doc.code)}">
        <span class="bar-label">${doc.name}</span>
        <div class="bar-track"><div class="bar-fill ${doc.pct >= 95 ? "ok" : doc.pct >= 80 ? "warn" : "danger"}" style="width:${doc.pct}%"></div></div>
        <span class="pct">${doc.pct}%</span>
      </a>`
      )
      .join("");

    app.innerHTML = `
      <header>
        <div class="header-row">
          <div>
            <h1>${data.title}</h1>
            <p>${data.subtitle}</p>
          </div>
        </div>
      </header>
      <main>
        ${nav("dashboard")}
        <p class="explain">Team view on GitHub — same style as your inbox guide. Updates when you push data to GitHub.</p>
        <section class="stats-section hero-stats">
          <div class="stats">
            <div class="stat"><div class="stat-label">Active staff</div><div class="stat-value">${data.stats.activeStaff}</div></div>
            <div class="stat ok"><div class="stat-label">Overall compliance</div><div class="stat-value">${data.stats.overallCompliance}%</div></div>
            <div class="stat warn"><div class="stat-label">Expiring soon</div><div class="stat-value">${data.stats.expiringSoon}</div></div>
          </div>
        </section>
        <section>
          <div class="section-head"><h2>Compliance by requirement</h2></div>
          <div class="bar-list">${bars}</div>
        </section>
      </main>
      <footer class="site-footer"><div class="footer-inner"><p class="footer-note">Built ${new Date(data.builtAt).toLocaleString("en-GB")}</p></div></footer>`;
  }

  function renderHub() {
    const cards = data.requirements
      .map(
        (req) => `
      <a class="folder-card" href="${link("/#/hr/" + req.code)}">
        <h2>${req.displayName}</h2>
        <div class="folder-stats">
          ${pill("ok", req.stats.ok + " ok")}
          ${req.stats.missing ? pill("danger", req.stats.missing + " missing") : ""}
        </div>
      </a>`
      )
      .join("");

    app.innerHTML = `
      <header><div class="header-row"><div><h1>HR requirements</h1></div></div></header>
      <main>${nav("hr")}<div class="folder-grid">${cards}</div></main>`;
  }

  function renderRequirement(code) {
    const req = data.requirements.find((item) => item.code === code);
    if (!req) {
      renderHub();
      return;
    }

    const rows = req.rows
      .filter((row) => row.applies)
      .map(
        (row) => `
      <tr>
        <td>${row.employeeName}</td>
        <td class="cell-muted">${row.role || ""}</td>
        <td>${pill(row.statusLevel, row.statusLabel)}</td>
        <td class="cell-muted">${row.detail || "—"}</td>
      </tr>`
      )
      .join("");

    app.innerHTML = `
      <header>
        <div class="header-row">
          <div><h1>${req.displayName}</h1>
          <p>${req.stats.total} staff · ${req.stats.missing} missing</p></div>
          <div class="header-actions"><a class="btn btn-light" href="${link("/#/hr")}">Back to HR</a></div>
        </div>
      </header>
      <main>
        ${nav("hr")}
        <section class="table-panel">
          <table class="status-table">
            <thead><tr><th>Staff</th><th>Role</th><th>Status</th><th>Detail</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </section>
      </main>`;
  }

  function route() {
    const hash = location.hash.replace(/^#\/?/, "") || "";
    if (hash === "hr" || hash === "hr/") renderHub();
    else if (hash.startsWith("hr/")) renderRequirement(hash.split("/")[1]);
    else renderDashboard();
    window.scrollTo(0, 0);
  }

  window.addEventListener("hashchange", route);
  route();
})();