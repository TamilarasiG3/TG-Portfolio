"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { bodies, bodyPos, type Body } from "@/data/planets";
import { M, type Ctl, type ShipState } from "@/lib/shared";
import { Planet, Sun } from "./Planets";
import { Rocket } from "./Rocket";
const V1 = new THREE.Vector3(), V2 = new THREE.Vector3(), V3 = new THREE.Vector3();
const rnd = (s: number) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const cv = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")!] as const; };
function glowTex(rgb = "210,210,210", blobs = 0, seed = 1) {
  const [c, x] = cv(256, 256), r = rnd(seed);
  const blob = (cx: number, cy: number, rad: number, a: number) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, rad); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = g; x.fillRect(0, 0, 256, 256); };
  if (!blobs) blob(128, 128, 128, 1); else for (let i = 0; i < blobs; i++) blob(40 + r() * 176, 40 + r() * 176, 30 + r() * 70, 0.04 + r() * 0.07);
  return new THREE.CanvasTexture(c);
}
const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
function Galaxy({ n, R, uS, pos, tilt, rot }: { n: number; R: number; uS: number; pos: [number, number, number]; tilt: [number, number, number]; rot: number }) {
  const g = useRef<THREE.Group>(null);
  const d = useMemo(() => {
    const p = new Float32Array(n * 3), aR = new Float32Array(n), aS = new Float32Array(n);
    for (let i = 0; i < n; i++) { const rr = Math.pow(Math.random(), 1.6), a = rr * 5.5 + (i % 4) * (Math.PI / 2) + gauss() * (0.15 + rr * 0.35), r = rr * R; p.set([Math.cos(a) * r, gauss() * R * 0.05 * (1.1 - rr), Math.sin(a) * r], i * 3); aR[i] = rr; aS[i] = Math.random(); }
    return { p, aR, aS };
  }, [n, R]);
  useFrame((_, dt) => { if (g.current) g.current.rotation.y += dt * rot * M.v; });
  return <group position={pos} rotation={tilt}><group ref={g}><points frustumCulled={false}>
    <bufferGeometry><bufferAttribute attach="attributes-position" args={[d.p, 3]} /><bufferAttribute attach="attributes-aR" args={[d.aR, 1]} /><bufferAttribute attach="attributes-aS" args={[d.aS, 1]} /></bufferGeometry>
    <shaderMaterial transparent depthWrite={false} blending={THREE.AdditiveBlending} uniforms={{ uS: { value: uS } }}
      vertexShader={`attribute float aR;attribute float aS;uniform float uS;varying float vC;varying float vA;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=min(uS*(.6+aS)/-mv.z,8.);vC=1.-aR*.6;vA=.28+.6*(1.-aR);gl_Position=projectionMatrix*mv;}`}
      fragmentShader={`varying float vC;varying float vA;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,0.,d)*vA;gl_FragColor=vec4(vec3(.82,.88,1.)*vC*a,a);}`} />
  </points></group></group>;
}
function Stars({ n }: { n: number }) {
  const m = useRef<THREE.ShaderMaterial>(null);
  const d = useMemo(() => {
    const p = new Float32Array(n * 3), s = new Float32Array(n), z = new Float32Array(n);
    for (let i = 0; i < n; i++) { const u = Math.random() * 2 - 1, a = Math.random() * 6.283, r = Math.sqrt(1 - u * u), R = 3000 + Math.random() * 600; p.set([r * Math.cos(a) * R, u * R, r * Math.sin(a) * R], i * 3); s[i] = Math.random(); z[i] = 1 + Math.pow(Math.random(), 4) * 2.6; }
    return { p, s, z };
  }, [n]);
  useFrame(({ clock }) => { if (m.current) m.current.uniforms.uT.value = clock.elapsedTime * M.v; });
  return <points frustumCulled={false}><bufferGeometry><bufferAttribute attach="attributes-position" args={[d.p, 3]} /><bufferAttribute attach="attributes-aSeed" args={[d.s, 1]} /><bufferAttribute attach="attributes-aSize" args={[d.z, 1]} /></bufferGeometry>
    <shaderMaterial ref={m} transparent depthWrite={false} blending={THREE.AdditiveBlending} uniforms={{ uT: { value: 0 }, uPx: { value: Math.min(window.devicePixelRatio, 2) } }}
      vertexShader={`attribute float aSeed;attribute float aSize;uniform float uT;uniform float uPx;varying float vB;varying float vS;void main(){vB=.5+.5*sin(uT*(.8+aSeed*2.)+aSeed*40.);vS=aSeed;gl_PointSize=aSize*uPx;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
      fragmentShader={`varying float vB;varying float vS;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,0.,d)*(.35+.65*vB);gl_FragColor=vec4(mix(vec3(.8,.88,1.),vec3(1.,.93,.8),vS)*a,a);}`} /></points>;
}
function Sky({ n, mobile }: { n: number; mobile: boolean }) {
  const g = useRef<THREE.Group>(null), tex = useMemo(() => [1, 2, 3].map(i => glowTex(["110,90,190", "70,130,200", "190,150,80"][i - 1], 26, i)), []);
  useFrame(({ camera }) => { g.current?.position.copy(camera.position); });
  return <group ref={g}><Stars n={n} />
    {tex.map((t, i) => <sprite key={i} position={[Math.cos(i * 2.1 + 0.5) * 2800, (i - 1) * 600, Math.sin(i * 2.1 + 0.5) * 2800]} scale={[2400, 2400, 1]}><spriteMaterial map={t} transparent opacity={0.4} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} /></sprite>)}
    <Galaxy n={mobile ? 2500 : 7000} R={420} uS={7000} pos={[1700, 1100, -2300]} tilt={[0.7, 0, 0.4]} rot={0.012} />
    <Galaxy n={mobile ? 1500 : 4000} R={250} uS={6000} pos={[-2300, -300, 1400]} tilt={[1.1, 0, -0.4]} rot={0.015} />
    <Galaxy n={mobile ? 1200 : 3000} R={200} uS={6000} pos={[-1500, 1200, -2600]} tilt={[0.3, 0, 0.9]} rot={0.015} /></group>;
}
function Dust({ n }: { n: number }) {
  const p = useMemo(() => Float32Array.from({ length: n * 3 }, (_, i) => (Math.random() - 0.5) * (i % 3 === 1 ? 200 : 1300)), [n]);
  return <points frustumCulled={false}><bufferGeometry><bufferAttribute attach="attributes-position" args={[p, 3]} /></bufferGeometry><pointsMaterial size={1.1} sizeAttenuation={false} color="#aab6d0" transparent opacity={0.4} depthWrite={false} /></points>;
}
export default function Scene({ ctl, ship, onNear, onPick, mobile, paused }: { ctl: React.MutableRefObject<Ctl>; ship: React.MutableRefObject<ShipState>; onNear: (n: number) => void; onPick: (i: number) => void; mobile: boolean; paused: boolean }) {
  return <Canvas frameloop={paused ? "never" : "always"} camera={{ position: [0, 100, 560], fov: 55, near: 0.5, far: 9000 }} dpr={[1, mobile ? 1.25 : 1.75]} gl={{ antialias: !mobile, powerPreference: "high-performance" }}>
    <color attach="background" args={["#02030a"]} />
    <Environment resolution={64}><Lightformer form="ring" color="#fff" intensity={3} position={[0, 0, -3]} scale={8} /><Lightformer color="#bcd" intensity={1.5} position={[-4, 3, 3]} scale={[5, 5, 1]} /></Environment>
    <Sky n={mobile ? 2500 : 7000} mobile={mobile} />
    <Sun size={bodies[0].size} onPick={onPick} />
    {bodies.slice(1).map((b, i) => <Planet key={b.id} b={b} w={(mobile ? 512 : 768) / (b.orbit >= 335 ? 2 : 1)} i={i + 1} onPick={onPick} />)}
    {bodies.slice(1).map(b => <mesh key={b.id} rotation-x={-Math.PI / 2}><ringGeometry args={[b.orbit - 0.12, b.orbit + 0.12, 256]} /><meshBasicMaterial color="#8fa6d6" transparent opacity={0.1} side={THREE.DoubleSide} /></mesh>)}
    <Dust n={mobile ? 900 : 2500} />
    <Rocket ctl={ctl} ship={ship} onNear={onNear} />
  </Canvas>;
}
