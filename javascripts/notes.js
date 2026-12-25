(() => {
  const rail = document.querySelector("#rail");
  if (!rail) return;
  const mode = document.querySelector("#mode");
  function paint() {
    const night = document.body.dataset.mdColorScheme === "slate";
    mode.textContent = night ? "☼" : "☾";
    mode.title = night ? "浅色阅读" : "深色阅读";
  }
  mode.onclick = () => {
    const night = document.body.dataset.mdColorScheme !== "slate";
    document.body.dataset.mdColorScheme = night ? "slate" : "default";
    try {
      localStorage.setItem("doc-pref", night ? "night" : "day");
    } catch {}
    paint();
  };
  paint();

  const q = rail.querySelector("input");
  const browse = document.querySelector("#browse");
  function toggle(open) {
    rail.classList.toggle("open", open);
    browse?.setAttribute("aria-expanded", String(open));
    if (open && matchMedia("(max-width:780px)").matches) rail.scrollIntoView();
  }
  if (browse) browse.onclick = () => toggle(!rail.classList.contains("open"));
  const tags = document.querySelector("#tags");
  const feed = [...document.querySelectorAll("a.preview")];
  const sidebar = [...rail.querySelectorAll(".group a")];
  const filters = [...document.querySelectorAll("[data-category]")];
  const params = new URLSearchParams(location.search);
  let subject = params.get("category") || "";
  if (!filters.some((b) => b.dataset.category === subject)) subject = "";
  if (tags) tags.value = params.get("tag") || "";
  const texts = new Map();
  const key = (url) => decodeURIComponent(new URL(url, location.href).pathname);
  const indexURL = new URL(rail.dataset.index, location.href);
  const base = new URL("../", indexURL);
  let loading;
  function loadIndex() {
    // Read only the index filtered by the encryption plugin.
    loading ??= fetch(indexURL)
      .then((resp) => resp.json())
      .then((data) => {
        for (const row of data.docs) {
          const path = key(new URL(row.location, base));
          texts.set(
            path,
            (texts.get(path) || "") +
              " " +
              (
                row.title +
                " " +
                row.text.replace(/<[^>]*>/g, "")
              ).toLowerCase(),
          );
        }
        filter();
      })
      .catch(() => {
        q.placeholder = "搜索标题及摘要";
        loading = null;
      });
  }
  function filter() {
    const term = q.value.trim().toLowerCase();
    if (term && !loading) loadIndex();
    const hits = new Set();
    for (const a of [...feed, ...sidebar]) {
      const path = key(a.href);
      const match =
        a.textContent.toLowerCase().includes(term) ||
        texts.get(path)?.includes(term);
      if (a.dataset.subject) {
        a.hidden =
          !match ||
          !!(subject && a.dataset.subject !== subject) ||
          !!(tags.value && !JSON.parse(a.dataset.tags).includes(tags.value));
        if (!a.hidden) hits.add(path);
      } else a.hidden = tags ? !hits.has(path) : !match;
    }
    for (const group of rail.querySelectorAll(".group"))
      group.hidden = !group.querySelector("a:not([hidden])");
    if (!tags) return;
    for (const button of filters)
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.category === subject),
      );
    document.querySelector("#count").textContent = hits.size + " 篇";
    document.querySelector("#empty").hidden = !!hits.size;
  }
  function update() {
    const url = new URL(location.href);
    for (const [name, value] of Object.entries({
      category: subject,
      tag: tags.value,
    })) {
      if (value) url.searchParams.set(name, value);
      else url.searchParams.delete(name);
    }
    history.replaceState(null, "", url);
    filter();
  }
  for (const b of filters)
    b.onclick = () => {
      subject = b.dataset.category;
      update();
    };
  if (tags) tags.onchange = update;
  q.oninput = filter;
  q.onfocus = loadIndex;
  document.addEventListener("keydown", (e) => {
    if (
      e.target.matches("textarea,input,select,[contenteditable]") &&
      e.target !== q
    )
      return;
    if (e.key === "/" && e.target !== q) {
      e.preventDefault();
      toggle(true);
      q.focus();
    }
    if (e.key === "Escape") {
      q.value = "";
      q.blur();
      toggle(false);
      filter();
    }
  });
  filter();
  const chapters = [...document.querySelectorAll("#chapters a")];
  if (chapters.length) {
    for (const a of chapters) {
      const parts = a.textContent.split(/\\\((.*?)\\\)/g);
      if (parts.length === 1) continue;
      a.replaceChildren();
      parts.forEach((part, i) => {
        if (i % 2 === 0) a.append(part);
        else
          katex.render(part, a.appendChild(document.createElement("span")), {
            throwOnError: false,
          });
      });
    }
    const headings = chapters.map((a) =>
      document.getElementById(decodeURIComponent(a.hash.slice(1))),
    );
    function track() {
      let active = 0;
      headings.forEach((h, i) => {
        if (h && h.getBoundingClientRect().top <= 120) active = i;
      });
      chapters.forEach((a, i) => a.classList.toggle("here", i === active));
    }
    window.addEventListener("scroll", track, { passive: true });
    track();
  }
})();
