/* ==========================================================================
 * nubo-design-style — 共用版面 layout.js
 * --------------------------------------------------------------------------
 * 一處維護的網站外殼（chrome）：hub-bar、header、分組 sidebar、全域 overlay
 * 與回饋元件（modal / drawer / toast / message / notification / lightbox /
 * backtop）。每個頁面只要：
 *   <body data-page="general" data-root="../">
 *     <div id="nubo-chrome"></div>
 *     <div class="shell">
 *       <aside class="sidebar" id="nubo-sidebar"></aside>
 *       <div class="content"> …頁面區段… </div>
 *     </div>
 *     <div id="nubo-overlays"></div>
 *     <script src="../partials/layout.js"></script>
 *     <script src="../js/components.js"></script>
 *
 * 對外 API 掛在 window.nubo：setAccent / applyTheme / toast / message /
 * notify / openModal / closeModal / openDrawer / closeDrawer / lightbox。
 * ========================================================================== */
(function () {
  "use strict";

  var body = document.body;
  var PAGE = body.dataset.page || "overview";
  var ROOT = body.dataset.root || "";       // 回到 template-page/ 的相對路徑
  var href = function (file) { return ROOT + file; };

  /* ---- 導覽結構（單一事實來源）------------------------------------------ */
  var ICON = {
    overview: '<path d="M3 9 12 2l9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
    general:  '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    "data-entry":   '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    "data-display": '<line x1="6" y1="20" x2="6" y2="14"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="18" y1="20" x2="18" y2="10"/>',
    feedback: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    navigation: '<polygon points="3 11 22 2 13 21 11 13 3 11"/>'
  };
  var NAV = [
    { id: "overview",     label: "總覽 Overview",        file: "index.html",            overview: true },
    { id: "general",      label: "通用 General",          file: "pages/general.html" },
    { id: "data-entry",   label: "資料輸入 Data Entry",   file: "pages/data-entry.html" },
    { id: "data-display", label: "資料展示 Data Display", file: "pages/data-display.html" },
    { id: "feedback",     label: "回饋 Feedback",         file: "pages/feedback.html" },
    { id: "navigation",   label: "導覽 Navigation",       file: "pages/navigation.html" }
  ];
  var currentNav = NAV.filter(function (n) { return n.id === PAGE; })[0] || NAV[0];

  /* ---- 1. Chrome：hub-bar + header ------------------------------------- */
  var chrome = document.getElementById("nubo-chrome");
  if (chrome) {
    chrome.innerHTML =
      '<div class="hub-bar">' +
        '<span class="hub-brand">☁ Nubo</span>' +
        '<span class="hub-arrow">→</span>' +
        '<span>Nubo Design Style — 通用網頁設計風格系統與元件庫</span>' +
        '<a class="hub-link" href="' + href("index.html") + '" style="margin-left:auto">總覽 →</a>' +
      '</div>' +
      '<header>' +
        '<div class="hdr-left">' +
          '<a class="brand-mark" href="' + href("index.html") + '" style="text-decoration:none">Nubo Design</a>' +
          '<div class="stats">' + currentNav.label + ' · light / dark 雙主題 · 多頁元件庫</div>' +
        '</div>' +
        '<div class="hdr-right">' +
          '<div class="theme-toggle" role="group" aria-label="Appearance">' +
            '<button type="button" data-mode="system" title="System" aria-label="System"><svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/></svg></button>' +
            '<button type="button" data-mode="light" title="Light" aria-label="Light"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg></button>' +
            '<button type="button" data-mode="dark" title="Dark" aria-label="Dark"><svg viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg></button>' +
          '</div>' +
          '<div class="menu" id="userMenu">' +
            '<button type="button" class="btn ghost" id="userMenuBtn" aria-haspopup="true" aria-expanded="false"><span class="avatar sm">N</span> Nubo</button>' +
            '<div class="menu-pop right" id="userMenuPop">' +
              '<a href="' + href("index.html") + '">總覽</a>' +
              '<a href="' + href("pages/general.html") + '">通用元件</a>' +
              '<div class="sep"></div>' +
              '<a href="#">登出</a>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</header>';
  }

  /* ---- 2. Sidebar：分組導覽（當前頁展開該頁區段錨點）------------------- */
  var sidebar = document.getElementById("nubo-sidebar");
  if (sidebar) {
    var sections = [].slice.call(document.querySelectorAll(".content section[id]"));
    var subItems = sections.map(function (s) {
      var label = s.getAttribute("data-nav") || (s.querySelector("h2") ? s.querySelector("h2").textContent : s.id);
      return '<a href="#' + s.id + '" data-spy="' + s.id + '">' + label + '</a>';
    }).join("");

    var navHtml = "<nav>";
    NAV.forEach(function (n) {
      var isCurrent = n.id === PAGE;
      navHtml +=
        '<div class="nav-group' + (isCurrent ? " current" : "") + '">' +
          '<a class="grp-link" href="' + href(n.file) + '">' +
            '<svg class="grp-ico" viewBox="0 0 24 24">' + (ICON[n.id] || "") + '</svg>' + n.label +
          '</a>' +
          (isCurrent && !n.overview && subItems ? '<div class="sub-nav">' + subItems + "</div>" : "") +
        "</div>";
    });
    navHtml += "</nav>";
    sidebar.innerHTML = navHtml;
  }

  /* ---- 3. 全域 overlay / 回饋基礎 -------------------------------------- */
  var overlays = document.getElementById("nubo-overlays");
  if (overlays) {
    overlays.innerHTML =
      /* 通用 modal */
      '<div class="modal-back" id="modalBack">' +
        '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="modalTitle">' +
          '<h3 id="modalTitle">小彈窗 Modal</h3>' +
          '<p class="modal-sub">置中對話框，可放表單、確認或提示；點擊遮罩或按 Esc 關閉。</p>' +
          '<div class="field"><label for="m-name">名稱</label><input id="m-name" type="text" placeholder="輸入名稱…"></div>' +
          '<label class="check"><input type="checkbox"><span class="box"></span> 記住這個選擇</label>' +
          '<div class="modal-actions"><button class="btn ghost" id="modalCancel">取消</button><button class="btn" id="modalOk">確認</button></div>' +
        '</div>' +
      '</div>' +
      /* 通用 drawer（四方向） */
      '<div class="drawer-back" id="drawerBack"></div>' +
      '<aside class="drawer right" id="drawer" aria-hidden="true">' +
        '<div class="drawer-head"><h3 id="drawerTitle">側抽屜 Drawer</h3>' +
          '<button class="btn icon ghost" id="drawerClose" aria-label="關閉"><svg viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></svg></button>' +
        '</div>' +
        '<div class="drawer-body">' +
          '<p class="muted small">從畫面邊緣滑入的面板，常用於詳情、篩選或設定。</p>' +
          '<div class="field" style="margin-top:12px"><label for="d-q">搜尋</label><input id="d-q" type="search" placeholder="輸入關鍵字…"></div>' +
          '<label class="switch" style="margin-top:6px"><input type="checkbox" checked><span class="track"></span> 只看啟用中</label>' +
          '<div class="btn-row"><button class="btn" id="drawerApply">套用</button></div>' +
        '</div>' +
      '</aside>' +
      /* 各種 host */
      '<div class="toast-host" id="toastHost"></div>' +
      '<div class="message-host" id="messageHost"></div>' +
      '<div class="notification-host" id="notificationHost"></div>' +
      /* lightbox */
      '<div class="lightbox" id="lightbox"><button class="lb-close" id="lbClose" aria-label="關閉"><svg viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></svg></button><span id="lbContent"></span></div>' +
      /* 回到頂部 */
      '<div class="float-group"><button class="float-btn back-top" id="backTop" aria-label="回到頂部" title="回到頂部"><svg viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button></div>';
  }

  /* ====================================================================== *
   * 互動：theme / accent / 選單 / overlay / 回饋
   * ====================================================================== */
  var nubo = window.nubo = window.nubo || {};

  /* ---- theme toggle（三段式）------------------------------------------ */
  var themeToggle = document.querySelector(".theme-toggle");
  var prefersDarkMQ = window.matchMedia("(prefers-color-scheme: dark)");
  var themeMode = localStorage.getItem("nubo-theme") || "system";
  function resolveActual(m) { return m === "system" ? (prefersDarkMQ.matches ? "dark" : "light") : m; }
  function applyTheme(m) {
    themeMode = m;
    document.documentElement.setAttribute("data-theme", resolveActual(m));
    if (themeToggle) themeToggle.querySelectorAll("button[data-mode]").forEach(function (b) {
      b.setAttribute("aria-pressed", b.dataset.mode === m);
    });
    localStorage.setItem("nubo-theme", m);
  }
  nubo.applyTheme = applyTheme;
  if (themeToggle) themeToggle.querySelectorAll("button[data-mode]").forEach(function (b) {
    b.addEventListener("click", function () { applyTheme(b.dataset.mode); });
  });
  if (prefersDarkMQ.addEventListener) prefersDarkMQ.addEventListener("change", function () { if (themeMode === "system") applyTheme("system"); });
  applyTheme(themeMode);

  /* ---- 動態 accent（依亮度自動黑/白字）------------------------------- */
  var DEFAULT_ACCENT = "#328a97";   // 預設 accent（青藍 teal）；第二備用色：#c96c49（赤陶橘）
  function inkFor(hex) {
    var m = hex.replace("#", "");
    var r = parseInt(m.slice(0, 2), 16), g = parseInt(m.slice(2, 4), 16), b = parseInt(m.slice(4, 6), 16);
    var lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return lum > 0.62 ? "#1a1a1a" : "#ffffff";
  }
  function setAccent(hex) {
    document.documentElement.style.setProperty("--p-accent", hex);
    document.documentElement.style.setProperty("--p-accent-ink", inkFor(hex));
    localStorage.setItem("nubo-accent", hex);
    document.dispatchEvent(new CustomEvent("nubo:accent", { detail: hex }));
  }
  nubo.setAccent = setAccent;
  nubo.inkFor = inkFor;
  nubo.DEFAULT_ACCENT = DEFAULT_ACCENT;
  setAccent(localStorage.getItem("nubo-accent") || DEFAULT_ACCENT);

  /* ---- user menu dropdown（點外部關閉）-------------------------------- */
  var userBtn = document.getElementById("userMenuBtn"), userPop = document.getElementById("userMenuPop");
  if (userBtn && userPop) {
    userBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = userPop.classList.toggle("open");
      userBtn.setAttribute("aria-expanded", open);
    });
    document.addEventListener("click", function () { userPop.classList.remove("open"); });
  }

  /* ---- focus trap（modal / drawer 共用）------------------------------- */
  var lastFocused = null;
  var FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
  function trapHandler(container) {
    return function (e) {
      if (e.key !== "Tab") return;
      var list = [].slice.call(container.querySelectorAll(FOCUSABLE)).filter(function (el) { return el.offsetParent !== null; });
      if (!list.length) return;
      var first = list[0], last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
  }
  function openTrap(container, focusEl) {
    lastFocused = document.activeElement;
    container.__trap = trapHandler(container);
    container.addEventListener("keydown", container.__trap);
    requestAnimationFrame(function () { (focusEl || container.querySelector(FOCUSABLE) || container).focus(); });
  }
  function closeTrap(container) {
    if (container.__trap) { container.removeEventListener("keydown", container.__trap); container.__trap = null; }
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }

  /* ---- modal ---------------------------------------------------------- */
  var modalBack = document.getElementById("modalBack");
  var modalBox = modalBack ? modalBack.querySelector(".modal") : null;
  function openModal() { if (!modalBack) return; modalBack.classList.add("open"); openTrap(modalBox, document.getElementById("m-name")); }
  function closeModal() { if (!modalBack || !modalBack.classList.contains("open")) return; modalBack.classList.remove("open"); closeTrap(modalBox); }
  nubo.openModal = openModal; nubo.closeModal = closeModal;
  if (modalBack) {
    modalBack.addEventListener("click", function (e) { if (e.target === modalBack) closeModal(); });
    var mc = document.getElementById("modalCancel"); if (mc) mc.addEventListener("click", closeModal);
    var mo = document.getElementById("modalOk"); if (mo) mo.addEventListener("click", function () { closeModal(); toast("已確認", "success"); });
  }

  /* ---- drawer（四方向）------------------------------------------------ */
  var drawer = document.getElementById("drawer"), drawerBack = document.getElementById("drawerBack");
  var drawerTitle = document.getElementById("drawerTitle");
  var sideName = { left: "左側", right: "右側", top: "上側", bottom: "下側" };
  function openDrawer(side) {
    if (!drawer) return;
    side = side || "right";
    // 同步流程（不依賴 requestAnimationFrame，避免 frame 被節流時抽屜卡在畫面外）：
    // 1) 關過渡，跳到該方向的離場位（移除 open；切換方向也不會橫掃）
    drawer.style.transition = "none";
    drawer.className = "drawer " + side;
    if (drawerTitle) drawerTitle.textContent = sideName[side] + "抽屜 Drawer";
    drawerBack.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
    void drawer.offsetWidth;                 // reflow：先讓「離場位 + 無過渡」生效
    // 2) 還原過渡並再 reflow，讓過渡在離場位就緒
    drawer.style.transition = "";
    void drawer.offsetWidth;
    // 3) 同步加 open：transform 由離場 → none 觸發滑入；即使瀏覽器跳過動畫，
    //    抽屜也一定停在 resting（transform:none）＝畫面內，保證可見。
    drawer.classList.add("open");
    openTrap(drawer);
  }
  function closeDrawer() {
    if (!drawer || !drawer.classList.contains("open")) return;
    drawer.classList.remove("open"); drawerBack.classList.remove("open"); drawer.setAttribute("aria-hidden", "true");
    closeTrap(drawer);
  }
  nubo.openDrawer = openDrawer; nubo.closeDrawer = closeDrawer;
  if (drawerBack) drawerBack.addEventListener("click", closeDrawer);
  var dClose = document.getElementById("drawerClose"); if (dClose) dClose.addEventListener("click", closeDrawer);
  var dApply = document.getElementById("drawerApply"); if (dApply) dApply.addEventListener("click", function () { closeDrawer(); toast("篩選已套用"); });

  /* ---- toast ---------------------------------------------------------- */
  var toastHost = document.getElementById("toastHost");
  function toast(msg, kind) {
    if (!toastHost) return;
    var el = document.createElement("div");
    el.className = "toast" + (kind ? " " + kind : "");
    el.innerHTML = '<span class="toast-dot"></span><span></span>';
    el.lastChild.textContent = msg;
    toastHost.appendChild(el);
    setTimeout(function () { el.style.opacity = "0"; el.style.transition = "opacity .25s"; setTimeout(function () { el.remove(); }, 260); }, 2600);
  }
  nubo.toast = toast;

  /* ---- message（頂部置中）-------------------------------------------- */
  var MSG_ICONS = {
    success: '<svg class="m-ico" viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg>',
    error:   '<svg class="m-ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6M9 9l6 6"/></svg>',
    warn:    '<svg class="m-ico" viewBox="0 0 24 24"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"/><path d="M12 9v4M12 17h.01"/></svg>',
    info:    '<svg class="m-ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>',
    loading: '<span class="m-spin"></span>'
  };
  var messageHost = document.getElementById("messageHost");
  function message(msg, kind, duration) {
    if (!messageHost) return function () {};
    kind = kind || "info";
    var el = document.createElement("div");
    el.className = "message " + kind;
    el.innerHTML = (MSG_ICONS[kind] || MSG_ICONS.info) + "<span></span>";
    el.lastChild.textContent = msg;
    messageHost.appendChild(el);
    var dismiss = function () {
      el.classList.add("leaving");
      setTimeout(function () { el.remove(); }, 220);
    };
    if (kind !== "loading") setTimeout(dismiss, duration || 2600);
    return dismiss;
  }
  nubo.message = message;

  /* ---- notification（右上角）----------------------------------------- */
  var NOTIF_ICONS = {
    success: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/>',
    error:   '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6M9 9l6 6"/>',
    warn:    '<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"/><path d="M12 9v4M12 17h.01"/>',
    info:    '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>'
  };
  var notifHost = document.getElementById("notificationHost");
  function notify(opts) {
    if (!notifHost) return;
    opts = opts || {};
    var kind = opts.type || "info";
    var el = document.createElement("div");
    el.className = "notification " + kind;
    el.innerHTML =
      '<svg class="n-ico" viewBox="0 0 24 24">' + (NOTIF_ICONS[kind] || NOTIF_ICONS.info) + '</svg>' +
      '<div class="n-body"><div class="n-title"></div><div class="n-desc"></div></div>' +
      '<button class="n-close" aria-label="關閉">&times;</button>';
    el.querySelector(".n-title").textContent = opts.title || "通知";
    el.querySelector(".n-desc").textContent = opts.desc || "";
    notifHost.appendChild(el);
    var dismiss = function () { el.classList.add("leaving"); setTimeout(function () { el.remove(); }, 220); };
    el.querySelector(".n-close").addEventListener("click", dismiss);
    setTimeout(dismiss, opts.duration || 4200);
  }
  nubo.notify = notify;

  /* ---- lightbox ------------------------------------------------------- */
  var lightbox = document.getElementById("lightbox");
  var lbContent = document.getElementById("lbContent");
  function openLightbox(node) {
    if (!lightbox) return;
    lbContent.innerHTML = "";
    lbContent.appendChild(node.cloneNode(true));
    lightbox.classList.add("open");
  }
  function closeLightbox() { if (lightbox) lightbox.classList.remove("open"); }
  nubo.lightbox = openLightbox;
  if (lightbox) {
    lightbox.addEventListener("click", function (e) { if (e.target === lightbox) closeLightbox(); });
    var lbc = document.getElementById("lbClose"); if (lbc) lbc.addEventListener("click", closeLightbox);
  }

  /* ---- Esc 關閉所有 overlay ------------------------------------------- */
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { closeModal(); closeDrawer(); closeLightbox(); if (userPop) userPop.classList.remove("open"); }
  });

  /* ---- backTop（捲動顯示 + 平滑回頂）--------------------------------- */
  var backTop = document.getElementById("backTop");
  if (backTop) {
    backTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
    var onScroll = function () { backTop.classList.toggle("show", window.scrollY > 320); };
    window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  }

  /* ---- sidebar 子錨點 scroll-spy ------------------------------------- */
  var spyLinks = [].slice.call(document.querySelectorAll(".sub-nav a[data-spy]"));
  if (spyLinks.length && "IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          spyLinks.forEach(function (a) { a.classList.toggle("active", a.getAttribute("data-spy") === en.target.id); });
        }
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    spyLinks.forEach(function (a) {
      var sec = document.getElementById(a.getAttribute("data-spy"));
      if (sec) spy.observe(sec);
    });
  }
})();
