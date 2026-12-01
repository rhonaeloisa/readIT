/* app.js — catalog UI, localStorage persistence, epub.js reader */
(function () {
  "use strict";

  /* ---------- Storage helpers ---------- */
  const KEYS = { status: "folio.status", loc: "folio.location", user: "folio.userBooks", library: "folio.library", prefs: "folio.prefs" };
  const load = (k, fb) => { try { return JSON.parse(localStorage.getItem(k)) ?? fb; } catch { return fb; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { console.warn("Storage failed", e); } };

  let statuses = load(KEYS.status, {});      // { bookId: 'to-read' | 'reading' | 'finished' }
  let locations = load(KEYS.loc, {});        // { bookId: cfi }
  let userBooks = load(KEYS.user, []);       // legacy saved book metadata
  const storedLibraryIds = load(KEYS.library, []);
  const removedBookIds = new Set(["noli", "elfili", "ultimo"]);
  let libraryIds = (Array.isArray(storedLibraryIds) ? storedLibraryIds : []).filter((id) => !removedBookIds.has(id)); // catalog ids explicitly added to My Library
  const previousUserBookCount = userBooks.length;
  userBooks = userBooks.filter((b) => {
    const title = String(b.title || "").trim().toLowerCase();
    return !removedBookIds.has(b.id) && !["noli me tangere", "el filibusterismo", "mi último adiós (my last farewell)"].includes(title)
      && !(b.category === "My Uploads" && title === "oedipus rex");
  });
  if (libraryIds.length !== (Array.isArray(storedLibraryIds) ? storedLibraryIds.length : 0)) save(KEYS.library, libraryIds);
  if (userBooks.length !== previousUserBookCount) save(KEYS.user, userBooks);
  let prefs = Object.assign({ theme: "light", fontSize: 100 }, load(KEYS.prefs, {}));

  const allBooks = () => BOOKS_DATA.concat(userBooks);
  const libraryBooks = () => allBooks().filter((b) => libraryIds.includes(b.id) || userBooks.some((saved) => saved.id === b.id));
  const viewBooks = () => activeView === "browse" ? BOOKS_DATA : libraryBooks();
  const isInLibrary = (id) => libraryIds.includes(id) || userBooks.some((b) => b.id === id);
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- Catalog state ---------- */
  let activeTab = "all", activeCategory = "All", query = "", activeView = "library";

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
    const image = b.coverImage
      ? `<img src="${esc(b.coverImage)}" alt="${esc(b.title)} cover" loading="lazy">`
      : `<b>${esc(b.title)}</b>`;
    return `<div class="cover${small ? " small" : ""}" style="background:${b.coverGradient}">${image}</div>`;
  }

  function render() {
    renderCounts();
    renderPills();
    renderContinue();
    const list = viewBooks().filter(matches);
    if (activeView === "browse") list.sort((a, b) => a.category.localeCompare(b.category) || a.title.localeCompare(b.title));
    const viewLabels = { library: "My Library", browse: "Browse" };
    const viewHints = { browse: "Explore books and add the ones you want to keep in My Library." };
    $("pageTitle").textContent = viewLabels[activeView];
    $("viewHint").textContent = viewHints[activeView] || "";
    $("viewHint").hidden = !viewHints[activeView];
    $("mainTopbar").classList.toggle("browse-topbar", activeView === "browse");
    $("statusTabs").hidden = activeView === "browse";
    $("libraryContent").classList.toggle("browse-view", activeView === "browse");
    const libraryIsEmpty = activeView === "library" && !libraryBooks().length;
    $("libraryControls").hidden = activeView === "browse";
    $("categoryPills").hidden = libraryIsEmpty;
    $("bookGrid").innerHTML = list.map((b) => `
      <article class="card book-card" data-id="${esc(b.id)}" tabindex="0" role="link" aria-label="Open details for ${esc(b.title)}">
        ${coverHTML(b)}
        <h3 class="book-title">${esc(b.title)}</h3>
      </article>`).join("");
    $("emptyState").innerHTML = libraryIsEmpty
      ? `<span>Your shelves are looking a little lonely. Find a book and give them some company!</span><button class="btn btn-primary empty-browse" data-view="browse" type="button">Browse books</button>`
      : "No books match your filters.";
    $("emptyState").hidden = list.length > 0;
    refreshDetails();
  }

  function renderCounts() {
    const books = viewBooks();
    const n = (s) => books.filter((b) => statuses[b.id] === s).length;
    const c = { all: books.length, reading: n("reading"), "to-read": n("to-read"), finished: n("finished") };
    $("tabAll").textContent = c.all;
    $("tabReading").textContent = c.reading;
    $("tabToRead").textContent = c["to-read"];
    $("tabFinished").textContent = c.finished;
    document.querySelectorAll("[data-tab]").forEach((el) => el.classList.toggle("active", el.dataset.tab === activeTab));
    document.querySelectorAll("[data-view]").forEach((el) => el.classList.toggle("active", el.dataset.view === activeView));
  }

  function renderPills() {
    const cats = ["All"].concat([...new Set(viewBooks().map((b) => b.category))]);
    $("categoryPills").innerHTML = cats.map((c) => `<button class="pill ${c === activeCategory ? "active" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("");
  }

  function renderContinue() {
    const reading = activeView === "library" ? libraryBooks().filter((b) => statuses[b.id] === "reading") : [];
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
    const viewEl = t.closest("[data-view]");
    if (viewEl) {
      leaveDetails();
      activeView = viewEl.dataset.view;
      activeTab = "all";
      activeCategory = "All";
      query = "";
      $("searchInput").value = "";
      render();
      return;
    }
    const tabEl = t.closest("[data-tab]");
    if (tabEl) { leaveDetails(); activeTab = tabEl.dataset.tab; render(); return; }
    const pill = t.closest("[data-cat]");
    if (pill) { leaveDetails(); activeCategory = pill.dataset.cat; render(); return; }
    const close = t.closest("[data-close]");
    if (close) { $(close.dataset.close).hidden = true; return; }
    const holder = t.closest("[data-id]");
    if (!holder) return;
    const book = allBooks().find((b) => b.id === holder.dataset.id);
    if (!book) return;
    if (t.closest("[data-read]")) openReader(book);
    else if (t.closest("[data-add-library]")) addToLibrary(book);
    else if (t.closest("[data-remove-library]")) removeFromLibrary(book);
    else if (t.closest("[data-details]") || holder.classList.contains("book-card") || !t.closest("button, select, a")) openDetails(book);
  });
  document.addEventListener("keydown", (e) => {
    const card = e.target.closest && e.target.closest(".book-card");
    if (!card || !["Enter", " "].includes(e.key)) return;
    e.preventDefault();
    const book = allBooks().find((b) => b.id === card.dataset.id);
    if (book) openDetails(book);
  });
  $("searchInput").addEventListener("input", (e) => { leaveDetails(); query = e.target.value.trim().toLowerCase(); render(); });
  $("detailsBack").addEventListener("click", () => {
    history.replaceState(null, "", location.pathname + location.search);
    showLibrary();
  });

  function detailsHTML(b) {
    const inLibrary = isInLibrary(b.id);
    return `
      <div class="details-layout" data-id="${esc(b.id)}">
        <div class="details-hero">
          <div class="details-cover">${coverHTML(b)}</div>
          <div class="details-copy">
            <span class="badge">${esc(b.category)}</span>
            <h2 id="detailsPageTitle" class="details-title">${esc(b.title)}</h2>
            <p class="details-byline">${esc(b.author)}${b.year ? ` · ${esc(b.year)}` : ""}</p>
            <p class="details-intro">A thoughtful edition of ${esc(b.title)} for your personal reading shelf.</p>
            <div class="details-actionbar">
              <button class="btn btn-primary details-read" data-read>Start reading ↗</button>
              ${inLibrary
                ? `<button class="btn details-remove" data-remove-library>Remove from My Library</button>`
                : `<button class="btn details-library" data-add-library>Add to My Library</button>`}
            </div>
          </div>
        </div>

        <div class="details-info">
          <section class="details-description">
            <h3>Description</h3>
            <p>${esc(b.summary)}</p>
            ${b.quote ? `<blockquote>“${esc(b.quote)}”</blockquote>` : ""}
          </section>
          <section class="details-facts">
            <h3>Book details</h3>
            <dl class="details-meta">
              <div><dt>Author</dt><dd>${esc(b.author)}</dd></div>
              <div><dt>Category</dt><dd>${esc(b.category)}</dd></div>
              ${b.year ? `<div><dt>Published</dt><dd>${esc(b.year)}</dd></div>` : ""}
            </dl>
            <h3 class="details-themes-title">Themes</h3>
            <div class="tags">${b.themes.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>
          </section>
        </div>
      </div>`;
  }

  function addToLibrary(b) {
    if (isInLibrary(b.id) || !BOOKS_DATA.some((item) => item.id === b.id)) return;
    libraryIds.push(b.id);
    save(KEYS.library, libraryIds);
    render();
  }

  function removeFromLibrary(b) {
    libraryIds = libraryIds.filter((id) => id !== b.id);
    save(KEYS.library, libraryIds);
    const remainingUserBooks = userBooks.filter((item) => item.id !== b.id);
    if (remainingUserBooks.length !== userBooks.length) {
      userBooks = remainingUserBooks;
      save(KEYS.user, userBooks);
    }
    if (activeView === "library") {
      history.replaceState(null, "", location.pathname + location.search);
      showLibrary();
    }
    render();
  }

  function openDetails(b, updateHash = true) {
    if (!b) return;
    $("detailsPageBody").innerHTML = detailsHTML(b);
    $("libraryContent").hidden = true;
    $("detailsPage").hidden = false;
    $("mainTopbar").hidden = true;
    $("viewSummary").hidden = true;
    $("viewHint").hidden = true;
    if (updateHash) {
      const hash = "#book/" + encodeURIComponent(b.id);
      if (location.hash !== hash) location.hash = hash;
    }
  }

  function showLibrary() {
    $("detailsPage").hidden = true;
    $("libraryContent").hidden = false;
    $("mainTopbar").hidden = false;
    $("viewSummary").hidden = false;
    $("viewHint").hidden = activeView !== "browse";
  }

  function leaveDetails() {
    if ($("detailsPage").hidden) return;
    history.replaceState(null, "", location.pathname + location.search);
    showLibrary();
  }

  function refreshDetails() {
    if ($("detailsPage").hidden) return;
    const match = location.hash.match(/^#book\/(.+)$/);
    const b = match && allBooks().find((item) => item.id === decodeURIComponent(match[1]));
    if (b) openDetails(b, false); else showLibrary();
  }

  function applyRoute() {
    const match = location.hash.match(/^#book\/(.+)$/);
    const b = match && allBooks().find((item) => item.id === decodeURIComponent(match[1]));
    if (b) openDetails(b, false); else showLibrary();
  }

  window.addEventListener("hashchange", applyRoute);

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

    if (!b.epubPath) { return missingFile(b, "This book does not have a readable EPUB file in the project."); }
    try {
      const res = await fetch(b.epubPath);
      if (!res.ok) throw new Error("HTTP " + res.status);
      const buf = await res.arrayBuffer();
      // A dev server may return an HTML 404 page with status 200; EPUB files are ZIPs ("PK").
      const sig = new Uint8Array(buf.slice(0, 2));
      if (sig[0] !== 0x50 || sig[1] !== 0x4B) throw new Error("Not a valid EPUB file");
      startBook(buf, b.id, b.epubPath);
    } catch (err) {
      missingFile(b, `Couldn't find <code>${esc(b.epubPath)}</code> yet.`);
    }
  }

  function missingFile(b, msg) {
    showMessage(`
      <h2>EPUB not found</h2>
      <p>${msg}</p>
      <p>Only EPUBs included in the project's <code>epubs/</code> folder can be opened.</p>`);
  }

  function destroyReader() {
    try { if (rendition) rendition.destroy(); if (book) book.destroy(); } catch (e) { /* ignore */ }
    rendition = book = null; totalLocations = false;
    $("viewer").innerHTML = ""; $("tocList").innerHTML = "";
    $("progressFill").style.width = "0"; $("progressText").textContent = "—";
  }

  function startBook(buffer, id, sourceUrl) {
    destroyReader();
    currentId = id;
    $("readerMessage").hidden = true;
    try {
      // Open ArrayBuffer data through the supported epub.js flow. Passing the
      // buffer directly to ePub(...) is unreliable in epub.js 0.3.x.
      book = ePub();
      // Built-in books can be opened directly by URL. Uploads have no URL,
      // so they continue through the ArrayBuffer path.
      const opening = book.open(sourceUrl || buffer);
      rendition = book.renderTo("viewer", {
        width: "100%",
        height: "100%",
        flow: "paginated",
        spread: "always",
        minSpreadWidth: 900
      });
      opening.catch((err) => console.error("Unable to open EPUB", err));
    } catch (err) {
      console.error("Unable to open EPUB", err);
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
        btn.addEventListener("click", () => {
          rendition.display(item.href);
          if (window.innerWidth < 820) {
            $("tocPanel").hidden = true;
            requestAnimationFrame(() => requestAnimationFrame(resizeReader));
          }
        });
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
    if (e.key === "ArrowRight") turnPage("next");
    if (e.key === "ArrowLeft") turnPage("prev");
    if (e.key === "Escape") closeReader();
  }
  document.addEventListener("keyup", handleKey);

  function closeReader() { $("readerModal").hidden = true; destroyReader(); }

  function applyShellTheme(name) {
    $("readerShell").className = "reader-shell theme-" + name;
  }
  function resizeReader() {
    if (!rendition) return;
    const wrap = document.querySelector(".viewer-wrap");
    if (!wrap) return;
    rendition.resize(wrap.clientWidth, wrap.clientHeight);
    if (typeof rendition.spread === "function") rendition.spread("always", 900);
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

  let pageTurnTimer, pageMoveTimer;
  function turnPage(direction) {
    if (!rendition) return;
    const overlay = $("pageTurn");
    clearTimeout(pageTurnTimer);
    clearTimeout(pageMoveTimer);
    overlay.hidden = false;
    overlay.className = "page-turn " + direction;
    void overlay.offsetWidth;
    overlay.classList.add("is-turning");
    pageMoveTimer = setTimeout(() => {
      const moving = direction === "next" ? rendition.next() : rendition.prev();
      if (moving && typeof moving.catch === "function") moving.catch(() => {});
    }, 240);
    pageTurnTimer = setTimeout(() => {
      overlay.hidden = true;
      overlay.className = "page-turn";
    }, 840);
  }

  $("prevBtn").addEventListener("click", () => turnPage("prev"));
  $("nextBtn").addEventListener("click", () => turnPage("next"));
  $("fontUp").addEventListener("click", () => setFont(10));
  $("fontDown").addEventListener("click", () => setFont(-10));
  $("tocToggle").addEventListener("click", () => {
    $("tocPanel").hidden = !$("tocPanel").hidden;
    requestAnimationFrame(() => requestAnimationFrame(resizeReader));
  });
  $("readerClose").addEventListener("click", closeReader);
  document.querySelectorAll(".theme-dot").forEach((b) => b.addEventListener("click", () => setTheme(b.dataset.theme)));
  window.addEventListener("resize", resizeReader);

  /* ---------- Init ---------- */
  render();
  applyRoute();
})();
