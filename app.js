(() => {
  "use strict";

  const GIFTS = Array.isArray(window.CHRISTMAS_GIFTS) ? window.CHRISTMAS_GIFTS : [];

  /*
   * Explicit in-memory state machine.
   * States: "ready" | "opening" | "revealed" | "complete" | "empty"
   * openedCount is the single source of sequence truth (0..GIFTS.length).
   */
  const state = {
    phase: GIFTS.length > 0 ? "ready" : "empty",
    openedCount: 0,
    selectedImage: {},
    manualReducedMotion: false,
    timerId: null
  };

  const el = {
    snowLayer: document.getElementById("snow-layer"),
    progressStrip: document.getElementById("progress-strip"),
    emptyState: document.getElementById("empty-state"),
    presentArena: document.getElementById("present-arena"),
    giftBox: document.getElementById("gift-box"),
    boxTag: document.getElementById("box-tag"),
    presentCaption: document.getElementById("present-caption"),
    revealSlot: document.getElementById("reveal-slot"),
    actionDock: document.getElementById("action-dock"),
    upNextNote: document.getElementById("up-next-note"),
    openBtn: document.getElementById("open-btn"),
    openBtnLabel: document.getElementById("open-btn-label"),
    closingBanner: document.getElementById("closing-banner"),
    restartBtn: document.getElementById("restart-btn"),
    shelfSection: document.getElementById("shelf-section"),
    shelfGrid: document.getElementById("shelf-grid"),
    liveRegion: document.getElementById("live-region"),
    motionToggle: document.getElementById("motion-toggle")
  };

  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  function prefersReducedMotion() {
    return reducedMotionQuery.matches || state.manualReducedMotion;
  }

  /* Subtle CSS snowfall (automatically hidden under prefers-reduced-motion) */
  function initSnow() {
    const flakes = [
      { left: "6%", size: 4, dur: "15s", delay: "-2s", drift: "18px", op: 0.35 },
      { left: "15%", size: 3, dur: "19s", delay: "-9s", drift: "-14px", op: 0.28 },
      { left: "26%", size: 5, dur: "14s", delay: "-5s", drift: "22px", op: 0.4 },
      { left: "38%", size: 3, dur: "17s", delay: "-11s", drift: "-18px", op: 0.3 },
      { left: "49%", size: 4, dur: "16s", delay: "-3s", drift: "15px", op: 0.32 },
      { left: "61%", size: 5, dur: "18s", delay: "-7s", drift: "-20px", op: 0.36 },
      { left: "73%", size: 3, dur: "15s", delay: "-13s", drift: "16px", op: 0.28 },
      { left: "84%", size: 4, dur: "20s", delay: "-4s", drift: "-16px", op: 0.34 },
      { left: "93%", size: 3, dur: "16s", delay: "-8s", drift: "12px", op: 0.3 }
    ];

    const frag = document.createDocumentFragment();
    for (const f of flakes) {
      const dot = document.createElement("span");
      dot.className = "snowflake";
      dot.style.left = f.left;
      dot.style.width = `${f.size}px`;
      dot.style.height = `${f.size}px`;
      dot.style.setProperty("--dur", f.dur);
      dot.style.setProperty("--delay", f.delay);
      dot.style.setProperty("--drift", f.drift);
      dot.style.setProperty("--op", String(f.op));
      frag.appendChild(dot);
    }
    el.snowLayer.appendChild(frag);
  }

  function announce(text) {
    el.liveRegion.textContent = "";
    window.requestAnimationFrame(() => {
      el.liveRegion.textContent = text;
    });
  }

  /* Render accessible progress indicator (icon + text, never color alone) */
  function renderProgress() {
    el.progressStrip.textContent = "";
    if (GIFTS.length === 0) return;

    GIFTS.forEach((gift, index) => {
      const li = document.createElement("li");
      li.className = "progress-step";

      let stepState = "locked";
      let iconChar = "○";
      let statusWord = "Wrapped";

      if (index < state.openedCount) {
        stepState = "opened";
        iconChar = "✓";
        statusWord = "Opened";
      } else if (index === state.openedCount) {
        stepState = "active";
        iconChar = state.phase === "opening" ? "✦" : "◆";
        statusWord = state.phase === "opening" ? "Opening" : "Up next";
      }

      li.dataset.state = stepState;

      const icon = document.createElement("span");
      icon.className = "progress-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = iconChar;

      const label = document.createElement("span");
      label.className = "progress-label";
      label.textContent = gift.label;

      const status = document.createElement("span");
      status.className = "progress-status";
      status.textContent = ` · ${statusWord}`;

      li.append(icon, label, status);
      el.progressStrip.appendChild(li);
    });
  }

  /* Build a revealed Gift Card with inline multi-photo gallery & fallback UI */
  function buildGiftCard(gift, { featured = false, animate = false } = {}) {
    const article = document.createElement("article");
    article.className = `gift-card${featured ? " gift-card--featured" : ""}${animate ? " animate-reveal" : ""}`;
    article.dataset.accent = gift.accent || "evergreen";
    article.setAttribute("aria-label", gift.title);

    const bar = document.createElement("div");
    bar.className = "gift-card-accent-bar";
    bar.setAttribute("aria-hidden", "true");
    article.appendChild(bar);

    const inner = document.createElement("div");
    inner.className = "gift-card-inner";

    /* --- Photo Gallery Column --- */
    const gallery = document.createElement("div");
    gallery.className = "gallery";

    const images = Array.isArray(gift.images) ? gift.images : [];
    const initialIdx = Number.isInteger(state.selectedImage[gift.id])
      ? state.selectedImage[gift.id]
      : 0;

    const frame = document.createElement("div");
    frame.className = "gallery-frame";

    const imgEl = document.createElement("img");
    imgEl.className = "gallery-img";
    imgEl.loading = "eager";
    imgEl.decoding = "async";
    imgEl.referrerPolicy = "no-referrer";

    const fallback = document.createElement("div");
    fallback.className = "gallery-fallback";
    fallback.hidden = true;

    const fallbackTitle = document.createElement("strong");
    fallbackTitle.textContent = "Official photo unavailable right now";
    const fallbackDesc = document.createElement("span");
    fallbackDesc.textContent = "You can still view the official page using the source link below.";
    fallback.append(fallbackTitle, fallbackDesc);

    frame.append(imgEl, fallback);
    gallery.appendChild(frame);

    const metaRow = document.createElement("div");
    metaRow.className = "gallery-meta";

    const captionEl = document.createElement("p");
    captionEl.className = "gallery-caption";

    const sourceLink = document.createElement("a");
    sourceLink.className = "source-link";
    sourceLink.target = "_blank";
    sourceLink.rel = "noopener noreferrer";

    metaRow.append(captionEl, sourceLink);
    gallery.appendChild(metaRow);

    const thumbButtons = [];

    function selectImage(idx) {
      if (!images.length) return;
      state.selectedImage[gift.id] = idx;
      const item = images[idx];
      frame.dataset.fit = item.fit || "cover";
      fallback.hidden = true;
      imgEl.hidden = false;
      imgEl.src = item.src;
      imgEl.alt = item.alt || gift.title;
      captionEl.textContent = item.caption || gift.title;
      sourceLink.href = item.sourceUrl;
      sourceLink.textContent = `Source: ${item.sourceLabel} ↗`;
      sourceLink.setAttribute(
        "aria-label",
        `View official source page for ${gift.title} at ${item.sourceLabel}`
      );

      thumbButtons.forEach((btn, bIdx) => {
        btn.setAttribute("aria-pressed", String(bIdx === idx));
      });
    }

    imgEl.addEventListener("error", () => {
      imgEl.hidden = true;
      fallback.hidden = false;
    });

    if (images.length > 1) {
      const thumbs = document.createElement("div");
      thumbs.className = "gallery-thumbs";
      thumbs.setAttribute("role", "group");
      thumbs.setAttribute("aria-label", `More photos for ${gift.title}`);

      images.forEach((item, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "thumb-btn";
        btn.setAttribute("aria-pressed", String(idx === initialIdx));
        btn.setAttribute("aria-label", `Show photo ${idx + 1} of ${images.length}: ${item.caption}`);

        const tImg = document.createElement("img");
        tImg.src = item.src;
        tImg.alt = "";
        tImg.referrerPolicy = "no-referrer";
        btn.appendChild(tImg);

        btn.addEventListener("click", () => selectImage(idx));
        thumbButtons.push(btn);
        thumbs.appendChild(btn);
      });

      gallery.appendChild(thumbs);
    }

    if (images.length > 0) {
      selectImage(initialIdx);
    } else {
      imgEl.hidden = true;
      fallback.hidden = false;
    }

    /* --- Copy Column --- */
    const copy = document.createElement("div");
    copy.className = "gift-copy";

    const kickerRow = document.createElement("div");
    kickerRow.className = "gift-kicker-row";

    const kicker = document.createElement("span");
    kicker.className = "gift-kicker";
    kicker.textContent = gift.kicker;
    kickerRow.appendChild(kicker);

    if (gift.statusBadge) {
      const badge = document.createElement("span");
      badge.className = "status-badge";
      badge.textContent = gift.statusBadge;
      kickerRow.appendChild(badge);
    }

    const heading = document.createElement("h3");
    heading.className = "gift-heading";
    heading.textContent = gift.title;

    const message = document.createElement("p");
    message.className = "gift-message";
    message.textContent = gift.message;

    const footer = document.createElement("div");
    footer.className = "gift-card-footer";

    const footerNote = document.createElement("span");
    footerNote.textContent = gift.footerNote;
    footer.appendChild(footerNote);

    copy.append(kickerRow, heading, message, footer);
    inner.append(gallery, copy);
    article.appendChild(inner);

    return article;
  }

  /* Render earlier opened gifts in the tidy shelf below the active stage */
  function renderShelf() {
    el.shelfGrid.textContent = "";

    const shelfCount =
      state.phase === "opening"
        ? state.openedCount
        : Math.max(0, state.openedCount - 1);

    if (shelfCount === 0) {
      el.shelfSection.hidden = true;
      el.shelfGrid.dataset.count = "0";
      return;
    }

    el.shelfSection.hidden = false;
    el.shelfGrid.dataset.count = String(shelfCount);

    for (let i = 0; i < shelfCount; i++) {
      const card = buildGiftCard(GIFTS[i], { featured: false, animate: false });
      el.shelfGrid.appendChild(card);
    }
  }

  /* Configure the illustrated gift box appearance for a given gift index */
  function setWrappedBoxFor(index) {
    const gift = GIFTS[index];
    el.giftBox.classList.remove("is-opening");
    el.presentArena.classList.remove("is-opening");
    el.giftBox.dataset.accent = gift.accent || "evergreen";
    el.boxTag.textContent = gift.tagText || gift.label;
    el.presentCaption.textContent =
      index === 0
        ? `Gift 1 of ${GIFTS.length} — wrapped and ready to open`
        : `Gift ${index + 1} of ${GIFTS.length} — unwrapping…`;
  }

  /* Synchronize DOM with current explicit state */
  function render({ animateFeatured = false } = {}) {
    renderProgress();

    if (state.phase === "empty") {
      el.emptyState.hidden = false;
      el.presentArena.hidden = true;
      el.revealSlot.hidden = true;
      el.actionDock.hidden = true;
      el.closingBanner.hidden = true;
      el.shelfSection.hidden = true;
      return;
    }

    el.emptyState.hidden = true;

    if (state.phase === "ready") {
      setWrappedBoxFor(0);
      el.presentArena.hidden = false;
      el.revealSlot.hidden = true;
      el.revealSlot.textContent = "";
      el.closingBanner.hidden = true;
      el.actionDock.hidden = false;
      el.upNextNote.hidden = true;
      el.openBtn.disabled = false;
      el.openBtnLabel.textContent = "Open gift 1";
      el.openBtn.setAttribute("aria-label", "Open gift 1");
      renderShelf();
      return;
    }

    if (state.phase === "opening") {
      el.presentArena.hidden = false;
      el.revealSlot.hidden = true;
      el.revealSlot.textContent = "";
      el.closingBanner.hidden = true;
      el.actionDock.hidden = false;
      el.upNextNote.hidden = true;
      el.openBtn.disabled = true;
      const openingNum = state.openedCount + 1;
      el.openBtnLabel.textContent = `Opening gift ${openingNum}…`;
      el.openBtn.setAttribute("aria-label", `Opening gift ${openingNum}`);
      renderShelf();
      return;
    }

    if (state.phase === "revealed") {
      const revealedGift = GIFTS[state.openedCount - 1];
      el.presentArena.hidden = true;
      el.revealSlot.hidden = false;
      el.revealSlot.textContent = "";
      el.revealSlot.appendChild(
        buildGiftCard(revealedGift, {
          featured: true,
          animate: animateFeatured && !prefersReducedMotion()
        })
      );

      const nextNum = state.openedCount + 1;
      el.closingBanner.hidden = true;
      el.actionDock.hidden = false;
      el.upNextNote.hidden = false;
      el.upNextNote.textContent =
        nextNum === GIFTS.length
          ? `Ready for the final surprise? Gift ${nextNum} of ${GIFTS.length} is waiting.`
          : `Ready for the next present? Gift ${nextNum} of ${GIFTS.length} is wrapped and waiting.`;
      el.openBtn.disabled = false;
      el.openBtnLabel.textContent = `Open gift ${nextNum}`;
      el.openBtn.setAttribute("aria-label", `Open gift ${nextNum}`);
      renderShelf();
      return;
    }

    if (state.phase === "complete") {
      const finalGift = GIFTS[GIFTS.length - 1];
      el.presentArena.hidden = true;
      el.revealSlot.hidden = false;
      el.revealSlot.textContent = "";
      el.revealSlot.appendChild(
        buildGiftCard(finalGift, {
          featured: true,
          animate: animateFeatured && !prefersReducedMotion()
        })
      );

      el.actionDock.hidden = true;
      el.closingBanner.hidden = false;
      renderShelf();
    }
  }

  /* Deterministic single-gift opening flow with duplicate-input lock & safety timeout */
  function handleOpenNext() {
    if (state.phase !== "ready" && state.phase !== "revealed") return;
    if (state.openedCount >= GIFTS.length) return;

    const targetIndex = state.openedCount;
    const targetGift = GIFTS[targetIndex];

    if (prefersReducedMotion()) {
      state.openedCount += 1;
      state.phase = state.openedCount >= GIFTS.length ? "complete" : "revealed";
      render({ animateFeatured: false });
      announceReveal(targetGift, state.openedCount);
      return;
    }

    state.phase = "opening";
    setWrappedBoxFor(targetIndex);
    render();

    // Force reflow so the CSS animation restarts cleanly for every present
    void el.giftBox.offsetWidth;
    el.presentArena.classList.add("is-opening");
    el.giftBox.classList.add("is-opening");

    window.clearTimeout(state.timerId);
    state.timerId = window.setTimeout(() => {
      state.timerId = null;
      state.openedCount += 1;
      state.phase = state.openedCount >= GIFTS.length ? "complete" : "revealed";
      render({ animateFeatured: true });
      announceReveal(targetGift, state.openedCount);
    }, 920);
  }

  function announceReveal(gift, count) {
    const progressNote =
      count >= GIFTS.length
        ? `All ${GIFTS.length} gifts have been opened. You can start again below.`
        : `Gift ${count} of ${GIFTS.length} opened.`;
    announce(`${progressNote} ${gift.title}. ${gift.message}`);
  }

  function handleRestart() {
    window.clearTimeout(state.timerId);
    state.timerId = null;
    state.openedCount = 0;
    state.selectedImage = {};
    state.phase = GIFTS.length > 0 ? "ready" : "empty";
    render();
    announce("Gifts reset. Gift 1 is wrapped and ready to open.");
    el.openBtn.focus();
  }

  function toggleReducedMotion() {
    state.manualReducedMotion = !state.manualReducedMotion;
    document.body.classList.toggle("reduced-motion", state.manualReducedMotion);
    el.motionToggle.setAttribute("aria-pressed", String(state.manualReducedMotion));
    el.motionToggle.textContent = `Reduced motion: ${state.manualReducedMotion ? "On" : "Off"}`;
  }

  el.openBtn.addEventListener("click", handleOpenNext);
  el.restartBtn.addEventListener("click", handleRestart);
  el.motionToggle.addEventListener("click", toggleReducedMotion);

  if (reducedMotionQuery.matches) {
    el.motionToggle.textContent = "Reduced motion: System On";
  }

  initSnow();
  render();
})();
