/**
 * IKIGAI COMPANY — HERO WEBGL PARTICLE ENGINE (Active Theory Inspired)
 * Zero dependencies · Pure WebGL1 + Additive Blending + Canvas 2D Fallback
 * Shapes: 01 IKIGAI (from official PNG) -> 02 NFC -> 03 SITES 3D -> 04 AUTOMAÇÃO
 */
(function () {
  'use strict';

  const SHAPES = [
    { id: 'ikigai', code: '01', title: 'IKIGAI COMPANY', sub: 'Ponte entre o físico e o digital' },
    { id: 'nfc', code: '02', title: 'CONEXÃO NFC', sub: 'Aproxime no balcão ou cartão' },
    { id: 'sites-3d', code: '03', title: 'EXPERIÊNCIAS 3D', sub: 'Landing pages interativas em WebGL' },
    { id: 'automacao', code: '04', title: 'AUTOMAÇÃO & VÍDEO', sub: 'Fluxo inteligente e produção comercial' }
  ];

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function seededRandom(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return function () {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  // Fallback geometric 4-lobe knot while official PNG decodes (~10ms)
  function buildGeometricKnot(count, colorsOut, rand) {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const t = (i / count) * Math.PI * 2;
      if (i < count * 0.85) {
        const k = i % 4;
        const angleOff = (k * Math.PI) / 2;
        const r = 0.62 + 0.34 * Math.cos(t * 2.0);
        const jitter = (rand() - 0.5) * 0.14;
        const theta = t + angleOff * 0.25;
        pos[i3] = Math.cos(theta) * (r + jitter) * 1.15;
        pos[i3 + 1] = Math.sin(theta) * (r + jitter) * 1.15;
        pos[i3 + 2] = (Math.sin(t * 4.0) * 0.22 + (rand() - 0.5) * 0.14);
        colorsOut[i] = rand() < 0.25 ? 0.85 : 0.12;
      } else {
        const a = rand() * Math.PI * 2;
        const rad = 1.48 + (rand() - 0.5) * 0.12;
        pos[i3] = Math.cos(a) * rad;
        pos[i3 + 1] = Math.sin(a) * rad;
        pos[i3 + 2] = (rand() - 0.5) * 0.16;
        colorsOut[i] = 0.92;
      }
    }
    return pos;
  }

  // Sample official IKIGAI symbol pixels into 3D particles
  function sampleIkigaiFromImage(img, count, colorsOut, rand) {
    const size = 200;
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const ctx = off.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;

    ctx.clearRect(0, 0, size, size);
    ctx.drawImage(img, 0, 0, size, size);
    const data = ctx.getImageData(0, 0, size, size).data;

    const pts = [];
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const idx = (y * size + x) * 4;
        const a = data[idx + 3];
        if (a > 110) {
          const lum = (data[idx] + data[idx + 1] + data[idx + 2]) / (3 * 255);
          pts.push({
            nx: ((x / size) - 0.5) * 2.55,
            ny: -((y / size) - 0.5) * 2.55,
            lum
          });
        }
      }
    }
    if (pts.length < 50) return null;

    const pos = new Float32Array(count * 3);
    const mainLimit = Math.floor(count * 0.86);
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      if (i < mainLimit) {
        const p = pts[Math.floor(rand() * pts.length)];
        pos[i3] = p.nx + (rand() - 0.5) * 0.025;
        pos[i3 + 1] = p.ny + (rand() - 0.5) * 0.025;
        pos[i3 + 2] = (p.lum - 0.5) * 0.36 + (rand() - 0.5) * 0.12;
        colorsOut[i] = rand() < 0.22 ? 0.78 : 0.08 + p.lum * 0.15;
      } else {
        const a = rand() * Math.PI * 2;
        const r = 1.54 + (rand() - 0.5) * 0.1;
        pos[i3] = Math.cos(a) * r;
        pos[i3 + 1] = Math.sin(a) * r;
        pos[i3 + 2] = (rand() - 0.5) * 0.18;
        colorsOut[i] = 0.95;
      }
    }
    return pos;
  }

  // Shape 02: Beveled NFC Card/Totem + 4 concentric NFC waves
  function buildNfcShape(count, colorsOut, rand) {
    const pos = new Float32Array(count * 3);
    const cardEnd = Math.floor(count * 0.56);
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      if (i < cardEnd) {
        // Vertical beveled slab tilted in space + bright central NFC core
        const isCore = i < Math.floor(count * 0.14);
        let x, y, z;
        if (isCore) {
          const a = rand() * Math.PI * 2;
          const r = Math.sqrt(rand()) * 0.24;
          x = Math.cos(a) * r;
          y = Math.sin(a) * r;
          z = 0.08 + (rand() - 0.5) * 0.04;
          colorsOut[i] = 0.05; // crisp platinum chip core
        } else if (rand() < 0.35) {
          // Sharp beveled perimeter frame
          const side = Math.floor(rand() * 4);
          const u = (rand() - 0.5) * 2;
          const w = 0.72, h = 1.05;
          if (side === 0) { x = u * w; y = h; }
          else if (side === 1) { x = u * w; y = -h; }
          else if (side === 2) { x = w; y = u * h; }
          else { x = -w; y = u * h; }
          z = (rand() - 0.5) * 0.08;
          colorsOut[i] = 0.72;
        } else {
          x = (rand() - 0.5) * 1.42;
          y = (rand() - 0.5) * 2.08;
          z = (rand() - 0.5) * 0.07;
          colorsOut[i] = 0.28 + rand() * 0.25;
        }
        // Slight 3D architectural tilt
        const ty = y * Math.cos(0.18) - z * Math.sin(0.18);
        const tz = y * Math.sin(0.18) + z * Math.cos(0.18);
        const tx = x * Math.cos(-0.28) - tz * Math.sin(-0.28);
        const fz = x * Math.sin(-0.28) + tz * Math.cos(-0.28);
        pos[i3] = tx - 0.16;
        pos[i3 + 1] = ty;
        pos[i3 + 2] = fz;
      } else {
        // 4 concentric NFC waves radiating outward
        const waveIdx = i % 4;
        const r = 0.58 + waveIdx * 0.32 + (rand() - 0.5) * 0.045;
        const angle = (rand() - 0.5) * Math.PI * 0.72;
        const zWave = 0.24 + waveIdx * 0.18 + (rand() - 0.5) * 0.06;
        pos[i3] = 0.12 + Math.cos(angle) * r;
        pos[i3 + 1] = Math.sin(angle) * r;
        pos[i3 + 2] = zWave;
        colorsOut[i] = 0.94;
      }
    }
    return pos;
  }

  // Shape 03: Double Fibonacci Sphere + 2 crossed orbital rings
  function buildSites3dShape(count, colorsOut, rand) {
    const pos = new Float32Array(count * 3);
    const sphereCount = Math.floor(count * 0.70);
    const ga = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      if (i < sphereCount) {
        const y = 1 - (i / Math.max(1, sphereCount - 1)) * 2;
        const rad = Math.sqrt(Math.max(0, 1 - y * y));
        const theta = i * ga;
        const shell = (i % 5 === 0) ? 0.58 : 1.05;
        pos[i3] = Math.cos(theta) * rad * shell + (rand() - 0.5) * 0.02;
        pos[i3 + 1] = y * shell + (rand() - 0.5) * 0.02;
        pos[i3 + 2] = Math.sin(theta) * rad * shell + (rand() - 0.5) * 0.02;
        colorsOut[i] = shell < 0.8 ? 0.92 : (rand() < 0.35 ? 0.75 : 0.15);
      } else {
        const ring = i % 2;
        const a = rand() * Math.PI * 2;
        const r = 1.48 + (rand() - 0.5) * 0.07;
        const rx = Math.cos(a) * r;
        const ry = Math.sin(a) * r;
        const rz = (rand() - 0.5) * 0.06;
        if (ring === 0) {
          pos[i3] = rx;
          pos[i3 + 1] = ry * Math.cos(0.65) - rz * Math.sin(0.65);
          pos[i3 + 2] = ry * Math.sin(0.65) + rz * Math.cos(0.65);
        } else {
          pos[i3] = rx * Math.cos(0.55) - rz * Math.sin(0.55);
          pos[i3 + 1] = ry * Math.cos(-0.62) - rx * Math.sin(0.55) * 0.35;
          pos[i3 + 2] = ry * Math.sin(-0.62) + rz * Math.cos(0.55);
        }
        colorsOut[i] = 0.88;
      }
    }
    return pos;
  }

  // Shape 04: 6 spatial hubs connected by dense particle streams
  function buildAutomationShape(count, colorsOut, rand) {
    const pos = new Float32Array(count * 3);
    const hubs = [];
    for (let h = 0; h < 6; h++) {
      const a = (h / 6) * Math.PI * 2 + 0.22;
      const r = h % 2 === 0 ? 1.25 : 1.05;
      hubs.push([
        Math.cos(a) * r,
        Math.sin(a) * r * 0.86,
        Math.sin(h * 1.7) * 0.42
      ]);
    }
    const edges = [
      [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0],
      [0, 3], [1, 4], [2, 5]
    ];
    const hubLimit = Math.floor(count * 0.42);
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      if (i < hubLimit) {
        const hub = hubs[i % 6];
        const a = rand() * Math.PI * 2;
        const b = Math.acos(2 * rand() - 1);
        const rad = Math.cbrt(rand()) * 0.24;
        pos[i3] = hub[0] + rad * Math.sin(b) * Math.cos(a);
        pos[i3 + 1] = hub[1] + rad * Math.sin(b) * Math.sin(a);
        pos[i3 + 2] = hub[2] + rad * Math.cos(b);
        colorsOut[i] = 0.14; // bright platinum hubs
      } else {
        const edge = edges[i % edges.length];
        const pA = hubs[edge[0]], pB = hubs[edge[1]];
        const t = rand();
        const arc = Math.sin(t * Math.PI) * 0.16;
        pos[i3] = pA[0] + (pB[0] - pA[0]) * t + (rand() - 0.5) * 0.045;
        pos[i3 + 1] = pA[1] + (pB[1] - pA[1]) * t + arc + (rand() - 0.5) * 0.045;
        pos[i3 + 2] = pA[2] + (pB[2] - pA[2]) * t + (rand() - 0.5) * 0.06;
        colorsOut[i] = 0.92; // glowing cobalt streams
      }
    }
    return pos;
  }

  // Build 140 subtle filament segments connecting representative vertices of a shape
  function buildFilamentsForShape(posArr, particleCount, filamentCount, rand) {
    const out = new Float32Array(filamentCount * 2 * 3);
    const step = Math.max(1, Math.floor(particleCount / (filamentCount * 2)));
    for (let f = 0; f < filamentCount; f++) {
      const idxA = Math.min(particleCount - 1, f * step * 2);
      // Connect nearby indices or across lobes for structure
      let bestIdxB = (idxA + Math.floor(12 + rand() * 38)) % particleCount;
      let bestDist = Infinity;
      for (let probe = 0; probe < 10; probe++) {
        const cand = Math.floor(rand() * particleCount);
        const dx = posArr[cand * 3] - posArr[idxA * 3];
        const dy = posArr[cand * 3 + 1] - posArr[idxA * 3 + 1];
        const dz = posArr[cand * 3 + 2] - posArr[idxA * 3 + 2];
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 > 0.04 && d2 < 0.45 && d2 < bestDist) {
          bestDist = d2;
          bestIdxB = cand;
        }
      }
      const o = f * 6;
      out[o] = posArr[idxA * 3];
      out[o + 1] = posArr[idxA * 3 + 1];
      out[o + 2] = posArr[idxA * 3 + 2];
      out[o + 3] = posArr[bestIdxB * 3];
      out[o + 4] = posArr[bestIdxB * 3 + 1];
      out[o + 5] = posArr[bestIdxB * 3 + 2];
    }
    return out;
  }

  window.initIkigaiHeroParticles = function (options) {
    const opts = options || {};
    const canvas = document.getElementById(opts.canvasId || 'ik-hero-canvas');
    const heroEl = document.getElementById(opts.heroId || 'hero');
    if (!canvas || !heroEl) return null;

    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.innerWidth < 1024;
    const COUNT = isMobile ? 3800 : 9000;
    const FILAMENTS = isMobile ? 75 : 140;
    const rand = seededRandom(42026);

    const col0 = new Float32Array(COUNT);
    const col1 = new Float32Array(COUNT);
    const col2 = new Float32Array(COUNT);
    const col3 = new Float32Array(COUNT);

    const shapeBuffers = [
      buildGeometricKnot(COUNT, col0, rand),
      buildNfcShape(COUNT, col1, rand),
      buildSites3dShape(COUNT, col2, rand),
      buildAutomationShape(COUNT, col3, rand)
    ];
    const colorBuffers = [col0, col1, col2, col3];
    const filamentBuffers = shapeBuffers.map((sb) => buildFilamentsForShape(sb, COUNT, FILAMENTS, rand));

    const seeds = new Float32Array(COUNT * 3);
    for (let i = 0; i < COUNT; i++) {
      seeds[i * 3] = rand() * Math.PI * 2;
      seeds[i * 3 + 1] = 0.65 + rand() * 0.9;
      seeds[i * 3 + 2] = rand();
    }

    const gl = canvas.getContext('webgl', { alpha: true, antialias: false, powerPreference: 'high-performance' })
            || canvas.getContext('experimental-webgl', { alpha: true, antialias: false });

    let currentIdx = 0;
    let targetIdx = 0;
    let morphProgress = 1;
    let morphStart = 0;
    let morphDuration = 1350;
    let autoTimer = null;
    let scrollExplode = 0;
    let targetRotX = 0, targetRotY = 0;
    let curRotX = 0, curRotY = 0;
    let mouse3D = [0, 0, 0];
    let mouseActive = 0;
    let shockOrigin = [0, 0, 0.2];
    let shockProgress = 1.0;
    let isHeroVisible = true;
    let rafId = 0;

    function notifyShape(idx) {
      if (typeof opts.onShapeChange === 'function') {
        opts.onShapeChange(idx, SHAPES[idx]);
      }
    }

    // Load official IKIGAI symbol PNG and upgrade Shape 01 buffer seamlessly
    const symImg = new Image();
    symImg.onload = function () {
      const sampled = sampleIkigaiFromImage(symImg, COUNT, col0, seededRandom(777));
      if (!sampled) return;
      shapeBuffers[0] = sampled;
      filamentBuffers[0] = buildFilamentsForShape(sampled, COUNT, FILAMENTS, seededRandom(888));
      if (gl && glOps) {
        glOps.refreshShapeBuffers(0);
      } else if (fallback2d) {
        fallback2d.renderStatic();
      }
    };
    symImg.src = opts.symbolSrc || 'assets/images/ikigai-simbolo-transparente.png';

    // Canvas 2D fallback if WebGL is unavailable
    let fallback2d = null;
    if (!gl) {
      const ctx2d = canvas.getContext('2d');
      fallback2d = {
        renderStatic: function () {
          if (!ctx2d) return;
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          const rect = heroEl.getBoundingClientRect();
          canvas.width = Math.max(1, Math.round(rect.width * dpr));
          canvas.height = Math.max(1, Math.round(rect.height * dpr));
          ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx2d.clearRect(0, 0, rect.width, rect.height);
          const scale = Math.min(rect.width, rect.height) * 0.28;
          const cx = rect.width * 0.5, cy = rect.height * 0.46;
          const arr = shapeBuffers[targetIdx];
          const cols = colorBuffers[targetIdx];
          for (let i = 0; i < COUNT; i += 2) {
            const x = cx + arr[i * 3] * scale;
            const y = cy - arr[i * 3 + 1] * scale;
            ctx2d.fillStyle = cols[i] > 0.55 ? 'rgba(59,130,246,0.65)' : 'rgba(242,244,248,0.6)';
            ctx2d.fillRect(x, y, 2, 2);
          }
        }
      };
      fallback2d.renderStatic();
      window.addEventListener('resize', fallback2d.renderStatic);
      notifyShape(0);
      return {
        setShape: function (idx) {
          targetIdx = idx % SHAPES.length;
          notifyShape(targetIdx);
          fallback2d.renderStatic();
        },
        getShapes: function () { return SHAPES; }
      };
    }

    // Compile WebGL programs
    function compileShader(type, src) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        throw new Error(gl.getShaderInfoLog(sh) || 'Shader compile error');
      }
      return sh;
    }

    function createProgram(vsSrc, fsSrc) {
      const p = gl.createProgram();
      gl.attachShader(p, compileShader(gl.VERTEX_SHADER, vsSrc));
      gl.attachShader(p, compileShader(gl.FRAGMENT_SHADER, fsSrc));
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(p) || 'Program link error');
      }
      return p;
    }

    const ptVS = `
      attribute vec3 aPosA;
      attribute vec3 aPosB;
      attribute vec3 aSeed;
      attribute float aColorA;
      attribute float aColorB;

      uniform float uTime;
      uniform float uMorph;
      uniform float uRotX;
      uniform float uRotY;
      uniform vec2 uAspect;
      uniform float uScale;
      uniform vec3 uMouse3D;
      uniform float uMouseActive;
      uniform vec3 uShockOrigin;
      uniform float uShockProgress;
      uniform float uScrollExplode;
      uniform float uPixelRatio;

      varying float vColorMix;
      varying float vAlpha;
      varying float vBoost;

      void main() {
        float m = uMorph;
        vec3 base = mix(aPosA, aPosB, m);
        float cMix = mix(aColorA, aColorB, m);

        // Swirl turbulence during morph transition
        float swirl = sin(m * 3.14159265) * 0.42;
        float ang = swirl * (aSeed.z * 2.0 - 1.0) * 3.0;
        float ca = cos(ang), sa = sin(ang);
        base.xz = mat2(ca, -sa, sa, ca) * base.xz;
        base.z += swirl * (aSeed.y - 1.0) * 0.85;

        // Subtle living breath
        float breath = uTime * 1.15 + aSeed.x;
        base.x += sin(breath) * 0.018 * aSeed.y;
        base.y += cos(breath * 0.9) * 0.018 * aSeed.y;
        base.z += sin(breath * 0.7 + aSeed.z * 4.0) * 0.025;

        // Cursor magnetic repulsion (Desktop)
        float boost = 0.0;
        if (uMouseActive > 0.01) {
          vec3 dM = base - uMouse3D;
          float distM = length(dM);
          float inf = smoothstep(0.68, 0.0, distM) * uMouseActive;
          base += normalize(dM + vec3(0.0001)) * inf * 0.34;
          boost += inf * 0.9;
        }

        // Spherical cobalt shockwave on tap/click
        if (uShockProgress < 0.99) {
          float waveR = uShockProgress * 2.7;
          float distS = length(base - uShockOrigin);
          float crest = exp(-pow((distS - waveR) * 4.8, 2.0)) * (1.0 - uShockProgress);
          base += normalize(base - uShockOrigin + vec3(0.0001)) * crest * 0.28;
          boost += crest * 1.45;
          cMix = clamp(cMix + crest * 0.75, 0.0, 1.0);
        }

        // Radial dive explosion on page scroll
        if (uScrollExplode > 0.001) {
          vec3 radial = normalize(base + vec3(0.0, 0.0, 0.35));
          base += radial * (uScrollExplode * 2.6 * aSeed.y);
          base.z += uScrollExplode * 2.9;
        }

        // Camera 3D rotation
        float cy = cos(uRotY), sy = sin(uRotY);
        float cx = cos(uRotX), sx = sin(uRotX);
        float x1 = base.x * cy - base.z * sy;
        float z1 = base.x * sy + base.z * cy;
        float y2 = base.y * cx - z1 * sx;
        float z2 = base.y * sx + z1 * cx;

        float camDist = 3.8;
        float depth = max(0.45, camDist - z2);
        float persp = 2.45 / depth;

        vec2 projected = vec2(x1, y2) * persp * uScale * uAspect;
        gl_Position = vec4(projected.x, projected.y + 0.05, z2 * 0.1, 1.0);

        float ptSize = (1.65 + aSeed.y * 1.7 + boost * 1.9) * persp * uPixelRatio;
        gl_PointSize = clamp(ptSize, 1.5, 11.5);

        vColorMix = cMix;
        vBoost = boost;
        vAlpha = clamp(0.42 + (z2 + 1.2) * 0.22 + boost * 0.45, 0.15, 0.98) * (1.0 - uScrollExplode * 0.88);
      }
    `;

    const ptFS = `
      precision mediump float;
      varying float vColorMix;
      varying float vAlpha;
      varying float vBoost;

      void main() {
        float dist = length(gl_PointCoord - vec2(0.5));
        if (dist > 0.5) discard;
        float core = smoothstep(0.5, 0.04, dist);
        float glow = pow(core, 1.65);

        vec3 platinum = vec3(0.95, 0.96, 0.98);
        vec3 cobalt = vec3(0.15, 0.39, 0.92);
        vec3 cobaltBright = vec3(0.38, 0.65, 0.98);

        vec3 tint = mix(platinum, mix(cobalt, cobaltBright, clamp(vBoost, 0.0, 1.0)), vColorMix);
        vec3 finalCol = mix(tint, vec3(1.0), smoothstep(0.18, 0.0, dist) * 0.55);
        gl_FragColor = vec4(finalCol, glow * vAlpha);
      }
    `;

    const lnVS = `
      attribute vec3 aPos;
      uniform float uRotX;
      uniform float uRotY;
      uniform vec2 uAspect;
      uniform float uScale;
      uniform float uScrollExplode;

      void main() {
        vec3 base = aPos;
        if (uScrollExplode > 0.001) {
          base *= (1.0 + uScrollExplode * 1.6);
        }
        float cy = cos(uRotY), sy = sin(uRotY);
        float cx = cos(uRotX), sx = sin(uRotX);
        float x1 = base.x * cy - base.z * sy;
        float z1 = base.x * sy + base.z * cy;
        float y2 = base.y * cx - z1 * sx;
        float z2 = base.y * sx + z1 * cx;
        float persp = 2.45 / max(0.45, 3.8 - z2);
        vec2 projected = vec2(x1, y2) * persp * uScale * uAspect;
        gl_Position = vec4(projected.x, projected.y + 0.05, z2 * 0.1, 1.0);
      }
    `;

    const lnFS = `
      precision mediump float;
      uniform float uLineAlpha;
      void main() {
        gl_FragColor = vec4(0.24, 0.52, 0.96, uLineAlpha);
      }
    `;

    const ptProg = createProgram(ptVS, ptFS);
    const lnProg = createProgram(lnVS, lnFS);

    const bufPosA = gl.createBuffer();
    const bufPosB = gl.createBuffer();
    const bufSeed = gl.createBuffer();
    const bufColA = gl.createBuffer();
    const bufColB = gl.createBuffer();
    const bufLines = gl.createBuffer();

    gl.bindBuffer(gl.ARRAY_BUFFER, bufSeed);
    gl.bufferData(gl.ARRAY_BUFFER, seeds, gl.STATIC_DRAW);

    function uploadPair(idxA, idxB) {
      gl.bindBuffer(gl.ARRAY_BUFFER, bufPosA);
      gl.bufferData(gl.ARRAY_BUFFER, shapeBuffers[idxA], gl.DYNAMIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufPosB);
      gl.bufferData(gl.ARRAY_BUFFER, shapeBuffers[idxB], gl.DYNAMIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufColA);
      gl.bufferData(gl.ARRAY_BUFFER, colorBuffers[idxA], gl.DYNAMIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufColB);
      gl.bufferData(gl.ARRAY_BUFFER, colorBuffers[idxB], gl.DYNAMIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufLines);
      gl.bufferData(gl.ARRAY_BUFFER, filamentBuffers[idxB], gl.DYNAMIC_DRAW);
    }

    const glOps = {
      refreshShapeBuffers: function (idx) {
        if (currentIdx === idx || targetIdx === idx) {
          uploadPair(currentIdx, targetIdx);
        }
      }
    };

    uploadPair(0, 0);

    const ptLoc = {
      aPosA: gl.getAttribLocation(ptProg, 'aPosA'),
      aPosB: gl.getAttribLocation(ptProg, 'aPosB'),
      aSeed: gl.getAttribLocation(ptProg, 'aSeed'),
      aColorA: gl.getAttribLocation(ptProg, 'aColorA'),
      aColorB: gl.getAttribLocation(ptProg, 'aColorB'),
      uTime: gl.getUniformLocation(ptProg, 'uTime'),
      uMorph: gl.getUniformLocation(ptProg, 'uMorph'),
      uRotX: gl.getUniformLocation(ptProg, 'uRotX'),
      uRotY: gl.getUniformLocation(ptProg, 'uRotY'),
      uAspect: gl.getUniformLocation(ptProg, 'uAspect'),
      uScale: gl.getUniformLocation(ptProg, 'uScale'),
      uMouse3D: gl.getUniformLocation(ptProg, 'uMouse3D'),
      uMouseActive: gl.getUniformLocation(ptProg, 'uMouseActive'),
      uShockOrigin: gl.getUniformLocation(ptProg, 'uShockOrigin'),
      uShockProgress: gl.getUniformLocation(ptProg, 'uShockProgress'),
      uScrollExplode: gl.getUniformLocation(ptProg, 'uScrollExplode'),
      uPixelRatio: gl.getUniformLocation(ptProg, 'uPixelRatio')
    };

    const lnLoc = {
      aPos: gl.getAttribLocation(lnProg, 'aPos'),
      uRotX: gl.getUniformLocation(lnProg, 'uRotX'),
      uRotY: gl.getUniformLocation(lnProg, 'uRotY'),
      uAspect: gl.getUniformLocation(lnProg, 'uAspect'),
      uScale: gl.getUniformLocation(lnProg, 'uScale'),
      uScrollExplode: gl.getUniformLocation(lnProg, 'uScrollExplode'),
      uLineAlpha: gl.getUniformLocation(lnProg, 'uLineAlpha')
    };

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    gl.disable(gl.DEPTH_TEST);

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let viewW = 1, viewH = 1, aspectVec = [1, 1], worldScale = 0.72;

    function resize() {
      const rect = heroEl.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      viewW = Math.max(1, rect.width);
      viewH = Math.max(1, rect.height);
      canvas.width = Math.round(viewW * dpr);
      canvas.height = Math.round(viewH * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      const asp = viewW / viewH;
      if (asp >= 1) {
        aspectVec = [1 / asp, 1];
        worldScale = 0.86;
      } else {
        aspectVec = [1, asp];
        worldScale = 0.88;
      }
    }

    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(resize).observe(heroEl);
    } else {
      window.addEventListener('resize', resize);
    }
    resize();

    function triggerShockwave(nx, ny) {
      shockOrigin = [nx * 1.4, ny * 1.4, 0.25];
      shockProgress = 0.0;
    }

    function transitionTo(idx, durMs) {
      const next = ((idx % SHAPES.length) + SHAPES.length) % SHAPES.length;
      if (next === targetIdx && morphProgress >= 1) return;
      currentIdx = targetIdx;
      targetIdx = next;
      uploadPair(currentIdx, targetIdx);
      morphProgress = 0;
      morphStart = performance.now();
      morphDuration = durMs || 1350;
      triggerShockwave(0, 0);
      notifyShape(targetIdx);
    }

    function scheduleAutoMorph(delayMs) {
      clearTimeout(autoTimer);
      if (prefersReduced) return;
      autoTimer = setTimeout(function () {
        if (isHeroVisible) {
          transitionTo(targetIdx + 1, 1350);
        }
        scheduleAutoMorph(4800);
      }, delayMs);
    }

    // Pointer physics: Desktop hover + Mobile tap without blocking pan-y scroll
    let tapStartX = 0, tapStartY = 0, tapDown = false;
    canvas.addEventListener('pointerdown', function (e) {
      tapDown = true;
      tapStartX = e.clientX;
      tapStartY = e.clientY;
    });

    canvas.addEventListener('pointermove', function (e) {
      const rect = canvas.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);
      if (e.pointerType !== 'touch') {
        targetRotY = nx * 0.28;
        targetRotX = -ny * 0.16;
        mouse3D = [nx * 1.35, ny * 1.15, 0.22];
        mouseActive = 1.0;
      } else {
        targetRotY = nx * 0.12;
      }
    }, { passive: true });

    canvas.addEventListener('pointerleave', function () {
      mouseActive = 0.0;
      targetRotX = 0;
      targetRotY = 0;
    });

    canvas.addEventListener('pointerup', function (e) {
      if (!tapDown) return;
      tapDown = false;
      const dist = Math.hypot(e.clientX - tapStartX, e.clientY - tapStartY);
      if (dist < 10) {
        const rect = canvas.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
        const ny = -(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);
        triggerShockwave(nx, ny);
      }
    });

    canvas.addEventListener('pointercancel', function () {
      tapDown = false;
      mouseActive = 0.0;
    });

    function updateScroll() {
      const h = Math.max(400, heroEl.offsetHeight || window.innerHeight);
      scrollExplode = Math.min(1, Math.max(0, window.scrollY / (h * 0.85)));
    }
    window.addEventListener('scroll', updateScroll, { passive: true });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        isHeroVisible = entries[0].isIntersecting;
        if (isHeroVisible && !prefersReduced && !rafId) {
          lastTime = performance.now();
          rafId = requestAnimationFrame(render);
        }
      }, { threshold: 0.05 }).observe(heroEl);
    }

    let lastTime = performance.now();
    function render(now) {
      rafId = 0;
      if (!isHeroVisible && !prefersReduced) return;

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const tSec = now * 0.001;

      if (morphProgress < 1) {
        morphProgress = Math.min(1, (now - morphStart) / morphDuration);
      }
      if (shockProgress < 1) {
        shockProgress = Math.min(1, shockProgress + dt * 1.15);
      }

      const idleYaw = prefersReduced ? 0 : Math.sin(tSec * 0.35) * 0.14;
      const idlePitch = prefersReduced ? 0 : Math.cos(tSec * 0.28) * 0.06;
      curRotY += (targetRotY + idleYaw - curRotY) * Math.min(1, dt * 4.5);
      curRotX += (targetRotX + idlePitch - curRotX) * Math.min(1, dt * 4.5);

      const easedMorph = easeInOutCubic(morphProgress);

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      // Draw Call 1: Subtle structural filaments (fade out during morph)
      const lineAlpha = 0.16 * (1 - Math.sin(easedMorph * Math.PI)) * (1 - scrollExplode);
      if (lineAlpha > 0.01) {
        gl.useProgram(lnProg);
        gl.bindBuffer(gl.ARRAY_BUFFER, bufLines);
        gl.enableVertexAttribArray(lnLoc.aPos);
        gl.vertexAttribPointer(lnLoc.aPos, 3, gl.FLOAT, false, 0, 0);

        gl.uniform1f(lnLoc.uRotX, curRotX);
        gl.uniform1f(lnLoc.uRotY, curRotY);
        gl.uniform2f(lnLoc.uAspect, aspectVec[0], aspectVec[1]);
        gl.uniform1f(lnLoc.uScale, worldScale);
        gl.uniform1f(lnLoc.uScrollExplode, scrollExplode);
        gl.uniform1f(lnLoc.uLineAlpha, lineAlpha);
        gl.drawArrays(gl.LINES, 0, FILAMENTS * 2);
      }

      // Draw Call 2: Living additive particles
      gl.useProgram(ptProg);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufPosA);
      gl.enableVertexAttribArray(ptLoc.aPosA);
      gl.vertexAttribPointer(ptLoc.aPosA, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, bufPosB);
      gl.enableVertexAttribArray(ptLoc.aPosB);
      gl.vertexAttribPointer(ptLoc.aPosB, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, bufSeed);
      gl.enableVertexAttribArray(ptLoc.aSeed);
      gl.vertexAttribPointer(ptLoc.aSeed, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, bufColA);
      gl.enableVertexAttribArray(ptLoc.aColorA);
      gl.vertexAttribPointer(ptLoc.aColorA, 1, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, bufColB);
      gl.enableVertexAttribArray(ptLoc.aColorB);
      gl.vertexAttribPointer(ptLoc.aColorB, 1, gl.FLOAT, false, 0, 0);

      gl.uniform1f(ptLoc.uTime, tSec);
      gl.uniform1f(ptLoc.uMorph, easedMorph);
      gl.uniform1f(ptLoc.uRotX, curRotX);
      gl.uniform1f(ptLoc.uRotY, curRotY);
      gl.uniform2f(ptLoc.uAspect, aspectVec[0], aspectVec[1]);
      gl.uniform1f(ptLoc.uScale, worldScale);
      gl.uniform3f(ptLoc.uMouse3D, mouse3D[0], mouse3D[1], mouse3D[2]);
      gl.uniform1f(ptLoc.uMouseActive, mouseActive);
      gl.uniform3f(ptLoc.uShockOrigin, shockOrigin[0], shockOrigin[1], shockOrigin[2]);
      gl.uniform1f(ptLoc.uShockProgress, shockProgress);
      gl.uniform1f(ptLoc.uScrollExplode, scrollExplode);
      gl.uniform1f(ptLoc.uPixelRatio, dpr);

      gl.drawArrays(gl.POINTS, 0, COUNT);

      if (!prefersReduced && isHeroVisible) {
        rafId = requestAnimationFrame(render);
      }
    }

    notifyShape(0);
    if (prefersReduced) {
      requestAnimationFrame(render);
    } else {
      rafId = requestAnimationFrame(render);
      scheduleAutoMorph(4800);
    }

    const api = {
      setShape: function (idx) {
        transitionTo(idx, 950);
        scheduleAutoMorph(9000);
      },
      setScrollProgress: function (p) {
        scrollExplode = Math.min(1, Math.max(0, p));
      },
      getShapes: function () { return SHAPES; },
      isWebGL: true,
      particleCount: COUNT
    };
    window.ikigaiHeroAPI = api;
    return api;
  };
})();
