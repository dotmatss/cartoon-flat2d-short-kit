// Official Channel Host: KUYA MATSS · Reusable Cartoon Shorts Kit Character Module
// Exact original visual identity preserved from assets/kuyamatss/kuyamatss.png & shorts/page_logo:
//   - Cream piña Barong Tagalog (#F7EED8) + golden calado chest panel (#E6C275) + 4 pearl buttons
//   - Philippine royal blue trousers (#0038A8) + crimson sash (#CE1126)
//   - Traditional conical woven rattan Salakot with crimson/blue trim & ornate brass finial peak
//   - Crisp dark-ink round eyeglasses & curled handlebar mustache synced to face-slide math
import * as THREE from "three";
import { buildCharacter, type Env, type Style3 } from "./build";
import { solvePose, type Face, type Pose3, type V3 } from "./skeleton";
import { paintMat, inkMat, INK } from "./paint";

export const KUYA_MATSS_STYLE: Style3 = {
  stripeA: "#CE1126",
  stripeB: "#F7EED8",
  bandana: "#CE1126",
  dots: "#FCD116",
  skin: "#FFF5E8",
  skinShade: [0.85, 0.81, 0.94],
  clothes: [
    { t: "plain", color: "#F7EED8" },
    { t: "panel", s0: 0.46, s1: 1.18, a: 0.34, color: "#E6C275" },
    { t: "buttons", ang: 0, s0: 0.54, s1: 1.06, n: 4, r: 0.034, color: "#FFFDF6" },
    { t: "band", s0: 0.0, s1: 0.36, color: "#0038A8" },
    { t: "band", s0: 0.36, s1: 0.46, color: "#CE1126" },
  ],
  hat: null,
  hair: { color: "#221614", theta: 0.85 },
  seed: 11,
};

export const KUYA_MATSS_FACES: Record<string, Face> = {
  friendly:  { eyes: "arc", mouth: "laugh", mouthOpen: 0.62, mouthScale: 0.92, brows: { ang: 0.18, height: 0.035 }, eyesY: -0.052 },
  witty:     { eyes: "moon", lid: 0.48, mouth: "smirk", mouthScale: 0.95, brows: { ang: -0.14, height: 0.02 }, eyesY: -0.052 },
  explain:   { eyes: "O", mouth: "teeth", mouthScale: 0.94, brows: { ang: 0.08, height: 0.025 }, eyesY: -0.052 },
  skeptical: { eyes: "moon", lid: 0.55, mouth: "line", mouthTilt: -0.1, brows: { ang: -0.18, height: 0.01 }, eyesY: -0.052 },
  surprised: { eyes: "O", mouth: "o", mouthOpen: 0.8, brows: { ang: 0.22, height: 0.06 }, eyesY: -0.052 },
  sweat:     { eyes: "chevron", mouth: "wavy", brows: { ang: 0.14, height: 0.03 }, eyesY: -0.052 },
};

let cachedSalakotTex: THREE.CanvasTexture | null = null;
function getSalakotTex(): THREE.CanvasTexture {
  if (cachedSalakotTex) return cachedSalakotTex;
  const W = 512, H = 512;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#dfb050";
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "rgba(116, 70, 22, 0.38)";
  ctx.lineWidth = 4;
  for (let i = 0; i < 32; i++) {
    const x = (i / 32) * W;
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  for (let j = 1; j < 18; j++) {
    const y = (j / 18) * H;
    ctx.strokeStyle = j % 3 === 0 ? "rgba(92, 50, 14, 0.55)" : "rgba(140, 88, 30, 0.3)";
    ctx.lineWidth = j % 3 === 0 ? 5 : 3;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  ctx.fillStyle = "#CE1126"; ctx.fillRect(0, H * 0.47, W, H * 0.055);
  ctx.fillStyle = "#0038A8"; ctx.fillRect(0, H * 0.53, W, H * 0.032);
  ctx.fillStyle = "#6e4219"; ctx.fillRect(0, H * 0.57, W, H * 0.05);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  cachedSalakotTex = t;
  return t;
}

function buildSalakot(light: V3): THREE.Group {
  const g = new THREE.Group();
  const inner = inkMat(INK, THREE.BackSide);
  const ink = inkMat(INK);
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.04), new THREE.Vector2(0.44, 0.06), new THREE.Vector2(0.72, 0.035),
    new THREE.Vector2(0.93, -0.01), new THREE.Vector2(0.95, 0.025), new THREE.Vector2(0.88, 0.045),
    new THREE.Vector2(0.68, 0.11), new THREE.Vector2(0.46, 0.21), new THREE.Vector2(0.26, 0.34),
    new THREE.Vector2(0.11, 0.45), new THREE.Vector2(0.0, 0.52),
  ];
  const ptsInk = pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    let tx = b.x - a.x, ty = b.y - a.y;
    const l = Math.hypot(tx, ty) || 1;
    tx /= l; ty /= l;
    return new THREE.Vector2(Math.max(0, p.x + ty * 0.036), p.y - tx * 0.036);
  });
  const mat = paintMat({
    map: getSalakotTex(), shade: [0.76, 0.58, 0.48], bright: 0.05, rim: 0.12, sheen: 0.4, paint: 0.9, light, side: THREE.DoubleSide,
  });
  g.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 48), mat));
  g.add(new THREE.Mesh(new THREE.LatheGeometry(ptsInk, 48), inner));
  const brimRing = new THREE.Mesh(new THREE.TorusGeometry(0.94, 0.02, 8, 52).rotateX(Math.PI / 2), ink);
  brimRing.position.y = 0.015;
  g.add(brimRing);
  const brass = paintMat({ color: "#F2C249", shade: [0.74, 0.54, 0.36], bright: 0.1, rim: 0.16, sheen: 0.65, paint: 0.6, light });
  const baseCap = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.09, 18), brass); baseCap.position.y = 0.51; g.add(baseCap);
  const bead = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 10), brass); bead.position.y = 0.565; g.add(bead);
  const spike = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.11, 12), brass); spike.position.y = 0.65; g.add(spike);
  const beadInk = new THREE.Mesh(new THREE.SphereGeometry(0.078, 14, 10), inner); beadInk.position.copy(bead.position);
  const spikeInk = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.145, 12), inner); spikeInk.position.copy(spike.position);
  g.add(beadInk, spikeInk);
  g.position.set(0, 0.21, 0);
  g.rotation.x = -0.14;
  return g;
}

function buildEyeglasses(dx = 0, comp = 1, zOffset = 0.515): THREE.Group {
  const g = new THREE.Group();
  const frameMat = inkMat("#24151C");
  const lensMat = new THREE.MeshBasicMaterial({ color: "#dff2ff", transparent: true, opacity: 0.18, depthWrite: false, toneMapped: false });
  const glintMat = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.7, depthWrite: false, toneMapped: false });
  const eyeSep = 0.15 * comp, eyeY = 0.042, R = 0.118, tube = 0.013;
  for (const side of [-1, 1]) {
    const eg = new THREE.Group();
    eg.position.set(dx + side * eyeSep, eyeY, 0);
    eg.scale.set(comp, 1, 1);
    eg.add(new THREE.Mesh(new THREE.TorusGeometry(R, tube, 10, 32), frameMat));
    const lens = new THREE.Mesh(new THREE.CircleGeometry(R - tube * 0.5, 24), lensMat);
    lens.position.z = -0.004; eg.add(lens);
    const glint = new THREE.Mesh(new THREE.PlaneGeometry(0.046, 0.014), glintMat);
    glint.position.set(-0.032, 0.034, 0.004); glint.rotation.z = 0.68; eg.add(glint);
    g.add(eg);
  }
  const leftOuterX = dx - eyeSep - R * comp + 0.008;
  const rightOuterX = dx + eyeSep + R * comp - 0.008;
  const leftLen = Math.max(0.04, leftOuterX - (dx >= 0 ? -0.37 : -0.48));
  const rightLen = Math.max(0.04, (dx >= 0 ? 0.44 : 0.46) - rightOuterX);
  const templeL = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, leftLen, 8).rotateZ(Math.PI / 2), frameMat);
  templeL.position.set(leftOuterX - leftLen / 2, eyeY + 0.006, 0); g.add(templeL);
  if (rightLen > 0.04) {
    const templeR = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, rightLen, 8).rotateZ(Math.PI / 2), frameMat);
    templeR.position.set(rightOuterX + rightLen / 2, eyeY + 0.006, 0); g.add(templeR);
  }
  const bridgeCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(dx - (eyeSep - R * comp), eyeY + 0.008, 0),
    new THREE.Vector3(dx, eyeY + 0.042, 0.01),
    new THREE.Vector3(dx + (eyeSep - R * comp), eyeY + 0.008, 0)
  );
  g.add(new THREE.Mesh(new THREE.TubeGeometry(bridgeCurve, 12, 0.013, 8, false), frameMat));
  g.position.set(0, 0, zOffset);
  return g;
}

function buildMustache(dx = 0, comp = 1, zOffset = 0.538): THREE.Group {
  const g = new THREE.Group();
  const mat = inkMat("#24151C");
  for (const side of [-1, 1]) {
    const s = new THREE.Shape();
    s.moveTo(0, 0.022);
    s.bezierCurveTo(side * 0.055, 0.042, side * 0.145, 0.01, side * 0.225, -0.018);
    s.bezierCurveTo(side * 0.258, -0.03, side * 0.275, -0.006, side * 0.255, 0.016);
    s.bezierCurveTo(side * 0.242, -0.012, side * 0.215, -0.056, side * 0.145, -0.058);
    s.bezierCurveTo(side * 0.075, -0.06, side * 0.032, -0.026, 0, -0.022);
    s.closePath();
    g.add(new THREE.Mesh(new THREE.ShapeGeometry(s, 18), mat));
  }
  g.scale.set(comp, 1, 1);
  g.position.set(dx, -0.095, zOffset);
  return g;
}

export function buildKuyaMatss(pose: Pose3, env: Env): THREE.Group {
  const g = buildCharacter(pose, KUYA_MATSS_STYLE, env);
  const camD = new THREE.Vector3(...env.cam);
  const jt = solvePose(pose, camD);
  const toCam = camD.clone().sub(jt.head);
  const dist = Math.max(0.5, toCam.length());
  toCam.normalize();
  const BIAS = 0.42;
  const kc = 1 - BIAS / dist;
  const headPos = jt.head.clone().addScaledVector(toCam, BIAS);

  const headTurn = pose.head?.turn ?? pose.turn;
  const hatMount = new THREE.Group();
  hatMount.position.copy(headPos);
  hatMount.scale.setScalar(kc);
  hatMount.quaternion
    .setFromUnitVectors(new THREE.Vector3(0, 1, 0), jt.headAxis)
    .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), headTurn));
  hatMount.add(buildSalakot(env.light));
  g.add(hatMount);

  const camAz = Math.atan2(toCam.x, toCam.z);
  let rel = headTurn - camAz;
  rel = Math.atan2(Math.sin(rel), Math.cos(rel));
  const a = Math.abs(rel), sg = Math.sign(rel);
  const K = 0.5, G60 = Math.PI / 3, G90 = Math.PI / 2;
  const slide = a <= G60 ? K * Math.sin(a) : a <= G90 ? 0.433 + 0.42 * ((a - G60) / (G90 - G60)) : 0.853 + 0.17 * ((a - G90) / (Math.PI / 4));
  const comp = Math.max(0.3, 1 - K * Math.min(1, a <= G90 ? Math.sin(a) : 1 + (a - G90)));
  const dx = ((sg * slide) / 2) * 1.02;

  const yf0 = jt.headAxis.clone().addScaledVector(toCam, -jt.headAxis.dot(toCam)).normalize();
  const xf0 = new THREE.Vector3().crossVectors(yf0, toCam);
  const faceMount = new THREE.Group();
  faceMount.position.copy(headPos);
  faceMount.scale.setScalar(kc);
  faceMount.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xf0, yf0, toCam));
  faceMount.add(buildEyeglasses(dx, comp));
  faceMount.add(buildMustache(dx, comp));
  g.add(faceMount);

  return g;
}
