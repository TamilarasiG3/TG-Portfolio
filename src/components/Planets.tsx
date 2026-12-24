"use client";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { bodies, bodyPos, type Body } from "@/data/planets";
import { M, type Ctl, type ShipState } from "@/lib/shared";
const V1 = new THREE.Vector3(), V3 = new THREE.Vector3();
const rnd = (s: number) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const cv = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")!] as const; };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const sm = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mixc = (a: number[], b: number[], t: number) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ramp = (st: number[][], t: number) => { const n = st.length - 1, x = Math.min(0.9999, Math.max(0, t)) * n, i = Math.floor(x); return mixc(st[i], st[i + 1], x - i); };
const hash = (x: number, y: number, s: number) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1442695041); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vn = (x: number, y: number, w: number, s: number) => { const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), X = (i: number) => ((i % w) + w) % w; return lerp(lerp(hash(X(x0), y0, s), hash(X(x0 + 1), y0, s), sx), lerp(hash(X(x0), y0 + 1, s), hash(X(x0 + 1), y0 + 1, s), sx), sy); };
const fbm = (u: number, v: number, f: number, s: number, o = 5) => { let a = 0.5, sum = 0, fr = f, tot = 0; for (let i = 0; i < o; i++) { sum += a * vn(u * fr, v * fr * 0.5, fr, s + i * 7); tot += a; a *= 0.5; fr *= 2; } return sum / tot; };
const tex = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
function paint(w: number, h: number, fn: (u: number, v: number) => number[]) {
  const [c, x] = cv(w, h), img = x.createImageData(w, h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const p = fn(i / w, j / h), k = (j * w + i) * 4; img.data[k] = p[0]; img.data[k + 1] = p[1]; img.data[k + 2] = p[2]; img.data[k + 3] = p[3] ?? 255; }
  x.putImageData(img, 0, 0); return [c, x] as const;
}
function craters(x: CanvasRenderingContext2D, w: number, h: number, n: number, seed: number) {
  const r = rnd(seed);
  for (let i = 0; i < n; i++) { const cx = r() * w, cy = r() * h, rad = (1.5 + Math.pow(r(), 3) * 18) * (w / 512), g = x.createRadialGradient(cx, cy, rad * 0.2, cx, cy, rad); g.addColorStop(0, "rgba(30,26,24,.5)"); g.addColorStop(0.8, "rgba(0,0,0,0)"); g.addColorStop(0.9, "rgba(230,222,210,.3)"); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, rad, 0, 6.3); x.fill(); }
}
function makeMaps(id: string, w: number): { map: THREE.Texture; bump?: THREE.Texture; clouds?: THREE.Texture } {
  const h = w / 2;
  switch (id) {
    case "mercury": { const [c, x] = paint(w, h, (u, v) => mixc([84, 78, 72], [172, 164, 154], fbm(u, v, 6, 1))); craters(x, w, h, 170, 3); const t = tex(c); return { map: t, bump: t }; }
    case "venus": { const [c] = paint(w, h, (u, v) => { const wp = fbm(u, v, 4, 2, 3); return ramp([[186, 146, 78], [226, 192, 120], [246, 226, 172]], fbm(u + wp * 0.35, v * 0.7 + wp * 0.3, 5, 3, 5) * 1.15 - 0.05); }); return { map: tex(c) }; }
    case "earth": {
      const [c] = paint(w, h, (u, v) => { const hh = fbm(u, v, 4, 5, 6), lat = Math.abs(v - 0.5) * 2; let col: number[];
        if (hh < 0.5) { col = mixc([8, 30, 84], [26, 86, 168], sm(0.25, 0.5, hh)); if (hh > 0.46) col = mixc(col, [70, 160, 196], sm(0.46, 0.5, hh)); }
        else { col = mixc([36, 104, 48], [154, 132, 84], Math.min(1, fbm(u, v, 8, 9, 3) * 1.2 + lat * 0.5)); if (hh > 0.64) col = mixc(col, [120, 112, 104], sm(0.64, 0.72, hh)); }
        return lat > 0.86 ? mixc(col, [240, 246, 250], sm(0.86, 0.93, lat)) : col; });
      const [cc] = paint(w, h, (u, v) => [255, 255, 255, sm(0.5, 0.78, fbm(u, v, 5, 11, 5)) * 225]); return { map: tex(c), clouds: tex(cc) };
    }
    case "mars": { const [c, x] = paint(w, h, (u, v) => { const col = mixc(mixc([134, 58, 34], [208, 132, 86], fbm(u, v, 5, 21)), [88, 44, 32], sm(0.52, 0.7, fbm(u, v, 3, 22, 3)) * 0.6); return mixc(col, [240, 238, 235], sm(0.9, 0.97, Math.abs(v - 0.5) * 2) * 0.9); }); craters(x, w, h, 130, 7); const t = tex(c); return { map: t, bump: t }; }
    case "jupiter": { const [c] = paint(w, h, (u, v) => { const wv = fbm(u, v, 6, 31, 4), tt = fbm(u, v, 12, 33, 4), lat = v + (wv - 0.5) * 0.03, band = 0.5 + 0.5 * Math.sin(lat * Math.PI * 15 + Math.sin(lat * Math.PI * 41) * 0.9);
        let col = mixc(mixc([116, 74, 48], [200, 134, 78], band), [238, 222, 192], sm(0.5, 0.95, band * 0.65 + tt * 0.55 - 0.15));
        const dx = (u - 0.62) / 0.075, dy = (v - 0.64) / 0.042, d = Math.sqrt(dx * dx + dy * dy); // Great Red Spot
        if (d < 1.6) { col = mixc(col, [176, 64, 42], sm(1, 0.35, d) * 0.95); col = mixc(col, [230, 200, 170], sm(1.15, 1.0, d) * sm(1.6, 1.15, d) * 0.35); } return col; }); return { map: tex(c) }; }
    case "saturn": { const [c] = paint(w, h, (u, v) => { const wv = fbm(u, v, 6, 41, 4), band = 0.5 + 0.5 * Math.sin(v * Math.PI * 20 + wv * 3); return mixc([190, 160, 104], [234, 210, 152], band * 0.6 + wv * 0.4); }); return { map: tex(c) }; }
    case "uranus": { const [c] = paint(w, h, (u, v) => mixc([140, 216, 224], [178, 238, 242], Math.min(1, Math.max(0, 0.5 + 0.3 * Math.sin(v * Math.PI * 12) + (fbm(u, v, 4, 51, 3) - 0.5))))); return { map: tex(c) }; }
    default: { const [c] = paint(w, h, (u, v) => { const wv = fbm(u, v, 5, 61, 4); let col = mixc([24, 52, 150], [64, 112, 226], 0.5 + 0.5 * Math.sin(v * Math.PI * 9 + wv * 4) * 0.7);
        const dx = (u - 0.35) / 0.06, dy = (v - 0.56) / 0.035, d = Math.sqrt(dx * dx + dy * dy); col = col.map(k => k * (1 - 0.5 * sm(1, 0.3, d)));
        return Math.abs(v - 0.56) < 0.12 ? mixc(col, [230, 240, 255], sm(0.66, 0.82, fbm(u, v, 14, 43, 3)) * 0.5) : col; }); return { map: tex(c) }; }
  }
}
function ringParts(a: number, b: number, id: string) {
  const g = new THREE.RingGeometry(a, b, 128, 1), p = g.attributes.position, uv = g.attributes.uv, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); uv.setXY(i, (v.length() - a) / (b - a), 0.5); }
  const W = 512, [c, x] = cv(W, 4), img = x.createImageData(W, 4);
  for (let i = 0; i < W; i++) {
    const t = i / W, n = hash(i, 1, 5); let al: number, br: number;
    if (id === "saturn") { al = t < 0.1 ? 0 : t < 0.2 ? 0.25 : t < 0.55 ? 0.9 : t < 0.62 ? 0.05 : t < 0.88 ? 0.75 : t < 0.9 ? 0.1 : t < 0.97 ? 0.55 : 0; al *= 0.75 + 0.25 * n; br = 0.72 + 0.28 * n; }
    else { al = [0.3, 0.5, 0.7, 0.86].some(k => Math.abs(t - k) < 0.012) ? 0.5 : 0; br = 0.6; }
    const col = id === "saturn" ? [226, 200, 150] : [170, 180, 185];
    for (let j = 0; j < 4; j++) { const k = (j * W + i) * 4; img.data[k] = col[0] * br; img.data[k + 1] = col[1] * br; img.data[k + 2] = col[2] * br; img.data[k + 3] = al * 255; }
  }
  x.putImageData(img, 0, 0); return { g, t: tex(c) };
}
function glow(rgb: string) { const [c, x] = cv(256, 256), g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = g; x.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c); }
const hov = (i: number, pick: (i: number) => void) => ({
  onPointerOver: (e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); pick(i); document.body.style.cursor = "pointer"; },
  onPointerOut: () => { document.body.style.cursor = ""; },
  onClick: (e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); pick(i); },
});
function Atmos({ r, color, k }: { r: number; color: string; k: number }) {
  return <mesh><sphereGeometry args={[r * 1.08, 48, 32]} /><shaderMaterial transparent depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.BackSide} uniforms={{ c: { value: new THREE.Color(color) }, k: { value: k } }}
    vertexShader={`varying vec3 vN;void main(){vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
    fragmentShader={`uniform vec3 c;uniform float k;varying vec3 vN;void main(){float i=pow(clamp(-vN.z*2.6,0.,1.),2.5)*k;gl_FragColor=vec4(c*i,i);}`} /></mesh>;
}
const ATM: Record<string, [string, number]> = { earth: ["#5aa7ff", 1.1], venus: ["#ffd27a", 0.7], mars: ["#d98a5a", 0.35], jupiter: ["#e8cfa0", 0.3], saturn: ["#f0dcaa", 0.3], uranus: ["#8fe9ee", 0.9], neptune: ["#4d73ff", 1] };
const SPIN: Record<string, number> = { mercury: 0.02, venus: -0.01, earth: 0.1, mars: 0.1, jupiter: 0.2, saturn: 0.18, uranus: 0.12, neptune: 0.12 };
const TILT: Record<string, number> = { earth: 0.41, saturn: 0.42, uranus: 1.35 };
const RING: Record<string, [number, number]> = { saturn: [1.35, 2.35], uranus: [1.6, 2.0] };
export function Planet({ b, w, i, onPick }: { b: Body; w: number; i: number; onPick: (i: number) => void }) {
  const spin = useRef<THREE.Mesh>(null), cl = useRef<THREE.Mesh>(null), maps = useMemo(() => makeMaps(b.id, w), [b.id, w]);
  const ring = useMemo(() => (RING[b.id] ? ringParts(b.size * RING[b.id][0], b.size * RING[b.id][1], b.id) : null), [b]);
  useFrame((_, dt) => { if (spin.current) spin.current.rotation.y += dt * SPIN[b.id] * M.v; if (cl.current) cl.current.rotation.y += dt * SPIN[b.id] * 1.4 * M.v; });
  const a = ATM[b.id];
  return <group position={bodyPos(b)}><group rotation-z={TILT[b.id] ?? 0.1}>
    <mesh ref={spin}><sphereGeometry args={[b.size, 64, 48]} /><meshStandardMaterial map={maps.map} bumpMap={maps.bump} bumpScale={maps.bump ? 1.5 : 0} roughness={0.9} metalness={0} /></mesh>
    {maps.clouds && <mesh ref={cl}><sphereGeometry args={[b.size * 1.012, 64, 48]} /><meshStandardMaterial map={maps.clouds} transparent depthWrite={false} roughness={1} /></mesh>}
    {a && <Atmos r={b.size} color={a[0]} k={a[1]} />}
    {ring && <mesh geometry={ring.g} rotation-x={-Math.PI / 2}><meshStandardMaterial map={ring.t} transparent side={THREE.DoubleSide} depthWrite={false} /></mesh>}
  </group><mesh {...hov(i, onPick)}><sphereGeometry args={[Math.max(b.size * 1.5, 6), 16, 12]} /><meshBasicMaterial transparent opacity={0} depthWrite={false} /></mesh></group>;
}
export function Sun({ size, onPick }: { size: number; onPick: (i: number) => void }) {
  const m = useRef<THREE.ShaderMaterial>(null), sp = useRef<THREE.Group>(null), fl = useRef<THREE.Group>(null), t1 = useMemo(() => glow("255,190,80"), []), t2 = useMemo(() => glow("255,225,160"), []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * M.v; if (m.current) m.current.uniforms.uT.value = t;
    sp.current?.children.forEach((c, i) => { const s = size * [4, 7, 12][i] * (1 + Math.sin(t * 0.8 + i) * 0.03); c.scale.set(s, s, 1); ((c as THREE.Sprite).material as THREE.SpriteMaterial).opacity = [0.55, 0.22, 0.1][i]; });
    if (fl.current) { fl.current.rotation.y = t * 0.04; fl.current.children.forEach((c, i) => { ((c as THREE.Sprite).material as THREE.SpriteMaterial).opacity = 0.28 + 0.18 * Math.sin(t * 0.7 + i * 1.7); }); }
  });
  return <><pointLight color="#fff1d6" intensity={7} decay={0} /><ambientLight intensity={0.16} color="#8fa6d6" />
    <mesh {...hov(0, onPick)}><sphereGeometry args={[size, 64, 48]} /><shaderMaterial ref={m} toneMapped={false} uniforms={{ uT: { value: 0 } }}
      vertexShader={`varying vec2 vUv;varying vec3 vN;void main(){vUv=uv;vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
      fragmentShader={`uniform float uT;varying vec2 vUv;varying vec3 vN;void main(){float n=sin(vUv.x*70.+uT*.5+sin(vUv.y*22.+uT*.3)*2.)*sin(vUv.y*45.-uT*.35)*.5+.5;float n2=sin(vUv.x*150.-uT*.3)*sin(vUv.y*90.+uT*.4)*.5+.5;float rim=pow(1.-abs(vN.z),2.);vec3 c=mix(vec3(1.,.5,.08),vec3(1.,.92,.55),n*.5+n2*.25+rim*.5);gl_FragColor=vec4(c*1.1,1.);}`} /></mesh>
    <group ref={sp}>{[0, 1, 2].map(i => <sprite key={i}><spriteMaterial map={t1} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></sprite>)}</group>
    <group ref={fl}>{[0, 1, 2, 3, 4].map(i => <sprite key={i} position={[Math.cos(i * 1.26) * size * 1.02, Math.sin(i * 2.3) * size * 0.35, Math.sin(i * 1.26) * size * 1.02]} scale={[size * 1.5, size * 0.6, 1]}><spriteMaterial map={t2} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></sprite>)}</group></>;
}
