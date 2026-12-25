/* ==========================================================================
   NCTech Real-Time 3D Engine (Zero-dependency, HiDPI, file:// & Web safe)
   1. Hero 3D Orbital Crystal Core + Neural Constellation + NCTech Pixel Cubes
      - True 3D perspective projection, rotation matrices & painter depth sort
      - Lit faceted icosahedron core with back/front split orbital rings
      - Interactive pointer inertia + pillar-mode morphing (Software/AI/Web/Cloud)
   2. About Band 3D Undulating Wave Grid
      - Calm enterprise 3D surface mesh with perspective & crest highlights
   Both engines auto-pause offscreen via IntersectionObserver and honor
   prefers-reduced-motion.
   ========================================================================== */

(() => {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- Shared 3D Math Helpers ---------------- */
  function rotX(p, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return { x: p.x, y: p.y * c - p.z * s, z: p.y * s + p.z * c };
  }
  function rotY(p, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return { x: p.x * c + p.z * s, y: p.y, z: -p.x * s + p.z * c };
  }
  function rotZ(p, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return { x: p.x * c - p.y * s, y: p.x * s + p.y * c, z: p.z };
  }
  function normalize(v) {
    const l = Math.hypot(v.x, v.y, v.z) || 1;
    return { x: v.x / l, y: v.y / l, z: v.z / l };
  }
  function cross(a, b) {
    return { x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x };
  }
  function dot(a, b) {
    return a.x * b.x + a.y * b.y + a.z * b.z;
  }
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }
  function lerpColor(c1, c2, t) {
    return [
      Math.round(lerp(c1[0], c2[0], t)),
      Math.round(lerp(c1[1], c2[1], t)),
      Math.round(lerp(c1[2], c2[2], t)),
    ];
  }
  function rgb(c, a = 1) {
    return `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  }

  /* ---------------- Build Geodesic Icosahedron ---------------- */
  function createIcosahedron(radius) {
    const t = (1 + Math.sqrt(5)) / 2;
    const rawVerts = [
      [-1,  t,  0], [ 1,  t,  0], [-1, -t,  0], [ 1, -t,  0],
      [ 0, -1,  t], [ 0,  1,  t], [ 0, -1, -t], [ 0,  1, -t],
      [ t,  0, -1], [ t,  0,  1], [-t,  0, -1], [-t,  0,  1],
    ];
    const verts = rawVerts.map(([x, y, z]) => {
      const n = normalize({ x, y, z });
      return { x: n.x * radius, y: n.y * radius, z: n.z * radius };
    });
    const faces = [
      [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
      [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
      [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
      [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
    ];
    return { verts, faces };
  }

  /* ---------------- Build 3D Unit Cube (NCTech Pixel Cubes) ---------------- */
  function createCubeVerts(size) {
    const s = size / 2;
    return [
      { x: -s, y: -s, z: -s }, { x:  s, y: -s, z: -s },
      { x:  s, y:  s, z: -s }, { x: -s, y:  s, z: -s },
      { x: -s, y: -s, z:  s }, { x:  s, y: -s, z:  s },
      { x:  s, y:  s, z:  s }, { x: -s, y:  s, z:  s },
    ];
  }
  const CUBE_FACES = [
    [0, 3, 2, 1], [4, 5, 6, 7],
    [0, 1, 5, 4], [2, 3, 7, 6],
    [0, 4, 7, 3], [1, 2, 6, 5],
  ];

  /* ==========================================================================
     1. HERO 3D ORBITAL CORE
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
      software: {
        coreDark: [1, 33, 77],
        coreMid: [0, 113, 240],
        coreLit: [56, 189, 248],
        ring: [0, 113, 240],
        speed: 0.42,
        tiltTarget: 0.25,
      },
      ai: {
        coreDark: [8, 28, 78],
        coreMid: [2, 132, 251],
        coreLit: [99, 230, 255],
        ring: [2, 153, 251],
        speed: 0.72,
        tiltTarget: -0.22,
      },
      web: {
        coreDark: [1, 38, 86],
        coreMid: [0, 96, 224],
        coreLit: [125, 211, 252],
        ring: [14, 165, 233],
        speed: 0.5,
        tiltTarget: 0.42,
      },
      cloud: {
        coreDark: [1, 30, 68],
        coreMid: [2, 153, 251],
        coreLit: [186, 230, 253],
        ring: [2, 132, 199],
        speed: 0.34,
        tiltTarget: -0.1,
      },
    };

    let width = 460, height = 460, dpr = 1;
    let pointerX = 0, pointerY = 0;
    let smoothPX = 0, smoothPY = 0;
    let isVisible = true;
    let rafId = null;

    const curDark = [...MODES.software.coreDark];
    const curMid = [...MODES.software.coreMid];
    const curLit = [...MODES.software.coreLit];
    const curRing = [...MODES.software.ring];
    let curSpeed = MODES.software.speed;
    let curTilt = MODES.software.tiltTarget;
    let time = 0;
    let spinY = 0.6;

    const ico = createIcosahedron(1.0);
    const outerIco = createIcosahedron(1.38);
    const lightDir = normalize({ x: -0.55, y: -0.75, z: 0.85 });

    // Orbiting neural / data nodes
    const nodes = Array.from({ length: 26 }, (_, i) => {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / 26);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 1.65 + (i % 3) * 0.22;
      return {
        x: r * Math.sin(phi) * Math.cos(theta),
        y: r * Math.cos(phi) * 0.9,
        z: r * Math.sin(phi) * Math.sin(theta),
        size: 2.2 + (i % 3) * 1.1,
        pulse: i * 0.7,
      };
    });

    // Orbiting 3D pixel cubes (signature NCTech banner motif)
    const cubes = [
      { r: 1.92, angle: 0.3, speed: 0.48, yOff: -0.35, size: 0.14, rx: 0.6, ry: 0.3 },
      { r: 1.78, angle: 2.2, speed: -0.36, yOff: 0.45, size: 0.12, rx: 0.2, ry: 0.8 },
      { r: 2.08, angle: 4.1, speed: 0.32, yOff: 0.12, size: 0.11, rx: 0.9, ry: 0.4 },
      { r: 1.62, angle: 5.3, speed: -0.52, yOff: -0.52, size: 0.095, rx: 0.5, ry: 0.9 },
    ];

    // Orbital ring definitions
    const rings = [
      { rx: 1.18, rz: 0.28, radius: 1.72, dash: false, width: 1.8, alpha: 0.62, satCount: 2, satSpeed: 0.9 },
      { rx: 1.38, rz: -0.52, radius: 1.96, dash: true, width: 1.3, alpha: 0.42, satCount: 2, satSpeed: -0.68 },
      { rx: 0.72, rz: 0.86, radius: 1.56, dash: false, width: 1.2, alpha: 0.34, satCount: 1, satSpeed: 1.15 },
    ];

    function resize() {
      const rect = heroCanvas.parentElement.getBoundingClientRect();
      width = Math.max(260, Math.round(rect.width));
      height = Math.max(260, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      heroCanvas.width = width * dpr;
      heroCanvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function project(p, scale, cx, cy, camDist = 5.4) {
      const persp = camDist / (camDist - p.z);
      return {
        x: cx + p.x * scale * persp,
        y: cy + p.y * scale * persp,
        z: p.z,
        s: persp,
      };
    }

    function transformWorld(p, baseRX, baseRY) {
      let q = rotY(p, baseRY);
      q = rotX(q, baseRX);
      return q;
    }

    function drawRingHalf(ring, isFront, baseRX, baseRY, scale, cx, cy) {
      const steps = 84;
      ctx.save();
      ctx.lineWidth = ring.width;
      if (ring.dash) ctx.setLineDash([4, 6]);
      ctx.strokeStyle = rgb(curRing, isFront ? ring.alpha : ring.alpha * 0.38);

      let drawing = false;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        let p = { x: Math.cos(a) * ring.radius, y: Math.sin(a) * ring.radius, z: 0 };
        p = rotX(p, ring.rx);
        p = rotZ(p, ring.rz);
        p = transformWorld(p, baseRX, baseRY);

        const match = isFront ? p.z >= 0 : p.z < 0;
        const proj = project(p, scale, cx, cy);
        if (match) {
          if (!drawing) {
            ctx.moveTo(proj.x, proj.y);
            drawing = true;
          } else {
            ctx.lineTo(proj.x, proj.y);
          }
        } else {
          drawing = false;
        }
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Orbiting satellites on ring
      for (let s = 0; s < ring.satCount; s++) {
        const a = time * ring.satSpeed + (s * Math.PI * 2) / ring.satCount;
        let p = { x: Math.cos(a) * ring.radius, y: Math.sin(a) * ring.radius, z: 0 };
        p = rotX(p, ring.rx);
        p = rotZ(p, ring.rz);
        p = transformWorld(p, baseRX, baseRY);
        if ((isFront && p.z >= 0) || (!isFront && p.z < 0)) {
          const proj = project(p, scale, cx, cy);
          const rad = 4.2 * proj.s;
          const glow = ctx.createRadialGradient(proj.x, proj.y, 0.5, proj.x, proj.y, rad * 3.2);
          glow.addColorStop(0, rgb(curLit, 0.95));
          glow.addColorStop(0.35, rgb(curMid, 0.45));
          glow.addColorStop(1, rgb(curMid, 0));
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(proj.x, proj.y, rad * 3.2, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(proj.x, proj.y, rad * 0.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    function drawCube(cube, baseRX, baseRY, scale, cx, cy) {
      const a = cube.angle + time * cube.speed;
      const center = {
        x: Math.cos(a) * cube.r,
        y: cube.yOff + Math.sin(time * 1.4 + cube.angle) * 0.12,
        z: Math.sin(a) * cube.r,
      };
      const localVerts = createCubeVerts(cube.size).map((v) => {
        let q = rotX(v, time * 0.9 + cube.rx);
        q = rotY(q, time * 1.1 + cube.ry);
        q = { x: q.x + center.x, y: q.y + center.y, z: q.z + center.z };
        return transformWorld(q, baseRX, baseRY);
      });
      const projVerts = localVerts.map((v) => project(v, scale, cx, cy));

      const facesToDraw = CUBE_FACES.map((f) => {
        const v0 = localVerts[f[0]], v1 = localVerts[f[1]], v2 = localVerts[f[2]];
        const e1 = { x: v1.x - v0.x, y: v1.y - v0.y, z: v1.z - v0.z };
        const e2 = { x: v2.x - v0.x, y: v2.y - v0.y, z: v2.z - v0.z };
        const n = normalize(cross(e1, e2));
        const depth = (v0.z + v1.z + v2.z + localVerts[f[3]].z) / 4;
        return { f, n, depth };
      })
        .filter((item) => item.n.z > -0.1)
        .sort((a, b) => a.depth - b.depth);

      facesToDraw.forEach(({ f, n }) => {
        const diff = Math.max(0, dot(n, lightDir));
        const col = lerpColor(curDark, curLit, 0.25 + diff * 0.72);
        ctx.fillStyle = rgb(col, 0.92);
        ctx.strokeStyle = rgb([255, 255, 255], 0.35);
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(projVerts[f[0]].x, projVerts[f[0]].y);
        for (let i = 1; i < 4; i++) ctx.lineTo(projVerts[f[i]].x, projVerts[f[i]].y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
    }

    function render(now) {
      if (!isVisible) {
        rafId = null;
        return;
      }

      const target = MODES[heroController.mode] || MODES.software;
      for (let i = 0; i < 3; i++) {
        curDark[i] = lerp(curDark[i], target.coreDark[i], 0.05);
        curMid[i] = lerp(curMid[i], target.coreMid[i], 0.05);
        curLit[i] = lerp(curLit[i], target.coreLit[i], 0.05);
        curRing[i] = lerp(curRing[i], target.ring[i], 0.05);
      }
      curSpeed = lerp(curSpeed, target.speed, 0.05);
      curTilt = lerp(curTilt, target.tiltTarget, 0.04);

      smoothPX = lerp(smoothPX, pointerX, 0.06);
      smoothPY = lerp(smoothPY, pointerY, 0.06);

      if (!prefersReduced) {
        time += 0.016;
        spinY += curSpeed * 0.012;
      }

      const baseRX = curTilt + smoothPY * 0.42;
      const baseRY = spinY + smoothPX * 0.65;

      const cx = width / 2;
      const cy = height / 2;
      const scale = Math.min(width, height) * 0.21;

      ctx.clearRect(0, 0, width, height);

      // Soft ambient aura glow behind core
      const aura = ctx.createRadialGradient(cx, cy, scale * 0.2, cx, cy, scale * 2.15);
      aura.addColorStop(0, rgb(curLit, 0.26));
      aura.addColorStop(0.45, rgb(curMid, 0.1));
      aura.addColorStop(1, rgb(curMid, 0));
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, scale * 2.15, 0, Math.PI * 2);
      ctx.fill();

      // Subtle floating base shadow disc
      ctx.save();
      const shadowY = cy + scale * 1.98;
      const shadowGrad = ctx.createRadialGradient(cx, shadowY, 4, cx, shadowY, scale * 1.25);
      shadowGrad.addColorStop(0, 'rgba(1, 33, 77, 0.18)');
      shadowGrad.addColorStop(1, 'rgba(1, 33, 77, 0)');
      ctx.fillStyle = shadowGrad;
      ctx.scale(1, 0.22);
      ctx.beginPath();
      ctx.arc(cx, shadowY / 0.22, scale * 1.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Transform neural constellation nodes
      const wNodes = nodes.map((n, i) => {
        const breathe = 1 + Math.sin(time * 1.6 + n.pulse) * 0.04;
        const p = transformWorld({ x: n.x * breathe, y: n.y * breathe, z: n.z * breathe }, baseRX * 0.85, baseRY * 0.72);
        return { p, proj: project(p, scale, cx, cy), size: n.size, idx: i };
      });

      // Back orbital rings
      rings.forEach((r) => drawRingHalf(r, false, baseRX, baseRY, scale, cx, cy));

      // Back neural connections
      ctx.lineWidth = 0.85;
      for (let i = 0; i < wNodes.length; i++) {
        for (let j = i + 1; j < wNodes.length; j++) {
          const a = wNodes[i].p, b = wNodes[j].p;
          if ((a.z + b.z) * 0.5 > 0) continue;
          const dist = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
          if (dist < 1.35) {
            ctx.strokeStyle = rgb(curMid, (1 - dist / 1.35) * 0.24);
            ctx.beginPath();
            ctx.moveTo(wNodes[i].proj.x, wNodes[i].proj.y);
            ctx.lineTo(wNodes[j].proj.x, wNodes[j].proj.y);
            ctx.stroke();
          }
        }
      }

      // Outer glass wireframe lattice (back)
      const oVerts = outerIco.verts.map((v) => transformWorld(v, baseRX * 0.9, -baseRY * 0.55));
      const oProj = oVerts.map((v) => project(v, scale, cx, cy));
      ctx.lineWidth = 0.9;
      outerIco.faces.forEach((f) => {
        const zAvg = (oVerts[f[0]].z + oVerts[f[1]].z + oVerts[f[2]].z) / 3;
        if (zAvg >= 0) return;
        ctx.strokeStyle = rgb(curRing, 0.16);
        ctx.beginPath();
        ctx.moveTo(oProj[f[0]].x, oProj[f[0]].y);
        ctx.lineTo(oProj[f[1]].x, oProj[f[1]].y);
        ctx.lineTo(oProj[f[2]].x, oProj[f[2]].y);
        ctx.closePath();
        ctx.stroke();
      });

      // Solid Lit Geodesic Crystal Core
      const cVerts = ico.verts.map((v) => {
        const bob = Math.sin(time * 1.4) * 0.05;
        return transformWorld({ x: v.x, y: v.y + bob, z: v.z }, baseRX, baseRY);
      });
      const cProj = cVerts.map((v) => project(v, scale, cx, cy));

      const coreFaces = ico.faces
        .map((f) => {
          const v0 = cVerts[f[0]], v1 = cVerts[f[1]], v2 = cVerts[f[2]];
          const e1 = { x: v1.x - v0.x, y: v1.y - v0.y, z: v1.z - v0.z };
          const e2 = { x: v2.x - v0.x, y: v2.y - v0.y, z: v2.z - v0.z };
          const n = normalize(cross(e1, e2));
          const depth = (v0.z + v1.z + v2.z) / 3;
          return { f, n, depth };
        })
        .filter((item) => item.n.z > -0.15)
        .sort((a, b) => a.depth - b.depth);

      coreFaces.forEach(({ f, n }) => {
        const diff = Math.max(0, dot(n, lightDir));
        const halfV = normalize({ x: lightDir.x, y: lightDir.y, z: lightDir.z + 1 });
        const spec = Math.pow(Math.max(0, dot(n, halfV)), 14);
        let col = lerpColor(curDark, curMid, Math.min(1, diff * 1.15));
        col = lerpColor(col, curLit, Math.min(1, spec * 1.1 + Math.max(0, 1 - Math.abs(n.z)) * 0.25));

        ctx.fillStyle = rgb(col, 0.96);
        ctx.strokeStyle = rgb([255, 255, 255], 0.24 + spec * 0.45);
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(cProj[f[0]].x, cProj[f[0]].y);
        ctx.lineTo(cProj[f[1]].x, cProj[f[1]].y);
        ctx.lineTo(cProj[f[2]].x, cProj[f[2]].y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });

      // Outer glass wireframe lattice (front)
      outerIco.faces.forEach((f) => {
        const zAvg = (oVerts[f[0]].z + oVerts[f[1]].z + oVerts[f[2]].z) / 3;
        if (zAvg < 0) return;
        ctx.strokeStyle = rgb(curLit, 0.28);
        ctx.lineWidth = 0.95;
        ctx.beginPath();
        ctx.moveTo(oProj[f[0]].x, oProj[f[0]].y);
        ctx.lineTo(oProj[f[1]].x, oProj[f[1]].y);
        ctx.lineTo(oProj[f[2]].x, oProj[f[2]].y);
        ctx.closePath();
        ctx.stroke();
      });

      // Outer lattice vertices
      oVerts.forEach((v, idx) => {
        if (v.z < 0.05) return;
        const p = oProj[idx];
        ctx.fillStyle = rgb([255, 255, 255], 0.85);
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.2 * p.s, 0, Math.PI * 2);
        ctx.fill();
      });

      // Front orbital rings
      rings.forEach((r) => drawRingHalf(r, true, baseRX, baseRY, scale, cx, cy));

      // Front neural connections & glowing nodes
      ctx.lineWidth = 0.9;
      for (let i = 0; i < wNodes.length; i++) {
        for (let j = i + 1; j < wNodes.length; j++) {
          const a = wNodes[i].p, b = wNodes[j].p;
          if ((a.z + b.z) * 0.5 <= 0) continue;
          const dist = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
          if (dist < 1.35) {
            ctx.strokeStyle = rgb(curLit, (1 - dist / 1.35) * 0.34);
            ctx.beginPath();
            ctx.moveTo(wNodes[i].proj.x, wNodes[i].proj.y);
            ctx.lineTo(wNodes[j].proj.x, wNodes[j].proj.y);
            ctx.stroke();
          }
        }
      }

      wNodes.forEach((n) => {
        const alpha = n.p.z >= 0 ? 0.92 : 0.36;
        const r = n.size * n.proj.s;
        ctx.fillStyle = rgb(n.p.z >= 0 ? curLit : curMid, alpha);
        ctx.beginPath();
        ctx.arc(n.proj.x, n.proj.y, r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Orbiting 3D beveled pixel cubes (NCTech signature)
      cubes.forEach((cube) => drawCube(cube, baseRX, baseRY, scale, cx, cy));

      if (!prefersReduced) {
        rafId = requestAnimationFrame(render);
      }
    }

    function startLoop() {
      if (!rafId && isVisible) {
        rafId = requestAnimationFrame(render);
      }
    }

    resize();
    render(performance.now());

    window.addEventListener('resize', () => {
      resize();
      if (prefersReduced) render(performance.now());
    });

    // Pointer parallax across the entire hero
    const heroSection = document.getElementById('home');
    if (heroSection && !prefersReduced) {
      heroSection.addEventListener('pointermove', (e) => {
        const r = heroSection.getBoundingClientRect();
        pointerX = ((e.clientX - r.left) / r.width - 0.5) * 1.6;
        pointerY = ((e.clientY - r.top) / r.height - 0.5) * 1.2;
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

        // Highlight crest dots every few columns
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
