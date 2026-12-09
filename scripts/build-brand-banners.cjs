// 按「打样 A（晨雾浅灰蓝柔光背景 + 双端交错真透明叠透）」生成全部 3 张正式品牌图：
// 1. assets/readme-banner-zh.png (1800x600)
// 2. assets/readme-banner-en.png (1800x600)
// 3. assets/github-social-preview.png (1280x640)
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const sharp = require(process.env.SHARP_MODULE || "sharp");

const root = path.resolve(__dirname, "..");

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
};

const clientIconsSvg = fs.readFileSync(path.join(root, "assets/client-icons.svg"), "utf8");
const logoSvg = fs.readFileSync(path.join(root, "assets/vpaste-logo-master.svg"), "utf8");
const winPlatformSvg = fs.readFileSync(path.join(root, "assets/platforms/platform-windows.svg"), "utf8");
const macPlatformSvg = fs.readFileSync(path.join(root, "assets/platforms/platform-macos.svg"), "utf8");

// 双语内容字典（全部对齐 vPaste 2.0 双端真实界面与官网文案）
const COPY = {
  zh: {
    lang: "zh-CN",
    slogan: "剪贴捷径，一键即达",
    subtitle: "Windows &amp; macOS 原生可视化剪贴板管理器 · 本地存储 · 开源免费",
    macBadge: "macOS · 液态玻璃",
    winBadge: "Windows · WinUI 3 原生",
    tabs: {
      all: "全部",
      favorites: "收藏",
      text: "文本",
      images: "图片",
      links: "链接",
      colors: "颜色",
      files: "文件",
      project: "项目",
    },
    cards: {
      textType: "文本",
      textTime: "几秒前",
      textDesc: "剪贴捷径，一键即达",
      imageType: "图片",
      imageTime: "4 分钟前",
      linkType: "链接",
      linkTime: "2 小时前",
      fileType: "文件",
      fileTime: "6 小时前",
      colorType: "颜色",
      colorTime: "10 小时前",
      richBadge: "富文本",
      richTime: "昨天",
      tagProject: "项目",
      tableHead: ["内容", "类型", "结果"],
      tableRows: [
        ["<b>vPaste 文本</b>", "纯文本", "可搜索"],
        ['<span class="r-link">vpaste.app</span>', "链接", "保留标题"],
        ['<span class="r-color">#2563EB</span>', "颜色", "显示色值"],
      ],
      noteTime: "2 天前",
      noteTitle: "粘贴队列与本地 OCR",
      noteLines: [
        "• 连续复制多段资料，按序粘贴",
        "• 离线识别图片文字，预览可选",
        "• 全部历史存本机，检索与拖拽",
      ],
    },
  },
  en: {
    lang: "en",
    slogan: "Your clipboard, one shortcut away",
    subtitle: "Native visual clipboard manager for Windows &amp; macOS · Local-first · Open source",
    macBadge: "macOS · Liquid Glass",
    winBadge: "Windows · WinUI 3",
    tabs: {
      all: "All",
      favorites: "Favorites",
      text: "Text",
      images: "Images",
      links: "Links",
      colors: "Colors",
      files: "Files",
      project: "Project",
    },
    cards: {
      textType: "Text",
      textTime: "A few seconds ago",
      textDesc: "Your clipboard, one shortcut away",
      imageType: "Image",
      imageTime: "4 minutes ago",
      linkType: "Link",
      linkTime: "2 hours ago",
      fileType: "File",
      fileTime: "6 hours ago",
      colorType: "Color",
      colorTime: "10 hours ago",
      richBadge: "Rich",
      richTime: "Yesterday",
      tagProject: "Project",
      tableHead: ["Content", "Type", "Result"],
      tableRows: [
        ["<b>vPaste text</b>", "Plain text", "Searchable"],
        ['<span class="r-link">vpaste.app</span>', "Link", "Title kept"],
        ['<span class="r-color">#2563EB</span>', "Color", "Value shown"],
      ],
      noteTime: "2 days ago",
      noteTitle: "Paste Queue &amp; Local OCR",
      noteLines: [
        "• Copy snippets, paste in order",
        "• Offline OCR for image text",
        "• Local-first search &amp; drag",
      ],
    },
  },
};

function buildCardsHtml(platform, theme, locale, compact) {
  const c = COPY[locale].cards;
  const isMac = platform === "macos";
  const isDark = theme === "dark";
  const fileIcon = isMac ? "/assets/apps/finder.svg" : "/assets/apps/explorer.webp";
  const filePath = isMac ? "~/Demo/vPaste Intro.pdf" : "C:/Demo/vPaste Intro.pdf";
  const fileHeaderBg = isMac ? "#4e7cf0" : "#e5a916";
  const colorHeaderBg = isMac ? "#cf4d3d" : "#ec3e36";
  const starMarkup = `<span class="card-star"><svg viewBox="0 0 24 24"><use href="#star-filled"></use></svg></span>`;

  // Social Preview 卡片较紧凑时，表格第二列用更利落的 "Plain" 以保证三列完整清晰无折行截断
  const rows = compact && locale === "en"
    ? [
        ["<b>vPaste text</b>", "Plain", "Searchable"],
        ['<span class="r-link">vpaste.app</span>', "Link", "Title kept"],
        ['<span class="r-color">#2563EB</span>', "Color", "Value shown"],
      ]
    : c.tableRows;

  return `
    <article class="clip-card clip-card--focused ${isDark ? "is-dark" : ""}">
      <header style="background:#0842d5">
        <span class="card-head-text"><b>${c.textType}</b><small>${c.textTime}</small></span>
        ${starMarkup}
        <span class="app-src app-src--word"><img src="/assets/apps/word.svg" alt=""></span>
      </header>
      <span class="card-tag card-tag--blue">${c.tagProject}</span>
      <div class="card-body">
        <div class="text-card">
          <strong>vPaste</strong>
          <p>${c.textDesc}</p>
        </div>
      </div>
    </article>

    <article class="clip-card ${isDark ? "is-dark" : ""}">
      <header style="background:#06c662">
        <span class="card-head-text"><b>${c.imageType}</b><small>${c.imageTime}</small></span>
        <span class="app-src"><img src="/assets/apps/wechat.webp" alt=""></span>
      </header>
      <div class="card-body card-body--image">
        <img src="/assets/format-stack.webp" alt="">
        <span class="img-size">1200 × 800</span>
      </div>
    </article>

    <article class="clip-card ${isDark ? "is-dark" : ""}">
      <header style="background:#e84032">
        <span class="card-head-text"><b>${c.linkType}</b><small>${c.linkTime}</small></span>
        ${starMarkup}
        <span class="app-src"><img src="/assets/apps/chrome.webp" alt=""></span>
      </header>
      <span class="card-tag card-tag--red">${c.tagProject}</span>
      <div class="card-body">
        <div class="link-card">
          <span class="link-mark"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3.3-.4 6.8-1.6 6.8-7A5.4 5.4 0 0 0 19.4 4 5 5 0 0 0 19.3.5S18.2.1 15 1.8a13.4 13.4 0 0 0-7 0C4.8.1 3.7.5 3.7.5A5 5 0 0 0 3.6 4a5.4 5.4 0 0 0-1.4 3.7c0 5.4 3.5 6.6 6.8 7a4.8 4.8 0 0 0-1 3.5v4"/><path d="M8 19c-3 .9-3-1.5-4.2-2"/></svg></span>
          <span class="link-domain">github.com</span>
          <strong>Loxonl/vPaste-desktop</strong>
          <small>github.com/Loxonl/vPaste-desktop</small>
        </div>
      </div>
    </article>

    <article class="clip-card ${isDark ? "is-dark" : ""}">
      <header style="background:${fileHeaderBg}">
        <span class="card-head-text"><b>${c.fileType}</b><small>${c.fileTime}</small></span>
        <span class="app-src"><img src="${fileIcon}" alt=""></span>
      </header>
      <div class="card-body">
        <div class="file-card">
          <div class="file-icon-box"><img src="/assets/pdf.svg" alt=""><span>PDF</span></div>
          <strong>${filePath}</strong>
        </div>
      </div>
    </article>

    <article class="clip-card ${isDark ? "is-dark" : ""}">
      <header style="background:${colorHeaderBg}">
        <span class="card-head-text"><b>${c.colorType}</b><small>${c.colorTime}</small></span>
        <span class="app-src"><img src="/assets/apps/figma.webp" alt=""></span>
      </header>
      <div class="card-body card-body--color">
        <div class="color-swatch"><span>#F24E1E</span></div>
      </div>
    </article>

    <article class="clip-card ${isDark ? "is-dark" : ""}">
      <header style="background:#107c41">
        <span class="card-head-text">
          <span class="title-row"><b>${c.textType}</b><i class="rich-badge">${c.richBadge}</i></span>
          <small>${c.richTime}</small>
        </span>
        <span class="app-src"><img src="/assets/apps/excel.svg" alt=""></span>
      </header>
      <div class="card-body card-body--rich">
        <div class="rich-table">
          <table>
            <thead><tr><th>${c.tableHead[0]}</th><th>${c.tableHead[1]}</th><th>${c.tableHead[2]}</th></tr></thead>
            <tbody>
              ${rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>
    </article>

    <article class="clip-card ${isDark ? "is-dark" : ""}">
      <header style="background:#13936b">
        <span class="card-head-text"><b>${c.textType}</b><small>${c.noteTime}</small></span>
      </header>
      <div class="card-body">
        <div class="note-card">
          <strong>${c.noteTitle}</strong>
          ${c.noteLines.map(line => `<p>${line}</p>`).join("")}
        </div>
      </div>
    </article>
  `;
}

function buildPanelHtml(platform, theme, locale, compact) {
  const t = COPY[locale].tabs;
  const isMac = platform === "macos";
  const tabsHtml = `
    <span class="tab is-active">
      <svg class="${isMac ? "ico-fill" : "ico-stroke"}" viewBox="0 0 24 24"><use href="#${isMac ? "all-mac" : "all-win"}"></use></svg>
      <b>${t.all}</b>
    </span>
    <span class="tab">
      <svg class="ico-stroke" viewBox="0 0 24 24"><use href="#favorite"></use></svg>
      <b>${t.favorites}</b>
    </span>
    <span class="tab"><span class="tab-emoji">📝</span><b>${t.text}</b></span>
    <span class="tab"><span class="tab-emoji">🖼️</span><b>${t.images}</b></span>
    <span class="tab"><span class="tab-emoji">🔗</span><b>${t.links}</b></span>
    <span class="tab"><span class="tab-emoji">🎨</span><b>${t.colors}</b></span>
    <span class="tab"><span class="tab-emoji">📁</span><b>${t.files}</b></span>
    <span class="tab"><i class="tag-dot"></i><b>${t.project}</b></span>
  `;

  return `
    <div class="panel panel--${platform} panel--${theme}">
      <div class="panel-bar">
        <span class="bar-btn bar-btn--search">
          <svg class="ico-stroke" viewBox="0 0 24 24"><use href="#${isMac ? "search-mac" : "search-win"}"></use></svg>
        </span>
        <div class="bar-tabs">${tabsHtml}</div>
        <span class="bar-btn bar-btn--add">
          <svg class="ico-stroke" viewBox="0 0 24 24" stroke-width="${isMac ? "1.8" : "1.45"}"><path d="M12 5v14M5 12h14"/></svg>
        </span>
        <span class="bar-spacer"></span>
        <span class="bar-btn bar-btn--queue">
          <svg class="ico-stroke" viewBox="0 0 24 24"><use href="#${isMac ? "queue-mac" : "queue-win"}"></use></svg>
        </span>
        <span class="bar-btn bar-btn--settings">
          <svg class="ico-stroke" viewBox="0 0 24 24"><use href="#${isMac ? "gear-mac" : "gear-win"}"></use></svg>
        </span>
      </div>
      <div class="panel-rail">
        ${buildCardsHtml(platform, theme, locale, compact)}
      </div>
    </div>
  `;
}

function buildHtml(spec) {
  const { width, height, locale, isSocial } = spec;
  const copy = COPY[locale];
  const isEn = locale === "en";

  return `<!doctype html>
<html lang="${copy.lang}">
<head>
<meta charset="utf-8">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: ${width}px;
    height: ${height}px;
    overflow: hidden;
    font-family: "Segoe UI Variable", "Segoe UI", "PingFang SC", "Microsoft YaHei UI", sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .canvas {
    position: relative;
    width: ${width}px;
    height: ${height}px;
    overflow: hidden;
    background: linear-gradient(135deg, #e8f1fc 0%, #f3f6fc 42%, #eef2fa 74%, #e5eefb 100%);
  }

  /* 打样 A 晨雾浅灰蓝柔光氛围与流动几何光带（供双端玻璃真实折射） */
  .bg-layer {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }
  .bg-orb-1 {
    position: absolute;
    left: ${isSocial ? "-80px" : "-100px"};
    top: ${isSocial ? "140px" : "130px"};
    width: ${isSocial ? "720px" : "920px"};
    height: ${isSocial ? "480px" : "520px"};
    border-radius: 50%;
    background: radial-gradient(ellipse at center, rgba(108, 168, 252, 0.48) 0%, rgba(152, 194, 252, 0.22) 48%, rgba(255,255,255,0) 74%);
    filter: blur(22px);
  }
  .bg-orb-2 {
    position: absolute;
    right: ${isSocial ? "-60px" : "-80px"};
    top: ${isSocial ? "170px" : "165px"};
    width: ${isSocial ? "740px" : "960px"};
    height: ${isSocial ? "460px" : "500px"};
    border-radius: 50%;
    background: radial-gradient(ellipse at center, rgba(154, 190, 248, 0.42) 0%, rgba(206, 222, 248, 0.18) 52%, rgba(255,255,255,0) 75%);
    filter: blur(20px);
  }
  .bg-orb-3 {
    position: absolute;
    left: ${isSocial ? "310px" : "520px"};
    bottom: ${isSocial ? "-120px" : "-150px"};
    width: ${isSocial ? "660px" : "780px"};
    height: ${isSocial ? "380px" : "390px"};
    border-radius: 50%;
    background: radial-gradient(ellipse at center, rgba(242, 198, 174, 0.40) 0%, rgba(226, 206, 238, 0.20) 50%, rgba(255,255,255,0) 76%);
    filter: blur(24px);
  }
  .bg-ribbon {
    position: absolute;
    inset: 0;
    width: ${width}px;
    height: ${height}px;
    opacity: 0.92;
  }

  /* 顶部常青品牌排版区 */
  .hero-header {
    position: relative;
    z-index: 10;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding-top: ${isSocial ? "34px" : "26px"};
    text-align: center;
  }
  .brand-row {
    display: inline-flex;
    align-items: center;
    gap: ${isSocial ? "13px" : "14px"};
  }
  .brand-logo {
    width: ${isSocial ? "42px" : "44px"};
    height: ${isSocial ? "42px" : "44px"};
    display: block;
    filter: drop-shadow(0 6px 14px rgba(34, 96, 214, 0.24));
  }
  .brand-logo svg { width: 100%; height: 100%; display: block; }
  .brand-name {
    font-size: ${isSocial ? "44px" : "46px"};
    font-weight: 800;
    letter-spacing: -0.03em;
    line-height: 1;
    color: #0e2548;
  }
  .hero-slogan {
    margin-top: ${isSocial ? "11px" : "10px"};
    font-size: ${isSocial ? "28px" : "27px"};
    font-weight: 700;
    letter-spacing: ${isEn ? "-0.015em" : "0.01em"};
    line-height: 1.2;
    color: #163563;
  }
  .hero-sub {
    margin-top: ${isSocial ? "9px" : "8px"};
    font-size: ${isSocial ? "15px" : "15.5px"};
    font-weight: 500;
    color: #4b6588;
    letter-spacing: ${isEn ? "0.002em" : "0.01em"};
  }

  /* 平台标注小胶囊 */
  .platform-badge {
    position: absolute;
    z-index: 15;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    height: ${isSocial ? "28px" : "30px"};
    padding: 0 ${isSocial ? "12px" : "13px"};
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.88);
    backdrop-filter: blur(12px);
    box-shadow: 0 4px 14px rgba(18, 42, 82, 0.09), inset 0 0 0 1px rgba(164, 188, 224, 0.56);
    color: #1c355c;
    font-size: ${isSocial ? "12.5px" : "13px"};
    font-weight: 600;
    letter-spacing: 0.01em;
  }
  .platform-badge svg { width: 14px; height: 14px; display: block; flex: 0 0 auto; }
  .platform-badge--mac {
    left: ${isSocial ? "48px" : "68px"};
    top: ${isSocial ? "194px" : "192px"};
  }
  .platform-badge--win {
    right: ${isSocial ? "48px" : "66px"};
    top: ${isSocial ? "252px" : "256px"};
  }

  /* 双端交错叠透舞台 */
  .stage-mac {
    position: absolute;
    left: ${isSocial ? "48px" : "68px"};
    top: ${isSocial ? "230px" : "230px"};
    width: ${isSocial ? "1004px" : "1344px"};
    z-index: 6;
  }
  .stage-win {
    position: absolute;
    left: ${isSocial ? "184px" : "390px"};
    top: ${isSocial ? "288px" : "294px"};
    width: ${isSocial ? "1048px" : "1344px"};
    z-index: 12;
  }

  /* Social Preview 底部居中域名徽章 */
  .domain-pill {
    position: absolute;
    left: 50%;
    bottom: 34px;
    transform: translateX(-50%);
    z-index: 20;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 36px;
    padding: 0 22px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.90);
    backdrop-filter: blur(14px);
    box-shadow:
      0 8px 22px -6px rgba(18, 46, 94, 0.16),
      0 2px 6px rgba(18, 46, 94, 0.08),
      inset 0 1px 0 rgba(255, 255, 255, 0.98),
      inset 0 0 0 1px rgba(164, 188, 224, 0.52);
    color: #0b5bd7;
    font-size: 16.5px;
    font-weight: 700;
    letter-spacing: -0.01em;
  }

  /* 面板通用结构 */
  .panel {
    width: 100%;
    height: ${isSocial ? "244px" : "274px"};
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }
  .panel-bar {
    height: ${isSocial ? "44px" : "50px"};
    flex: 0 0 ${isSocial ? "44px" : "50px"};
    display: flex;
    align-items: center;
    padding: 0 ${isSocial ? "14px" : "18px"};
    gap: ${isSocial ? "6px" : "8px"};
  }
  .bar-tabs {
    display: flex;
    align-items: center;
    height: 100%;
    gap: ${isSocial ? "2px" : "4px"};
  }
  .bar-spacer { flex: 1 1 auto; }
  .bar-btn {
    display: inline-grid;
    place-items: center;
    flex: 0 0 auto;
  }
  .bar-btn svg {
    width: ${isSocial ? "14px" : "16px"};
    height: ${isSocial ? "14px" : "16px"};
    display: block;
  }
  .tab {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: ${isSocial ? "4px" : "5px"};
    white-space: nowrap;
    font-size: ${isSocial ? "11.5px" : "13.5px"};
    font-weight: 550;
  }
  .tab svg {
    width: ${isSocial ? "12.5px" : "14.5px"};
    height: ${isSocial ? "12.5px" : "14.5px"};
    display: block;
    flex: 0 0 auto;
  }
  .tab-emoji { font-size: ${isSocial ? "11.5px" : "13.5px"}; line-height: 1; }
  .tag-dot {
    width: ${isSocial ? "6px" : "7px"};
    height: ${isSocial ? "6px" : "7px"};
    border-radius: 50%;
    background: #3b82f6;
    display: inline-block;
  }
  .ico-stroke { fill: none; stroke: currentColor; }
  .ico-fill { fill: currentColor; stroke: none; }

  .panel-rail {
    flex: 1;
    display: flex;
    align-items: center;
    gap: ${isSocial ? "9px" : "12px"};
    padding: ${isSocial ? "10px 14px 13px" : "12px 18px 16px"};
    overflow: hidden;
  }

  /* =========================================================
     macOS 26 深暮液态玻璃面板（后层）
     ========================================================= */
  .panel--macos.panel--dark {
    border-radius: ${isSocial ? "20px" : "24px"};
    background: linear-gradient(155deg, rgba(30, 44, 70, 0.62) 0%, rgba(22, 34, 56, 0.70) 54%, rgba(36, 50, 78, 0.62) 100%);
    backdrop-filter: blur(24px) saturate(1.55);
    -webkit-backdrop-filter: blur(24px) saturate(1.55);
    box-shadow:
      0 26px 56px -18px rgba(10, 18, 34, 0.44),
      0 6px 18px -6px rgba(10, 18, 34, 0.22),
      inset 0 1.5px 0 rgba(255, 255, 255, 0.42),
      inset 0 -1px 0 rgba(255, 255, 255, 0.14),
      inset 0 0 0 1px rgba(255, 255, 255, 0.22);
  }
  .panel--macos .panel-bar {
    height: ${isSocial ? "46px" : "52px"};
    flex-basis: ${isSocial ? "46px" : "52px"};
    padding: ${isSocial ? "8px 14px 2px" : "10px 18px 2px"};
    gap: ${isSocial ? "8px" : "10px"};
  }
  .panel--macos .bar-btn {
    width: ${isSocial ? "28px" : "32px"};
    height: ${isSocial ? "28px" : "32px"};
    border-radius: 999px;
    background: linear-gradient(165deg, rgba(255, 255, 255, 0.22), rgba(255, 255, 255, 0.08));
    box-shadow: 0 4px 12px rgba(4, 8, 16, 0.26), inset 0 1px 0 rgba(255, 255, 255, 0.45), inset 0 0 0 1px rgba(255, 255, 255, 0.20);
    color: rgba(255, 255, 255, 0.92);
  }
  .panel--macos .bar-tabs {
    height: ${isSocial ? "28px" : "32px"};
    padding: ${isSocial ? "2.5px 3.5px" : "3px 4px"};
    gap: ${isSocial ? "1px" : "2px"};
    border-radius: 999px;
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.18), rgba(255, 255, 255, 0.08));
    box-shadow: 0 4px 12px rgba(4, 8, 16, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.42), inset 0 0 0 1px rgba(255, 255, 255, 0.18);
  }
  .panel--macos .tab {
    height: ${isSocial ? "23px" : "26px"};
    padding: 0 ${isSocial ? "8px" : "11px"};
    border-radius: 999px;
    color: rgba(242, 246, 255, 0.88);
    font-size: ${isSocial ? "11px" : "13px"};
  }
  .panel--macos .tab.is-active {
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.34), rgba(255, 255, 255, 0.18));
    color: #ffffff;
    font-weight: 650;
    box-shadow: 0 2px 8px rgba(4, 8, 16, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.68), inset 0 0 0 1px rgba(255, 255, 255, 0.26);
  }

  /* =========================================================
     Windows WinUI 3 明亮通透浅色亚克力面板（前层叠透）
     ========================================================= */
  .panel--windows.panel--light {
    border-radius: ${isSocial ? "12px" : "14px"};
    background: linear-gradient(180deg, rgba(250, 252, 255, 0.68) 0%, rgba(242, 247, 255, 0.62) 100%);
    backdrop-filter: blur(24px) saturate(1.55) brightness(1.06);
    -webkit-backdrop-filter: blur(24px) saturate(1.55) brightness(1.06);
    box-shadow:
      0 26px 56px -18px rgba(16, 40, 84, 0.26),
      0 8px 22px -8px rgba(16, 40, 84, 0.14),
      inset 0 1.5px 0 rgba(255, 255, 255, 0.96),
      inset 0 0 0 1px rgba(255, 255, 255, 0.78),
      0 0 0 1px rgba(22, 58, 112, 0.12);
  }
  .panel--windows .panel-bar {
    height: ${isSocial ? "42px" : "48px"};
    flex-basis: ${isSocial ? "42px" : "48px"};
    background: rgba(255, 255, 255, 0.56);
    border-bottom: 1px solid rgba(22, 58, 112, 0.09);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.90);
    padding: 0 ${isSocial ? "16px" : "20px"};
    gap: ${isSocial ? "8px" : "10px"};
  }
  .panel--windows .bar-btn--search {
    width: ${isSocial ? "26px" : "30px"};
    height: ${isSocial ? "26px" : "30px"};
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.88);
    box-shadow: 0 1px 3px rgba(15, 23, 42, 0.06), inset 0 0 0 1px rgba(15, 23, 42, 0.11);
    color: #25303f;
  }
  .panel--windows .bar-btn--add,
  .panel--windows .bar-btn--queue,
  .panel--windows .bar-btn--settings {
    width: ${isSocial ? "28px" : "32px"};
    height: ${isSocial ? "28px" : "32px"};
    border-radius: 6px;
    background: transparent;
    color: #222c3a;
  }
  .panel--windows .bar-btn--queue svg,
  .panel--windows .bar-btn--settings svg {
    width: ${isSocial ? "16px" : "18px"};
    height: ${isSocial ? "16px" : "18px"};
  }
  .panel--windows .bar-tabs {
    height: 100%;
    gap: ${isSocial ? "4px" : "6px"};
  }
  .panel--windows .tab {
    height: 100%;
    padding: 0 ${isSocial ? "7px" : "10px"};
    color: #2e3e52;
    font-size: ${isSocial ? "11.5px" : "13.5px"};
    font-weight: 560;
  }
  .panel--windows .tab.is-active {
    color: #0067c0;
    font-weight: 700;
  }
  .panel--windows .tab.is-active::after {
    content: "";
    position: absolute;
    left: ${isSocial ? "7px" : "10px"};
    right: ${isSocial ? "7px" : "10px"};
    bottom: 0;
    height: 2.5px;
    border-radius: 999px;
    background: #0067c0;
  }

  /* =========================================================
     卡片视觉（2.0 真实设计：7 张卡片等宽铺满，左右严格对称无裁切）
     ========================================================= */
  .clip-card {
    position: relative;
    flex: 1 1 0;
    min-width: 0;
    height: ${isSocial ? "174px" : "192px"};
    display: flex;
    flex-direction: column;
    overflow: hidden;
    border-radius: ${isSocial ? "10px" : "11px"};
    background: rgba(255, 255, 255, 0.96);
    box-shadow: 0 8px 20px rgba(14, 30, 56, 0.10), inset 0 0 0 1px rgba(22, 58, 112, 0.08);
  }
  .panel--macos .clip-card {
    border-radius: ${isSocial ? "13px" : "15px"};
  }
  .clip-card.is-dark {
    background: #22262e;
    box-shadow: 0 10px 24px rgba(0, 0, 0, 0.34), inset 0 0 0 1px rgba(255, 255, 255, 0.10);
  }
  .clip-card--focused {
    box-shadow: 0 10px 24px rgba(14, 30, 56, 0.12), 0 0 0 2px rgba(246, 250, 255, 0.90), 0 0 0 4px #0067c0;
  }
  .panel--macos .clip-card--focused {
    box-shadow: 0 12px 26px rgba(0, 0, 0, 0.38), 0 0 0 2px rgba(28, 36, 54, 0.72), 0 0 0 4px #4d8eff;
  }
  .clip-card header {
    position: relative;
    height: ${isSocial ? "42px" : "46px"};
    flex: 0 0 ${isSocial ? "42px" : "46px"};
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: ${isSocial ? "3px 38px 6px 9px" : "4px 46px 8px 11px"};
    color: #fff;
    overflow: hidden;
  }
  .card-head-text {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .card-head-text b {
    font-size: ${isSocial ? "11px" : "12.5px"};
    font-weight: 700;
    line-height: 1.2;
    white-space: nowrap;
  }
  .card-head-text small {
    font-size: ${isSocial ? "7.9px" : "9.3px"};
    opacity: 0.92;
    line-height: 1.2;
    white-space: nowrap;
  }
  .title-row {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }
  .rich-badge {
    display: inline-flex;
    align-items: center;
    height: ${isSocial ? "13px" : "14px"};
    padding: 0 ${isSocial ? "4px" : "5px"};
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.94);
    color: #126133;
    font-style: normal;
    font-size: ${isSocial ? "7.8px" : "8.5px"};
    font-weight: 700;
    line-height: 1;
  }
  .card-star {
    position: relative;
    z-index: 2;
    width: ${isSocial ? "13px" : "15px"};
    height: ${isSocial ? "13px" : "15px"};
    display: grid;
    place-items: center;
    color: #ffd43b;
    filter: drop-shadow(0 1px 2px rgba(0,0,0,0.22));
    flex: 0 0 auto;
  }
  .card-star svg { width: ${isSocial ? "11.5px" : "13px"}; height: ${isSocial ? "11.5px" : "13px"}; fill: currentColor; }
  .panel--macos .card-star {
    width: ${isSocial ? "15px" : "17px"};
    height: ${isSocial ? "15px" : "17px"};
    border-radius: 50%;
    background: rgba(15, 23, 42, 0.44);
    filter: none;
  }
  .panel--macos .card-star svg { width: ${isSocial ? "9px" : "10.5px"}; height: ${isSocial ? "9px" : "10.5px"}; }
  .app-src {
    position: absolute;
    top: -3px;
    right: -3px;
    width: ${isSocial ? "42px" : "50px"};
    height: ${isSocial ? "42px" : "48px"};
    display: grid;
    place-items: center;
    opacity: 0.94;
  }
  .app-src img {
    width: ${isSocial ? "37px" : "44px"};
    height: ${isSocial ? "37px" : "44px"};
    object-fit: contain;
    transform: translateX(3px) scale(1.12);
  }
  .card-tag {
    position: absolute;
    left: ${isSocial ? "9px" : "10px"};
    top: ${isSocial ? "35px" : "39px"};
    z-index: 4;
    display: inline-flex;
    align-items: center;
    height: ${isSocial ? "14px" : "15px"};
    padding: 0 ${isSocial ? "5.5px" : "6px"};
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.97);
    font-size: ${isSocial ? "7.8px" : "8.5px"};
    font-weight: 700;
    box-shadow: 0 1px 4px rgba(15, 23, 42, 0.14);
  }
  .card-tag--blue { color: #1849a9; }
  .card-tag--red { color: #b42318; }
  .clip-card.is-dark .card-tag {
    background: rgba(26, 32, 44, 0.94);
    color: #93c5fd;
    box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.16);
  }

  .card-body {
    position: relative;
    flex: 1;
    min-height: 0;
    display: flex;
    align-items: stretch;
    justify-content: center;
    overflow: hidden;
  }
  .text-card {
    width: 100%;
    padding: ${isSocial ? "15px 10px 10px" : "18px 13px 12px"};
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    gap: ${isSocial ? "4px" : "5px"};
    color: #1f2937;
  }
  .text-card strong { font-size: ${isSocial ? "13.5px" : "15px"}; font-weight: 700; }
  .text-card p { font-size: ${isSocial ? "10.5px" : isEn ? "11.5px" : "12.5px"}; color: #526072; line-height: 1.42; }
  .clip-card.is-dark .text-card { color: #f1f5f9; }
  .clip-card.is-dark .text-card p { color: #cbd5e1; }

  .card-body--image img { width: 100%; height: 100%; object-fit: cover; }
  .img-size {
    position: absolute;
    bottom: ${isSocial ? "6px" : "8px"};
    left: 50%;
    transform: translateX(-50%);
    padding: 2px ${isSocial ? "6px" : "8px"};
    border-radius: 5px;
    background: rgba(255, 255, 255, 0.92);
    color: #273240;
    font-size: ${isSocial ? "8.5px" : "9.5px"};
    font-weight: 700;
    white-space: nowrap;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.14);
  }
  .clip-card.is-dark .img-size { background: rgba(22, 26, 34, 0.86); color: #e2e8f0; }

  .link-card {
    width: 100%;
    padding: ${isSocial ? "9px" : "12px"};
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    background: #f5f7fa;
  }
  .clip-card.is-dark .link-card { background: #262b34; }
  .link-mark {
    position: absolute;
    top: 38%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: ${isSocial ? "42px" : "50px"};
    height: ${isSocial ? "42px" : "50px"};
    border-radius: 50%;
    background: #10161b;
    color: #fff;
    display: grid;
    place-items: center;
  }
  .link-mark svg { width: ${isSocial ? "23px" : "28px"}; height: ${isSocial ? "23px" : "28px"}; }
  .link-domain { font-size: ${isSocial ? "7.2px" : "8px"}; font-weight: 750; color: #2563eb; text-transform: uppercase; }
  .link-card strong { font-size: ${isSocial ? "9.6px" : "11px"}; color: #1b2430; margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .link-card small { font-size: ${isSocial ? "7.2px" : "8px"}; color: #64748b; margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .clip-card.is-dark .link-domain { color: #60a5fa; }
  .clip-card.is-dark .link-card strong { color: #f1f5f9; }
  .clip-card.is-dark .link-card small { color: #94a3b8; }

  .file-card {
    width: 100%;
    padding: ${isSocial ? "10px 8px 8px" : "14px 10px 10px"};
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
  }
  .file-icon-box { position: relative; width: ${isSocial ? "64px" : "76px"}; height: ${isSocial ? "58px" : "68px"}; display: grid; place-items: center; }
  .file-icon-box img { width: ${isSocial ? "48px" : "58px"}; height: ${isSocial ? "48px" : "58px"}; }
  .file-icon-box span {
    position: absolute; bottom: 0; left: 50%; transform: translateX(-50%);
    padding: 1px 6px; border-radius: 4px; background: #fff; border: 1px solid #d8dee6;
    color: #475569; font-size: ${isSocial ? "8px" : "9px"}; font-weight: 700;
  }
  .file-card strong { margin-top: ${isSocial ? "7px" : "8px"}; max-width: 100%; font-size: ${isSocial ? "8.5px" : "9.5px"}; color: #334155; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .clip-card.is-dark .file-card strong { color: #cbd5e1; }
  .clip-card.is-dark .file-icon-box span { background: #1e2430; border-color: #334155; color: #cbd5e1; }

  .card-body--color { padding: ${isSocial ? "8px" : "9px"}; background: #fff; }
  .clip-card.is-dark .card-body--color { background: #22262e; }
  .color-swatch {
    width: 100%;
    height: 100%;
    border-radius: 8px;
    background: #f24e1e;
    display: grid;
    place-items: center;
  }
  .color-swatch span {
    padding: ${isSocial ? "3px 8px" : "4px 10px"};
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.92);
    color: #1c2430;
    font: 700 ${isSocial ? "9px" : "10px"}/1.2 Consolas, monospace;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.14);
  }

  .card-body--rich { background: #fff; }
  .rich-table { width: 100%; padding: ${isSocial ? "7px 4px" : "8px 5px"}; }
  .rich-table table {
    width: 100%;
    border-collapse: collapse;
    font-size: ${isSocial ? "7.2px" : isEn ? "8.2px" : "9.5px"};
    color: #1e293b;
  }
  .rich-table th, .rich-table td {
    padding: ${isSocial ? "4.5px 2px" : isEn ? "5px 2.5px" : "5px 3px"};
    border: 1px solid #d1dfd6;
    text-align: left;
    white-space: nowrap;
  }
  .rich-table th { background: #e2f2e8; color: #14532d; font-weight: 700; }
  .rich-table .r-link { color: #1d64c2; text-decoration: underline; }
  .rich-table .r-color {
    padding: 1px ${isSocial ? "3px" : "4px"};
    border-radius: 3px;
    background: #2563eb;
    color: #fff;
    font-weight: 700;
    font-size: ${isSocial ? "6.8px" : "8px"};
  }

  .note-card {
    width: 100%;
    padding: ${isSocial ? "9px 9px" : "12px 11px"};
    display: flex;
    flex-direction: column;
    gap: ${isSocial ? "4px" : "5px"};
    color: #1f2937;
  }
  .note-card strong {
    font-size: ${isSocial ? "9.8px" : isEn ? "11.2px" : "12px"};
    font-weight: 700;
    line-height: 1.25;
  }
  .note-card p {
    font-size: ${isSocial ? "8.2px" : isEn ? "9.5px" : "10px"};
    color: #4b5563;
    line-height: 1.42;
  }
  .clip-card.is-dark .note-card { color: #f1f5f9; }
  .clip-card.is-dark .note-card p { color: #cbd5e1; }
</style>
</head>
<body>
  <div style="display:none">${clientIconsSvg}</div>
  <div class="canvas">
    <div class="bg-layer">
      <div class="bg-orb-1"></div>
      <div class="bg-orb-2"></div>
      <div class="bg-orb-3"></div>
      <svg class="bg-ribbon" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="wave1" x1="0" y1="${Math.round(height * 0.36)}" x2="${width}" y2="${Math.round(height * 0.90)}" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#8bb8f8" stop-opacity="0.34"/>
            <stop offset="48%" stop-color="#9cc6fa" stop-opacity="0.22"/>
            <stop offset="100%" stop-color="#e9c8ba" stop-opacity="0.28"/>
          </linearGradient>
          <linearGradient id="wave2" x1="${Math.round(width * 0.09)}" y1="${Math.round(height * 0.96)}" x2="${Math.round(width * 0.91)}" y2="${Math.round(height * 0.30)}" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#b4d2fc" stop-opacity="0.30"/>
            <stop offset="55%" stop-color="#d5e4fb" stop-opacity="0.22"/>
            <stop offset="100%" stop-color="#97c0f6" stop-opacity="0.30"/>
          </linearGradient>
        </defs>
        ${isSocial ? `
          <path d="M-60 440 C 240 265, 530 545, 870 355 C 1060 250, 1200 295, 1340 375 L 1340 680 L -60 680 Z" fill="url(#wave1)"/>
          <path d="M-40 545 C 300 390, 610 245, 950 445 C 1110 535, 1225 465, 1320 415" stroke="url(#wave2)" stroke-width="50" stroke-linecap="round"/>
          <path d="M90 235 C 400 410, 770 195, 1190 330" stroke="rgba(255,255,255,0.68)" stroke-width="2" fill="none"/>
        ` : `
          <path d="M-80 410 C 340 240, 740 520, 1220 330 C 1490 220, 1690 270, 1880 350 L 1880 640 L -80 640 Z" fill="url(#wave1)"/>
          <path d="M-60 510 C 420 360, 860 220, 1340 420 C 1560 510, 1720 440, 1860 390" stroke="url(#wave2)" stroke-width="58" stroke-linecap="round"/>
          <path d="M120 220 C 560 390, 1080 180, 1680 310" stroke="rgba(255,255,255,0.68)" stroke-width="2" fill="none"/>
        `}
      </svg>
    </div>

    <header class="hero-header">
      <div class="brand-row">
        <span class="brand-logo">${logoSvg}</span>
        <span class="brand-name">vPaste</span>
      </div>
      <div class="hero-slogan">${copy.slogan}</div>
      <div class="hero-sub">${copy.subtitle}</div>
    </header>

    <div class="platform-badge platform-badge--mac">${macPlatformSvg}<span>${copy.macBadge}</span></div>
    <div class="platform-badge platform-badge--win">${winPlatformSvg}<span>${copy.winBadge}</span></div>

    <div class="stage-mac">${buildPanelHtml("macos", "dark", locale, isSocial)}</div>
    <div class="stage-win">${buildPanelHtml("windows", "light", locale, isSocial)}</div>

    ${isSocial ? `<div class="domain-pill">vpaste.app</div>` : ""}
  </div>
</body>
</html>`;
}

const TARGETS = [
  {
    route: "/banner-zh.html",
    output: "assets/readme-banner-zh.png",
    width: 1800,
    height: 600,
    locale: "zh",
    isSocial: false,
  },
  {
    route: "/banner-en.html",
    output: "assets/readme-banner-en.png",
    width: 1800,
    height: 600,
    locale: "en",
    isSocial: false,
  },
  {
    route: "/social-preview.html",
    output: "assets/github-social-preview.png",
    width: 1280,
    height: 640,
    locale: "en",
    isSocial: true,
  },
];

const routeMap = new Map(TARGETS.map(item => [item.route, item]));

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
  if (routeMap.has(urlPath)) {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(buildHtml(routeMap.get(urlPath)));
    return;
  }
  const filePath = path.join(root, urlPath);
  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    res.writeHead(404);
    res.end("Not found");
    return;
  }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { "Content-Type": mimeTypes[ext] || "application/octet-stream" });
  fs.createReadStream(filePath).pipe(res);
});

(async () => {
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}`;
  const browser = await chromium.launch({ ...(process.platform === "win32" ? { channel: "msedge" } : {}), headless: true });
  try {
    for (const target of TARGETS) {
      const page = await browser.newPage({
        viewport: { width: target.width, height: target.height },
        deviceScaleFactor: 2,
      });
      await page.goto(`${baseUrl}${target.route}`, { waitUntil: "networkidle" });
      await page.waitForTimeout(250);

      // 自动校验富文本表格、卡片与顶栏是否存在横向溢出裁切
      const overflowReport = await page.evaluate(() => {
        const issues = [];
        document.querySelectorAll(".rich-table").forEach((el, idx) => {
          const table = el.querySelector("table");
          if (table && table.scrollWidth > el.clientWidth + 1) {
            issues.push(`rich-table[${idx}] overflow: ${table.scrollWidth} > ${el.clientWidth}`);
          }
        });
        document.querySelectorAll(".panel-bar").forEach((bar, idx) => {
          if (bar.scrollWidth > bar.clientWidth + 1) {
            issues.push(`panel-bar[${idx}] overflow: ${bar.scrollWidth} > ${bar.clientWidth}`);
          }
        });
        document.querySelectorAll(".card-head-text").forEach((head, idx) => {
          if (head.scrollWidth > head.clientWidth + 1) {
            issues.push(`card-head-text[${idx}] overflow: ${head.scrollWidth} > ${head.clientWidth}`);
          }
        });
        const macStage = document.querySelector(".stage-mac")?.getBoundingClientRect();
        const winBadge = document.querySelector(".platform-badge--win")?.getBoundingClientRect();
        if (macStage && winBadge && winBadge.left < macStage.right + 4) {
          issues.push(`winBadge overlaps macStage: winBadge.left=${winBadge.left.toFixed(1)} < macStage.right=${macStage.right.toFixed(1)}`);
        }
        return issues;
      });
      if (overflowReport.length) {
        console.warn(`[WARN] ${target.output} layout check:`, overflowReport);
      }

      const rawBuf = await page.screenshot({ type: "png" });
      const outPath = path.join(root, target.output);
      await sharp(rawBuf)
        .resize(target.width, target.height, { kernel: sharp.kernel.lanczos3 })
        .removeAlpha()
        .png({ compressionLevel: 9, adaptiveFiltering: true })
        .toFile(outPath);

      const meta = await sharp(outPath).metadata();
      const bytes = fs.statSync(outPath).size;
      console.log(`Built ${target.output}: ${meta.width}x${meta.height}, ${bytes} bytes (${(bytes / 1024).toFixed(1)} KiB)`);
      await page.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
