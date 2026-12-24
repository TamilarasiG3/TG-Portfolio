"use client";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { bodies, bodyPos } from "@/data/planets";
import { M, type Ctl, type ShipState } from "@/lib/shared";
const V1 = new THREE.Vector3(), V3 = new THREE.Vector3();
type G = React.RefObject<THREE.Group | null>;
// Designed 3D astronaut avatar "TAMIL", built from primitives with metallic/fabric materials.
export function Astronaut({ ctl, ship, onNear }: { ctl: React.MutableRefObject<Ctl>; ship: React.MutableRefObject<ShipState>; onNear: (n: number) => void }) {
  const g = useRef<THREE.Group>(null), roll = useRef<THREE.Group>(null), lean = useRef<THREE.Group>(null), puff = useRef<THREE.Group>(null), hl = useRef<THREE.Mesh>(null);
  const armL = useRef<THREE.Group>(null), armR = useRef<THREE.Group>(null), legL = useRef<THREE.Group>(null), legR = useRef<THREE.Group>(null);
  const vel = useRef(0), vyaw = useRef(0), rl = useRef(0), pt = useRef(0), look = useRef(new THREE.Vector3()), seen = useRef(false), [tag, setTag] = useState(false);
  const m = useMemo(() => ({
    white: new THREE.MeshStandardMaterial({ color: "#e9ecf1", roughness: 0.55, metalness: 0.08 }),
    silver: new THREE.MeshStandardMaterial({ color: "#aeb6c2", roughness: 0.3, metalness: 0.9 }),
    dark: new THREE.MeshStandardMaterial({ color: "#23272f", roughness: 0.6, metalness: 0.4 }),
    visor: new THREE.MeshStandardMaterial({ color: "#6b4e1f", roughness: 0.04, metalness: 1, envMapIntensity: 2.2 }),
    boot: new THREE.MeshStandardMaterial({ color: "#9aa3b0", roughness: 0.45, metalness: 0.6 }),
    sole: new THREE.MeshStandardMaterial({ color: "#1d2026", roughness: 0.8 }),
    cyan: new THREE.MeshBasicMaterial({ color: "#6fe8ff", toneMapped: false }), orange: new THREE.MeshBasicMaterial({ color: "#ffb35a", toneMapped: false }), green: new THREE.MeshBasicMaterial({ color: "#6dff9a", toneMapped: false }),
  }), []);
  const patch = useMemo(() => { const c = document.createElement("canvas"); c.width = 128; c.height = 32; const x = c.getContext("2d")!; x.fillStyle = "#1d2430"; x.fillRect(0, 0, 128, 32); x.fillStyle = "#e9ecf1"; x.font = "600 20px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("TAMIL", 64, 17); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }, []);
  useFrame(({ camera, clock }, raw) => {
    const dt = Math.min(raw, 0.05), c = ctl.current, s = ship.current, k = c.keys, act = c.play && !c.paused, has = (...a: string[]) => a.some(x => k.has(x)), boost = act && has("ShiftLeft", "ShiftRight"), t = clock.elapsedTime * M.v;
    if (c.play && !seen.current) { seen.current = true; setTag(true); setTimeout(() => setTag(false), 6000); }
    const thr = act ? Math.max(-1, Math.min(1, (has("KeyW", "ArrowUp") ? 1 : 0) - (has("KeyS", "ArrowDown") ? 1 : 0) + c.joy.y)) : 0;
    const turn = act ? Math.max(-1, Math.min(1, (has("KeyA", "ArrowLeft") ? 1 : 0) - (has("KeyD", "ArrowRight") ? 1 : 0) - c.joy.x)) : 0;
    s.yaw += turn * 1.8 * dt; vel.current += (thr * (boost ? 110 : 48) - vel.current) * (1 - Math.exp(-dt * 4)); // soft zero-g acceleration
    if (!thr && Math.abs(vel.current) < 0.05) vel.current = 0;
    s.x -= Math.sin(s.yaw) * vel.current * dt; s.z -= Math.cos(s.yaw) * vel.current * dt;
    const r = Math.hypot(s.x, s.z); if (r > 540) { s.x *= 540 / r; s.z *= 540 / r; } // stay inside the scene
    bodies.forEach(b => { const p = bodyPos(b), dx = s.x - p[0], dz = s.z - p[2], d = Math.hypot(dx, dz), mm = b.size + 6; if (d < mm && d > 0.001) { s.x = p[0] + (dx / d) * mm; s.z = p[2] + (dz / d) * mm; } });
    vyaw.current += (s.yaw - vyaw.current) * (1 - Math.exp(-dt * 10)); rl.current += (-turn * 0.3 - rl.current) * (1 - Math.exp(-dt * 5)); pt.current += (thr * 0.3 - pt.current) * (1 - Math.exp(-dt * 5));
    g.current?.position.set(s.x, 0, s.z); if (g.current) g.current.rotation.y = vyaw.current; if (roll.current) roll.current.rotation.z = rl.current;
    if (lean.current) { lean.current.rotation.x = pt.current; lean.current.position.y = Math.sin(t * 0.9) * 0.09; }
    if (armL.current && armR.current) { armL.current.rotation.set(-0.5 + Math.sin(t * 1.1) * 0.08 - thr * 0.3, 0, 0.45 + Math.sin(t) * 0.05); armR.current.rotation.set(-0.5 + Math.sin(t * 1.1 + 1) * 0.08 - thr * 0.3, 0, -0.45 - Math.sin(t) * 0.05); }
    if (legL.current && legR.current) { legL.current.rotation.x = 0.2 + Math.sin(t * 0.8) * 0.05; legR.current.rotation.x = 0.2 + Math.sin(t * 0.8 + 1.5) * 0.05; }
    if (puff.current) { const th = Math.abs(thr) * (boost ? 1.6 : 1); puff.current.visible = th > 0.05; puff.current.scale.set(1, 1, th * (0.8 + Math.random() * 0.4) + 0.001); }
    if (c.play) { V1.set(Math.sin(s.yaw) * 17 + s.x, 7, Math.cos(s.yaw) * 17 + s.z); V3.set(s.x - Math.sin(s.yaw) * 20, 0, s.z - Math.cos(s.yaw) * 20); }
    else { const tt = Math.min(clock.elapsedTime, 14) * M.v; V1.set(Math.sin(tt * 0.1) * 110, 80 + Math.cos(tt * 0.1) * 20, 560 - tt * 8); V3.set(0, 0, 0); }
    camera.position.lerp(V1, 1 - Math.exp(-dt * (c.play ? 2.5 : 1.5))); look.current.lerp(V3, 1 - Math.exp(-dt * 2.5)); camera.lookAt(look.current);
    let best = -1, bd = 1e9; if (c.play) bodies.forEach((b, i) => { const p = bodyPos(b), dd = Math.hypot(s.x - p[0], s.z - p[2]) - b.size; if (dd < bd) { bd = dd; best = i; } });
    const near = c.play && bd < 28 ? best : -1; if (near !== c.near) { c.near = near; onNear(near); }
    if (hl.current) { const sel = c.sel; hl.current.visible = sel >= 0; if (sel >= 0) { const b = bodies[sel]; hl.current.position.set(...bodyPos(b)); hl.current.scale.setScalar(b.size * (b.id === "saturn" ? 2.9 : b.id === "sun" ? 1.2 : 1.35)); hl.current.quaternion.copy(camera.quaternion); } }
  });
  const arm = (side: number, ref: G) => <group ref={ref} position={[side * 0.4, 0.4, 0]}>
    <mesh material={m.white}><sphereGeometry args={[0.13, 20, 16]} /></mesh><mesh material={m.white} position={[0, -0.2, 0]}><capsuleGeometry args={[0.09, 0.22, 6, 14]} /></mesh>
    <group position={[0, -0.4, 0]} rotation-x={-0.7}><mesh material={m.silver}><sphereGeometry args={[0.09, 16, 12]} /></mesh><mesh material={m.white} position={[0, -0.17, 0]}><capsuleGeometry args={[0.085, 0.2, 6, 14]} /></mesh>
      <mesh material={m.silver} position={[0, -0.33, 0]} rotation-x={Math.PI / 2}><torusGeometry args={[0.09, 0.025, 8, 20]} /></mesh><mesh material={m.boot} position={[0, -0.43, 0]}><sphereGeometry args={[0.105, 18, 14]} /></mesh></group></group>;
  const leg = (side: number, ref: G) => <group ref={ref} position={[side * 0.15, -0.45, 0]} rotation-x={0.2}>
    <mesh material={m.white} position={[0, -0.22, 0]}><capsuleGeometry args={[0.13, 0.26, 6, 14]} /></mesh><mesh material={m.silver} position={[0, -0.5, 0.03]}><sphereGeometry args={[0.12, 16, 12]} /></mesh>
    <group position={[0, -0.5, 0]} rotation-x={-0.25}><mesh material={m.white} position={[0, -0.22, 0]}><capsuleGeometry args={[0.115, 0.26, 6, 14]} /></mesh><mesh material={m.silver} position={[0, -0.42, 0]} rotation-x={Math.PI / 2}><torusGeometry args={[0.12, 0.025, 8, 20]} /></mesh>
      <mesh material={m.boot} position={[0, -0.54, 0.06]}><boxGeometry args={[0.22, 0.15, 0.34]} /></mesh><mesh material={m.sole} position={[0, -0.62, 0.06]}><boxGeometry args={[0.24, 0.04, 0.37]} /></mesh></group></group>;
  return <><group ref={g} position={[0, 0, 130]}><group ref={roll}>
    {tag && <Html position={[0, 5.6, 0]} center zIndexRange={[5, 0]} style={{ pointerEvents: "none" }}><span className="rounded-full border border-white/20 bg-black/50 px-3 py-1 text-xs tracking-[.3em] text-white">TAMIL</span></Html>}
    <group scale={1.8}><group rotation-y={Math.PI}><group ref={lean}>
      <mesh material={m.white} position={[0, 0.15, 0]} scale={[1, 1, 0.78]}><capsuleGeometry args={[0.3, 0.42, 8, 20]} /></mesh>
      <mesh material={m.white} position={[0, -0.32, 0]} scale={[1, 0.7, 0.8]}><sphereGeometry args={[0.27, 20, 16]} /></mesh>
      <mesh material={m.silver} position={[0, -0.2, 0]} rotation-x={Math.PI / 2}><torusGeometry args={[0.3, 0.04, 10, 36]} /></mesh>
      <mesh material={m.dark} position={[0, 0.28, 0.24]}><boxGeometry args={[0.3, 0.2, 0.05]} /></mesh>
      {[[-0.09, m.cyan], [0, m.orange], [0.09, m.green]].map(([x, mat], i) => <mesh key={i} material={mat as THREE.Material} position={[x as number, 0.28, 0.275]}><sphereGeometry args={[0.02, 8, 8]} /></mesh>)}
      <mesh position={[0.14, 0.06, 0.245]} rotation-y={0.2}><planeGeometry args={[0.18, 0.045]} /><meshBasicMaterial map={patch} /></mesh>
      <mesh material={m.silver} position={[0, 0.6, 0]} rotation-x={Math.PI / 2}><torusGeometry args={[0.17, 0.035, 10, 28]} /></mesh>
      <mesh material={m.white} position={[0, 0.82, 0]}><sphereGeometry args={[0.27, 32, 24]} /></mesh>
      <mesh material={m.visor} position={[0, 0.82, 0.12]} scale={[1, 0.82, 0.55]}><sphereGeometry args={[0.24, 32, 24]} /></mesh>
      {[-1, 1].map(x => <mesh key={x} material={m.cyan} position={[x * 0.26, 0.9, 0.05]}><boxGeometry args={[0.03, 0.03, 0.05]} /></mesh>)}
      <mesh material={m.silver} position={[0, 0.18, -0.3]}><boxGeometry args={[0.52, 0.64, 0.24]} /></mesh><mesh material={m.white} position={[0, 0.2, -0.31]}><boxGeometry args={[0.44, 0.52, 0.26]} /></mesh>
      {[-1, 1].map(x => <mesh key={x} material={m.silver} position={[x * 0.2, 0.2, -0.46]}><cylinderGeometry args={[0.07, 0.07, 0.5, 14]} /></mesh>)}
      <mesh material={m.silver} position={[0.2, 0.7, -0.35]}><cylinderGeometry args={[0.008, 0.008, 0.35, 6]} /></mesh><mesh material={m.green} position={[0, 0.34, -0.45]}><sphereGeometry args={[0.02, 8, 8]} /></mesh>
      {[-1, 1].map(x => <mesh key={x} material={m.dark} position={[x * 0.17, -0.14, -0.43]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.05, 0.08, 0.12, 14]} /></mesh>)}
      <group ref={puff} visible={false}>{[-1, 1].map(x => <mesh key={x} position={[x * 0.17, -0.14, -0.8]} rotation-x={-Math.PI / 2}><coneGeometry args={[0.07, 0.75, 12, 1, true]} /><meshBasicMaterial color="#9fc6ff" transparent opacity={0.6} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></mesh>)}</group>
      {arm(1, armL)}{arm(-1, armR)}{leg(1, legL)}{leg(-1, legR)}
    </group></group></group></group></group>
    <mesh ref={hl} visible={false} renderOrder={10}><ringGeometry args={[0.97, 1, 96]} /><meshBasicMaterial color="#cfe6ff" transparent opacity={0.75} depthTest={false} /></mesh></>;
}
