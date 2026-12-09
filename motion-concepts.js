(() => {
  "use strict";
  // Do not lock scrolling if one of the enhancement scripts could not be loaded.
  if (!window.vpasteSite || !window.vpasteIcon || !window.createBackgroundStudy || !window.createProductDemos || !window.createLocalHistoryLoop || !window.createRecallLoop) return;
  document.documentElement.dataset.concept = "a";
  const icon = window.vpasteIcon;
  const story = document.querySelector(".continuous-story");
  const app = story.querySelector(".story-product");
  const desktop = story.querySelector("[data-platform-desktop]");
  const platforms = story.querySelector(".platform-switch");
  const sectionIds = ["top", "experience", "use-cases", "formats", "workflow", "privacy", "open-source"];
  const formats = ["text", "image", "link", "file", "color"];
  const features = ["history", "snippets", "organize", "search", "preview", "queue", "drag"];
  const tr = (key, tag = "span", cls = "") => `<${tag} class="${cls}" data-i18n="${key}"></${tag}>`;
  const backgroundStudy = window.createBackgroundStudy();
  const loadArtwork = (image, lazy = false) => {
    if (!image || image.hasAttribute("src")) return;
    image.loading = lazy ? "lazy" : "eager";
    image.src = image.dataset.artworkSrc;
  };
  const prepareArtwork = (chapter) => {
    if (chapter === 4) window.vpasteSite.loadProductImages(story.querySelector(".settings-sheet"));
    if (chapter === 1) loadArtwork(desktop.querySelector(`.desktop-platform--${document.documentElement.dataset.platform} img`));
  };
  platforms.addEventListener("click", () => {
    if (Number(story.dataset.chapter) === 1) prepareArtwork(1);
  });

  const labels = () => {
    const zh = document.documentElement.dataset.language === "zh";
    const chapterNames = ["hero.kicker", "shortcut.title", "usecases.title", "formats.title", "workflow.title", "privacy.title", "source.title"];
    story.querySelectorAll("[data-chapter-link]").forEach((link, i) => {
      const label = story.querySelector(`[data-i18n="${chapterNames[i]}"]`).textContent;
      link.setAttribute("aria-label", label);
      link.title = label;
    });
    story.querySelector(".format-select").setAttribute("aria-label", zh ? "内容格式" : "Content formats");
    story.querySelector(".feature-select").setAttribute("aria-label", zh ? "功能演示" : "Feature demonstrations");
    for (const [selector, text] of [["[data-story-prev]", zh ? "上一幕" : "Previous scene"], ["[data-story-next]", zh ? "下一幕" : "Next scene"]]) {
      const control = story.querySelector(selector);
      control.setAttribute("aria-label", text);
      control.title = text;
    }
  };
  labels();
  document.addEventListener("vpaste:language", labels);
  let jumpTo = null;
  const featureStart = 2.3;
  const featureStep = .34;
  const formatStart = 5.08;
  const chapterTimes = [0, 1.3, featureStart, formatStart + .26, 8.75, 10, 11.3];
  const duration = 11.3;
  document.addEventListener("click", (event) => {
    const formatButton = event.target.closest("[data-format-jump]");
    if (formatButton && jumpTo) jumpTo(formatStart + .26 + Number(formatButton.dataset.formatJump) * .5);
    const featureButton = event.target.closest("[data-feature-jump]");
    if (featureButton) {
      const index = Number(featureButton.dataset.featureJump);
      if (jumpTo) jumpTo(featureStart + index * featureStep);
    }
    const anchor = event.target.closest('a[href^="#"]');
    if (!anchor || !jumpTo) return;
    const index = sectionIds.indexOf(anchor.hash.slice(1));
    if (index < 0) return;
    event.preventDefault();
    if (jumpTo(chapterTimes[index])) history.replaceState(null, "", location.pathname + location.search + anchor.hash);
  });

  // Without animation support, this new document is still complete and readable.
  if (!window.gsap || new URLSearchParams(location.search).get("view") === "read") {
    return;
  }
  const { gsap } = window;
  const media = gsap.matchMedia();
  media.add("(min-width: 1100px) and (min-height: 720px) and (prefers-reduced-motion: no-preference)", () => {
    document.body.classList.add("story-motion");
    document.documentElement.classList.add("story-paged");
    scrollTo({ top: 0, behavior: "instant" });
    const world = story.querySelector(".story-world");
    const actor = story.querySelector(".app-actor");
    const heroAmbient = story.querySelector(".hero-ambient-stage");
    const content = actor.querySelector(".app-content");
    const board = story.querySelector(".desktop-holder");
    const sheet = story.querySelector(".settings-sheet");
    const dataVisual = story.querySelector(".data-visual");
    const panels = [...story.querySelectorAll(".chapter-copy")];
    const cards = [...app.querySelectorAll(".vp-clip-card")];
    const notes = story.querySelector(".format-notes-track");
    const gallery = story.querySelector(".feature-gallery");
    const featureTrack = gallery.querySelector(".feature-track");
    world.append(sheet);
    const demos = window.createProductDemos({ actor, app, icon, tr, translate: window.vpasteSite.translate });
    const gear = app.querySelector('[data-product-control="settings"]');
    const rotation = 3.5;
    const poses = [
      { x: 132, y: 430, scale: 1.05, rotation: 0 },
      { x: 575, y: 449.98, scale: 765 / 1120, rotation: 0 },
      { x: 440, y: 430, scale: .8, rotation: 0 },
      { x: 155, y: 160, scale: .84, rotation: 0 },
      { x: 680, y: 645, scale: .56, rotation: 0 },
      { x: 95, y: 210, scale: .67, rotation: 0 },
      { x: 171, y: 245, scale: .98, rotation: 0 },
    ];
    const layoutWorld = () => {
      const scale = Math.min(story.clientWidth / 1440, (innerHeight - 140) / 820);
      world.style.setProperty("--world-scale", scale);
      world.style.setProperty("--world-top", Math.max(0, (innerHeight - 140 - 820 * scale) / 2) + "px");
    };
    layoutWorld();
    const timeline = gsap.timeline({ paused: true, defaults: { ease: "sine.inOut" } });
    gsap.set(actor, { ...poses[0], transformOrigin: "0 0" });
    if (heroAmbient) gsap.set(heroAmbient, { x: 0, y: 0, scale: 1, autoAlpha: 1, transformOrigin: "50% 50%" });
    gsap.set(board, { x: 507.5, y: 87.32, scale: 0, transformOrigin: "50% 80%" });
    const settingsOrigin = {
      x: poses[4].x + (gear.offsetLeft + gear.offsetWidth / 2) * poses[4].scale - 610,
      y: poses[4].y + (gear.offsetTop + gear.offsetHeight / 2) * poses[4].scale - 610 * 1080 / 1230,
    };
    gsap.set(sheet, { ...settingsOrigin, scale: 0, transformOrigin: "100% 100%" });
    gsap.set(dataVisual, { y: 35, scale: .94, transformOrigin: "50% 50%" });
    gsap.set(panels.slice(1), { xPercent: 110 });
    gsap.set(cards, { transformOrigin: "50% 50%" });
    const transition = (index, at, travel = .7) => {
      timeline.to(actor, { ...poses[index], duration: travel }, at);
      timeline.to(panels[index - 1], { xPercent: -110, duration: travel }, at);
      timeline.to(panels[index], { xPercent: 0, yPercent: 0, duration: travel }, at);
    };
    timeline.addLabel("whole-app", 0);
    transition(1, .55);
    if (heroAmbient) timeline.to(heroAmbient, { x: -160, scale: .96, autoAlpha: 0, duration: .52 }, .55);
    timeline.to(board, { scale: .85, duration: .7 }, .55).addLabel("desktop", 1.3);
    transition(2, 1.55);
    timeline.to(board, { y: -650, rotation: -6, duration: .7 }, 1.55).addLabel("history", featureStart);
    features.forEach((key, index) => {
      const at = featureStart + index * featureStep;
      if (index) timeline.to(featureTrack, { x: -index * 840, duration: .26 }, at - .28);
      if (index === 4) timeline.to(actor, { x: 450, y: 620, scale: .65, duration: .28 }, at - .3);
      if (index === 5) timeline.to(actor, { x: 450, y: 600, scale: .78, duration: .28 }, at - .3);
      timeline.addLabel("feature-" + key, at);
    });
    transition(3, 4.55);
    timeline.addLabel("formats", formatStart + .26);
    formats.forEach((type, index) => {
      const card = cards[index];
      const at = formatStart + index * .5;
      // Translate the ORIGINAL card out of its slot. No clone or cross-fade is used.
      const pose = poses[3];
      const target = { x: 830, y: 470 };
      const x = (target.x - pose.x) / pose.scale - card.offsetLeft;
      const y = (target.y - pose.y) / pose.scale - card.offsetTop;
      timeline.set(card, { zIndex: 12 }, at);
      timeline.to(card, { x, y, scale: 1.3, rotation: -rotation, duration: .2 }, at);
      timeline.to(card, { x: 0, y: 0, scale: 1, rotation: 0, duration: .2 }, at + .33);
      timeline.set(card, { zIndex: 0 }, at + .53);
      if (index) timeline.to(notes, { y: -index * 300, duration: .19 }, at);
      timeline.addLabel("format-" + formats[index], at + .26);
    });
    transition(4, 7.65, .5);
    timeline.to(gear, { scale: 1.25, color: "#2670c5", duration: .14 }, 8.15);
    timeline.to(gear, { scale: 1, color: "#65757a", duration: .16 }, 8.29);
    timeline.to(sheet, { scale: 1, duration: .43 }, 8.29).addLabel("settings", 8.75);
    transition(5, 9.2);
    timeline.to(sheet, { scale: 0, duration: .5 }, 9.2);
    timeline.to(dataVisual, { y: 0, scale: 1, duration: .7 }, 9.2);
    timeline.addLabel("local", 10);
    transition(6, 10.5);
    timeline.addLabel("closing", 11.3);
    timeline.to(story.querySelector(".world-lines"), { x: -1050, duration, ease: "none" }, 0);
    timeline.to({}, { duration: .01 }, duration - .01);
    let active = -1;
    const updateState = () => {
      const time = timeline.time();
      let next = 0;
      [ .96, 1.96, 4.96, 8.05, 9.61, 10.91 ].forEach((threshold) => { if (time >= threshold) next++; });
      story.dataset.chapter = String(next);
      if (active !== next) {
        active = next;
        prepareArtwork(next);
        panels.forEach((panel, i) => { panel.inert = i !== next; panel.setAttribute("aria-hidden", String(i !== next)); });
        sheet.inert = next !== 4;
        sheet.setAttribute("aria-hidden", String(next !== 4));
        story.querySelectorAll("[data-chapter-link]").forEach((link, i) => {
          if (i === next) link.setAttribute("aria-current", "step"); else link.removeAttribute("aria-current");
        });
      }
      const selected = Math.max(0, Math.min(4, Math.floor((time - formatStart) / .5)));
      story.querySelectorAll("[data-format-jump]").forEach((button, i) => button.setAttribute("aria-pressed", String(i === selected)));
      const feature = Math.max(0, Math.min(6, Math.floor((time - featureStart + .08) / featureStep)));
      gallery.inert = next !== 2;
      gallery.setAttribute("aria-hidden", String(next !== 2));
      story.querySelectorAll("[data-feature-jump]").forEach((button, i) => button.setAttribute("aria-pressed", String(i === feature)));
      gallery.querySelectorAll(".feature-example").forEach((example, i) => example.setAttribute("aria-hidden", String(next !== 2 || i !== feature)));
      document.querySelector(".scroll-progress span").style.transform = `scaleX(${time / duration})`;
    };
    timeline.eventCallback("onUpdate", updateState);
    // Wheel movement expresses intent. A paused timeline only rests at complete scenes.
    const stops = [0, 1.3, ...features.map((_, i) => featureStart + i * featureStep),
      ...formats.map((_, i) => formatStart + .26 + i * .5), 8.75, 10, 11.3];
    const detailGroups = [[2, 8], [9, 13]];
    const detailGroup = index => detailGroups.find(([first, last]) => index >= first && index <= last);
    let step = 0;
    let transitionTween = null;
    let transitionGroup = null;
    let intro = null;
    const finishIntro = () => {
      if (!intro) return;
      intro.kill();
      intro = null;
      gsap.set(content, { clearProps: "transform" });
      gsap.set(actor, { clearProps: "clipPath" });
    };
    let lastWheel = 0;
    let accumulated = 0;
    let gestureConsumed = false;
    let wheelDirection = 0;
    let lastWheelDelta = 0;
    let repeatedNotches = 0;
    let wheelDetailGroup = null;
    const previous = story.querySelector("[data-story-prev]");
    const next = story.querySelector("[data-story-next]");
    const pauseButton = story.querySelector("[data-demo-pause]");
    let localLoop = null;
    let recallLoop = null;
    let paused = false;
    const pauseLoops = () => {
      demos.pause(paused || document.hidden);
      localLoop?.pause(paused || document.hidden);
      recallLoop?.pause(paused || document.hidden);
      pauseButton.querySelector("span").dataset.i18n = paused ? "demo.resume" : "demo.pause";
      window.vpasteSite.translate(pauseButton);
      pauseButton.setAttribute("aria-pressed", String(paused));
    };
    const stopLoops = () => { demos.stop(); localLoop?.stop(); localLoop = null; recallLoop?.stop(); recallLoop = null; pauseButton.hidden = true; delete story.dataset.demo; };
    const startLoops = () => {
      if (step === 1) recallLoop = window.createRecallLoop({ actor, desktop });
      if (step >= 2 && step <= 8) { demos.enter(step - 2); story.dataset.demo = String(step - 2); }
      if (step === 15) localLoop = window.createLocalHistoryLoop({ root: dataVisual, actor, cards });
      pauseButton.hidden = step !== 1 && !(step >= 2 && step <= 8) && step !== 15;
      pauseLoops();
    };
    const togglePause = () => { paused = !paused; pauseLoops(); };
    const announce = () => {
      previous.disabled = step === 0;
      next.disabled = step === stops.length - 1;
      story.dataset.step = String(step);
      story.dataset.transitioning = String(!!transitionTween);
      const chapter = Number(story.dataset.chapter);
      const detail = chapter === 2 ? story.querySelectorAll(".feature-example h3")[step - 2]?.textContent : chapter === 3 ? story.querySelectorAll("[data-format-note] h3")[step - 9]?.textContent : null;
      story.querySelector(".story-status").textContent = detail || panels[chapter].querySelector("h1, h2").textContent;
    };
    const go = (index, fast = false) => {
      index = Math.max(0, Math.min(stops.length - 1, index));
      const group = detailGroup(step);
      const sameChapter = !!group && group === detailGroup(index);
      if (index === step || (transitionTween && !(fast && sameChapter && transitionGroup === group))) return false;
      transitionTween?.kill();
      finishIntro();
      stopLoops();
      const travel = sameChapter ? (fast ? .45 : .85) : 1.35;
      transitionGroup = sameChapter ? group : null;
      const directJump = Math.abs(index - step) > 1 && !sameChapter;
      const previousChapter = Number(story.dataset.chapter);
      const targetChapter = chapterTimes.reduce((chapter, time, i) => time <= stops[index] ? i : chapter, 0);
      backgroundStudy?.go({ progress: stops[index] / duration, chapter: targetChapter, duration: travel });
      step = index;
      prepareArtwork(targetChapter);
      story.dataset.transitioning = "true";
      const complete = () => { transitionTween = null; transitionGroup = null; startLoops(); announce(); };
      if (directJump) {
        // Navigation links travel straight to their scene, without fast-forwarding intervening chapters.
        const elements = [actor, panels[previousChapter], panels[targetChapter], ...cards, story.querySelector(".world-lines")];
        for (const [chapter, element] of [[1, board], [4, sheet], [5, dataVisual]]) {
          if (chapter === previousChapter || chapter === targetChapter) elements.push(element);
        }
        const readPose = element => Object.fromEntries(["x", "y", "xPercent", "yPercent", "scaleX", "scaleY", "rotation"].map(key => [key, gsap.getProperty(element, key)]));
        const before = elements.map(readPose);
        const ambientBefore = heroAmbient ? { x: gsap.getProperty(heroAmbient, "x"), scale: gsap.getProperty(heroAmbient, "scale"), autoAlpha: gsap.getProperty(heroAmbient, "opacity") } : null;
        timeline.time(stops[step]);
        const after = elements.map(readPose);
        const ambientAfter = heroAmbient ? { x: gsap.getProperty(heroAmbient, "x"), scale: gsap.getProperty(heroAmbient, "scale"), autoAlpha: gsap.getProperty(heroAmbient, "opacity") } : null;
        transitionTween = gsap.timeline({ defaults: { duration: 1.35, ease: "sine.inOut" }, onComplete: complete });
        elements.forEach((element, i) => transitionTween.fromTo(element, before[i], after[i], 0));
        if (heroAmbient && (previousChapter === 0 || targetChapter === 0)) {
          transitionTween.fromTo(heroAmbient, ambientBefore, ambientAfter, 0);
        }
        return true;
      }
      transitionTween = timeline.tweenTo(stops[step], {
        duration: travel, ease: "none",
        onComplete: complete,
      });
      return true;
    };
    jumpTo = (time) => go(stops.reduce((best, value, i) => Math.abs(value - time) < Math.abs(stops[best] - time) ? i : best, 0));
    const wheel = (event) => {
      // Read the unit first: some browsers use it to choose compatible delta values.
      const mode = event.deltaMode;
      const deltaY = event.deltaY;
      if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(deltaY) || !deltaY) return;
      event.preventDefault();
      const now = performance.now();
      const gap = now - lastWheel;
      const direction = Math.sign(deltaY);
      const reversing = direction !== wheelDirection;
      const delta = deltaY * (mode === 1 ? 16 : mode === 2 ? innerHeight : 1);
      const magnitude = Math.abs(delta);
      // Slow mouse notches can add up without treating a momentum tail as a new gesture.
      if (gap > 1000 || reversing) accumulated = 0;
      if (gap > 180 || reversing) {
        if (gestureConsumed && wheelDetailGroup) accumulated = 0;
        gestureConsumed = false;
        repeatedNotches = 0;
        const group = detailGroup(step);
        // Latch the group for this gesture so momentum cannot spill into another chapter.
        wheelDetailGroup = mode !== 2 && group && step + direction >= group[0] && step + direction <= group[1] &&
          (!transitionTween || transitionGroup === group) ? group : null;
      }
      const regularNotch = mode !== 0 || (gap >= 50 && magnitude >= lastWheelDelta);
      if (regularNotch) repeatedNotches += 1;
      else if (gap < 50) repeatedNotches = 0;
      lastWheel = now;
      wheelDirection = direction;
      lastWheelDelta = magnitude;
      if (!wheelDetailGroup && !transitionTween && regularNotch && repeatedNotches >= 3) {
        const group = detailGroup(step);
        if (group && step + direction >= group[0] && step + direction <= group[1]) wheelDetailGroup = group;
      }
      if (wheelDetailGroup && detailGroup(step) === wheelDetailGroup) {
        accumulated += delta;
        const distance = Math.abs(accumulated);
        if (distance < (gestureConsumed ? 160 : 55)) return;
        const count = gestureConsumed ? Math.floor(distance / 160) : 1 + Math.floor(Math.max(0, distance - 100) / 160);
        const from = transitionTween && direction * (stops[step] - timeline.time()) < 0 ? stops.reduce((best, time, i) =>
          Math.abs(time - timeline.time()) < Math.abs(stops[best] - timeline.time()) ? i : best, 0) : step;
        const target = Math.max(wheelDetailGroup[0], Math.min(wheelDetailGroup[1], from + direction * count));
        if (target === step) { accumulated = 0; gestureConsumed = true; return; }
        if (go(target, gestureConsumed || count > 1 || !!transitionTween)) {
          const used = gestureConsumed ? count * 160 : 100 + (count - 1) * 160;
          accumulated = target === wheelDetailGroup[0] || target === wheelDetailGroup[1] ? 0 : direction * Math.max(0, distance - used);
          gestureConsumed = true;
        }
        return;
      }
      // Spaced, renewed impulses can continue after a scene; dense or decaying inertia cannot.
      if (transitionTween || (gestureConsumed && (!regularNotch || repeatedNotches < 3))) return;
      accumulated += delta;
      if (Math.abs(accumulated) >= 55) {
        gestureConsumed = true;
        accumulated = 0;
        go(step + direction);
      }
    };
    const keyboard = (event) => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.repeat ||
          event.target.closest("input, textarea, select, [contenteditable=true]") ||
          (event.code === "Space" && event.target.closest("a, button"))) return;
      let index;
      if (event.code === "Space" && step === 6 && !transitionTween) {
        event.preventDefault();
        demos.replayPreview();
        pauseLoops();
        return;
      }
      if (["ArrowDown", "PageDown"].includes(event.key) || (event.code === "Space" && !event.shiftKey)) index = step + 1;
      if (["ArrowUp", "PageUp"].includes(event.key) || (event.code === "Space" && event.shiftKey)) index = step - 1;
      if (event.key === "Home") index = 0;
      if (event.key === "End") index = stops.length - 1;
      if (index === undefined) return;
      event.preventDefault();
      if (!transitionTween) go(index);
    };
    let touchY = null;
    const touchStart = event => { touchY = event.touches.length === 1 ? event.touches[0].clientY : null; };
    const touchEnd = event => {
      if (touchY === null || transitionTween) return;
      const distance = touchY - event.changedTouches[0].clientY;
      touchY = null;
      if (Math.abs(distance) > 55) go(step + Math.sign(distance));
    };
    const back = () => go(step - 1);
    const forward = () => go(step + 1);
    const refreshLanguage = () => {
      announce();
      if (!transitionTween) { stopLoops(); startLoops(); }
    };
    const refreshPlatform = () => {
      if (step === 1 && !transitionTween) { stopLoops(); startLoops(); }
    };
    previous.addEventListener("click", back);
    next.addEventListener("click", forward);
    pauseButton.addEventListener("click", togglePause);
    document.addEventListener("visibilitychange", pauseLoops);
    window.addEventListener("wheel", wheel, { passive: false });
    document.addEventListener("keydown", keyboard);
    story.addEventListener("touchstart", touchStart, { passive: true });
    story.addEventListener("touchend", touchEnd, { passive: true });
    window.addEventListener("resize", layoutWorld);
    document.addEventListener("vpaste:language", refreshLanguage);
    document.addEventListener("vpaste:platform", refreshPlatform);
    const initialChapter = sectionIds.indexOf(location.hash.slice(1));
    if (initialChapter > 0) {
      step = stops.indexOf(chapterTimes[initialChapter]);
      timeline.time(stops[step]);
    }
    updateState();
    backgroundStudy?.go({ progress: timeline.time() / duration, chapter: Number(story.dataset.chapter) });
    startLoops();
    announce();
    if (step === 0) {
      // Reveal from the window's bottom edge, without moving its final layout position.
      gsap.set(actor, { clipPath: "inset(-12px -12px 0 -12px)" });
      gsap.set(content, { y: 286 });
      intro = gsap.timeline({ onComplete: finishIntro });
      intro.to(content, { y: 0, duration: .85, ease: "power3.out" }, .15);
    }
    return () => {
      jumpTo = null;
      backgroundStudy?.settle();
      finishIntro();
      transitionTween?.kill();
      stopLoops();
      demos.destroy();
      window.removeEventListener("wheel", wheel);
      document.removeEventListener("keydown", keyboard);
      story.removeEventListener("touchstart", touchStart);
      story.removeEventListener("touchend", touchEnd);
      window.removeEventListener("resize", layoutWorld);
      document.removeEventListener("vpaste:language", refreshLanguage);
      document.removeEventListener("vpaste:platform", refreshPlatform);
      previous.removeEventListener("click", back);
      next.removeEventListener("click", forward);
      pauseButton.removeEventListener("click", togglePause);
      document.removeEventListener("visibilitychange", pauseLoops);
      document.documentElement.classList.remove("story-paged");
      delete story.dataset.step;
      delete story.dataset.transitioning;
      panels.forEach((panel) => { panel.inert = false; panel.removeAttribute("aria-hidden"); });
      panels[4].querySelector(".chapter-heading").after(sheet);
      sheet.inert = false;
      sheet.removeAttribute("aria-hidden");
      gallery.inert = false;
      gallery.removeAttribute("aria-hidden");
      gallery.querySelectorAll(".feature-example").forEach(example => example.removeAttribute("aria-hidden"));
      story.querySelectorAll("[data-feature-jump], [data-format-jump]").forEach(button => button.removeAttribute("aria-pressed"));
      document.body.classList.remove("story-motion");
      if (heroAmbient) gsap.set(heroAmbient, { clearProps: "all" });
      document.querySelector(".scroll-progress span").style.removeProperty("transform");
    };
  });
})();
