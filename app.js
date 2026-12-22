(() => {
  const CATEGORY_LABELS = {
    writing: "文字寫作",
    "audio-video": "聲音與影音",
    visual: "視覺設計",
    tech: "AI 與技術"
  };

  const FALLBACK_ENTRIES = [
    {
      slug: "welcome-to-creative-space",
      title: "為什麼選擇 GitHub 作為我的綜合創作記錄空間",
      date: "2026-12-22",
      category: "writing",
      featured: true,
      readTime: "3 分鐘閱讀",
      tags: ["工作流", "數位花園", "GitHub"],
      summary: "把私人創作日誌、個人主頁與公開作品集串聯在一起，建立一套不受平台限制、能長期累積的創作系統。",
      file: "./posts/welcome-to-creative-space.md"
    },
    {
      slug: "taiwan-mandarin-tts-notes",
      title: "本地端台灣國語語音實驗筆記：從自然節奏到創作應用",
      date: "2026-12-22",
      category: "audio-video",
      featured: true,
      readTime: "3 分鐘閱讀",
      tags: ["TTS", "聲音創作", "AI"],
      summary: "探索 48 kHz 本地端語音合成在口播、故事朗讀與影音創作中的可能性，以及我如何記錄每一次調校實驗。",
      file: "./posts/taiwan-mandarin-tts-notes.md"
    },
    {
      slug: "how-to-publish-here",
      title: "30 秒發佈新作品：這個個人創作網站的維護筆記",
      date: "2026-12-22",
      category: "tech",
      featured: true,
      readTime: "2 分鐘閱讀",
      tags: ["Markdown", "GitHub Pages", "指南"],
      summary: "不需要複雜的建置工具，只要新增一篇 Markdown 並更新索引清單，就能把創作同步發佈到這個網站。",
      file: "./posts/how-to-publish-here.md"
    }
  ];

  let entries = [];
  let activeFilter = "all";
  let searchQuery = "";
  let lastFocusedElement = null;

  const worksGrid = document.getElementById("works-grid");
  const logList = document.getElementById("log-list");
  const filterTabs = document.querySelectorAll(".filter-tab");
  const searchInput = document.getElementById("search-input");
  const themeToggle = document.getElementById("theme-toggle");
  const themeLabel = document.getElementById("theme-label");
  const readerBackdrop = document.getElementById("reader-backdrop");
  const readerBody = document.getElementById("reader-body");
  const readerMeta = document.getElementById("reader-meta-label");
  const readerClose = document.getElementById("reader-close");

  function initTheme() {
    const saved = localStorage.getItem("kevin-studio-theme");
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    const theme = saved || (prefersDark ? "dark" : "light");
    applyTheme(theme);

    themeToggle.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      localStorage.setItem("kevin-studio-theme", next);
    });
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    themeLabel.textContent = theme === "dark" ? "紙本模式" : "夜間模式";
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderInlineMarkdown(text) {
    let out = escapeHtml(text);
    out = out.replace(/`([^`]+)`/g, "<code>$1</code>");
    out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    out = out.replace(/\*([^*]+)\*/g, "<em>$1</em>");
    out = out.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
    return out;
  }

  function parseMarkdown(md) {
    const lines = md.replace(/\r\n/g, "\n").split("\n");
    const html = [];
    let inCodeBlock = false;
    let codeBuffer = [];
    let listType = null;

    function closeList() {
      if (listType) {
        html.push(listType === "ul" ? "</ul>" : "</ol>");
        listType = null;
      }
    }

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      if (line.trim().startsWith("```")) {
        closeList();
        if (!inCodeBlock) {
          inCodeBlock = true;
          codeBuffer = [];
        } else {
          html.push(`<pre><code>${escapeHtml(codeBuffer.join("\n"))}</code></pre>`);
          inCodeBlock = false;
        }
        continue;
      }

      if (inCodeBlock) {
        codeBuffer.push(line);
        continue;
      }

      const trimmed = line.trim();
      if (!trimmed) {
        closeList();
        continue;
      }

      if (/^---+$/.test(trimmed)) {
        closeList();
        html.push("<hr>");
        continue;
      }

      const headingMatch = trimmed.match(/^(#{1,3})\s+(.*)$/);
      if (headingMatch) {
        closeList();
        const level = headingMatch[1].length;
        html.push(`<h${level}>${renderInlineMarkdown(headingMatch[2])}</h${level}>`);
        continue;
      }

      if (trimmed.startsWith("> ")) {
        closeList();
        html.push(`<blockquote><p>${renderInlineMarkdown(trimmed.slice(2))}</p></blockquote>`);
        continue;
      }

      const ulMatch = trimmed.match(/^[-*]\s+(.*)$/);
      if (ulMatch) {
        if (listType !== "ul") {
          closeList();
          listType = "ul";
          html.push("<ul>");
        }
        html.push(`<li>${renderInlineMarkdown(ulMatch[1])}</li>`);
        continue;
      }

      const olMatch = trimmed.match(/^\d+\.\s+(.*)$/);
      if (olMatch) {
        if (listType !== "ol") {
          closeList();
          listType = "ol";
          html.push("<ol>");
        }
        html.push(`<li>${renderInlineMarkdown(olMatch[1])}</li>`);
        continue;
      }

      closeList();
      html.push(`<p>${renderInlineMarkdown(trimmed)}</p>`);
    }

    closeList();
    return html.join("\n");
  }

  function getFilteredEntries() {
    const q = searchQuery.trim().toLowerCase();
    return entries.filter((item) => {
      const matchesCat = activeFilter === "all" || item.category === activeFilter;
      if (!matchesCat) return false;
      if (!q) return true;
      const haystack = [
        item.title,
        item.summary,
        CATEGORY_LABELS[item.category] || item.category,
        ...(item.tags || [])
      ].join(" ").toLowerCase();
      return haystack.includes(q);
    });
  }

  function renderWorks() {
    const list = getFilteredEntries();
    if (!list.length) {
      worksGrid.innerHTML = `<div class="empty-state">找不到符合條件的作品或筆記，試試切換分類或清除搜尋關鍵字。</div>`;
      return;
    }

    worksGrid.innerHTML = list.map((item) => {
      const catLabel = CATEGORY_LABELS[item.category] || item.category;
      const tagsHtml = (item.tags || []).map((t) => `<span>#${escapeHtml(t)}</span>`).join("");
      return `
        <button class="work-card" type="button" data-slug="${escapeHtml(item.slug)}">
          <div>
            <div class="work-meta">
              <span class="work-category" data-cat="${escapeHtml(item.category)}">${escapeHtml(catLabel)}</span>
              <span>${escapeHtml(item.date)} · ${escapeHtml(item.readTime || "閱讀")}</span>
            </div>
            <h3 class="work-title">${escapeHtml(item.title)}</h3>
            <p class="work-summary">${escapeHtml(item.summary)}</p>
          </div>
          <div class="work-footer">
            <div class="work-tags">${tagsHtml}</div>
            <span class="work-read">閱讀全文 →</span>
          </div>
        </button>
      `;
    }).join("");

    worksGrid.querySelectorAll(".work-card").forEach((card) => {
      card.addEventListener("click", () => openReader(card.dataset.slug));
    });
  }

  function renderTimeline() {
    const sorted = [...entries].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
    logList.innerHTML = sorted.map((item) => {
      const catLabel = CATEGORY_LABELS[item.category] || item.category;
      return `
        <button class="log-item" type="button" data-slug="${escapeHtml(item.slug)}">
          <span class="log-date">${escapeHtml(item.date)}</span>
          <span class="log-cat">${escapeHtml(catLabel)}</span>
          <div class="log-main">
            <h3 class="log-title">${escapeHtml(item.title)}</h3>
            <p class="log-excerpt">${escapeHtml(item.summary)}</p>
          </div>
          <span class="log-arrow" aria-hidden="true">→</span>
        </button>
      `;
    }).join("");

    logList.querySelectorAll(".log-item").forEach((row) => {
      row.addEventListener("click", () => openReader(row.dataset.slug));
    });
  }

  async function openReader(slug) {
    const item = entries.find((e) => e.slug === slug);
    if (!item) return;

    lastFocusedElement = document.activeElement;
    const catLabel = CATEGORY_LABELS[item.category] || item.category;
    readerMeta.textContent = `${item.date} · ${catLabel} · ${item.readTime || ""}`;
    readerBody.innerHTML = `<p>載入內容中…</p>`;
    readerBackdrop.hidden = false;
    requestAnimationFrame(() => readerBackdrop.classList.add("is-open"));
    document.body.style.overflow = "hidden";
    window.history.replaceState(null, "", `#post=${encodeURIComponent(slug)}`);

    try {
      const res = await fetch(item.file);
      if (!res.ok) throw new Error("無法載入文章檔案");
      const md = await res.text();
      readerBody.innerHTML = parseMarkdown(md);
    } catch {
      readerBody.innerHTML = `
        <h1>${escapeHtml(item.title)}</h1>
        <p>${escapeHtml(item.summary)}</p>
        <blockquote><p>提示：請透過網站網址或本地伺服器開啟，以完整載入 Markdown 檔案內容。</p></blockquote>
      `;
    }
    readerClose.focus();
  }

  function closeReader() {
    readerBackdrop.classList.remove("is-open");
    document.body.style.overflow = "";
    window.history.replaceState(null, "", window.location.pathname);
    setTimeout(() => {
      readerBackdrop.hidden = true;
      if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
        lastFocusedElement.focus();
      }
    }, 220);
  }

  function bindControls() {
    filterTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        activeFilter = tab.dataset.filter;
        filterTabs.forEach((btn) => btn.setAttribute("aria-pressed", String(btn === tab)));
        renderWorks();
      });
    });

    searchInput.addEventListener("input", (e) => {
      searchQuery = e.target.value;
      renderWorks();
    });

    readerClose.addEventListener("click", closeReader);
    readerBackdrop.addEventListener("click", (e) => {
      if (e.target === readerBackdrop) closeReader();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !readerBackdrop.hidden) {
        closeReader();
      }
    });
  }

  async function loadEntries() {
    try {
      const res = await fetch("./data/content.json");
      if (!res.ok) throw new Error("Failed to load content.json");
      const data = await res.json();
      entries = Array.isArray(data.entries) ? data.entries : FALLBACK_ENTRIES;
    } catch {
      entries = FALLBACK_ENTRIES;
    }

    renderWorks();
    renderTimeline();

    const hashMatch = window.location.hash.match(/^#post=(.+)$/);
    if (hashMatch) {
      openReader(decodeURIComponent(hashMatch[1]));
    }
  }

  initTheme();
  bindControls();
  loadEntries();
})();
