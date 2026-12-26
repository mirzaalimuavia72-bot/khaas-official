import {
  COPY,
  COVER_PRESETS,
  DEFAULT_STATE,
  IMAGES,
  detectPlatform,
  loadState,
  makeId,
  parseVideoEmbed,
  sanitizeUrl,
  saveState,
  type AppState,
  type Lang,
  type OnlineLink,
  type Platform,
  type VideoItem,
} from "./data";
import {
  animateFilterGrid,
  animateModalClose,
  animateModalOpen,
  animateSheetClose,
  animateSheetOpen,
  choreographRoute,
  initGlobalMotion,
} from "./motion";

type RouteKey = "home" | "videos" | "links" | "community" | "about";
type FilterKey = "all" | Platform | "saved";

let state: AppState = loadState();
let currentRoute: RouteKey = "home";
let activeFilter: FilterKey = "all";
let searchQuery = "";
let sortMode: "newest" | "liked" = "newest";
let editingVideoId: string | null = null;
let activeVideoId: string | null = null;
let deleteConfirmVideoId: string | null = null;
let deleteConfirmLinkId: string | null = null;
let editingLinkId: string | null = null;
let toastTimer: number | null = null;

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Record<string, unknown> = {},
  children: Array<Node | string | null | undefined | false> = []
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === "class") node.className = String(v);
    else if (k === "text") node.textContent = String(v);
    else if (k === "onClick" && typeof v === "function")
      node.addEventListener("click", v as EventListener);
    else if (k === "onInput" && typeof v === "function")
      node.addEventListener("input", v as EventListener);
    else if (k === "onChange" && typeof v === "function")
      node.addEventListener("change", v as EventListener);
    else if (k === "onSubmit" && typeof v === "function")
      node.addEventListener("submit", v as EventListener);
    else if (v === true) node.setAttribute(k, "");
    else node.setAttribute(k, String(v));
  }
  for (const child of children) {
    if (child === null || child === undefined || child === false) continue;
    node.append(typeof child === "string" ? document.createTextNode(child) : child);
  }
  return node;
}

function svgIcon(pathD: string, size = 16): SVGSVGElement {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("width", String(size));
  svg.setAttribute("height", String(size));
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.9");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", pathD);
  svg.append(path);
  return svg;
}

const ICONS = {
  play: "M6 4l14 8-14 8V4z",
  heart: "M12 21s-7-4.5-9.5-8.5C.6 9.3 2.4 5 6.3 5c2.2 0 3.7 1.2 4.7 2.6C12 6.2 13.5 5 15.7 5c3.9 0 5.7 4.3 3.8 7.5C19 16.5 12 21 12 21z",
  bookmark: "M6 4h12v16l-6-4-6 4V4z",
  copy: "M8 8h11v12H8z M5 16H4V4h11v1",
  external: "M14 4h6v6 M10 14L20 4 M20 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h5",
  plus: "M12 5v14 M5 12h14",
  arrowUp: "M12 19V5 M6 11l6-6 6 6",
  arrowDown: "M12 5v14 M6 13l6 6 6-6",
  trash: "M4 7h16 M10 11v6 M14 11v6 M6 7l1 13h10l1-13 M9 7V4h6v3",
  close: "M6 6l12 12 M18 6L6 18",
  menu: "M4 7h16 M4 12h16 M4 17h16",
};

function t() {
  return COPY[state.lang];
}

function getBio(): string {
  if (state.lang === "ur") return state.profile.bioUr;
  if (state.lang === "ar") return state.profile.bioAr;
  return state.profile.bioEn;
}

function persist(): void {
  saveState(state);
}

function showToast(message: string): void {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("is-visible");
  if (toastTimer !== null) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 2400);
}

function copyText(value: string, successLabel: string): void {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard
      .writeText(value)
      .then(() => showToast(successLabel))
      .catch(() => fallbackCopy(value, successLabel));
  } else {
    fallbackCopy(value, successLabel);
  }
}

function fallbackCopy(value: string, successLabel: string): void {
  const area = document.createElement("textarea");
  area.value = value;
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.append(area);
  area.select();
  try {
    document.execCommand("copy");
    showToast(successLabel);
  } catch {
    showToast(value);
  }
  area.remove();
}

function formatNumber(n: number): string {
  if (n >= 1000) {
    const val = (n / 1000).toFixed(n % 1000 === 0 ? 0 : 1);
    return `${val}k`;
  }
  return String(n);
}

function platformLabel(p: Platform): string {
  if (p === "tiktok") return "TikTok";
  if (p === "youtube") return "YouTube";
  if (p === "reels") return "Reels";
  return "Vlog";
}

function getRouteFromHash(): RouteKey {
  const raw = window.location.hash.replace(/^#\/?/, "").split("?")[0].trim();
  if (raw === "videos" || raw === "links" || raw === "community" || raw === "about") {
    return raw;
  }
  return "home";
}

function applyLangAndChrome(): void {
  const bundle = t();
  document.documentElement.lang = bundle.htmlLang;
  document.documentElement.dir = bundle.dir;
  document.body.dataset.lang = state.lang;

  const brandLink = document.getElementById("header-brand");
  if (brandLink) brandLink.textContent = state.profile.brandName;

  const navMap: Array<[string, string]> = [
    ["nav-home", bundle.nav.home],
    ["nav-videos", bundle.nav.videos],
    ["nav-links", bundle.nav.links],
    ["nav-community", bundle.nav.community],
    ["nav-about", bundle.nav.about],
    ["sheet-home", bundle.nav.home],
    ["sheet-videos", bundle.nav.videos],
    ["sheet-links", bundle.nav.links],
    ["sheet-community", bundle.nav.community],
    ["sheet-about", bundle.nav.about],
  ];
  for (const [id, label] of navMap) {
    const node = document.getElementById(id);
    if (node) node.textContent = label;
  }

  const postBtn = document.getElementById("header-post-btn");
  if (postBtn) {
    postBtn.textContent = "";
    postBtn.append(svgIcon(ICONS.plus, 15), el("span", { text: bundle.nav.postVideo }));
  }

  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  if (mobileMenuBtn) mobileMenuBtn.setAttribute("aria-label", bundle.nav.menu);

  const sheetBrand = document.getElementById("sheet-brand");
  if (sheetBrand) sheetBrand.textContent = state.profile.brandName;

  const sheetClose = document.getElementById("sheet-close-btn");
  if (sheetClose) sheetClose.textContent = bundle.nav.close;

  const footerBrand = document.getElementById("footer-brand");
  if (footerBrand) footerBrand.textContent = state.profile.brandName;

  const footerNote = document.getElementById("footer-note");
  if (footerNote) footerNote.textContent = bundle.footer.note;

  const footerEmailBtn = document.getElementById("footer-copy-email");
  if (footerEmailBtn) footerEmailBtn.textContent = bundle.footer.copyEmail;

  const footerEmailText = document.getElementById("footer-email-text");
  if (footerEmailText) footerEmailText.textContent = state.profile.email;

  const footerLocation = document.getElementById("footer-location");
  if (footerLocation) footerLocation.textContent = `${state.profile.handle} · ${state.profile.location}`;

  document.querySelectorAll<HTMLAnchorElement>("#site-header .nav-links a").forEach((a) => {
    const key = a.dataset.route as RouteKey | undefined;
    if (key === currentRoute) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
}

function getFilteredVideos(): VideoItem[] {
  const q = searchQuery.trim().toLowerCase();
  const filtered = state.videos.filter((v) => {
    if (activeFilter === "saved" && !v.saved) return false;
    if (activeFilter !== "all" && activeFilter !== "saved" && v.platform !== activeFilter)
      return false;
    if (!q) return true;
    return (
      v.title.toLowerCase().includes(q) ||
      v.caption.toLowerCase().includes(q) ||
      v.category.toLowerCase().includes(q) ||
      v.city.toLowerCase().includes(q)
    );
  });

  if (sortMode === "liked") {
    return [...filtered].sort((a, b) => b.likes - a.likes);
  }
  return filtered;
}

function makeThumb(src: string, alt: string, fallbackTitle: string, cls = "media-box"): HTMLElement {
  const wrap = el("div", { class: cls, "data-title": fallbackTitle });
  const safeSrc = sanitizeUrl(src);
  if (safeSrc) {
    const img = el("img", {
      src: safeSrc,
      alt,
      loading: "lazy",
      referrerpolicy: "no-referrer",
    });
    img.addEventListener("error", () => {
      img.remove();
      wrap.classList.add("is-fallback");
    });
    wrap.append(img);
  } else {
    wrap.classList.add("is-fallback");
  }
  return wrap;
}

function makeVideoCard(video: VideoItem): HTMLElement {
  const bundle = t();
  const card = el("article", { class: "video-card", "data-id": video.id });

  const mediaTrigger = el(
    "button",
    {
      type: "button",
      class: "video-thumb-btn",
      "aria-label": `${bundle.actions.watch}: ${video.title}`,
      onClick: () => openPlayerModal(video.id),
    },
    [
      makeThumb(video.thumbnail, video.title, video.title, "video-thumb"),
      el("span", { class: "thumb-scrim", "aria-hidden": "true" }),
      el("span", { class: "play-circle", "aria-hidden": "true" }, [svgIcon(ICONS.play, 18)]),
      el("span", { class: "thumb-meta" }, [
        el("span", { text: platformLabel(video.platform) }),
        el("span", { "aria-hidden": "true", text: "·" }),
        el("span", { class: "tnum", text: video.duration || "0:45" }),
      ]),
    ]
  );

  const likeBtn = el(
    "button",
    {
      type: "button",
      class: `icon-action${video.liked ? " is-active" : ""}`,
      "aria-pressed": video.liked ? "true" : "false",
      "aria-label": `Like ${video.title}`,
      onClick: () => toggleLikeVideo(video.id),
    },
    [
      svgIcon(ICONS.heart, 15),
      el("span", { class: "tnum", text: formatNumber(video.likes) }),
    ]
  );

  const saveBtn = el(
    "button",
    {
      type: "button",
      class: `icon-action${video.saved ? " is-active" : ""}`,
      "aria-pressed": video.saved ? "true" : "false",
      "aria-label": video.saved ? bundle.actions.saved : bundle.actions.save,
      onClick: () => toggleSaveVideo(video.id),
    },
    [svgIcon(ICONS.bookmark, 15)]
  );

  const copyBtn = el(
    "button",
    {
      type: "button",
      class: "icon-action",
      "aria-label": bundle.actions.copyLink,
      onClick: () => copyText(sanitizeUrl(video.url) || window.location.href, bundle.actions.copied),
    },
    [svgIcon(ICONS.copy, 15)]
  );

  const body = el("div", { class: "video-body" }, [
    el("div", { class: "meta-line" }, [
      el("span", { text: video.category }),
      el("span", { "aria-hidden": "true", text: "·" }),
      el("span", { text: video.city }),
      el("span", { "aria-hidden": "true", text: "·" }),
      el("span", { text: video.date }),
    ]),
    el(
      "h3",
      { class: "video-title" },
      [
        el("button", {
          type: "button",
          class: "title-btn",
          text: video.title,
          onClick: () => openPlayerModal(video.id),
        }),
      ]
    ),
    el("p", { class: "video-caption", text: video.caption }),
    el("div", { class: "video-foot" }, [
      el("div", { class: "video-actions-left" }, [likeBtn, saveBtn, copyBtn]),
      el("button", {
        type: "button",
        class: "text-link-btn",
        text: bundle.actions.watch,
        onClick: () => openPlayerModal(video.id),
      }),
    ]),
  ]);

  card.append(mediaTrigger, body);
  return card;
}

function makeFilterBar(onFilterChange: () => void, showSort = false): HTMLElement {
  const bundle = t();
  const keys: Array<[FilterKey, string]> = [
    ["all", bundle.filters.all],
    ["tiktok", bundle.filters.tiktok],
    ["youtube", bundle.filters.youtube],
    ["reels", bundle.filters.reels],
    ["vlog", bundle.filters.vlog],
    ["saved", bundle.filters.saved],
  ];

  const tabs = el(
    "div",
    { class: "filter-tabs", role: "tablist", "aria-label": "Filter videos" },
    keys.map(([key, label]) =>
      el("button", {
        type: "button",
        class: "filter-tab",
        role: "tab",
        "aria-selected": activeFilter === key ? "true" : "false",
        "aria-pressed": activeFilter === key ? "true" : "false",
        text: label,
        onClick: () => {
          activeFilter = key;
          onFilterChange();
        },
      })
    )
  );

  const searchInput = el("input", {
    type: "search",
    class: "search-input",
    value: searchQuery,
    placeholder: bundle.filters.searchPlaceholder,
    "aria-label": bundle.filters.searchPlaceholder,
    onInput: (e: Event) => {
      searchQuery = (e.target as HTMLInputElement).value;
      onFilterChange();
    },
  });

  const controlsRight = el("div", { class: "toolbar-right" }, [searchInput]);

  if (showSort) {
    const sortSelect = el(
      "select",
      {
        class: "sort-select",
        "aria-label": "Sort videos",
        onChange: (e: Event) => {
          sortMode = (e.target as HTMLSelectElement).value === "liked" ? "liked" : "newest";
          onFilterChange();
        },
      },
      [
        el("option", { value: "newest", selected: sortMode === "newest", text: bundle.filters.newest }),
        el("option", { value: "liked", selected: sortMode === "liked", text: bundle.filters.mostLiked }),
      ]
    );
    controlsRight.append(sortSelect);
  }

  return el("div", { class: "toolbar" }, [tabs, controlsRight]);
}

function makeLinkRow(link: OnlineLink, editable = false): HTMLElement {
  const bundle = t();
  const safeHref = sanitizeUrl(link.url) || "#";
  const isMail = safeHref.startsWith("mailto:");

  const row = el("div", { class: "link-row" }, [
    el("div", { class: "link-info" }, [
      el("div", { class: "meta-line" }, [
        el("span", { text: link.platform }),
        el("span", { "aria-hidden": "true", text: "·" }),
        el("span", { class: "link-url-preview", text: safeHref.replace(/^https?:\/\//, "").replace(/^mailto:/, "") }),
      ]),
      el("h3", { class: "link-title", text: link.label }),
      link.note ? el("p", { class: "link-note", text: link.note }) : null,
    ]),
    el("div", { class: "link-actions" }, [
      el(
        "button",
        {
          type: "button",
          class: "btn-ghost",
          onClick: () => copyText(safeHref.replace(/^mailto:/, ""), bundle.actions.copied),
        },
        [svgIcon(ICONS.copy, 14), el("span", { text: bundle.actions.copyLink })]
      ),
      el(
        "a",
        {
          class: "btn-outline-sm",
          href: safeHref,
          target: isMail ? undefined : "_blank",
          rel: isMail ? undefined : "noopener noreferrer",
        },
        [el("span", { text: bundle.actions.openOriginal }), svgIcon(ICONS.external, 14)]
      ),
    ]),
  ]);

  if (editable) {
    const idx = state.links.findIndex((item) => item.id === link.id);
    const controls = el("div", { class: "link-manage-controls" }, [
      el(
        "button",
        {
          type: "button",
          class: "icon-action",
          disabled: idx <= 0 ? true : false,
          "aria-label": "Move up",
          onClick: () => moveLink(link.id, -1),
        },
        [svgIcon(ICONS.arrowUp, 14)]
      ),
      el(
        "button",
        {
          type: "button",
          class: "icon-action",
          disabled: idx >= state.links.length - 1 ? true : false,
          "aria-label": "Move down",
          onClick: () => moveLink(link.id, 1),
        },
        [svgIcon(ICONS.arrowDown, 14)]
      ),
      el("button", {
        type: "button",
        class: "btn-ghost",
        text: bundle.actions.edit,
        onClick: () => {
          editingLinkId = link.id;
          renderCurrentRoute(false);
          const form = document.getElementById("link-form");
          if (form) form.scrollIntoView({ behavior: "smooth", block: "center" });
        },
      }),
      deleteConfirmLinkId === link.id
        ? el("div", { class: "confirm-inline" }, [
            el("button", {
              type: "button",
              class: "btn-danger-sm",
              text: bundle.actions.confirmDelete,
              onClick: () => deleteLink(link.id),
            }),
            el("button", {
              type: "button",
              class: "btn-ghost",
              text: bundle.actions.cancel,
              onClick: () => {
                deleteConfirmLinkId = null;
                renderCurrentRoute(false);
              },
            }),
          ])
        : el("button", {
            type: "button",
            class: "btn-ghost",
            text: bundle.actions.delete,
            onClick: () => {
              deleteConfirmLinkId = link.id;
              renderCurrentRoute(false);
            },
          }),
    ]);
    row.append(controls);
  }

  return row;
}

/* ---------- Page Renderers ---------- */

function renderHome(): HTMLElement {
  const bundle = t();
  const page = el("div", { class: "page", "data-route": "home" });

  // 1. Split-screen Hero
  const langSwitcher = el(
    "div",
    { class: "lang-switch", role: "group", "aria-label": "Language" },
    (
      [
        ["en", "English"],
        ["ur", "اردو"],
        ["ar", "العربية"],
      ] as Array<[Lang, string]>
    ).map(([code, label]) =>
      el("button", {
        type: "button",
        class: "lang-btn",
        "aria-pressed": state.lang === code ? "true" : "false",
        text: label,
        onClick: () => {
          state.lang = code;
          persist();
          applyLangAndChrome();
          renderCurrentRoute(false);
        },
      })
    )
  );

  const hero = el("section", { class: "hero-sec" }, [
    el("div", { class: "hero-split container" }, [
      el("div", { class: "hero-copy" }, [
        el("p", { class: "kicker", text: `${state.profile.handle} · ${state.profile.location}` }),
        el("h1", { class: "hero-title", text: bundle.hero.headline }),
        el("p", { class: "hero-lead", text: getBio() }),
        el("div", { class: "hero-cta-group" }, [
          el(
            "button",
            {
              type: "button",
              class: "btn-primary",
              onClick: () => openVideoFormModal(null),
            },
            [svgIcon(ICONS.plus, 16), el("span", { text: bundle.hero.ctaPrimary })]
          ),
          el("a", { class: "btn-secondary", href: "#/videos", text: bundle.hero.ctaSecondary }),
        ]),
        langSwitcher,
      ]),
      el("div", { class: "hero-visual" }, [
        makeThumb(IMAGES.heroCreator, "KHAAS Official creator studio setup", state.profile.brandName, "hero-photo"),
      ]),
    ]),

    // 4-column Stats Strip below the split
    el("div", { class: "container" }, [
      el("div", { class: "stats-strip" }, [
        el("div", { class: "stat-cell" }, [
          el("span", { class: "stat-value tnum", text: String(state.videos.length) }),
          el("span", { class: "stat-label", text: bundle.hero.statsVideos }),
        ]),
        el("div", { class: "stat-cell" }, [
          el("span", {
            class: "stat-value tnum",
            text: formatNumber(state.videos.reduce((sum, v) => sum + v.likes, 0)),
          }),
          el("span", { class: "stat-label", text: bundle.hero.statsLikes }),
        ]),
        el("div", { class: "stat-cell" }, [
          el("span", { class: "stat-value tnum", text: String(state.links.length) }),
          el("span", { class: "stat-label", text: bundle.hero.statsLinks }),
        ]),
        el("div", { class: "stat-cell" }, [
          el("span", { class: "stat-value tnum", text: "EN · UR · AR" }),
          el("span", { class: "stat-label", text: bundle.hero.statsLangs }),
        ]),
      ]),
    ]),
  ]);

  // 2. Subtle editorial marquee ribbon
  const ribbonText = "TikTok · Short Videos · Real Conversations · Riyadh · Lahore · Online Links · ";
  const ribbon = el("div", { class: "marquee-band", "aria-hidden": "true" }, [
    el("div", { class: "marquee-track" }, [
      el("span", { text: ribbonText.repeat(3) }),
      el("span", { text: ribbonText.repeat(3) }),
    ]),
  ]);

  // 3. Featured Videos Section
  const videoGrid = el("div", { class: "video-grid", id: "home-video-grid" });
  const renderHomeGrid = () => {
    videoGrid.textContent = "";
    const items = getFilteredVideos().slice(0, 6);
    if (!items.length) {
      videoGrid.append(
        el("div", { class: "empty-state" }, [
          el("p", {
            text: activeFilter === "saved" ? bundle.modals.noSaved : bundle.modals.emptyVideos,
          }),
          el("button", {
            type: "button",
            class: "btn-secondary",
            text: bundle.filters.all,
            onClick: () => {
              activeFilter = "all";
              searchQuery = "";
              renderCurrentRoute(false);
            },
          }),
        ])
      );
    } else {
      for (const v of items) videoGrid.append(makeVideoCard(v));
      animateFilterGrid(videoGrid);
    }
  };
  renderHomeGrid();

  const videosSec = el("section", { class: "section container" }, [
    el("div", { class: "sec-head" }, [
      el("div", {}, [
        el("h2", { class: "sec-title", text: bundle.sections.featuredTitle }),
        el("p", { class: "sec-sub", text: bundle.sections.featuredSub }),
      ]),
      el("a", { class: "text-link-btn", href: "#/videos", text: `${bundle.sections.viewAllVideos} →` }),
    ]),
    makeFilterBar(() => {
      renderHomeGrid();
    }),
    videoGrid,
  ]);

  // 4. Online Links Hub
  const linksSec = el("section", { class: "section section-border container" }, [
    el("div", { class: "sec-head" }, [
      el("div", {}, [
        el("h2", { class: "sec-title", text: bundle.sections.linksTitle }),
        el("p", { class: "sec-sub", text: bundle.sections.linksSub }),
      ]),
      el("a", { class: "text-link-btn", href: "#/links", text: `${bundle.sections.manageLinks} →` }),
    ]),
    el(
      "div",
      { class: "link-list" },
      state.links.slice(0, 6).map((lnk) => makeLinkRow(lnk, false))
    ),
  ]);

  // 5. Community Preview Split
  const communitySec = el("section", { class: "section section-border container" }, [
    el("div", { class: "community-split" }, [
      makeThumb(IMAGES.community, "Community gathering across cultures", "Community", "community-photo"),
      el("div", { class: "community-copy" }, [
        el("h2", { class: "sec-title", text: bundle.sections.communityTitle }),
        el("p", { class: "sec-sub", text: bundle.sections.communitySub }),
        el(
          "div",
          { class: "preview-posts" },
          state.posts.slice(0, 2).map((post) =>
            el("div", { class: "preview-post" }, [
              el("div", { class: "meta-line" }, [
                el("span", { text: post.tag }),
                el("span", { "aria-hidden": "true", text: "·" }),
                el("span", { text: post.date }),
              ]),
              el("p", { text: post.text }),
            ])
          )
        ),
        el("a", { class: "btn-secondary", href: "#/community", text: bundle.sections.openCommunity }),
      ]),
    ]),
  ]);

  page.append(hero, ribbon, videosSec, linksSec, communitySec);
  return page;
}

function renderVideosPage(): HTMLElement {
  const bundle = t();
  const page = el("div", { class: "page container subpage" });

  const head = el("div", { class: "page-head sec-head" }, [
    el("div", {}, [
      el("h1", { class: "page-title", text: bundle.pages.videosTitle }),
      el("p", { class: "sec-sub", text: bundle.pages.videosSub }),
    ]),
    el(
      "button",
      {
        type: "button",
        class: "btn-primary",
        onClick: () => openVideoFormModal(null),
      },
      [svgIcon(ICONS.plus, 16), el("span", { text: bundle.hero.ctaPrimary })]
    ),
  ]);

  const grid = el("div", { class: "video-grid" });
  const refreshGrid = () => {
    grid.textContent = "";
    const list = getFilteredVideos();
    if (!list.length) {
      grid.append(
        el("div", { class: "empty-state" }, [
          el("p", {
            text: activeFilter === "saved" ? bundle.modals.noSaved : bundle.modals.emptyVideos,
          }),
          el("button", {
            type: "button",
            class: "btn-secondary",
            text: bundle.hero.ctaPrimary,
            onClick: () => openVideoFormModal(null),
          }),
        ])
      );
      return;
    }
    for (const v of list) grid.append(makeVideoCard(v));
    animateFilterGrid(grid);
  };
  refreshGrid();

  page.append(head, makeFilterBar(refreshGrid, true), grid);
  return page;
}

function renderLinksPage(): HTMLElement {
  const bundle = t();
  const page = el("div", { class: "page container subpage" });

  const head = el("div", { class: "page-head" }, [
    el("h1", { class: "page-title", text: bundle.pages.linksTitle }),
    el("p", { class: "sec-sub", text: bundle.pages.linksSub }),
  ]);

  const existing = editingLinkId ? state.links.find((l) => l.id === editingLinkId) || null : null;

  const labelInput = el("input", {
    type: "text",
    class: "field-input",
    required: true,
    placeholder: "e.g. Watch my latest TikTok",
    value: existing?.label || "",
  });
  const platformInput = el("input", {
    type: "text",
    class: "field-input",
    required: true,
    placeholder: "e.g. TikTok, YouTube, WhatsApp",
    value: existing?.platform || "TikTok",
  });
  const urlInput = el("input", {
    type: "text",
    class: "field-input",
    required: true,
    placeholder: "https://www.tiktok.com/@yourhandle",
    value: existing?.url || "",
  });
  const noteInput = el("input", {
    type: "text",
    class: "field-input",
    placeholder: "Short description for your followers",
    value: existing?.note || "",
  });

  const form = el(
    "form",
    {
      id: "link-form",
      class: "panel-card link-form",
      onSubmit: (e: Event) => {
        e.preventDefault();
        const url = sanitizeUrl(urlInput.value);
        if (!labelInput.value.trim() || !url) {
          showToast("Please enter a valid title and URL.");
          return;
        }
        if (existing) {
          existing.label = labelInput.value.trim();
          existing.platform = platformInput.value.trim() || "Online";
          existing.url = url;
          existing.note = noteInput.value.trim();
          editingLinkId = null;
          showToast("Link updated");
        } else {
          state.links.unshift({
            id: makeId("lnk"),
            label: labelInput.value.trim(),
            platform: platformInput.value.trim() || "Online",
            url,
            note: noteInput.value.trim(),
          });
          showToast("Link added");
        }
        persist();
        renderCurrentRoute(false);
      },
    },
    [
      el("h2", { class: "panel-title", text: existing ? bundle.actions.edit : bundle.modals.addLinkTitle }),
      el("div", { class: "form-grid-2" }, [
        el("label", { class: "field" }, [el("span", { text: "Label" }), labelInput]),
        el("label", { class: "field" }, [el("span", { text: "Platform" }), platformInput]),
      ]),
      el("div", { class: "form-grid-2" }, [
        el("label", { class: "field" }, [el("span", { text: "URL" }), urlInput]),
        el("label", { class: "field" }, [el("span", { text: "Short note" }), noteInput]),
      ]),
      el("div", { class: "form-actions" }, [
        el("button", { type: "submit", class: "btn-primary", text: existing ? bundle.actions.save : bundle.actions.addLink }),
        existing
          ? el("button", {
              type: "button",
              class: "btn-secondary",
              text: bundle.actions.cancel,
              onClick: () => {
                editingLinkId = null;
                renderCurrentRoute(false);
              },
            })
          : null,
      ]),
    ]
  );

  const list = el(
    "div",
    { class: "link-list" },
    state.links.map((lnk) => makeLinkRow(lnk, true))
  );

  page.append(head, form, list);
  return page;
}

function renderCommunityPage(): HTMLElement {
  const bundle = t();
  const page = el("div", { class: "page container subpage" });

  const head = el("div", { class: "page-head" }, [
    el("h1", { class: "page-title", text: bundle.pages.communityTitle }),
    el("p", { class: "sec-sub", text: bundle.pages.communitySub }),
  ]);

  const tagSelect = el("select", { class: "sort-select", "aria-label": "Post tag" }, [
    el("option", { value: "Update", text: "Update" }),
    el("option", { value: "Question", text: "Question" }),
    el("option", { value: "Announcement", text: "Announcement" }),
    el("option", { value: "Community", text: "Community" }),
  ]);

  const textarea = el("textarea", {
    class: "field-input field-textarea",
    required: true,
    rows: "3",
    placeholder: "Share a quick update, ask what to film next, or drop a note for followers...",
  });

  const composer = el(
    "form",
    {
      class: "panel-card",
      onSubmit: (e: Event) => {
        e.preventDefault();
        const text = textarea.value.trim();
        if (!text) return;
        state.posts.unshift({
          id: makeId("post"),
          author: state.profile.brandName,
          handle: state.profile.handle,
          text,
          date: new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" }),
          likes: 0,
          liked: false,
          tag: tagSelect.value,
        });
        persist();
        showToast("Update published");
        renderCurrentRoute(false);
      },
    },
    [
      el("label", { class: "field" }, [
        el("span", { text: "New community update" }),
        textarea,
      ]),
      el("div", { class: "form-actions between" }, [
        tagSelect,
        el("button", { type: "submit", class: "btn-primary", text: bundle.actions.postUpdate }),
      ]),
    ]
  );

  const feed = el(
    "div",
    { class: "post-feed" },
    state.posts.map((post) =>
      el("article", { class: "post-card" }, [
        el("div", { class: "post-head" }, [
          el("div", { class: "meta-line" }, [
            el("strong", { class: "post-author", text: post.author }),
            el("span", { "aria-hidden": "true", text: "·" }),
            el("span", { text: post.handle }),
            el("span", { "aria-hidden": "true", text: "·" }),
            el("span", { text: post.tag }),
            el("span", { "aria-hidden": "true", text: "·" }),
            el("span", { text: post.date }),
          ]),
          el(
            "button",
            {
              type: "button",
              class: "icon-action",
              "aria-label": bundle.actions.delete,
              onClick: () => {
                state.posts = state.posts.filter((p) => p.id !== post.id);
                persist();
                renderCurrentRoute(false);
              },
            },
            [svgIcon(ICONS.trash, 14)]
          ),
        ]),
        el("p", { class: "post-text", text: post.text }),
        el("div", { class: "post-foot" }, [
          el(
            "button",
            {
              type: "button",
              class: `icon-action${post.liked ? " is-active" : ""}`,
              "aria-pressed": post.liked ? "true" : "false",
              onClick: () => {
                post.liked = !post.liked;
                post.likes += post.liked ? 1 : -1;
                persist();
                renderCurrentRoute(false);
              },
            },
            [svgIcon(ICONS.heart, 15), el("span", { class: "tnum", text: String(post.likes) })]
          ),
        ]),
      ])
    )
  );

  page.append(head, composer, feed);
  return page;
}

function renderAboutPage(): HTMLElement {
  const bundle = t();
  const page = el("div", { class: "page container subpage" });

  const head = el("div", { class: "page-head" }, [
    el("h1", { class: "page-title", text: bundle.pages.aboutTitle }),
    el("p", { class: "sec-sub", text: bundle.pages.aboutSub }),
  ]);

  const storyCard = el("div", { class: "about-split" }, [
    makeThumb(IMAGES.community, "KHAAS Official community", state.profile.brandName, "about-photo"),
    el("div", { class: "about-card" }, [
      el("p", { class: "kicker", text: `${state.profile.handle} · ${state.profile.location}` }),
      el("h2", { class: "sec-title", text: state.profile.brandName }),
      el("p", { class: "about-bio", text: getBio() }),
      el("div", { class: "about-facts" }, [
        el("div", { class: "fact-row" }, [
          el("span", { text: "Languages" }),
          el("strong", { text: "English · اردو · العربية" }),
        ]),
        el("div", { class: "fact-row" }, [
          el("span", { text: "Contact" }),
          el("strong", { text: state.profile.email }),
        ]),
        el("div", { class: "fact-row" }, [
          el("span", { text: "Focus" }),
          el("strong", { text: "TikTok · Videos · Community · Links" }),
        ]),
      ]),
    ]),
  ]);

  // Editable Profile Studio
  const nameIn = el("input", { type: "text", class: "field-input", value: state.profile.brandName, required: true });
  const handleIn = el("input", { type: "text", class: "field-input", value: state.profile.handle, required: true });
  const locIn = el("input", { type: "text", class: "field-input", value: state.profile.location });
  const emailIn = el("input", { type: "email", class: "field-input", value: state.profile.email });
  const bioEnIn = el("textarea", { class: "field-input field-textarea", rows: "2" }, [state.profile.bioEn]);
  const bioUrIn = el("textarea", { class: "field-input field-textarea", rows: "2", dir: "rtl" }, [state.profile.bioUr]);
  const bioArIn = el("textarea", { class: "field-input field-textarea", rows: "2", dir: "rtl" }, [state.profile.bioAr]);

  const profileForm = el(
    "form",
    {
      class: "panel-card",
      onSubmit: (e: Event) => {
        e.preventDefault();
        state.profile = {
          brandName: nameIn.value.trim() || "KHAAS Official",
          handle: handleIn.value.trim() || "@khaasofficial",
          location: locIn.value.trim() || "Online",
          email: emailIn.value.trim() || "hello@khaasofficial.com",
          bioEn: bioEnIn.value.trim() || DEFAULT_STATE.profile.bioEn,
          bioUr: bioUrIn.value.trim() || DEFAULT_STATE.profile.bioUr,
          bioAr: bioArIn.value.trim() || DEFAULT_STATE.profile.bioAr,
        };
        persist();
        applyLangAndChrome();
        renderCurrentRoute(false);
        showToast("Profile updated");
      },
    },
    [
      el("h2", { class: "panel-title", text: bundle.pages.studioTitle }),
      el("p", { class: "sec-sub", text: bundle.pages.studioSub }),
      el("div", { class: "form-grid-2" }, [
        el("label", { class: "field" }, [el("span", { text: "Site / Brand Name" }), nameIn]),
        el("label", { class: "field" }, [el("span", { text: "Handle" }), handleIn]),
        el("label", { class: "field" }, [el("span", { text: "City / Region" }), locIn]),
        el("label", { class: "field" }, [el("span", { text: "Contact Email" }), emailIn]),
      ]),
      el("label", { class: "field" }, [el("span", { text: "Bio (English)" }), bioEnIn]),
      el("label", { class: "field" }, [el("span", { text: "Bio (اردو)" }), bioUrIn]),
      el("label", { class: "field" }, [el("span", { text: "Bio (العربية)" }), bioArIn]),
      el("div", { class: "form-actions" }, [
        el("button", { type: "submit", class: "btn-primary", text: bundle.actions.saveProfile }),
      ]),
    ]
  );

  // Backup & Import JSON
  const fileInput = el("input", {
    type: "file",
    accept: "application/json",
    class: "sr-only",
    onChange: (e: Event) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const imported = JSON.parse(String(reader.result || "{}")) as Partial<AppState>;
          state = {
            lang: imported.lang === "ur" || imported.lang === "ar" ? imported.lang : state.lang,
            profile: { ...DEFAULT_STATE.profile, ...(imported.profile || {}) },
            videos: Array.isArray(imported.videos) ? imported.videos : state.videos,
            links: Array.isArray(imported.links) ? imported.links : state.links,
            posts: Array.isArray(imported.posts) ? imported.posts : state.posts,
          };
          persist();
          applyLangAndChrome();
          renderCurrentRoute(false);
          showToast("Backup restored");
        } catch {
          showToast("Invalid JSON backup file");
        }
      };
      reader.readAsText(file);
    },
  });

  const backupCard = el("div", { class: "panel-card" }, [
    el("h2", { class: "panel-title", text: bundle.pages.backupTitle }),
    el("p", { class: "sec-sub", text: bundle.pages.backupSub }),
    el("div", { class: "form-actions wrap" }, [
      el("button", {
        type: "button",
        class: "btn-secondary",
        text: bundle.actions.exportJson,
        onClick: () => {
          const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
          const href = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = href;
          a.download = "khaas-official-backup.json";
          a.click();
          URL.revokeObjectURL(href);
          showToast("Backup downloaded");
        },
      }),
      el("label", { class: "btn-secondary file-trigger" }, [
        el("span", { text: bundle.actions.importJson }),
        fileInput,
      ]),
      el("button", {
        type: "button",
        class: "btn-ghost",
        text: bundle.actions.resetDemo,
        onClick: () => {
          state = structuredClone(DEFAULT_STATE);
          persist();
          applyLangAndChrome();
          renderCurrentRoute(false);
          showToast("Defaults restored");
        },
      }),
    ]),
  ]);

  page.append(head, storyCard, profileForm, backupCard);
  return page;
}

/* ---------- Video Actions ---------- */

function toggleLikeVideo(id: string): void {
  const item = state.videos.find((v) => v.id === id);
  if (!item) return;
  item.liked = !item.liked;
  item.likes += item.liked ? 1 : -1;
  persist();
  renderCurrentRoute(false);
  if (activeVideoId === id) renderPlayerModalContent(item);
}

function toggleSaveVideo(id: string): void {
  const item = state.videos.find((v) => v.id === id);
  if (!item) return;
  item.saved = !item.saved;
  persist();
  showToast(item.saved ? t().actions.saved : "Removed from saved");
  renderCurrentRoute(false);
  if (activeVideoId === id) renderPlayerModalContent(item);
}

function moveLink(id: string, delta: number): void {
  const idx = state.links.findIndex((l) => l.id === id);
  const target = idx + delta;
  if (idx < 0 || target < 0 || target >= state.links.length) return;
  const copy = [...state.links];
  const [item] = copy.splice(idx, 1);
  copy.splice(target, 0, item);
  state.links = copy;
  persist();
  renderCurrentRoute(false);
}

function deleteLink(id: string): void {
  state.links = state.links.filter((l) => l.id !== id);
  deleteConfirmLinkId = null;
  persist();
  showToast("Link removed");
  renderCurrentRoute(false);
}

/* ---------- Video Player Modal ---------- */

function openPlayerModal(id: string): void {
  const item = state.videos.find((v) => v.id === id);
  if (!item) return;
  activeVideoId = id;
  deleteConfirmVideoId = null;
  const backdrop = document.getElementById("player-backdrop");
  const dialog = document.getElementById("player-dialog");
  if (!backdrop || !dialog) return;
  renderPlayerModalContent(item);
  backdrop.hidden = false;
  document.body.style.overflow = "hidden";
  animateModalOpen(backdrop, dialog);
}

function closePlayerModal(): void {
  const backdrop = document.getElementById("player-backdrop");
  const dialog = document.getElementById("player-dialog");
  if (!backdrop || !dialog || backdrop.hidden) return;
  activeVideoId = null;
  animateModalClose(backdrop, dialog, () => {
    backdrop.hidden = true;
    const body = document.getElementById("player-content");
    if (body) body.textContent = "";
    document.body.style.overflow = "";
  });
}

function renderPlayerModalContent(video: VideoItem): void {
  const bundle = t();
  const container = document.getElementById("player-content");
  if (!container) return;
  container.textContent = "";

  const parsed = parseVideoEmbed(video.url);
  const safeHref = sanitizeUrl(video.url) || "#";

  let mediaEl: HTMLElement;
  if (parsed.kind === "youtube" && parsed.embedUrl) {
    mediaEl = el("div", { class: "embed-frame" }, [
      el("iframe", {
        src: parsed.embedUrl,
        title: video.title,
        allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture",
        allowfullscreen: true,
        referrerpolicy: "strict-origin-when-cross-origin",
      }),
    ]);
  } else if (parsed.kind === "tiktok" && parsed.embedUrl) {
    mediaEl = el("div", { class: "embed-frame tiktok-frame" }, [
      el("iframe", {
        src: parsed.embedUrl,
        title: video.title,
        allow: "encrypted-media; fullscreen",
        referrerpolicy: "strict-origin-when-cross-origin",
      }),
    ]);
  } else if (parsed.kind === "mp4" && parsed.embedUrl) {
    mediaEl = el("div", { class: "embed-frame" }, [
      el("video", {
        src: parsed.embedUrl,
        poster: sanitizeUrl(video.thumbnail) || undefined,
        controls: true,
        playsinline: true,
      }),
    ]);
  } else {
    mediaEl = el("div", { class: "poster-player" }, [
      makeThumb(video.thumbnail, video.title, video.title, "poster-player-bg"),
      el("div", { class: "poster-player-overlay" }, [
        el("p", { class: "meta-line", text: `${platformLabel(video.platform)} · ${video.duration}` }),
        el(
          "a",
          {
            class: "btn-primary",
            href: safeHref,
            target: "_blank",
            rel: "noopener noreferrer",
          },
          [el("span", { text: bundle.actions.openOriginal }), svgIcon(ICONS.external, 15)]
        ),
      ]),
    ]);
  }

  const authorInput = el("input", {
    type: "text",
    class: "field-input",
    placeholder: bundle.modals.commentName,
  });
  const commentInput = el("input", {
    type: "text",
    class: "field-input",
    required: true,
    placeholder: bundle.modals.commentBody,
  });

  const commentForm = el(
    "form",
    {
      class: "comment-form",
      onSubmit: (e: Event) => {
        e.preventDefault();
        const text = commentInput.value.trim();
        if (!text) return;
        video.comments.unshift({
          id: makeId("cmt"),
          author: authorInput.value.trim() || "Guest",
          text,
          createdAt: new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" }),
        });
        persist();
        renderPlayerModalContent(video);
      },
    },
    [
      authorInput,
      commentInput,
      el("button", { type: "submit", class: "btn-primary", text: bundle.actions.submitComment }),
    ]
  );

  const info = el("div", { class: "player-info" }, [
    el("div", { class: "meta-line" }, [
      el("span", { text: platformLabel(video.platform) }),
      el("span", { "aria-hidden": "true", text: "·" }),
      el("span", { text: video.category }),
      el("span", { "aria-hidden": "true", text: "·" }),
      el("span", { text: video.city }),
      el("span", { "aria-hidden": "true", text: "·" }),
      el("span", { text: video.date }),
    ]),
    el("h2", { class: "player-title", text: video.title }),
    el("p", { class: "player-caption", text: video.caption }),
    el("div", { class: "player-actions" }, [
      el(
        "button",
        {
          type: "button",
          class: `btn-secondary${video.liked ? " is-active-btn" : ""}`,
          onClick: () => toggleLikeVideo(video.id),
        },
        [svgIcon(ICONS.heart, 15), el("span", { class: "tnum", text: formatNumber(video.likes) })]
      ),
      el(
        "button",
        {
          type: "button",
          class: `btn-secondary${video.saved ? " is-active-btn" : ""}`,
          onClick: () => toggleSaveVideo(video.id),
        },
        [svgIcon(ICONS.bookmark, 15), el("span", { text: video.saved ? bundle.actions.saved : bundle.actions.save })]
      ),
      el(
        "button",
        {
          type: "button",
          class: "btn-secondary",
          onClick: () => copyText(safeHref, bundle.actions.copied),
        },
        [svgIcon(ICONS.copy, 15), el("span", { text: bundle.actions.copyLink })]
      ),
      el("button", {
        type: "button",
        class: "btn-ghost",
        text: bundle.actions.edit,
        onClick: () => {
          const targetId = video.id;
          closePlayerModal();
          window.setTimeout(() => openVideoFormModal(targetId), 190);
        },
      }),
      deleteConfirmVideoId === video.id
        ? el("div", { class: "confirm-inline" }, [
            el("button", {
              type: "button",
              class: "btn-danger-sm",
              text: bundle.actions.confirmDelete,
              onClick: () => {
                state.videos = state.videos.filter((v) => v.id !== video.id);
                persist();
                closePlayerModal();
                renderCurrentRoute(false);
                showToast("Video deleted");
              },
            }),
            el("button", {
              type: "button",
              class: "btn-ghost",
              text: bundle.actions.cancel,
              onClick: () => {
                deleteConfirmVideoId = null;
                renderPlayerModalContent(video);
              },
            }),
          ])
        : el("button", {
            type: "button",
            class: "btn-ghost",
            text: bundle.actions.delete,
            onClick: () => {
              deleteConfirmVideoId = video.id;
              renderPlayerModalContent(video);
            },
          }),
    ]),
    el("div", { class: "comments-block" }, [
      el("h3", { class: "comments-title", text: `${bundle.modals.commentsTitle} (${video.comments.length})` }),
      commentForm,
      video.comments.length
        ? el(
            "div",
            { class: "comments-list" },
            video.comments.map((c) =>
              el("div", { class: "comment-item" }, [
                el("div", { class: "meta-line" }, [
                  el("strong", { text: c.author }),
                  el("span", { "aria-hidden": "true", text: "·" }),
                  el("span", { text: c.createdAt }),
                ]),
                el("p", { text: c.text }),
              ])
            )
          )
        : el("p", { class: "muted-small", text: bundle.modals.emptyComments }),
    ]),
  ]);

  container.append(el("div", { class: "player-layout" }, [mediaEl, info]));
}

/* ---------- Add / Edit Video Modal ---------- */

function openVideoFormModal(id: string | null): void {
  editingVideoId = id;
  const existing = id ? state.videos.find((v) => v.id === id) || null : null;
  const bundle = t();
  const backdrop = document.getElementById("form-backdrop");
  const dialog = document.getElementById("form-dialog");
  const heading = document.getElementById("form-modal-title");
  const container = document.getElementById("video-form-content");
  if (!backdrop || !dialog || !heading || !container) return;

  heading.textContent = existing ? bundle.modals.editVideoTitle : bundle.modals.addVideoTitle;
  container.textContent = "";

  const detectStatus = el("p", { class: "detect-note", text: "" });
  const urlIn = el("input", {
    type: "text",
    class: "field-input",
    required: true,
    placeholder: "https://www.tiktok.com/@username/video/...",
    value: existing?.url || "",
  });
  const titleIn = el("input", {
    type: "text",
    class: "field-input",
    required: true,
    placeholder: "Video title",
    value: existing?.title || "",
  });
  const platformIn = el("select", { class: "field-input" }, [
    el("option", { value: "tiktok", selected: (existing?.platform || "tiktok") === "tiktok", text: "TikTok" }),
    el("option", { value: "youtube", selected: existing?.platform === "youtube", text: "YouTube" }),
    el("option", { value: "reels", selected: existing?.platform === "reels", text: "Instagram Reels" }),
    el("option", { value: "vlog", selected: existing?.platform === "vlog", text: "Vlog / Direct Video" }),
  ]);
  const categoryIn = el("input", {
    type: "text",
    class: "field-input",
    value: existing?.category || "Daily",
  });
  const cityIn = el("input", {
    type: "text",
    class: "field-input",
    value: existing?.city || "Online",
  });
  const durationIn = el("input", {
    type: "text",
    class: "field-input",
    value: existing?.duration || "0:45",
  });
  const coverIn = el("input", {
    type: "text",
    class: "field-input",
    placeholder: "https://... or select a cover below",
    value: existing?.thumbnail || COVER_PRESETS[0].url,
  });
  const captionIn = el("textarea", { class: "field-input field-textarea", rows: "3" }, [
    existing?.caption || "",
  ]);

  const updateDetection = () => {
    const raw = urlIn.value.trim();
    if (!raw) {
      detectStatus.textContent = "";
      return;
    }
    const plat = detectPlatform(raw);
    platformIn.value = plat;
    const parsed = parseVideoEmbed(raw);
    detectStatus.textContent =
      parsed.kind === "external" ? bundle.modals.embedFallback : bundle.modals.embedReady;
  };
  urlIn.addEventListener("input", updateDetection);
  updateDetection();

  const coverPicker = el(
    "div",
    { class: "cover-picker" },
    COVER_PRESETS.map((preset) =>
      el(
        "button",
        {
          type: "button",
          class: `cover-chip${coverIn.value === preset.url ? " is-selected" : ""}`,
          onClick: () => {
            coverIn.value = preset.url;
            coverPicker.querySelectorAll(".cover-chip").forEach((c) => c.classList.remove("is-selected"));
            const match = Array.from(coverPicker.querySelectorAll(".cover-chip"))[
              COVER_PRESETS.indexOf(preset)
            ];
            if (match) match.classList.add("is-selected");
          },
        },
        [
          el("img", { src: preset.url, alt: preset.label, referrerpolicy: "no-referrer" }),
          el("span", { text: preset.label }),
        ]
      )
    )
  );

  const form = el(
    "form",
    {
      class: "modal-form",
      onSubmit: (e: Event) => {
        e.preventDefault();
        const url = sanitizeUrl(urlIn.value);
        if (!url || !titleIn.value.trim()) {
          showToast("Please add a valid URL and title.");
          return;
        }
        const payload = {
          title: titleIn.value.trim(),
          url,
          platform: (platformIn.value as Platform) || "tiktok",
          category: categoryIn.value.trim() || "Video",
          city: cityIn.value.trim() || "Online",
          duration: durationIn.value.trim() || "0:45",
          thumbnail: sanitizeUrl(coverIn.value) || COVER_PRESETS[0].url,
          caption: captionIn.value.trim(),
        };

        if (editingVideoId) {
          const item = state.videos.find((v) => v.id === editingVideoId);
          if (item) Object.assign(item, payload);
          showToast("Video updated");
        } else {
          state.videos.unshift({
            id: makeId("vid"),
            ...payload,
            date: new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" }),
            likes: 0,
            liked: false,
            saved: false,
            comments: [],
          });
          showToast("Video added to your site");
        }
        persist();
        closeVideoFormModal();
        renderCurrentRoute(false);
      },
    },
    [
      el("label", { class: "field" }, [el("span", { text: bundle.modals.videoUrlLabel }), urlIn, detectStatus]),
      el("label", { class: "field" }, [el("span", { text: bundle.modals.videoTitleLabel }), titleIn]),
      el("div", { class: "form-grid-2" }, [
        el("label", { class: "field" }, [el("span", { text: bundle.modals.platformLabel }), platformIn]),
        el("label", { class: "field" }, [el("span", { text: bundle.modals.categoryLabel }), categoryIn]),
        el("label", { class: "field" }, [el("span", { text: bundle.modals.cityLabel }), cityIn]),
        el("label", { class: "field" }, [el("span", { text: bundle.modals.durationLabel }), durationIn]),
      ]),
      el("label", { class: "field" }, [el("span", { text: bundle.modals.coverLabel }), coverIn]),
      coverPicker,
      el("label", { class: "field" }, [el("span", { text: bundle.modals.captionLabel }), captionIn]),
      el("div", { class: "form-actions" }, [
        el("button", { type: "submit", class: "btn-primary", text: bundle.actions.publish }),
        el("button", {
          type: "button",
          class: "btn-secondary",
          text: bundle.actions.cancel,
          onClick: closeVideoFormModal,
        }),
      ]),
    ]
  );

  container.append(form);
  backdrop.hidden = false;
  document.body.style.overflow = "hidden";
  animateModalOpen(backdrop, dialog);
}

function closeVideoFormModal(): void {
  const backdrop = document.getElementById("form-backdrop");
  const dialog = document.getElementById("form-dialog");
  if (!backdrop || !dialog || backdrop.hidden) return;
  editingVideoId = null;
  animateModalClose(backdrop, dialog, () => {
    backdrop.hidden = true;
    document.body.style.overflow = "";
  });
}

/* ---------- Mobile Navigation Sheet ---------- */

function openMobileSheet(): void {
  const sheet = document.getElementById("mobile-sheet");
  const btn = document.getElementById("mobile-menu-btn");
  if (!sheet || !btn) return;
  sheet.hidden = false;
  btn.setAttribute("aria-expanded", "true");
  document.body.style.overflow = "hidden";
  animateSheetOpen(sheet);
}

function closeMobileSheet(): void {
  const sheet = document.getElementById("mobile-sheet");
  const btn = document.getElementById("mobile-menu-btn");
  if (!sheet || !btn || sheet.hidden) return;
  btn.setAttribute("aria-expanded", "false");
  animateSheetClose(sheet, () => {
    sheet.hidden = true;
    document.body.style.overflow = "";
  });
}

/* ---------- Main Router ---------- */

function renderCurrentRoute(scrollTop = true): void {
  currentRoute = getRouteFromHash();
  applyLangAndChrome();
  const main = document.getElementById("main");
  if (!main) return;

  main.textContent = "";
  let page: HTMLElement;
  if (currentRoute === "videos") page = renderVideosPage();
  else if (currentRoute === "links") page = renderLinksPage();
  else if (currentRoute === "community") page = renderCommunityPage();
  else if (currentRoute === "about") page = renderAboutPage();
  else page = renderHome();

  main.append(page);
  if (scrollTop) window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  choreographRoute(page, currentRoute);
}

function boot(): void {
  // Replace placeholder SVG icons inside static buttons
  const menuBtn = document.getElementById("mobile-menu-btn");
  if (menuBtn) menuBtn.append(svgIcon(ICONS.menu, 20));
  const playerClose = document.getElementById("player-close-btn");
  if (playerClose) playerClose.append(svgIcon(ICONS.close, 18));
  const formClose = document.getElementById("form-close-btn");
  if (formClose) formClose.append(svgIcon(ICONS.close, 18));

  document.getElementById("header-post-btn")?.addEventListener("click", () => openVideoFormModal(null));
  document.getElementById("mobile-menu-btn")?.addEventListener("click", openMobileSheet);
  document.getElementById("sheet-close-btn")?.addEventListener("click", closeMobileSheet);
  document.querySelectorAll("#mobile-sheet a").forEach((a) => {
    a.addEventListener("click", closeMobileSheet);
  });

  document.getElementById("player-close-btn")?.addEventListener("click", closePlayerModal);
  document.getElementById("player-backdrop")?.addEventListener("click", (e) => {
    if (e.target === e.currentTarget) closePlayerModal();
  });

  document.getElementById("form-close-btn")?.addEventListener("click", closeVideoFormModal);
  document.getElementById("form-backdrop")?.addEventListener("click", (e) => {
    if (e.target === e.currentTarget) closeVideoFormModal();
  });

  document.getElementById("footer-copy-email")?.addEventListener("click", () => {
    copyText(state.profile.email, t().footer.emailCopied);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closePlayerModal();
      closeVideoFormModal();
      closeMobileSheet();
    }
  });

  window.addEventListener("hashchange", () => renderCurrentRoute(true));

  renderCurrentRoute(true);
  initGlobalMotion();
}

boot();
