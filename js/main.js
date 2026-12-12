/**
 * MMS102 Final Project — Alimkhan Karatemir | SDU University
 * Interactive Studio Script: Navigation, Spotlight Cards, Lightbox & Canvas 2D
 */

document.addEventListener("DOMContentLoaded", () => {
  initMobileNavigation();
  initCardSpotlight();
  initScrollReveal();
  initLightboxModal();
  initCanvasComparison();
});

/* ==========================================================================
   1. Mobile Navigation Toggle
   ========================================================================== */
function initMobileNavigation() {
  const toggleBtn = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");

  if (!toggleBtn || !navLinks) return;

  toggleBtn.addEventListener("click", () => {
    const isExpanded = toggleBtn.getAttribute("aria-expanded") === "true";
    toggleBtn.setAttribute("aria-expanded", String(!isExpanded));
    navLinks.classList.toggle("is-open", !isExpanded);
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      toggleBtn.setAttribute("aria-expanded", "false");
      navLinks.classList.remove("is-open");
    });
  });
}

/* ==========================================================================
   2. Designer Spotlight Hover Tracking on Cards
   ========================================================================== */
function initCardSpotlight() {
  const cards = document.querySelectorAll(".card");
  if (!cards.length) return;

  cards.forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty("--mouse-x", `${x}px`);
      card.style.setProperty("--mouse-y", `${y}px`);
    });
  });
}

/* ==========================================================================
   3. Scroll Reveal Animations
   ========================================================================== */
function initScrollReveal() {
  const revealElements = document.querySelectorAll(".reveal");
  if (!revealElements.length) return;

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.1,
      rootMargin: "0px 0px -30px 0px",
    }
  );

  revealElements.forEach((el) => observer.observe(el));
}

/* ==========================================================================
   4. Lightbox Modal (Preserves Media Aspect Ratio)
   ========================================================================== */
function initLightboxModal() {
  const triggers = document.querySelectorAll("[data-lightbox-src]");
  if (!triggers.length) return;

  const modal = document.createElement("div");
  modal.className = "lightbox-modal";
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.setAttribute("aria-hidden", "true");
  modal.innerHTML = `
    <div class="lightbox-dialog">
      <div class="lightbox-media-container" id="lightboxMediaContainer"></div>
      <div class="lightbox-footer">
        <p class="lightbox-caption" id="lightboxCaption"></p>
        <button type="button" class="lightbox-close" id="lightboxCloseBtn">CLOSE [ESC]</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  const mediaContainer = document.getElementById("lightboxMediaContainer");
  const captionEl = document.getElementById("lightboxCaption");
  const closeBtn = document.getElementById("lightboxCloseBtn");

  function openLightbox(src, caption, type = "image") {
    mediaContainer.innerHTML = "";

    if (type === "video") {
      const video = document.createElement("video");
      video.src = src;
      video.controls = true;
      video.autoplay = true;
      mediaContainer.appendChild(video);
    } else {
      const img = document.createElement("img");
      img.src = src;
      img.alt = caption || "Portfolio preview";
      mediaContainer.appendChild(img);
    }

    captionEl.textContent = caption || "";
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    closeBtn.focus();
  }

  function closeLightbox() {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    mediaContainer.innerHTML = "";
    document.body.style.overflow = "";
  }

  triggers.forEach((trigger) => {
    trigger.addEventListener("click", (e) => {
      e.preventDefault();
      const src = trigger.getAttribute("data-lightbox-src");
      const caption = trigger.getAttribute("data-lightbox-caption") || "";
      const type = trigger.getAttribute("data-lightbox-type") || "image";
      if (src) openLightbox(src, caption, type);
    });
  });

  closeBtn.addEventListener("click", closeLightbox);

  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("is-open")) {
      closeLightbox();
    }
  });
}

/* ==========================================================================
   5. Interactive Canvas 2D Before/After Comparison Slider
   ========================================================================== */
function initCanvasComparison() {
  const canvas = document.getElementById("beforeAfterCanvas");
  const rangeInput = document.getElementById("comparisonSliderRange");
  const resetBtn = document.getElementById("resetComparisonBtn");

  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  let splitRatio = 0.5;
  let isDragging = false;

  const beforeBuffer = document.createElement("canvas");
  const afterBuffer = document.createElement("canvas");

  const beforeSrc = canvas.getAttribute("data-before-src");
  const afterSrc = canvas.getAttribute("data-after-src");

  let beforeImg = null;
  let afterImg = null;
  let imagesReady = false;

  function buildProceduralBuffers(width, height) {
    beforeBuffer.width = width;
    beforeBuffer.height = height;
    afterBuffer.width = width;
    afterBuffer.height = height;

    const bCtx = beforeBuffer.getContext("2d");
    const aCtx = afterBuffer.getContext("2d");

    // --- BEFORE: Flat Log / Wireframe Viewport ---
    bCtx.fillStyle = "#1c2029";
    bCtx.fillRect(0, 0, width, height);

    const rawSky = bCtx.createLinearGradient(0, 0, 0, height * 0.65);
    rawSky.addColorStop(0, "#373d49");
    rawSky.addColorStop(1, "#626977");
    bCtx.fillStyle = rawSky;
    bCtx.fillRect(0, 0, width, height * 0.65);

    bCtx.beginPath();
    bCtx.arc(width * 0.72, height * 0.28, Math.min(width, height) * 0.09, 0, Math.PI * 2);
    bCtx.fillStyle = "#8f96a3";
    bCtx.fill();

    bCtx.fillStyle = "#454c59";
    bCtx.beginPath();
    bCtx.moveTo(0, height * 0.65);
    bCtx.lineTo(width * 0.28, height * 0.36);
    bCtx.lineTo(width * 0.55, height * 0.58);
    bCtx.lineTo(width * 0.82, height * 0.32);
    bCtx.lineTo(width, height * 0.55);
    bCtx.lineTo(width, height * 0.65);
    bCtx.closePath();
    bCtx.fill();

    bCtx.fillStyle = "#2b303b";
    bCtx.fillRect(0, height * 0.65, width, height * 0.35);

    bCtx.strokeStyle = "rgba(255, 255, 255, 0.1)";
    bCtx.lineWidth = 1;
    const step = 44;
    for (let x = 0; x < width; x += step) {
      bCtx.beginPath();
      bCtx.moveTo(x, 0);
      bCtx.lineTo(x, height);
      bCtx.stroke();
    }
    for (let y = 0; y < height; y += step) {
      bCtx.beginPath();
      bCtx.moveTo(0, y);
      bCtx.lineTo(width, y);
      bCtx.stroke();
    }

    // --- AFTER: Graded Studio Composite ---
    const gradedSky = aCtx.createLinearGradient(0, 0, 0, height * 0.65);
    gradedSky.addColorStop(0, "#060812");
    gradedSky.addColorStop(0.55, "#24124d");
    gradedSky.addColorStop(1, "#ec4899");
    aCtx.fillStyle = gradedSky;
    aCtx.fillRect(0, 0, width, height * 0.65);

    const sunX = width * 0.72;
    const sunY = height * 0.28;
    const sunR = Math.min(width, height) * 0.09;
    const sunGlow = aCtx.createRadialGradient(sunX, sunY, sunR * 0.2, sunX, sunY, sunR * 3);
    sunGlow.addColorStop(0, "rgba(255, 240, 150, 0.98)");
    sunGlow.addColorStop(0.4, "rgba(236, 72, 153, 0.45)");
    sunGlow.addColorStop(1, "rgba(236, 72, 153, 0)");
    aCtx.fillStyle = sunGlow;
    aCtx.beginPath();
    aCtx.arc(sunX, sunY, sunR * 3, 0, Math.PI * 2);
    aCtx.fill();

    aCtx.beginPath();
    aCtx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
    aCtx.fillStyle = "#fef08a";
    aCtx.fill();

    const mtnGrad = aCtx.createLinearGradient(0, height * 0.3, 0, height * 0.65);
    mtnGrad.addColorStop(0, "#180e36");
    mtnGrad.addColorStop(1, "#070912");
    aCtx.fillStyle = mtnGrad;
    aCtx.beginPath();
    aCtx.moveTo(0, height * 0.65);
    aCtx.lineTo(width * 0.28, height * 0.36);
    aCtx.lineTo(width * 0.55, height * 0.58);
    aCtx.lineTo(width * 0.82, height * 0.32);
    aCtx.lineTo(width, height * 0.55);
    aCtx.lineTo(width, height * 0.65);
    aCtx.closePath();
    aCtx.fill();

    aCtx.strokeStyle = "#00f0ff";
    aCtx.lineWidth = 2;
    aCtx.stroke();

    const groundGrad = aCtx.createLinearGradient(0, height * 0.65, 0, height);
    groundGrad.addColorStop(0, "#05070e");
    groundGrad.addColorStop(1, "#0f172a");
    aCtx.fillStyle = groundGrad;
    aCtx.fillRect(0, height * 0.65, width, height * 0.35);

    const refGrad = aCtx.createLinearGradient(sunX, height * 0.65, sunX, height);
    refGrad.addColorStop(0, "rgba(253, 224, 71, 0.45)");
    refGrad.addColorStop(1, "rgba(0, 240, 255, 0.05)");
    aCtx.fillStyle = refGrad;
    aCtx.fillRect(sunX - sunR * 1.1, height * 0.65, sunR * 2.2, height * 0.35);
  }

  function resizeCanvas() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));

    if (!imagesReady) {
      buildProceduralBuffers(canvas.width, canvas.height);
    }
    render();
  }

  function drawLabelBadge(text, x, y, alignRight = false) {
    ctx.save();
    ctx.font = "600 12px 'JetBrains Mono', monospace";
    const paddingX = 12;
    const boxHeight = 28;
    const textWidth = ctx.measureText(text).width;
    const boxWidth = textWidth + paddingX * 2;
    const drawX = alignRight ? x - boxWidth : x;

    ctx.fillStyle = "rgba(6, 7, 10, 0.82)";
    ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
    ctx.lineWidth = 1;

    ctx.beginPath();
    ctx.roundRect(drawX, y, boxWidth, boxHeight, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#f8fafc";
    ctx.textBaseline = "middle";
    ctx.fillText(text, drawX + paddingX, y + boxHeight / 2);
    ctx.restore();
  }

  function render() {
    const w = canvas.width;
    const h = canvas.height;
    const splitX = Math.round(w * splitRatio);

    ctx.clearRect(0, 0, w, h);

    if (imagesReady && afterImg) {
      ctx.drawImage(afterImg, 0, 0, w, h);
    } else {
      ctx.drawImage(afterBuffer, 0, 0, w, h);
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, splitX, h);
    ctx.clip();

    if (imagesReady && beforeImg) {
      ctx.drawImage(beforeImg, 0, 0, w, h);
    } else {
      ctx.drawImage(beforeBuffer, 0, 0, w, h);
    }
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = "#00f0ff";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(splitX, 0);
    ctx.lineTo(splitX, h);
    ctx.stroke();

    const handleY = h / 2;
    const handleRadius = 20;

    ctx.beginPath();
    ctx.arc(splitX, handleY, handleRadius, 0, Math.PI * 2);
    ctx.fillStyle = "#06070a";
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "#00f0ff";
    ctx.stroke();

    ctx.fillStyle = "#00f0ff";
    ctx.beginPath();
    ctx.moveTo(splitX - 8, handleY);
    ctx.lineTo(splitX - 3, handleY - 5);
    ctx.lineTo(splitX - 3, handleY + 5);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(splitX + 8, handleY);
    ctx.lineTo(splitX + 3, handleY - 5);
    ctx.lineTo(splitX + 3, handleY + 5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    if (splitX > 120) {
      drawLabelBadge("RAW LOG / WIREFRAME", 16, 16, false);
    }
    if (w - splitX > 150) {
      drawLabelBadge("FINAL STUDIO GRADE", w - 16, 16, true);
    }
  }

  function updateSplitFromClientX(clientX) {
    const rect = canvas.getBoundingClientRect();
    const relativeX = clientX - rect.left;
    splitRatio = Math.max(0.02, Math.min(0.98, relativeX / rect.width));
    if (rangeInput) {
      rangeInput.value = Math.round(splitRatio * 100);
    }
    render();
  }

  canvas.addEventListener("pointerdown", (e) => {
    isDragging = true;
    canvas.setPointerCapture(e.pointerId);
    updateSplitFromClientX(e.clientX);
  });

  canvas.addEventListener("pointermove", (e) => {
    if (!isDragging) return;
    updateSplitFromClientX(e.clientX);
  });

  canvas.addEventListener("pointerup", (e) => {
    isDragging = false;
    canvas.releasePointerCapture(e.pointerId);
  });

  if (rangeInput) {
    rangeInput.addEventListener("input", (e) => {
      splitRatio = Number(e.target.value) / 100;
      render();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      splitRatio = 0.5;
      if (rangeInput) rangeInput.value = "50";
      render();
    });
  }

  if (beforeSrc && afterSrc) {
    let loadedCount = 0;
    const imgA = new Image();
    const imgB = new Image();

    const onAssetLoad = () => {
      loadedCount += 1;
      if (loadedCount === 2) {
        beforeImg = imgA;
        afterImg = imgB;
        imagesReady = true;
        render();
      }
    };

    imgA.onload = onAssetLoad;
    imgB.onload = onAssetLoad;
    imgA.src = beforeSrc;
    imgB.src = afterSrc;
  }

  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();
}