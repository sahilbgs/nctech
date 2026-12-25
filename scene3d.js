/* ==========================================================================
   NCTech Studio-Grade 3D Logo Engine (Zero-dependency, HiDPI, file:// safe)
   1. Hero Sculpted 3D Cobra-G Emblem
      - Zero glow haze, zero floating dots, pure iconic presence
      - Larger commanding scale with crisp 26-layer metallic Z-extrusion
      - Realistic beveled navy -> sapphire -> cobalt -> silver-blue chamfer
      - Tight neutral studio contact shadow beneath the sculpture
      - Subtle crisp specular reflection across the front enamel face
   2. About Band 3D Undulating Wave Mesh
   Both engines auto-pause offscreen and honor prefers-reduced-motion.
   ========================================================================== */

(() => {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  /* ==========================================================================
     1. HERO STUDIO-SCULPTED 3D LOGO (ZERO GLOW, LARGER, PREMIUM FINISH)
     ========================================================================== */
  const heroCanvas = document.getElementById('hero-3d-canvas');
  const heroController = {
    mode: 'software',
    setMode(mode) {
      this.mode = mode;
    },
  };
  window.NCTech3D = heroController;

  if (heroCanvas) {
    const ctx = heroCanvas.getContext('2d');

    const MODES = {
      software: { baseYaw: 0.0,  basePitch: 0.04, speed: 0.72 },
      ai:       { baseYaw: 0.16, basePitch: -0.04, speed: 0.9 },
      web:      { baseYaw: -0.14, basePitch: 0.06, speed: 0.78 },
      cloud:    { baseYaw: 0.05, basePitch: -0.02, speed: 0.6 },
    };

    let width = 560, height = 500, dpr = 1;
    let pointerX = 0, pointerY = 0;
    let smoothPX = 0, smoothPY = 0;
    let isVisible = true;
    let rafId = null;
    let time = 0;

    let curBaseYaw = 0;
    let curBasePitch = 0.04;
    let curSpeed = MODES.software.speed;

    // Load official transparent Cobra-G PNG & bake high-res metallic bevel layers
    const logoImg = new Image();
    let logoReady = false;
    let faceCanvas = null;
    const tintLayers = [];

    function makeTint(img, color) {
      const c = document.createElement('canvas');
      const maxDim = 760;
      const ratio = img.width / img.height;
      c.width = maxDim;
      c.height = Math.round(maxDim / ratio);
      const tctx = c.getContext('2d');
      tctx.imageSmoothingEnabled = true;
      tctx.imageSmoothingQuality = 'high';
      tctx.drawImage(img, 0, 0, c.width, c.height);
      tctx.globalCompositeOperation = 'source-in';
      tctx.fillStyle = color;
      tctx.fillRect(0, 0, c.width, c.height);
      tctx.globalCompositeOperation = 'source-over';
      return c;
    }

    logoImg.onload = () => {
      // Physical CNC-machined navy & anodized blue metallic bevel ramp
      tintLayers.length = 0;
      tintLayers.push(
        makeTint(logoImg, '#000c21'), // deepest rear edge
        makeTint(logoImg, '#01193d'), // brushed dark navy
        makeTint(logoImg, '#012a63'), // satin navy mid
        makeTint(logoImg, '#0047a6'), // anodized sapphire bevel
        makeTint(logoImg, '#0068e0'), // cobalt edge step
        makeTint(logoImg, '#7cc4ff')  // crisp hairline front chamfer
      );
      faceCanvas = document.createElement('canvas');
      faceCanvas.width = tintLayers[0].width;
      faceCanvas.height = tintLayers[0].height;
      logoReady = true;
      if (prefersReduced) render();
    };
    logoImg.src = 'assets/nctech-logo.png';

    function isMobileViewport() {
      return window.innerWidth <= 960;
    }

    function resize() {
      const stageEl = heroCanvas.parentElement;
      if (isMobileViewport()) {
        stageEl.style.top = '';
        stageEl.style.height = '';
        return;
      }
      stageEl.style.top = '';
      stageEl.style.height = '';

      const rect = stageEl.getBoundingClientRect();
      width = Math.max(260, Math.round(rect.width));
      height = Math.max(260, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      heroCanvas.width = width * dpr;
      heroCanvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
    }

    function render() {
      if (!isVisible || isMobileViewport()) {
        rafId = null;
        return;
      }

      const target = MODES[heroController.mode] || MODES.software;
      curBaseYaw = lerp(curBaseYaw, target.baseYaw, 0.045);
      curBasePitch = lerp(curBasePitch, target.basePitch, 0.045);
      curSpeed = lerp(curSpeed, target.speed, 0.045);

      smoothPX = lerp(smoothPX, pointerX, 0.06);
      smoothPY = lerp(smoothPY, pointerY, 0.06);

      if (!prefersReduced) {
        time += 0.016 * curSpeed;
      }

      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height * 0.44;
      const minDim = Math.min(width, height);

      // Weighty, calm studio float
      const floatNorm = Math.sin(time * 1.25);
      const bobY = floatNorm * 6;

      // Clean neutral physical studio contact shadow (ZERO blue glow)
      ctx.save();
      const shadowScale = 1 - floatNorm * 0.06;
      const shadowAlpha = 0.16 - floatNorm * 0.03;
      const shadowY = height * 0.90;
      const sw = minDim * 0.36 * shadowScale;
      const shX = cx + smoothPX * 14;
      const sg = ctx.createRadialGradient(shX, shadowY, 6, shX, shadowY, sw);
      sg.addColorStop(0, `rgba(11, 22, 39, ${shadowAlpha})`);
      sg.addColorStop(0.55, `rgba(11, 22, 39, ${shadowAlpha * 0.32})`);
      sg.addColorStop(1, 'rgba(11, 22, 39, 0)');
      ctx.translate(0, shadowY);
      ctx.scale(1, 0.12);
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(shX, 0, sw, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (logoReady) {
        const aspect = logoImg.width / logoImg.height;
        // Balanced commanding size with crisp vertical clearance on all viewports
        const targetH = Math.min(height * 0.77, (width * 0.84) / aspect);
        const targetW = targetH * aspect;

        // Smooth weighty 3D turn
        const yaw = curBaseYaw + Math.sin(time * 0.78) * 0.22 + smoothPX * 0.45;
        const pitch = curBasePitch + Math.cos(time * 0.62) * 0.08 - smoothPY * 0.26;

        const cosY = Math.cos(yaw);
        const sinY = Math.sin(yaw);
        const skewY = Math.sin(pitch) * 0.09;
        const scaleX = 0.82 + Math.abs(cosY) * 0.18;
        const scaleY = 0.96 + Math.cos(pitch) * 0.04;

        // 26 razor-sharp stacked metallic extrusion layers (zero blur/glow)
        const layers = 26;
        const depthPx = 28;
        const ox = -sinY * depthPx - 4;
        const oy = Math.sin(pitch) * depthPx * 0.55 + 10;

        for (let i = layers; i >= 1; i--) {
          const t = i / layers;
          const lx = cx + ox * t;
          const ly = cy + bobY + oy * t;
          const ls = 1 - t * 0.036;

          let slice = tintLayers[0];
          if (t < 0.09) slice = tintLayers[5];      // crisp hairline chamfer
          else if (t < 0.24) slice = tintLayers[4]; // cobalt step
          else if (t < 0.46) slice = tintLayers[3]; // sapphire bevel
          else if (t < 0.68) slice = tintLayers[2]; // satin navy
          else if (t < 0.86) slice = tintLayers[1]; // dark brushed navy

          ctx.save();
          ctx.translate(lx, ly);
          ctx.transform(scaleX * ls, skewY * (1 - t * 0.18), 0, scaleY * ls, 0, 0);
          ctx.globalAlpha = 1;
          ctx.drawImage(slice, -targetW / 2, -targetH / 2, targetW, targetH);
          ctx.restore();
        }

        // Isolated offscreen polished front enamel face + tight crisp studio reflection
        const fW = faceCanvas.width;
        const fH = faceCanvas.height;
        const fctx = faceCanvas.getContext('2d');
        fctx.clearRect(0, 0, fW, fH);
        fctx.globalCompositeOperation = 'source-over';
        fctx.drawImage(logoImg, 0, 0, fW, fH);

        fctx.globalCompositeOperation = 'source-atop';
        // Subtle vertical top-to-bottom enamel depth sheen
        const enamel = fctx.createLinearGradient(0, 0, fW * 0.35, fH);
        enamel.addColorStop(0, 'rgba(255,255,255,0.14)');
        enamel.addColorStop(0.45, 'rgba(255,255,255,0)');
        enamel.addColorStop(1, 'rgba(1,16,38,0.12)');
        fctx.fillStyle = enamel;
        fctx.fillRect(0, 0, fW, fH);

        // Tight, clean studio reflection sweep (no haze)
        const sweep = ((time * 0.34) % 3.2) - 1.6;
        const gx = fW / 2 + sweep * fW * 0.9;
        const sheen = fctx.createLinearGradient(gx - fW * 0.12, 0, gx + fW * 0.12, fH * 0.85);
        sheen.addColorStop(0, 'rgba(255,255,255,0)');
        sheen.addColorStop(0.5, 'rgba(255,255,255,0.34)');
        sheen.addColorStop(1, 'rgba(255,255,255,0)');
        fctx.fillStyle = sheen;
        fctx.fillRect(0, 0, fW, fH);
        fctx.globalCompositeOperation = 'source-over';

        // Crisp front face (zero blurred halo behind it)
        ctx.save();
        ctx.translate(cx, cy + bobY);
        ctx.transform(scaleX, skewY, 0, scaleY, 0, 0);
        ctx.drawImage(faceCanvas, -targetW / 2, -targetH / 2, targetW, targetH);
        ctx.restore();
      }

      if (!prefersReduced) {
        rafId = requestAnimationFrame(render);
      }
    }

    function startLoop() {
      if (!rafId && isVisible && !isMobileViewport()) {
        rafId = requestAnimationFrame(render);
      }
    }

    resize();
    render();

    window.addEventListener('resize', () => {
      resize();
      if (!isMobileViewport()) {
        if (prefersReduced) render();
        else startLoop();
      }
    });

    const heroSection = document.getElementById('home');
    if (heroSection && !prefersReduced) {
      heroSection.addEventListener('pointermove', (e) => {
        const r = heroSection.getBoundingClientRect();
        pointerX = ((e.clientX - r.left) / r.width - 0.5) * 1.5;
        pointerY = ((e.clientY - r.top) / r.height - 0.5) * 1.1;
      });
      heroSection.addEventListener('pointerleave', () => {
        pointerX = 0;
        pointerY = 0;
      });
    }

    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver((entries) => {
        isVisible = entries[0].isIntersecting;
        if (isVisible) startLoop();
      }, { threshold: 0.02 });
      obs.observe(heroCanvas);
    }
  }

  /* ==========================================================================
     2. ABOUT BAND 3D UNDULATING WAVE MESH
     ========================================================================== */
  const waveCanvas = document.getElementById('about-wave-canvas');
  if (waveCanvas) {
    const wctx = waveCanvas.getContext('2d');
    let ww = 1200, wh = 600, wdpr = 1;
    let waveVisible = false;
    let waveRaf = null;
    let wt = 0;

    function resizeWave() {
      const rect = waveCanvas.parentElement.getBoundingClientRect();
      ww = Math.max(300, Math.round(rect.width));
      wh = Math.max(300, Math.round(rect.height));
      wdpr = Math.min(window.devicePixelRatio || 1, 1.8);
      waveCanvas.width = ww * wdpr;
      waveCanvas.height = wh * wdpr;
      wctx.setTransform(wdpr, 0, 0, wdpr, 0, 0);
    }

    function drawWave() {
      if (!waveVisible) {
        waveRaf = null;
        return;
      }
      wctx.clearRect(0, 0, ww, wh);
      if (!prefersReduced) wt += 0.015;

      const cols = 30;
      const rows = 14;
      const spacingX = 1.15;
      const spacingZ = 1.05;
      const camZ = 12;
      const scale = Math.min(ww, wh) * 0.72;
      const baseY = wh * 0.72;

      for (let r = 0; r < rows; r++) {
        const z = r * spacingZ + 1.5;
        const persp = camZ / (camZ + z * 1.1);
        const rowAlpha = Math.max(0.03, (1 - r / rows) * 0.24);
        wctx.beginPath();
        wctx.strokeStyle = `rgba(56, 189, 248, ${rowAlpha})`;
        wctx.lineWidth = 1;

        for (let c = 0; c < cols; c++) {
          const x = (c - (cols - 1) / 2) * spacingX;
          const wave =
            Math.sin(c * 0.42 + wt) * 0.34 +
            Math.cos(r * 0.55 + wt * 0.8) * 0.28 +
            Math.sin((c + r) * 0.28 - wt * 0.6) * 0.18;

          const px = ww / 2 + x * scale * persp * 0.14;
          const py = baseY + (wave * 34 - r * 14) * persp;
          if (c === 0) wctx.moveTo(px, py);
          else wctx.lineTo(px, py);
        }
        wctx.stroke();

        for (let c = 0; c < cols; c += 2) {
          const x = (c - (cols - 1) / 2) * spacingX;
          const wave =
            Math.sin(c * 0.42 + wt) * 0.34 +
            Math.cos(r * 0.55 + wt * 0.8) * 0.28 +
            Math.sin((c + r) * 0.28 - wt * 0.6) * 0.18;
          const px = ww / 2 + x * scale * persp * 0.14;
          const py = baseY + (wave * 34 - r * 14) * persp;
          wctx.fillStyle = `rgba(125, 211, 252, ${rowAlpha * 1.45})`;
          wctx.beginPath();
          wctx.arc(px, py, Math.max(1, 2.2 * persp), 0, Math.PI * 2);
          wctx.fill();
        }
      }

      if (!prefersReduced) waveRaf = requestAnimationFrame(drawWave);
    }

    resizeWave();
    window.addEventListener('resize', () => {
      resizeWave();
      if (prefersReduced && waveVisible) drawWave();
    });

    if ('IntersectionObserver' in window) {
      const wObs = new IntersectionObserver((entries) => {
        waveVisible = entries[0].isIntersecting;
        if (waveVisible && !waveRaf) {
          drawWave();
        }
      }, { threshold: 0.01 });
      wObs.observe(waveCanvas);
    } else {
      waveVisible = true;
      drawWave();
    }
  }
})();
