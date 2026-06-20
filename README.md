# nubo-design-style

一套可重用的網頁設計風格系統，提供設計 token 與成套元件，讓多個頁面 / 服務看起來像同一個產品。元件與動效語言**借鏡 Ant Design**，但維持本系統的暖紙底色與品牌識別。可作為任何後續開發的設計／模板參考。

## 風格基調

- **暖米白紙感底色**（`#f8f8f6`）+ **青藍（teal）accent**（`#328a97`；第二備用色 `#c96c49` 赤陶橘 terracotta）
- 低彩度、低噪點、圓角、柔陰影
- **light / dark 雙主題**，accent 在兩個模式下維持一致（切換主題時品牌色不漂移）
- 三段式主題切換（system / light / dark）+ no-flash 初始化
- **動態 accent**：頁面可即時調整 `--p-accent`，全站衍生色（focus 光暈、徽章、邊框）以 `color-mix` 綁定跟著變，並跨頁記住
- 動效採用與 **Ant Design 一致的緩動曲線與時長**（見「動效 token」）
- 字體：英文 **Ubuntu Mono**，中文落 CJK 系統字（PingFang TC / Microsoft JhengHei / Noto Sans CJK TC）；品牌字 **Space Grotesk**

## 目錄結構

```
nubo-design-style/
├── README.md
├── css/
│   ├── tokens.css        ← 設計 token（CSS 變數：色彩 / 圓角 / 字體 / 動效）
│   └── nubo-design.css   ← 可重用元件樣式
└── template-page/        ← 套用本風格的多頁範例
    ├── index.html        ← 總覽 / 入口（hero + 元件分類卡 + 快速開始）
    ├── pages/
    │   ├── general.html        通用：Button / Typography / Icon / Palette
    │   ├── data-entry.html     資料輸入：Form / Input / Select / DatePicker / Cascader / Transfer / Upload / AutoComplete / Rate
    │   ├── data-display.html   資料展示：Table / Tag / Avatar / Card / Statistic / Descriptions / Tree / Timeline / Image / QRCode
    │   ├── feedback.html       回饋：Alert / Message / Notification / Modal / Drawer / Popconfirm / Progress / Result / Skeleton
    │   └── navigation.html     導覽：Menu / Tabs / Segmented / Steps / Breadcrumb / Pagination / Anchor / Carousel / FloatButton
    ├── partials/
    │   └── layout.js     ← 共用版面（單一事實來源）：注入 hub-bar / header / 分組 sidebar / 全域 overlay，並提供 window.nubo API
    └── js/
        ├── components.js ← 元件互動（依元素存在與否自動綁定）
        └── vendor/
            └── qrcode.min.js   離線 QRCode 函式庫
```

## 多頁架構（如何套用到新頁）

每個頁面只放自己的元件區段，外殼（header / sidebar / 全域 overlay）由 `partials/layout.js` 一處維護並注入：

```html
<body data-page="general" data-root="../">
  <div id="nubo-chrome"></div>            <!-- layout.js 注入 hub-bar + header -->
  <div class="shell">
    <aside class="sidebar" id="nubo-sidebar"></aside>   <!-- layout.js 注入分組導覽 -->
    <div class="content">
      <section class="section" data-reveal data-nav="按鈕 Button" id="buttons"> … </section>
      <!-- 更多區段… -->
    </div>
  </div>
  <div id="nubo-overlays"></div>          <!-- layout.js 注入 modal / drawer / toast / message / notification / lightbox / backtop -->

  <script src="../partials/layout.js"></script>
  <script src="../js/components.js"></script>
</body>
```

- `data-page`：對應 `layout.js` 內的 `NAV`，決定 sidebar 高亮哪一組。
- `data-root`：回到 `template-page/` 的相對路徑（總覽頁為 `""`，子頁為 `"../"`），供導覽連結解析。
- `section[data-nav]`：sidebar 會自動把當前頁的區段標題列為子錨點並做 scroll-spy。
- `components.js` 會依元素是否存在自動綁定互動，缺少的元件直接略過——不必為每頁寫腳本。

### `window.nubo` 回饋 API（由 layout.js 提供，全頁可用）

```js
nubo.toast("已儲存", "success");
nubo.message("已複製", "info");
nubo.notify({ type: "success", title: "部署完成", desc: "v1.4.0 已上線" });
nubo.openModal();  nubo.openDrawer("left");
nubo.setAccent("#3b82f6");   // 動態換 accent（自動依亮度切黑/白字）
```

## 元件清單

- **通用**：Button（primary / ghost / outline / danger / sm / icon / loading / group，含 tap 縮放與 wave 漣漪）、Typography、Icon（內嵌 stroke SVG）、Palette（動態 accent）
- **資料輸入**：Form（驗證態）、Input / 搜尋 / input-group、Textarea、Checkbox / Radio / Switch、Select、Slider、**DatePicker（單日 + 區間月曆）**、**Cascader**、**Transfer**、**Upload（拖放 + 清單 + 進度）**、**AutoComplete**、Rate、ColorPicker
- **資料展示**：**Table（排序 / 勾選 / sticky / 斑馬紋 / 分頁）**、Tag / Badge / Dot / Chip、Avatar、Card / Tile、**Statistic（count-up）**、**Descriptions**、List、**Tree（展開 / 選取 / 勾選連動）**、Timeline、**Image（hover 放大 + lightbox）**、**QRCode**、Tooltip / Popover
- **回饋**：Alert、**Message（頂部置中）**、**Notification（右上角）**、Modal、Drawer（四方向）、**Popconfirm**、Progress（線形 + **環形**）、**Result**、Skeleton、Spin、Empty
- **導覽**：Menu / Dropdown、Tabs（膠囊 + **底線滑動 ink** + Segmented，真切換內容）、Steps、Breadcrumb、Pagination、**Anchor**、**Carousel**、Badge 角標、**FloatButton / BackTop**

## 設計 Token 一覽

| Token | Light | Dark | 用途 |
|---|---|---|---|
| `--p-accent` | `#328a97` | `#328a97` | 重點色：主按鈕、徽章、focus 光暈、hover 邊框（第二備用色 `#c96c49` 赤陶橘）|
| `--p-light` / `--p-primary` | `#f8f8f6` | `#1f1f1e` | 整頁 / header 背景 |
| `--p-card-bg` | `#ebebe6` | `#171717` | 卡片 / 輸入框底色 |
| `--p-dark` | `#373734` | `#c2c2c2` | 強調文字：標題、按鈕文字 |
| `--p-text` | `#0b0b0b` | `#ffffff` | 主要正文 |
| `--p-muted` | `#898781` | `#c2c2b7` | 次要淡字 |
| `--p-border` | `#d7d7d5` | `#292929` | 邊框 |
| `--p-success` / `--p-warn` / `--p-error` | `#2e8b57` / `#b8860b` / `#b3402f` | 同左 | 語意狀態色 |

### 動效 token（借鏡 Ant Design）

| Token | 值 | 用途 |
|---|---|---|
| `--p-ease-in-out` | `cubic-bezier(0.645,0.045,0.355,1)` | 一般過渡 |
| `--p-ease-out` | `cubic-bezier(0.215,0.61,0.355,1)` | 進場（減速）|
| `--p-ease-out-back` | `cubic-bezier(0.12,0.4,0.29,1.46)` | 帶回彈：pop / zoomBig 進場 |
| `--p-dur-fast / -mid / -slow` | `0.1s / 0.2s / 0.3s` | 動畫時長 |

完整 token 見 `css/tokens.css`。所有動畫都包在 `@media (prefers-reduced-motion: reduce)` 內，可被系統「減少動態效果」一鍵關閉（a11y）。

## 本機 / 區網預覽

從專案根目錄啟動靜態伺服器，同網段其他裝置即可開啟測試：

```bash
cd nubo-design-style
python3 -m http.server 8088 --bind 0.0.0.0
# 瀏覽器開 http://<本機IP>:8088/template-page/
```
