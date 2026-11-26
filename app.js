/* app.js — catalog UI, localStorage persistence, epub.js reader */
(function () {
  "use strict";

  /* ---------- Storage helpers ---------- */
  const KEYS = { status: "folio.status", loc: "folio.location", user: "folio.userBooks", prefs: "folio.prefs" };
  const load = (k, fb) => { try { return JSON.parse(localStorage.getItem(k)) ?? fb; } catch { return fb; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { console.warn("Storage failed", e); } };

  let statuses = load(KEYS.status, {});      // { bookId: 'to-read' | 'reading' | 'finished' }
  let locations = load(KEYS.loc, {});        // { bookId: cfi }
  let userBooks = load(KEYS.user, []);       // metadata of books saved from uploads
  let prefs = Object.assign({ theme: "light", fontSize: 100 }, load(KEYS.prefs, {}));

  const allBooks = () => BOOKS_DATA.concat(userBooks);
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- Catalog state ---------- */
  let activeTab = "all", activeCategory = "All", query = "";
  const STATUS_LABELS = { "": "None", "to-read": "To Read", reading: "Reading", finished: "Finished" };

  function matches(b) {
    const st = statuses[b.id] || "";
    if (activeTab !== "all" && st !== activeTab) return false;
    if (activeCategory !== "All" && b.category !== activeCategory) return false;
    if (query) {
      const hay = (b.title + " " + b.author + " " + b.themes.join(" ")).toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  }

  function coverHTML(b, small) {
    return `<div class="cover${small ? " small" : ""}" style="background:${b.coverGradient}"><b>${esc(b.title)}</b>${small ? "" : `<span>${esc(b.author)}</span>`}</div>`;
  }

  function render() {
    renderCounts();
    renderPills();
    renderContinue();
    const list = allBooks().filter(matches);
    $("bookGrid").innerHTML = list.map((b) => `
      <article class="card" data-id="${esc(b.id)}">
        ${coverHTML(b)}
        <span class="badge">${esc(b.category)}</span>
        <h3 class="book-title">${esc(b.title)}</h3>
        <p class="book-author">${esc(b.author)}</p>
        <div class="tags">${b.themes.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>
        <select data-status aria-label="Reading status">
          ${Object.entries(STATUS_LABELS).map(([v, l]) => `<option value="${v}" ${(statuses[b.id] || "") === v ? "selected" : ""}>${l}</option>`).join("")}
        </select>
        <div class="card-actions">
          <button class="btn" data-details>Details</button>
          <button class="btn btn-primary" data-read>Read Book</button>
        </div>
      </article>`).join("");
    $("emptyState").hidden = list.length > 0;
  }

  function renderCounts() {
    const books = allBooks();
    const n = (s) => books.filter((b) => statuses[b.id] === s).length;
    const c = { all: books.length, reading: n("reading"), "to-read": n("to-read"), finished: n("finished") };
    $("tabAll").textContent = $("sideAll").textContent = c.all;
    $("tabReading").textContent = $("sideReading").textContent = c.reading;
    $("tabToRead").textContent = $("sideToRead").textContent = c["to-read"];
    $("tabFinished").textContent = $("sideFinished").textContent = c.finished;
    $("ringFinished").textContent = c.finished;
    $("ringTotal").textContent = "/ " + c.all;
    $("ringFg").style.strokeDashoffset = 314 - 314 * (c.all ? c.finished / c.all : 0);
    document.querySelectorAll("[data-tab]").forEach((el) => el.classList.toggle("active", el.dataset.tab === activeTab));
  }

  function renderPills() {
    const cats = ["All"].concat([...new Set(allBooks().map((b) => b.category))]);
    $("categoryPills").innerHTML = cats.map((c) => `<button class="pill ${c === activeCategory ? "active" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("");
  }

  function renderContinue() {
    const reading = allBooks().filter((b) => statuses[b.id] === "reading");
    $("continueSection").hidden = reading.length === 0;
    $("continueRow").innerHTML = reading.map((b) => `
      <div class="continue-card" data-id="${esc(b.id)}">
        ${coverHTML(b, true)}
        <div><h3>${esc(b.title)}</h3><p>${esc(b.author)}</p><button class="btn btn-primary" data-read>Continue</button></div>
      </div>`).join("");
  }

  /* ---------- Catalog events ---------- */
  document.addEventListener("click", (e) => {
    const t = e.target;
    const tabEl = t.closest("[data-tab]");
    if (tabEl) { activeTab = tabEl.dataset.tab; render(); return; }
    const pill = t.closest("[data-cat]");
    if (pill) { activeCategory = pill.dataset.cat; render(); return; }
    const close = t.closest("[data-close]");
    if (close) { $(close.dataset.close).hidden = true; return; }
    const holder = t.closest("[data-id]");
    if (!holder) return;
    const book = allBooks().find((b) => b.id === holder.dataset.id);
    if (t.closest("[data-details]")) openDetails(book);
    else if (t.closest("[data-read]")) openReader(book);
  });
  document.addEventListener("change", (e) => {
    if (!e.target.matches("[data-status]")) return;
    const id = e.target.closest("[data-id]").dataset.id;
    setStatus(id, e.target.value);
  });
  $("searchInput").addEventListener("input", (e) => { query = e.target.value.trim().toLowerCase(); render(); });
  $("detailsModal").addEventListener("click", (e) => { if (e.target.id === "detailsModal") e.target.hidden = true; });

  function setStatus(id, value) {
    if (value) statuses[id] = value; else delete statuses[id];
    save(KEYS.status, statuses);
    render();
  }

  function openDetails(b) {
    $("detailsBody").innerHTML = `
      <span class="badge">${esc(b.category)}</span>
      <h2 id="detailsTitle">${esc(b.title)}</h2>
      <p class="book-author">${esc(b.author)} · ${esc(b.year || "")}</p>
      <p>${esc(b.summary)}</p>
      <div class="tags">${b.themes.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>
      ${b.quote ? `<blockquote>“${esc(b.quote)}”</blockquote>` : ""}`;
    $("detailsModal").hidden = false;
  }

  /* ---------- Reader ---------- */
  let book = null, rendition = null, currentId = null, currentBook = null, totalLocations = false;
  const THEMES = {
    light: { body: { background: "#FFFFFF", color: "#2C2C2C" } },
    sepia: { body: { background: "#F4ECD8", color: "#5B4636" } },
    dark:  { body: { background: "#1E1E1E", color: "#D8D4CC" } }
  };

  function showMessage(html) { $("readerMessage").innerHTML = html; $("readerMessage").hidden = false; }

  async function openReader(b) {
    currentBook = b; currentId = b.id;
    $("readerTitle").textContent = b.title;
    $("readerModal").hidden = false;
    $("tocPanel").hidden = true;
    $("readerMessage").hidden = true;
    applyShellTheme(prefs.theme);
    destroyReader();
    showMessage("<p>Loading…</p>");

    if (!b.epubPath) { return missingFile(b, "This entry has no saved file. Please select its .epub from your computer."); }
    try {
      const res = await fetch(b.epubPath);
      if (!res.ok) throw new Error("HTTP " + res.status);
      const buf = await res.arrayBuffer();
      // A dev server may return an HTML 404 page with status 200; EPUB files are ZIPs ("PK").
      const sig = new Uint8Array(buf.slice(0, 2));
      if (sig[0] !== 0x50 || sig[1] !== 0x4B) throw new Error("Not a valid EPUB file");
      startBook(buf, b.id);
    } catch (err) {
      missingFile(b, `Couldn't find <code>${esc(b.epubPath)}</code> yet.`);
    }
  }

  function missingFile(b, msg) {
    showMessage(`
      <h2>EPUB not found</h2>
      <p>${msg}</p>
      <p>Place the file in the <code>epubs/</code> folder and serve the project over a local server, or load it from your computer right now:</p>
      <label class="btn btn-primary" for="readerPick">Select .epub file</label>
      <input type="file" id="readerPick" accept=".epub" hidden />`);
    $("readerPick").addEventListener("change", (e) => { const f = e.target.files[0]; if (f) readFile(f, (buf) => startBook(buf, b.id)); });
  }

  function readFile(file, cb) {
    const fr = new FileReader();
    fr.onload = () => cb(fr.result);
    fr.onerror = () => showMessage("<p>Could not read that file.</p>");
    fr.readAsArrayBuffer(file);
  }

  function destroyReader() {
    try { if (rendition) rendition.destroy(); if (book) book.destroy(); } catch (e) { /* ignore */ }
    rendition = book = null; totalLocations = false;
    $("viewer").innerHTML = ""; $("tocList").innerHTML = "";
    $("progressFill").style.width = "0"; $("progressText").textContent = "—";
  }

  function startBook(buffer, id) {
    destroyReader();
    currentId = id;
    $("readerMessage").hidden = true;
    try {
      book = ePub(buffer);
      rendition = book.renderTo("viewer", { width: "100%", height: "100%", flow: "paginated", spread: "none" });
    } catch (err) {
      showMessage("<h2>Unable to open book</h2><p>The file doesn't look like a valid EPUB.</p>");
      return;
    }
    Object.entries(THEMES).forEach(([name, rules]) => rendition.themes.register(name, rules));
    rendition.themes.select(prefs.theme);
    rendition.themes.fontSize(prefs.fontSize + "%");

    // Resume from last saved location (or start at the beginning)
    rendition.display(locations[id] || undefined).catch(() => rendition.display());

    // Table of contents
    book.loaded.navigation.then((nav) => {
      $("tocList").innerHTML = "";
      const add = (items, depth) => items.forEach((item) => {
        const li = document.createElement("li");
        const btn = document.createElement("button");
        btn.textContent = item.label.trim();
        btn.style.paddingLeft = 8 + depth * 14 + "px";
        btn.addEventListener("click", () => { rendition.display(item.href); if (window.innerWidth < 820) $("tocPanel").hidden = true; });
        li.appendChild(btn); $("tocList").appendChild(li);
        if (item.subitems && item.subitems.length) add(item.subitems, depth + 1);
      });
      add(nav.toc, 0);
    });

    // Generate locations for a percentage indicator (async, non-blocking)
    book.ready.then(() => book.locations.generate(1200)).then(() => { totalLocations = true; updateProgress(rendition.currentLocation()); }).catch(() => {});

    rendition.on("relocated", (loc) => {
      locations[id] = loc.start.cfi; save(KEYS.loc, locations);
      updateProgress(loc);
      if (!statuses[id] && !String(id).startsWith("tmp-")) { statuses[id] = "reading"; save(KEYS.status, statuses); render(); }
    });
    rendition.on("keyup", handleKey);   // keys pressed inside the iframe
  }

  function updateProgress(loc) {
    if (!loc || !loc.start) return;
    let pct = null;
    if (totalLocations) pct = Math.round(book.locations.percentageFromCfi(loc.start.cfi) * 100);
    let chapter = "";
    try {
      const item = book.navigation.get(loc.start.href);
      if (item) chapter = item.label.trim() + " · ";
    } catch (e) { /* ignore */ }
    const page = loc.start.displayed ? `p. ${loc.start.displayed.page}/${loc.start.displayed.total}` : "";
    $("progressText").textContent = chapter + (pct !== null ? pct + "%" : page);
    if (pct !== null) $("progressFill").style.width = pct + "%";
  }

  function handleKey(e) {
    if ($("readerModal").hidden || !rendition) return;
    if (e.key === "ArrowRight") rendition.next();
    if (e.key === "ArrowLeft") rendition.prev();
    if (e.key === "Escape") closeReader();
  }
  document.addEventListener("keyup", handleKey);

  function closeReader() { $("readerModal").hidden = true; destroyReader(); }

  function applyShellTheme(name) {
    $("readerShell").className = "reader-shell theme-" + name;
  }
  function setTheme(name) {
    prefs.theme = name; save(KEYS.prefs, prefs);
    applyShellTheme(name);
    if (rendition) rendition.themes.select(name);
  }
  function setFont(delta) {
    prefs.fontSize = Math.min(220, Math.max(60, prefs.fontSize + delta)); save(KEYS.prefs, prefs);
    if (rendition) rendition.themes.fontSize(prefs.fontSize + "%");
  }

  $("prevBtn").addEventListener("click", () => rendition && rendition.prev());
  $("nextBtn").addEventListener("click", () => rendition && rendition.next());
  $("fontUp").addEventListener("click", () => setFont(10));
  $("fontDown").addEventListener("click", () => setFont(-10));
  $("tocToggle").addEventListener("click", () => { $("tocPanel").hidden = !$("tocPanel").hidden; });
  $("readerClose").addEventListener("click", closeReader);
  document.querySelectorAll(".theme-dot").forEach((b) => b.addEventListener("click", () => setTheme(b.dataset.theme)));

  /* ---------- Upload / open local EPUB ---------- */
  $("epubUpload").addEventListener("change", (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    readFile(file, async (buf) => {
      $("readerModal").hidden = false;
      $("readerTitle").textContent = file.name;
      applyShellTheme(prefs.theme);
      $("tocPanel").hidden = true;
      // Stable id from file name + size so progress is remembered for re-opened uploads
      const id = "upl-" + file.name.replace(/\W+/g, "-").toLowerCase() + "-" + file.size;
      startBook(buf, id);
      try {
        const meta = await ePub(buf.slice(0)).loaded.metadata;
        const title = meta.title || file.name.replace(/\.epub$/i, "");
        $("readerTitle").textContent = title;
        offerSave(id, title, meta.creator || "Unknown author");
      } catch (err) { /* metadata optional */ }
    });
  });

  function offerSave(id, title, author) {
    if (userBooks.some((b) => b.id === id)) return;
    const wrap = document.createElement("button");
    wrap.className = "btn"; wrap.textContent = "★ Save to my library";
    wrap.addEventListener("click", () => {
      const hues = [200, 25, 150, 280, 340]; const h = hues[userBooks.length % hues.length];
      userBooks.push({
        id, title, author, category: "My Uploads", year: "", themes: ["Uploaded"],
        summary: "An EPUB you added from your computer. Re-select the file the first time you open it in a new session; your place is remembered.",
        quote: "", coverGradient: `linear-gradient(160deg,hsl(${h},35%,40%),hsl(${h},35%,72%))`, epubPath: ""
      });
      save(KEYS.user, userBooks);
      if (!statuses[id]) { statuses[id] = "reading"; save(KEYS.status, statuses); }
      wrap.remove(); render();
    });
    document.querySelector(".reader-tools").prepend(wrap);
  }

  /* ---------- Init ---------- */
  render();
})();
