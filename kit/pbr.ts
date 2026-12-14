// Ocean Bridge Preview · PROCEDURAL PBR MATERIALS (albedo + roughness + bump + caustics + light shafts)
// Cached canvas textures so Three.js + Remotion stay fast and 100% deterministic.
import * as THREE from "three";

const rnd = (s: number) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };

const makeCanvasTex = (w: number, h: number, srgb: boolean, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

const cache = new Map<string, THREE.MeshStandardMaterial>();

/** Weathered industrial marine steel: brushed grain, weld seams, roughness variation, subtle rust/corrosion streaks */
export const pbrSteel = (base = "#425264", rust = 0.35, repeat = 2, seed = 11): THREE.MeshStandardMaterial => {
  const key = `steel|${base}|${rust}|${repeat}|${seed}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const col = makeCanvasTex(512, 512, true, (g) => {
    const R = rnd(seed);
    g.fillStyle = base;
    g.fillRect(0, 0, 512, 512);
    // Subtle vertical brushed streaks & water staining
    for (let i = 0; i < 180; i++) {
      const x = R() * 512, y = R() * 512, h = 40 + R() * 140;
      g.fillStyle = R() < 0.5 ? `rgba(255,255,255,${0.03 + R() * 0.04})` : `rgba(10,18,26,${0.05 + R() * 0.08})`;
      g.fillRect(x, y, 2 + R() * 5, h);
    }
    // Plate seam lines
    g.strokeStyle = "rgba(12,18,24,0.45)";
    g.lineWidth = 3;
    g.beginPath(); g.moveTo(0, 256); g.lineTo(512, 256); g.moveTo(256, 0); g.lineTo(256, 512); g.stroke();
    // Subtle marine rust / oxide patches along seams
    const nRust = Math.floor(28 * rust);
    for (let i = 0; i < nRust; i++) {
      const x = R() * 512, y = R() < 0.5 ? 256 + (R() - 0.5) * 44 : R() * 512;
      const rx = 12 + R() * 38, ry = 8 + R() * 26;
      const gr = g.createRadialGradient(x, y, 1, x, y, Math.max(rx, ry));
      gr.addColorStop(0, `rgba(148, 72, 34, ${0.38 * rust})`);
      gr.addColorStop(0.6, `rgba(112, 58, 28, ${0.18 * rust})`);
      gr.addColorStop(1, "rgba(112, 58, 28, 0)");
      g.fillStyle = gr;
      g.beginPath(); g.ellipse(x, y, rx, ry, R() * Math.PI, 0, Math.PI * 2); g.fill();
    }
  });

  const rough = makeCanvasTex(512, 512, false, (g) => {
    const R = rnd(seed + 101);
    g.fillStyle = "#6c6c6c"; // ~0.42 base roughness
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 220; i++) {
      const v = Math.floor(75 + R() * 115);
      g.fillStyle = `rgba(${v},${v},${v},0.22)`;
      g.beginPath(); g.arc(R() * 512, R() * 512, 6 + R() * 28, 0, Math.PI * 2); g.fill();
    }
  });

  const bump = makeCanvasTex(512, 512, false, (g) => {
    const R = rnd(seed + 202);
    g.fillStyle = "#808080";
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = "#303030"; g.lineWidth = 4;
    g.beginPath(); g.moveTo(0, 256); g.lineTo(512, 256); g.moveTo(256, 0); g.lineTo(256, 512); g.stroke();
    for (let i = 0; i < 300; i++) {
      const v = Math.floor(100 + R() * 60);
      g.fillStyle = `rgba(${v},${v},${v},0.3)`;
      g.fillRect(R() * 512, R() * 512, 3 + R() * 6, 3 + R() * 14);
    }
  });

  for (const t of [col, rough, bump]) t.repeat.set(repeat, repeat);
  const m = new THREE.MeshStandardMaterial({
    map: col, roughnessMap: rough, bumpMap: bump, bumpScale: 0.035,
    metalness: 0.68, roughness: 0.55, side: THREE.DoubleSide,
  });
  cache.set(key, m);
  return m;
};

/** Marine reinforced concrete: formwork seams, tie-holes, aggregate pitting, greenish underwater mineral staining */
export const pbrConcrete = (base = "#9aa3a8", repeat = 2, seed = 21): THREE.MeshStandardMaterial => {
  const key = `conc|${base}|${repeat}|${seed}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const col = makeCanvasTex(512, 512, true, (g) => {
    const R = rnd(seed);
    g.fillStyle = base;
    g.fillRect(0, 0, 512, 512);
    // Subtle blotchy concrete variation
    for (let i = 0; i < 160; i++) {
      const dark = R() < 0.55;
      g.fillStyle = dark ? `rgba(38,48,52,${0.06 + R() * 0.08})` : `rgba(230,236,238,${0.05 + R() * 0.06})`;
      g.beginPath(); g.arc(R() * 512, R() * 512, 10 + R() * 44, 0, Math.PI * 2); g.fill();
    }
    // Formwork horizontal joint lines & tie-rod holes
    g.strokeStyle = "rgba(32,40,44,0.32)"; g.lineWidth = 2;
    for (const y of [128, 256, 384]) {
      g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke();
      for (const x of [64, 192, 320, 448]) {
        g.fillStyle = "rgba(25,32,36,0.52)";
        g.beginPath(); g.arc(x, y - 64, 5, 0, Math.PI * 2); g.fill();
      }
    }
    // Subtle algae/mineral wash near bottom
    const gr = g.createLinearGradient(0, 320, 0, 512);
    gr.addColorStop(0, "rgba(28, 72, 62, 0)");
    gr.addColorStop(1, "rgba(28, 72, 62, 0.34)");
    g.fillStyle = gr; g.fillRect(0, 320, 512, 192);
    // Fine aggregate speckles
    for (let i = 0; i < 700; i++) {
      g.fillStyle = R() < 0.5 ? "rgba(20,24,28,0.18)" : "rgba(245,248,250,0.14)";
      g.fillRect(R() * 512, R() * 512, 2, 2);
    }
  });

  const bump = makeCanvasTex(512, 512, false, (g) => {
    const R = rnd(seed + 55);
    g.fillStyle = "#808080"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1200; i++) {
      const v = Math.floor(70 + R() * 115);
      g.fillStyle = `rgba(${v},${v},${v},0.45)`;
      g.fillRect(R() * 512, R() * 512, 2 + R() * 4, 2 + R() * 4);
    }
    g.strokeStyle = "#353535"; g.lineWidth = 3;
    for (const y of [128, 256, 384]) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  });

  for (const t of [col, bump]) t.repeat.set(repeat, repeat);
  const m = new THREE.MeshStandardMaterial({
    map: col, bumpMap: bump, bumpScale: 0.06,
    roughness: 0.88, metalness: 0.04, side: THREE.DoubleSide,
  });
  cache.set(key, m);
  return m;
};

/** Sandy-muddy ocean floor with directional current ripples, silt pockets, and gravel specks */
export const pbrSeabed = (repeat = 8, seed = 31): THREE.MeshStandardMaterial => {
  const key = `seabed|${repeat}|${seed}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const col = makeCanvasTex(512, 512, true, (g) => {
    const R = rnd(seed);
    g.fillStyle = "#6e614b";
    g.fillRect(0, 0, 512, 512);
    // Soft underwater sand ripples
    for (let y = 0; y < 512; y += 22) {
      const gr = g.createLinearGradient(0, y, 0, y + 22);
      gr.addColorStop(0, "rgba(182,164,126,0.22)");
      gr.addColorStop(0.5, "rgba(42,36,28,0.22)");
      gr.addColorStop(1, "rgba(182,164,126,0.22)");
      g.fillStyle = gr;
      g.fillRect(0, y, 512, 22);
    }
    // Silt & gravel variation
    for (let i = 0; i < 600; i++) {
      g.fillStyle = R() < 0.5 ? "rgba(32,28,22,0.22)" : "rgba(195,180,146,0.18)";
      g.beginPath(); g.arc(R() * 512, R() * 512, 1.5 + R() * 4.5, 0, Math.PI * 2); g.fill();
    }
  });

  const bump = makeCanvasTex(512, 512, false, (g) => {
    g.fillStyle = "#808080"; g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 22) {
      const gr = g.createLinearGradient(0, y, 0, y + 22);
      gr.addColorStop(0, "#b8b8b8"); gr.addColorStop(0.5, "#484848"); gr.addColorStop(1, "#b8b8b8");
      g.fillStyle = gr; g.fillRect(0, y, 512, 22);
    }
  });

  for (const t of [col, bump]) t.repeat.set(repeat, repeat);
  const m = new THREE.MeshStandardMaterial({
    map: col, bumpMap: bump, bumpScale: 0.14, roughness: 0.94, metalness: 0.02,
  });
  cache.set(key, m);
  return m;
};

/** Basalt / sedimentary underwater rock with mossy marine patina */
export const pbrRock = (base = "#4c545a", seed = 41): THREE.MeshStandardMaterial => {
  const key = `rock|${base}|${seed}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const col = makeCanvasTex(512, 512, true, (g) => {
    const R = rnd(seed);
    g.fillStyle = base; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 180; i++) {
      const pick = R();
      g.fillStyle = pick < 0.4 ? "rgba(22,28,32,0.25)" : pick < 0.75 ? "rgba(128,138,142,0.18)" : "rgba(46,96,74,0.22)";
      g.beginPath(); g.ellipse(R() * 512, R() * 512, 10 + R() * 38, 6 + R() * 24, R() * Math.PI, 0, Math.PI * 2); g.fill();
    }
  });
  const bump = makeCanvasTex(512, 512, false, (g) => {
    const R = rnd(seed + 7);
    g.fillStyle = "#808080"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 240; i++) {
      const v = Math.floor(45 + R() * 165);
      g.fillStyle = `rgba(${v},${v},${v},0.35)`;
      g.beginPath(); g.arc(R() * 512, R() * 512, 4 + R() * 20, 0, Math.PI * 2); g.fill();
    }
  });
  const m = new THREE.MeshStandardMaterial({ map: col, bumpMap: bump, bumpScale: 0.12, roughness: 0.9, metalness: 0.05 });
  cache.set(key, m);
  return m;
};

/** Yellow-and-black industrial hazard stripe material for walkways and safety trim */
export const pbrHazard = (): THREE.MeshStandardMaterial => {
  const key = "hazard";
  const hit = cache.get(key);
  if (hit) return hit;
  const col = makeCanvasTex(256, 256, true, (g) => {
    g.fillStyle = "#e0a826"; g.fillRect(0, 0, 256, 256);
    g.fillStyle = "#1d2228";
    for (let i = -256; i < 512; i += 64) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 32, 0); g.lineTo(i - 224, 256); g.lineTo(i - 256, 256); g.closePath(); g.fill();
    }
  });
  col.repeat.set(4, 1);
  const m = new THREE.MeshStandardMaterial({ map: col, roughness: 0.55, metalness: 0.2 });
  cache.set(key, m);
  return m;
};

/** Animated underwater caustic light network texture (true tiled 2D Voronoi cellular web on black for AdditiveBlending) */
let causticTexCache: THREE.CanvasTexture | null = null;
export const causticTexture = (): THREE.CanvasTexture => {
  if (causticTexCache) return causticTexCache;
  causticTexCache = makeCanvasTex(256, 256, true, (g) => {
    const R = rnd(77), W = 256, N = 28;
    const pts = Array.from({ length: N }, () => [R() * W, R() * W]);
    const img = g.createImageData(W, W);
    const d = img.data;
    for (let y = 0; y < W; y++) {
      for (let x = 0; x < W; x++) {
        let d1 = 1e9, d2 = 1e9;
        for (let k = 0; k < N; k++) {
          let dx = Math.abs(x - pts[k][0]); if (dx > W / 2) dx = W - dx;
          let dy = Math.abs(y - pts[k][1]); if (dy > W / 2) dy = W - dy;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < d1) { d2 = d1; d1 = dist; } else if (dist < d2) { d2 = dist; }
        }
        // Bright caustic ridge where F2 - F1 is small (cell boundary!)
        const edge = Math.max(0, 1 - (d2 - d1) / 8.5);
        const v = Math.pow(edge, 2.2);
        const idx = (y * W + x) * 4;
        d[idx] = Math.min(255, Math.floor(v * 150));
        d[idx + 1] = Math.min(255, Math.floor(v * 238));
        d[idx + 2] = Math.min(255, Math.floor(v * 255));
        d[idx + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
  });
  causticTexCache.repeat.set(7, 7);
  return causticTexCache;
};

/** Soft vertical volumetric light shaft texture (feathered at top, bottom, and both sides — zero hard edges) */
let rayTexCache: THREE.CanvasTexture | null = null;
export const lightRayTexture = (): THREE.CanvasTexture => {
  if (rayTexCache) return rayTexCache;
  rayTexCache = makeCanvasTex(256, 512, true, (g) => {
    g.clearRect(0, 0, 256, 512);
    const vGrad = g.createLinearGradient(0, 0, 0, 512);
    vGrad.addColorStop(0.0, "rgba(170, 245, 255, 0.0)");
    vGrad.addColorStop(0.14, "rgba(170, 245, 255, 0.42)");
    vGrad.addColorStop(0.45, "rgba(110, 222, 248, 0.18)");
    vGrad.addColorStop(0.85, "rgba(60, 175, 215, 0.04)");
    vGrad.addColorStop(1.0, "rgba(40, 140, 190, 0.0)");
    g.fillStyle = vGrad;
    g.fillRect(0, 0, 256, 512);
    g.globalCompositeOperation = "destination-in";
    const hGrad = g.createLinearGradient(0, 0, 256, 0);
    hGrad.addColorStop(0.0, "rgba(255,255,255,0)");
    hGrad.addColorStop(0.28, "rgba(255,255,255,0.45)");
    hGrad.addColorStop(0.5, "rgba(255,255,255,1)");
    hGrad.addColorStop(0.72, "rgba(255,255,255,0.45)");
    hGrad.addColorStop(1.0, "rgba(255,255,255,0)");
    g.fillStyle = hGrad;
    g.fillRect(0, 0, 256, 512);
  });
  rayTexCache.wrapS = rayTexCache.wrapT = THREE.ClampToEdgeWrapping;
  return rayTexCache;
};

/** Geological cutaway strata texture: rich layered silt, dark mud, embedded cobbles, and fractured bedrock */
export const pbrStrata = (type: "mud" | "rock"): THREE.MeshStandardMaterial => {
  const key = `strata|${type}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const col = makeCanvasTex(1024, 256, true, (g) => {
    const R = rnd(type === "mud" ? 88 : 99);
    if (type === "mud") {
      const gr = g.createLinearGradient(0, 0, 0, 256);
      gr.addColorStop(0, "#755d42");
      gr.addColorStop(0.35, "#5c432b");
      gr.addColorStop(1, "#3f2c1c");
      g.fillStyle = gr; g.fillRect(0, 0, 1024, 256);
      // Organic sedimentary bands
      for (let i = 0; i < 16; i++) {
        const y = R() * 256;
        g.fillStyle = R() < 0.5 ? "rgba(32,20,10,0.22)" : "rgba(155,126,88,0.14)";
        g.fillRect(0, y, 1024, 4 + R() * 14);
      }
      // Small realistic pebbles & roots
      for (let i = 0; i < 240; i++) {
        g.fillStyle = R() < 0.6 ? "rgba(42,30,18,0.45)" : "rgba(140,124,104,0.38)";
        g.beginPath(); g.ellipse(R() * 1024, R() * 256, 3 + R() * 9, 2 + R() * 6, R() * 3, 0, Math.PI * 2); g.fill();
      }
    } else {
      const gr = g.createLinearGradient(0, 0, 0, 256);
      gr.addColorStop(0, "#464b56");
      gr.addColorStop(1, "#272b34");
      g.fillStyle = gr; g.fillRect(0, 0, 1024, 256);
      // Angular rock fracture lines
      g.strokeStyle = "rgba(14,16,22,0.55)"; g.lineWidth = 2.5;
      for (let i = 0; i < 38; i++) {
        const x = R() * 1024, y = R() * 256;
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - 0.5) * 90, y + (R() - 0.5) * 70); g.stroke();
      }
      for (let i = 0; i < 140; i++) {
        g.fillStyle = R() < 0.5 ? "rgba(110,118,132,0.16)" : "rgba(18,20,26,0.24)";
        g.fillRect(R() * 1024, R() * 256, 12 + R() * 34, 4 + R() * 12);
      }
    }
  });
  const m = new THREE.MeshStandardMaterial({ map: col, roughness: 0.92, metalness: 0.04 });
  cache.set(key, m);
  return m;
};
