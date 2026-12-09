(() => {
  "use strict";
  const translations = window.vpasteCopy;
  if (!translations) return; // Keep the static document readable if the copy script fails to load.
  const root = document.documentElement;
  const languageLinks = [...document.querySelectorAll("[data-language-button]")];
  const platformButtons = [...document.querySelectorAll("[data-platform-button]")];
  const story = document.querySelector(".continuous-story");
  const desktop = document.querySelector("[data-platform-desktop]");
  const availableVariants = new Set(
    (root.dataset.productVariants || "").split(",").map(item => item.trim()).filter(Boolean)
  );
  const RELEASES_FALLBACK_URL = "https://github.com/Loxonl/vPaste-desktop/releases";

  const translate = (scope) => {
    const dictionary = translations[root.dataset.language];
    if (!dictionary) return;
    for (const [attribute, target] of [["data-i18n", null], ["data-i18n-alt", "alt"], ["data-i18n-aria", "aria-label"]]) {
      scope.querySelectorAll(`[${attribute}]`).forEach(element => {
        const value = dictionary[element.getAttribute(attribute)];
        if (value) { if (target) element.setAttribute(target, value); else element.textContent = value; }
      });
    }
  };

  // Resolve 2.0 platform-specific WebP captures when present in the build manifest; fall back cleanly with zero 404s.
  const resolveProductSource = (name, platform = root.dataset.platform || "windows", language = root.dataset.language || "en") => {
    const normalizedPlatform = platform === "macos" ? "macos" : "windows";
    const variantKey = `${name}-${normalizedPlatform}-${language}`;
    const fallbackUrl = `/assets/product/${name}-${language}.webp`;
    if (availableVariants.has(variantKey)) {
      return { src: `/assets/product/${variantKey}.webp`, fallback: fallbackUrl, variant: variantKey };
    }
    return { src: fallbackUrl, fallback: fallbackUrl, variant: null };
  };

  const productSource = (image, platformOverride) => resolveProductSource(image.dataset.productImage, platformOverride).src;

  const applyProductImage = (image) => {
    const resolved = resolveProductSource(image.dataset.productImage);
    image.dataset.productFallback = resolved.fallback;
    image.onerror = () => {
      if (image.dataset.productFallback && image.getAttribute("src") !== image.dataset.productFallback) {
        image.onerror = null;
        image.src = image.dataset.productFallback;
      }
    };
    image.src = resolved.src;
  };

  const loadProductImages = (scope) => scope.querySelectorAll("img[data-product-image]").forEach(applyProductImage);
  const updateProductImages = () => document.querySelectorAll("img[data-product-image][src]").forEach(applyProductImage);

  // Sync dual-native comparison slots on demand so real 2.0 captures never bloat first-screen bytes.
  const applyCompareSlot = (slot, loadNow = false) => {
    const lang = root.dataset.language || "en";
    const plat = slot.dataset.comparePlatform === "macos" ? "macos" : "windows";
    const key = `compare-${plat}-${lang}`;
    const expectedSrc = `/assets/product/${key}.webp`;
    slot.dataset.compareSrc = expectedSrc;
    const media = slot.querySelector("[data-compare-media]");
    if (!media) return;
    const existing = media.querySelector("img.compare-capture-image");
    if (!availableVariants.has(key)) {
      if (existing) existing.remove();
      media.classList.remove("has-compare-capture");
      return;
    }
    if (!loadNow && !existing) return;
    let img = existing;
    if (!img) {
      img = document.createElement("img");
      img.className = "compare-capture-image";
      img.loading = "lazy";
      img.decoding = "async";
      img.alt = "";
      media.append(img);
    }
    if (img.getAttribute("src") !== expectedSrc) img.src = expectedSrc;
    media.classList.add("has-compare-capture");
  };

  const loadCompareImages = (scope = document) => {
    if (!scope) return;
    const slots = scope.matches?.("[data-compare-platform]")
      ? [scope]
      : [...scope.querySelectorAll("[data-compare-platform]")];
    slots.forEach(slot => applyCompareSlot(slot, true));
  };

  const updateCompareSources = () => {
    document.querySelectorAll("[data-compare-platform]").forEach(slot => applyCompareSlot(slot, false));
  };

  const syncPlatformCardContent = (platform) => {
    const isMac = platform === "macos";
    document.querySelectorAll("[data-platform-i18n-windows][data-platform-i18n-macos]").forEach(element => {
      element.setAttribute("data-i18n", isMac ? element.dataset.platformI18nMacos : element.dataset.platformI18nWindows);
    });
    document.querySelectorAll("img[data-icon-windows][data-icon-macos]").forEach(image => {
      const nextSrc = isMac ? image.dataset.iconMacos : image.dataset.iconWindows;
      if (nextSrc && image.getAttribute("src") !== nextSrc) image.setAttribute("src", nextSrc);
    });
    translate(document);
  };

  const syncPrimaryDownloadButtons = (platform) => {
    const isMac = platform === "macos";
    document.querySelectorAll(".hero-downloads [data-download]").forEach(link => {
      const target = link.dataset.download;
      if (target !== "windows" && target !== "macos") return;
      const isPrimary = (isMac && target === "macos") || (!isMac && target === "windows");
      link.classList.toggle("button--dark", isPrimary);
      link.classList.toggle("button--light", !isPrimary);
      link.classList.toggle("is-platform-primary", isPrimary);
      link.classList.toggle("is-platform-secondary", !isPrimary);
    });
  };

  const setLanguage = (language) => {
    root.lang = language === "zh" ? "zh-CN" : "en";
    root.dataset.language = language;
    const dictionary = translations[language];
    document.title = dictionary["meta.title"];
    document.querySelector('meta[name="description"]').content = dictionary["meta.description"];
    document.querySelector('meta[property="og:title"]').content = dictionary["meta.title"];
    document.querySelector('meta[property="og:description"]').content = dictionary["meta.description"];
    document.querySelector('meta[property="og:locale"]').content = language === "zh" ? "zh_CN" : "en_US";
    document.querySelector('meta[property="og:locale:alternate"]').content = language === "zh" ? "en_US" : "zh_CN";
    const canonical = "https://vpaste.app" + location.pathname.replace(/index\.html$/, "");
    document.querySelector('link[rel="canonical"]').href = canonical;
    document.querySelector('meta[property="og:url"]').content = canonical;
    document.querySelector('meta[property="og:image:alt"]').content = dictionary["alt.main"];
    const schema = document.querySelector('script[type="application/ld+json"]');
    const application = JSON.parse(schema.textContent);
    schema.textContent = JSON.stringify({ ...application, url: canonical, inLanguage: root.lang, description: dictionary["meta.description"] });
    translate(document);
    languageLinks.forEach(link => {
      if (link.dataset.languageButton === language) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
      link.href = `/${link.dataset.languageButton}/${location.search}${location.hash}`;
    });
    updateProductImages();
    updateCompareSources();
    document.dispatchEvent(new Event("vpaste:language"));
  };

  languageLinks.forEach(link => link.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    const language = link.dataset.languageButton;
    history.replaceState(null, "", `/${language}/${location.search}${location.hash}`);
    try { localStorage.setItem("vpaste.website.language.v2", language); } catch { /* Storage is optional. */ }
    setLanguage(language);
  }));

  let preferred = root.dataset.language;
  if (location.pathname === "/" || location.pathname === "/index.html") {
    let stored = null;
    try { stored = localStorage.getItem("vpaste.website.language.v2"); } catch { /* Storage is optional. */ }
    preferred = translations[stored] ? stored : navigator.language?.toLowerCase().startsWith("zh") ? "zh" : "en";
  }
  setLanguage(preferred);

  const setExperienceMode = (mode) => {
    const nextMode = mode === "compare" ? "compare" : "single";
    if (story) story.dataset.experienceMode = nextMode;
    if (desktop) desktop.dataset.experienceMode = nextMode;
    const compareStage = desktop?.querySelector(".desktop-compare-stage");
    if (compareStage) compareStage.setAttribute("aria-hidden", String(nextMode !== "compare"));
    if (nextMode === "compare") {
      loadCompareImages(desktop);
      platformButtons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.platformButton === "compare")));
    } else {
      const activePlatform = root.dataset.platform === "macos" ? "macos" : "windows";
      platformButtons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.platformButton === activePlatform)));
    }
    document.dispatchEvent(new CustomEvent("vpaste:platform", { detail: { platform: root.dataset.platform, mode: nextMode } }));
  };

  const setPlatform = (platform, animate = true) => {
    if (platform === "compare") {
      setExperienceMode("compare");
      if (animate && desktop && window.gsap && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.fromTo(desktop, { scale: .992, autoAlpha: .82 }, { scale: 1, autoAlpha: 1, duration: .36, ease: "power2.out", overwrite: "auto", clearProps: "transform,opacity,visibility" });
      }
      return;
    }
    const next = platform === "macos" ? "macos" : "windows";
    root.dataset.platform = next;
    document.querySelectorAll("[data-platform-shortcut]").forEach(element => { element.textContent = next === "macos" ? "Option + V" : "Alt + V"; });
    document.querySelectorAll("[data-platform-modifier]").forEach(element => { element.textContent = next === "macos" ? "⌘" : "Ctrl"; });
    syncPlatformCardContent(next);
    syncPrimaryDownloadButtons(next);
    updateProductImages();
    setExperienceMode("single");
    if (animate && desktop && window.gsap && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.fromTo(desktop, { scale: .992, autoAlpha: .76 }, { scale: 1, autoAlpha: 1, duration: .42, ease: "power2.out", overwrite: "auto", clearProps: "transform,opacity,visibility" });
    }
  };

  const reported = navigator.userAgentData?.platform || navigator.platform || "";
  const ua = navigator.userAgent || "";
  const touchMac = navigator.maxTouchPoints > 1 && (/mac/i.test(reported) || /ipad|iphone|ipod/i.test(ua));
  const platform = /windows|win32|win64/i.test(reported + ua) ? "windows" : !touchMac && /macos|macintosh|macintel|mac os x/i.test(reported + ua) ? "macos" : "windows";
  platformButtons.forEach(button => button.addEventListener("click", () => setPlatform(button.dataset.platformButton)));
  setPlatform(platform, false);

  // Harden download link resolution and display the live stable release version from /download/stable/latest.json.
  const isSafeReleaseDownload = (url, extPattern) =>
    typeof url === "string" &&
    /^https:\/\/github\.com\/Loxonl\/vPaste-desktop\/releases\/download\//.test(url) &&
    extPattern.test(url);

  const resolveMacDownloadUrl = (platforms = {}, downloads = {}) => {
    const explicitCandidates = [
      downloads?.macos,
      downloads?.darwin,
      platforms["darwin-universal"]?.url,
      platforms["darwin-dmg"]?.url,
    ];
    for (const candidate of explicitCandidates) {
      if (isSafeReleaseDownload(candidate, /\.dmg$/i)) return candidate;
    }
    const archiveUrl = platforms["darwin-aarch64"]?.url || platforms["darwin-x86_64"]?.url || "";
    const derived = /_macos_(aarch64|x86_64)\.app\.tar\.gz$/.test(archiveUrl)
      ? archiveUrl.replace(/_macos_(aarch64|x86_64)\.app\.tar\.gz$/, "_macos_universal.dmg")
      : null;
    return isSafeReleaseDownload(derived, /\.dmg$/i) ? derived : null;
  };

  const downloadPlatform = /windows|win32|win64/i.test(reported + ua) ? "windows" : !touchMac && /macos|macintosh|macintel|mac os x/i.test(reported + ua) ? "macos" : null;
  const downloadLinks = [...document.querySelectorAll("[data-download]")];
  const versionNodes = [...document.querySelectorAll("[data-release-version]")];
  if (downloadLinks.length || versionNodes.length) {
    fetch("/download/stable/latest.json", { cache: "no-cache" })
      .then(response => response.ok ? response.json() : Promise.reject(new Error(`HTTP ${response.status}`)))
      .then(({ version, platforms = {}, downloads = {} }) => {
        if (typeof version === "string" && /^[0-9]+\.[0-9]+\.[0-9]+(?:-[0-9A-Za-z.-]+)?$/.test(version.trim())) {
          const formatted = `v${version.trim().replace(/^v/i, "")}`;
          versionNodes.forEach(node => { node.textContent = formatted; });
          root.dataset.releaseVersion = formatted;
        }
        const winUrl = isSafeReleaseDownload(downloads?.windows || platforms["windows-x86_64"]?.url, /\.exe$/i)
          ? (downloads?.windows || platforms["windows-x86_64"]?.url)
          : null;
        const macUrl = resolveMacDownloadUrl(platforms, downloads);
        downloadLinks.forEach(link => {
          const targetPlatform = link.dataset.download || downloadPlatform;
          if (!targetPlatform) return;
          const [label, url] = targetPlatform === "windows"
            ? ["action.downloadWindows", winUrl]
            : ["action.downloadMac", macUrl];
          if (!url) {
            link.href = RELEASES_FALLBACK_URL;
            link.setAttribute("target", "_blank");
            return;
          }
          link.href = url;
          link.removeAttribute("target");
          link.querySelector("[data-i18n]").setAttribute("data-i18n", label);
          translate(link);
        });
      })
      .catch(() => { /* Keep the Releases page link and default version placeholder. */ });
  }

  // Lightweight requirements / fallback / FAQ modal dialog.
  const compatDialog = document.getElementById("compat-dialog");
  const openCompatDialog = () => {
    if (!compatDialog) return;
    root.dataset.dialogOpen = "true";
    if (typeof compatDialog.showModal === "function") {
      if (!compatDialog.open) compatDialog.showModal();
    } else {
      compatDialog.setAttribute("open", "");
    }
  };
  const closeCompatDialog = () => {
    if (!compatDialog) return;
    if (typeof compatDialog.close === "function" && compatDialog.open) compatDialog.close();
    else compatDialog.removeAttribute("open");
    delete root.dataset.dialogOpen;
  };
  if (compatDialog) {
    document.querySelectorAll("[data-open-compat]").forEach(button => button.addEventListener("click", openCompatDialog));
    compatDialog.querySelectorAll("[data-close-compat]").forEach(button => button.addEventListener("click", closeCompatDialog));
    compatDialog.addEventListener("click", event => { if (event.target === compatDialog) closeCompatDialog(); });
    compatDialog.addEventListener("close", () => { delete root.dataset.dialogOpen; });
  }

  const readingDesktop = document.querySelector("[data-platform-desktop]");
  const desktopObserver = new ResizeObserver(entries => {
    entries.forEach(({ target }) => target.style.setProperty("--reading-scale", target.clientWidth / 1120));
  });
  desktopObserver.observe(readingDesktop);
  desktopObserver.observe(document.querySelector(".closing-product"));
  const artworkObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting || document.body.classList.contains("story-motion")) return;
    entry.target.querySelectorAll("[data-artwork-src]").forEach(image => { image.src = image.dataset.artworkSrc; });
    artworkObserver.unobserve(entry.target);
  }), { rootMargin: "200px" });
  artworkObserver.observe(readingDesktop);

  // Desktop captures load on scene entry; reading-mode captures load near the viewport.
  const imageObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting && !document.body.classList.contains("story-motion")) {
      loadProductImages(entry.target);
      loadCompareImages(entry.target);
    }
  }), { rootMargin: "250px" });
  document.querySelectorAll(".settings-sheet, .feature-art:has([data-product-image]), .local-pipeline").forEach(element => imageObserver.observe(element));
  document.querySelectorAll("[data-feature-jump]").forEach(button => button.addEventListener("click", () => {
    if (!document.body.classList.contains("story-motion")) {
      document.getElementById(button.getAttribute("aria-controls")).scrollIntoView({ behavior: "auto", block: "center" });
    }
  }));
  window.vpasteSite = {
    translate,
    loadProductImages,
    loadCompareImages,
    productSource,
    resolveProductSource,
    resolveMacDownloadUrl,
    setPlatform,
    setExperienceMode,
    openCompatDialog,
    closeCompatDialog,
  };
  root.dataset.enhanced = "true";
})();
