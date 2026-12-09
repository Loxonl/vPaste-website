/* Product interactions act on the existing window; only previews and receiving apps are separate. */
// One press/release treatment for all keyboard demonstrations. Results follow the press.
const pressDemoKey = (timeline, key, at) => {
  timeline.to(key, { y: 3, backgroundColor: "#075be8", color: "#ffffff", boxShadow: "0 0 0 #075be8", duration: .1 }, at)
    .to(key, { y: 0, backgroundColor: "#ffffff", color: "#075be8", boxShadow: "0 3px 0 #c1d7f9", duration: .2 }, at + .16);
};

window.createRecallLoop = ({ actor, desktop }) => {
  let loop;
  const context = gsap.context(() => {
    // 使用 overflow: clip 裁切底部滑出，绝不用 clip-path 创建 Backdrop Root 阻断毛玻璃穿透
    gsap.set(actor, { overflow: "clip" });
    const content = actor.querySelector(".app-content");
    const key = desktop.querySelector("kbd");
    loop = gsap.timeline({ repeat: -1, repeatDelay: .35 });
    pressDemoKey(loop, key, .35);
    loop.to(content, { y: 286, duration: .55, ease: "power2.inOut" }, .48);
    pressDemoKey(loop, key, 1.5);
    loop.to(content, { y: 0, duration: .62, ease: "power3.out" }, 1.63);
    loop.to({}, { duration: .4 }, 2.25);
  });
  return { pause: value => loop.paused(value), stop: () => context.revert() };
};

window.createProductDemos = ({ actor, app, icon, tr, translate }) => {
  const cards = [...app.querySelectorAll(".vp-clip-card")];
  const tabs = [...app.querySelectorAll(".vp-app-tab")];
  const bar = app.querySelector(".vp-app-bar");
  const rail = app.querySelector(".vp-card-rail");
  const searchButton = bar.querySelector(".vp-app-icon-button");
  const searchLayout = document.createElement("div");
  searchLayout.className = "demo-search-layout";
  const search = document.createElement("div");
  search.className = "demo-search-field";
  search.setAttribute("aria-hidden", "true");
  search.innerHTML = '<span>vPaste</span><i></i>';
  searchButton.replaceWith(searchLayout);
  searchLayout.append(searchButton, search);
  const continuation = document.createElement("div");
  continuation.className = "history-continuation";
  continuation.innerHTML = `<b aria-hidden="true">···</b>${tr("demo.older")}`;
  app.append(continuation);
  // Public, fictional form data; the independent queue follows the client's list layout.
  const formFields = ["email", "address1", "address2", "postal"];
  const overlays = document.createElement("div");
  overlays.className = "product-overlays";
  overlays.innerHTML = `
    <div class="demo-format-note">${icon("text-cursor-input")}${tr("demo.keepFormat")}<kbd class="demo-key">Shift + Enter</kbd>${tr("demo.plainText")}</div>
    <div class="demo-tab-indicator" aria-hidden="true"></div>
    <div class="demo-keypress"><kbd class="demo-key">Space</kbd>${tr("demo.spacePreview")}</div>
    <div class="demo-search-keys"><kbd class="demo-key">v</kbd>${tr("demo.typeSearch")}</div>
    <div class="demo-preview-window" aria-hidden="true">
      <span class="demo-preview-pin"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6v6l3 3v2H6v-2l3-3Z"/><path d="M8 3h8M12 14v7"/></svg></span>
      <div class="demo-preview-content">
        <div class="demo-preview-image"><div class="demo-preview-image-stage"><img src="/assets/format-stack.webp" width="960" height="640" alt="" loading="lazy" /></div></div>
        <div class="demo-preview-link"><div class="demo-preview-link-stage"><div class="demo-url"><span>https://github.com/Loxonl/vPaste-desktop</span></div><div class="demo-preview-document"><div class="demo-readme"><img src="/assets/vpaste-logo.webp" width="45" height="45" alt="" /><h3>vPaste</h3>${tr("product.textDescription", "p")}<div>Windows / macOS <span>GPL-3.0</span></div><hr />${tr("demo.readme", "p")}</div></div></div></div>
      </div>
    </div>
    <div class="demo-receiver" aria-hidden="true">
      <div class="demo-window-title">${icon("file")}${tr("demo.workNote")}<span>− &nbsp; □ &nbsp; ×</span></div>
      <div class="demo-note"><h3 data-i18n="demo.projectNote"></h3><div class="demo-dropzone">${icon("image")}${tr("demo.dropHere")}<img src="/assets/format-stack-small.webp" alt="" loading="lazy" /></div></div>
    </div>
    <div class="demo-queue-window" aria-hidden="true">
      <div class="demo-queue-header"><span class="demo-queue-close">${icon("x")}</span><div>${tr("usecases.queue", "strong")}<small class="demo-queue-count-pill"><b data-queue-count>0</b> / 100</small></div><span class="demo-queue-tools">${icon("arrow-up-down")}<span class="vp-icon-win">${icon("trash-2")}</span><b class="vp-icon-mac">···</b></span></div>
      <div class="demo-queue-list">${formFields.map(key => `<div class="demo-queue-row"><span class="demo-queue-grip">⠿</span>${icon("file")}<div>${tr("demo.value." + key, "strong")}<small>${tr("demo.queueNext", "span", "demo-queue-next")}${tr("product.text", "span", "demo-queue-type")}</small></div></div>`).join("")}<div class="demo-queue-empty">${icon("check")}${tr("demo.queueEmpty")}</div></div>
      <div class="demo-queue-workflow" data-phase="copy"><kbd class="demo-key"><span data-platform-modifier>Ctrl</span> + <b>C</b></kbd>${tr("demo.queueCopy", "span", "demo-copy-label")}${tr("demo.queuePaste", "span", "demo-paste-label")}</div>
    </div>
    <div class="demo-form" aria-hidden="true"><div class="demo-window-title">${icon("file")}${tr("demo.formTitle")}<span>− &nbsp; □ &nbsp; ×</span></div><div class="demo-form-fields">${formFields.map(key => `<div class="demo-form-field">${tr("demo." + key, "small")}<div>${tr("demo.value." + key, "span", "demo-form-value")}<i></i></div></div>`).join("")}</div></div>
    <img class="demo-drag-ghost" src="/assets/format-stack-small.webp" alt="" loading="lazy" />
    <span class="demo-pointer" aria-hidden="true">${icon("mouse-pointer-2")}</span>`;
  actor.append(overlays);
  translate(actor);
  let context = null;
  let loop = null;
  let active = -1;
  const restore = () => {
    context?.revert();
    context = null;
    loop = null;
    active = -1;
    delete actor.dataset.demo;
    delete actor.dataset.demoTab;
    tabs.forEach(tab => tab.classList.remove("demo-tab-active"));
    cards.forEach(card => card.classList.remove("demo-selected"));
  };
  const enter = index => {
    restore();
    active = index;
    actor.dataset.demo = ["history", "formatting", "categories", "search", "preview", "queue", "drag"][index];
    const gsap = window.gsap;
    context = gsap.context(() => {
      const pointer = overlays.querySelector(".demo-pointer");
      const popup = overlays.querySelector(".demo-preview-window");
      const key = overlays.querySelector(".demo-keypress kbd");
      const receiver = overlays.querySelector(".demo-receiver");
      const select = selected => cards.forEach((card, i) => card.classList.toggle("demo-selected", i === selected));
      loop = gsap.timeline({ repeat: -1, repeatDelay: .7, defaults: { ease: "sine.inOut" } });
      if (index === 0) {
        loop.to(rail, { x: -45, duration: 2.2 }, .6).to(rail, { x: 0, duration: 2.2 }, 4.2);
      } else if (index === 1) {
        cards.forEach((card, i) => {
          const at = .2 + i * .16;
          loop.to(card, { y: -14, scale: 1.035, duration: .32 }, at)
            .to(card, { y: 0, scale: 1, duration: .38 }, at + .32);
        });
      } else if (index === 2) {
        const indicator = overlays.querySelector(".demo-tab-indicator");
        gsap.set(indicator, { x: tabs[0].offsetLeft + 10, scaleX: tabs[0].offsetWidth - 20, transformOrigin: "0 50%" });
        // These are the real type tabs and original records, not a second filter mockup.
        gsap.set(pointer, { x: tabs[0].offsetLeft + 15, y: 65 });
        [[1, [0, 2]], [2, [0, 5]], [3, [1]], [7, [1, 2, 5]]].forEach(([tabIndex, visible], phase) => {
          const at = phase * 2.9;
          const tab = tabs[tabIndex];
          loop.to(pointer, { x: tab.offsetLeft + tab.offsetWidth / 2, y: 28, scale: 1, duration: .55 }, at);
          loop.to(pointer, { scale: .8, duration: .12 }, at + .6).to(pointer, { scale: 1, duration: .18 }, at + .78);
          loop.call(() => { actor.dataset.demoTab = String(tabIndex); tabs.forEach((item, i) => item.classList.toggle("demo-tab-active", i === tabIndex)); }, [], at + .72);
          loop.to(indicator, { x: tab.offsetLeft + 10, scaleX: tab.offsetWidth - 20, duration: .3 }, at + .72);
          cards.forEach((card, i) => {
            const order = visible.indexOf(i);
            loop.to(card, { x: order < 0 ? 0 : 16 + order * 182 - card.offsetLeft, y: order < 0 ? 14 : 0, opacity: order < 0 ? 0 : 1, duration: .5 }, at + .8);
          });
        });
        loop.to({}, { duration: 1.5 }).to(pointer, { autoAlpha: 0, duration: .25 });
      } else if (index === 3) {
        select(0);
        const typed = search.querySelector("span");
        const typingKey = overlays.querySelector(".demo-search-keys kbd");
        // Clipboard.module.css: reserve 316px, keep the 276px input 7px after the button.
        gsap.set(search, { autoAlpha: 0 });
        gsap.set(typed, { textContent: "" });
        gsap.set(pointer, { x: 85, y: 80 });
        loop.to(pointer, { x: 42, y: 26, duration: .5 }, .1);
        loop.to(pointer, { scale: .8, duration: .12 }, .6).to(pointer, { scale: 1, autoAlpha: 0, duration: .2 }, .8);
        loop.to(searchLayout, { width: 316, duration: .28 }, .75);
        loop.to(search, { autoAlpha: 1, duration: .28 }, .78);
        [..."vPaste"].forEach((letter, i) => {
          const at = 1.25 + i * .38;
          loop.set(typingKey, { textContent: letter }, at);
          pressDemoKey(loop, typingKey, at);
          loop.set(typed, { textContent: "vPaste".slice(0, i + 1) }, at + .1);
        });
        cards.forEach((card, i) => {
          const order = [0, 2, 5].indexOf(i);
          loop.to(card, { x: order < 0 ? 0 : 16 + order * 182 - card.offsetLeft, opacity: order < 0 ? 0 : 1, y: order < 0 ? 14 : 0, duration: .65 }, 3.6);
        });
        loop.to({}, { duration: 3.8 }).set(typed, { textContent: "" });
        loop.to(cards, { x: 0, y: 0, opacity: 1, duration: .6 });
      } else if (index === 4) {
        const image = overlays.querySelector(".demo-preview-image");
        const link = overlays.querySelector(".demo-preview-link");
        // The native neutral preview fades in without stretching its content or a fake title bar.
        gsap.set(popup, { autoAlpha: 0 });
        [[1, image, link], [2, link, image]].forEach(([selected, show, hide], phase) => {
          const at = phase * 4.4;
          loop.call(() => select(selected), [], at);
          loop.set(show, { display: "block" }, at).set(hide, { display: "none" }, at);
          pressDemoKey(loop, key, at + .5);
          loop.to(popup, { autoAlpha: 1, duration: .4 }, at + .65);
          loop.to(popup, { autoAlpha: 0, duration: .3 }, at + 3.7);
        });
      } else if (index === 5) {
        const rows = [...overlays.querySelectorAll(".demo-queue-row")];
        const fields = [...overlays.querySelectorAll(".demo-form-field")];
        const values = overlays.querySelectorAll(".demo-form-value");
        const count = overlays.querySelector("[data-queue-count]");
        const empty = overlays.querySelector(".demo-queue-empty");
        const workflow = overlays.querySelector(".demo-queue-workflow");
        const pasteKey = workflow.querySelector("kbd");
        pasteKey.querySelector("[data-platform-modifier]").textContent = document.documentElement.dataset.platform === "macos" ? "⌘" : "Ctrl";
        const nextRow = index => rows.forEach((row, i) => row.classList.toggle("is-next", i === index));
        gsap.set(rows, { autoAlpha: 0, y: 12 });
        gsap.set(values, { autoAlpha: 0, y: 5 });
        gsap.set(empty, { autoAlpha: 0 });
        loop.set(rows, { autoAlpha: 0, x: 0, y: 12 }, 0).set(values, { autoAlpha: 0, y: 5 }, 0).set(empty, { autoAlpha: 0 }, 0);
        loop.set(count, { textContent: "0" }, 0).set(pasteKey.querySelector("b"), { textContent: "C" }, 0);
        loop.call(() => { workflow.dataset.phase = "copy"; nextRow(0); fields.forEach(field => field.classList.remove("is-current")); }, [], 0);
        rows.forEach((row, i) => {
          const at = .3 + i * .45;
          pressDemoKey(loop, pasteKey, at);
          loop.to(row, { autoAlpha: 1, y: 0, duration: .3 }, at + .13);
          loop.set(count, { textContent: String(i + 1) }, at + .3);
        });
        loop.set(pasteKey.querySelector("b"), { textContent: "V" }, 2.7);
        loop.call(() => { workflow.dataset.phase = "paste"; }, [], 2.7);
        rows.forEach((row, i) => {
          const at = 3 + i * 1.35;
          loop.call(() => fields.forEach((field, n) => field.classList.toggle("is-current", n === i)), [], at);
          pressDemoKey(loop, pasteKey, at + .1);
          loop.to(values[i], { autoAlpha: 1, y: 0, duration: .4 }, at + .25);
          loop.to(row, { x: 20, autoAlpha: 0, duration: .3 }, at + .4);
          loop.to(rows.slice(i + 1), { y: -(i + 1) * row.offsetHeight, duration: .35 }, at + .55);
          loop.set(count, { textContent: String(rows.length - i - 1) }, at + .65);
          loop.call(() => nextRow(i + 1), [], at + .65);
        });
        loop.to(empty, { autoAlpha: 1, duration: .3 }, 7.9);
        loop.call(() => fields.forEach(field => field.classList.remove("is-current")), [], 8.2);
        loop.to({}, { duration: 1.3 });
      } else if (index === 6) {
        select(1);
        const ghost = overlays.querySelector(".demo-drag-ghost");
        const dropped = overlays.querySelector(".demo-dropzone img");
        gsap.set(ghost, { x: 205, y: 74, autoAlpha: 0 });
        gsap.set(pointer, { x: 265, y: 130 });
        gsap.set(dropped, { autoAlpha: 0, scale: .95 });
        loop.to(pointer, { x: 245, y: 112, duration: .5 }, .2);
        loop.set(ghost, { autoAlpha: .9 }, .75);
        loop.to(pointer, { scale: .8, duration: .12 }, .65);
        loop.to(ghost, { x: 505, y: -205, scale: .8, duration: 1.45 }, .8);
        loop.to(pointer, { x: 560, y: -160, duration: 1.45 }, .8);
        loop.to(receiver.querySelector(".demo-dropzone"), { borderColor: "#2670c5", backgroundColor: "#e9f2fb", duration: .4 }, 1.8);
        loop.to(pointer, { scale: 1, duration: .15 }, 2.25);
        loop.to(ghost, { autoAlpha: 0, duration: .15 }, 2.4);
        loop.to(dropped, { autoAlpha: 1, scale: 1, duration: .4 }, 2.45);
        loop.to(pointer, { x: 805, y: -90, duration: .65 }, 2.6).to({}, { duration: 1.8 });
      }
    }, actor);
    return loop;
  };
  return {
    enter,
    stop: restore,
    pause: paused => loop?.paused(paused),
    replayPreview: () => { if (active === 4) loop?.restart(); },
    destroy: () => { restore(); overlays.remove(); searchLayout.replaceWith(searchButton); continuation.remove(); },
  };
};

window.createLocalHistoryLoop = ({ root, actor, cards }) => {
  let loop;
  const originalPoses = cards.map(card => Object.fromEntries(["x", "y", "scaleX", "scaleY", "opacity", "visibility"].map(key => [key, gsap.getProperty(card, key)])));
  const context = gsap.context(() => {
    const windows = root.querySelector(".local-device--windows .local-device-icon");
    const mac = root.querySelector(".local-device--mac .local-device-icon");
    const bundle = root.querySelector(".migration-bundle");
    const transferAction = root.querySelector(".migration-action");
    const marks = root.querySelectorAll(".local-save-mark");
    const destination = windows.getBoundingClientRect();
    const actorScale = actor.getBoundingClientRect().width / actor.offsetWidth;
    const pipeline = root.querySelector(".local-pipeline");
    const pipelineRect = pipeline.getBoundingClientRect();
    const worldScale = pipelineRect.width / pipeline.offsetWidth;
    const macRect = mac.getBoundingClientRect();
    const bundleStart = (destination.left + destination.width / 2 - pipelineRect.left) / worldScale;
    const bundleEnd = (macRect.left + macRect.width / 2 - pipelineRect.left) / worldScale;
    loop = gsap.timeline({ repeat: -1, repeatDelay: 1, defaults: { ease: "sine.inOut" } });
    gsap.set(bundle, { x: bundleStart, xPercent: -50, autoAlpha: 0 });
    gsap.set(marks, { scale: .6, autoAlpha: 0 });
    loop.set(marks, { scale: .6, autoAlpha: 0 }, 0);
    cards.forEach((card, i) => {
      const rect = card.getBoundingClientRect();
      const x = (destination.left + destination.width / 2 - rect.left - rect.width / 2) / actorScale;
      const y = (destination.top + destination.height / 2 - rect.top - rect.height / 2) / actorScale;
      const at = .3 + i * .2;
      loop.to(card, { x, y, scale: .06, duration: 1, ease: "power2.inOut" }, at);
      loop.to(card, { autoAlpha: 0, duration: .18 }, at + .85);
    });
    loop.to(windows, { scale: 1.1, duration: .35 }, 1.1).to(windows, { scale: 1, duration: .4 }, 2.3);
    loop.to(marks[0], { scale: 1, autoAlpha: 1, duration: .4 }, 2.4);
    // Saving copies does not remove the original history from the window.
    loop.set(cards, { x: 0, y: 0, scale: 1 }, 2.8).to(cards, { autoAlpha: 1, duration: .65, stagger: .08 }, 2.8);
    loop.to(bundle, { autoAlpha: 1, duration: .2 }, 3.6);
    loop.to(transferAction, { backgroundColor: "#075be8", color: "#fff", duration: .2 }, 3.4);
    loop.to(transferAction, { backgroundColor: "#fff", color: "#075be8", duration: .3 }, 5.7);
    loop.to(bundle, { x: bundleEnd, duration: 1.6 }, 3.9);
    loop.to(marks[1], { scale: 1, autoAlpha: 1, duration: .4 }, 5.3);
    loop.to(bundle, { x: bundleStart, duration: 1.6 }, 6.7);
    loop.to(transferAction, { backgroundColor: "#075be8", color: "#fff", duration: .2 }, 6.5);
    loop.to(transferAction, { backgroundColor: "#fff", color: "#075be8", duration: .3 }, 8.4);
    loop.to(bundle, { autoAlpha: 0, duration: .3 }, 8.4);
  }, root);
  return {
    pause: paused => loop.paused(paused),
    stop: () => {
      context.revert();
      // Later reset keyframes also touch these shared cards: restore their exact entry poses.
      cards.forEach((card, i) => gsap.set(card, originalPoses[i]));
    },
  };
};
