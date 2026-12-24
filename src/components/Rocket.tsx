"use client";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { bodies, bodyPos } from "@/data/planets";
import { M, type Ctl, type ShipState } from "@/lib/shared";
const V1 = new THREE.Vector3(), V3 = new THREE.Vector3();
export function Rocket({ ctl, ship, onNear }: { ctl: React.MutableRefObject<Ctl>; ship: React.MutableRefObject<ShipState>; onNear: (n: number) => void }) {
  const g = useRef<THREE.Group>(null), roll = useRef<THREE.Group>(null), ex = useRef<THREE.Group>(null), hl = useRef<THREE.Mesh>(null), vel = useRef(0), vyaw = useRef(0), rl = useRef(0), look = useRef(new THREE.Vector3());
  const fin = useMemo(() => { const s = new THREE.Shape(); s.moveTo(0.6, -0.3); s.lineTo(1.7, -1.9); s.lineTo(1.7, -2.4); s.lineTo(0.6, -2); s.closePath(); return s; }, []);
  const body = useMemo(() => [[0.001, -2], [0.5, -2], [0.6, -1.7], [0.7, -0.6], [0.7, 1.2], [0.65, 1.85]].map(([r, y]) => new THREE.Vector2(r, y)), []);
  const nose = useMemo(() => [[0.66, 1.84], [0.55, 2.4], [0.3, 3], [0.12, 3.35], [0.001, 3.5]].map(([r, y]) => new THREE.Vector2(r, y)), []);
  useFrame(({ camera, clock }, raw) => {
    const dt = Math.min(raw, 0.05), c = ctl.current, s = ship.current, k = c.keys, act = c.play && !c.paused, has = (...a: string[]) => a.some(x => k.has(x)), boost = act && has("ShiftLeft", "ShiftRight");
    const thr = act ? Math.max(-1, Math.min(1, (has("KeyW", "ArrowUp") ? 1 : 0) - (has("KeyS", "ArrowDown") ? 1 : 0) + c.joy.y)) : 0;
    const turn = act ? Math.max(-1, Math.min(1, (has("KeyA", "ArrowLeft") ? 1 : 0) - (has("KeyD", "ArrowRight") ? 1 : 0) - c.joy.x)) : 0;
    s.yaw += turn * 1.8 * dt; vel.current += (thr * (boost ? 110 : 52) - vel.current) * (1 - Math.exp(-dt * 7));
    if (!thr && Math.abs(vel.current) < 0.05) vel.current = 0;
    s.x -= Math.sin(s.yaw) * vel.current * dt; s.z -= Math.cos(s.yaw) * vel.current * dt;
    const r = Math.hypot(s.x, s.z); if (r > 540) { s.x *= 540 / r; s.z *= 540 / r; } // stay inside the scene
    bodies.forEach(b => { const p = bodyPos(b), dx = s.x - p[0], dz = s.z - p[2], d = Math.hypot(dx, dz), m = b.size + 5; if (d < m && d > 0.001) { s.x = p[0] + (dx / d) * m; s.z = p[2] + (dz / d) * m; } });
    vyaw.current += (s.yaw - vyaw.current) * (1 - Math.exp(-dt * 14)); rl.current += (-turn * 0.45 - rl.current) * (1 - Math.exp(-dt * 6));
    g.current?.position.set(s.x, 0, s.z); if (g.current) g.current.rotation.y = vyaw.current; if (roll.current) roll.current.rotation.z = rl.current;
    if (ex.current) { const th = Math.max(0, thr) * (boost ? 1.6 : 1); ex.current.visible = th > 0.05; ex.current.scale.set(1, th * (0.85 + Math.random() * 0.3) + 0.001, 1); }
    if (c.play) { V1.set(Math.sin(s.yaw) * 19 + s.x, 8, Math.cos(s.yaw) * 19 + s.z); V3.set(s.x - Math.sin(s.yaw) * 22, 0, s.z - Math.cos(s.yaw) * 22); }
    else { const t = Math.min(clock.elapsedTime, 14) * M.v; V1.set(Math.sin(t * 0.1) * 110, 80 + Math.cos(t * 0.1) * 20, 560 - t * 8); V3.set(0, 0, 0); }
    camera.position.lerp(V1, 1 - Math.exp(-dt * (c.play ? 2.5 : 1.5))); look.current.lerp(V3, 1 - Math.exp(-dt * 2.5)); camera.lookAt(look.current);
    let best = -1, bd = 1e9; if (c.play) bodies.forEach((b, i) => { const p = bodyPos(b), dd = Math.hypot(s.x - p[0], s.z - p[2]) - b.size; if (dd < bd) { bd = dd; best = i; } });
    const near = c.play && bd < 26 ? best : -1; if (near !== c.near) { c.near = near; onNear(near); }
    if (hl.current) { const sel = c.sel; hl.current.visible = sel >= 0; if (sel >= 0) { const b = bodies[sel]; hl.current.position.set(...bodyPos(b)); hl.current.scale.setScalar(b.size * (b.id === "saturn" ? 2.9 : b.id === "sun" ? 1.2 : 1.35)); hl.current.quaternion.copy(camera.quaternion); } }
  });
  const metal = <meshStandardMaterial color="#e9edf3" metalness={0.85} roughness={0.28} />, dark = <meshStandardMaterial color="#2a2f38" metalness={1} roughness={0.35} side={THREE.DoubleSide} />;
  return <><group ref={g} position={[0, 0, 130]}><group ref={roll}><group scale={1.4}><group rotation-x={-Math.PI / 2}>
    <mesh><latheGeometry args={[body, 48]} />{metal}</mesh>
    <mesh><latheGeometry args={[nose, 48]} /><meshStandardMaterial color="#a33a3a" metalness={0.6} roughness={0.35} /></mesh>
    {[-1, 1.1].map(y => <mesh key={y} position={[0, y, 0]} rotation-x={Math.PI / 2}><torusGeometry args={[0.705, 0.04, 8, 40]} />{dark}</mesh>)}
    <group position={[0, 0.9, 0]}><mesh position={[0, 0, 0.68]} scale={[1, 1, 0.45]}><sphereGeometry args={[0.28, 24, 16]} /><meshStandardMaterial color="#0f2a44" metalness={1} roughness={0.05} /></mesh><mesh position={[0, 0, 0.66]}><torusGeometry args={[0.3, 0.05, 10, 32]} />{dark}</mesh></group>
    {[0, 1, 2].map(k => <group key={k} rotation-y={k * 2.094}><mesh position={[0, 0, -0.04]}><extrudeGeometry args={[fin, { depth: 0.08, bevelEnabled: false }]} /><meshStandardMaterial color="#8f9bab" metalness={0.8} roughness={0.4} /></mesh></group>)}
    <mesh position={[0, -2.3, 0]}><cylinderGeometry args={[0.32, 0.5, 0.6, 24, 1, true]} />{dark}</mesh>
    <mesh position={[0, -2.4, 0]}><sphereGeometry args={[0.3, 16, 12]} /><meshBasicMaterial color="#ffd9a0" toneMapped={false} /></mesh>
    <group ref={ex} position={[0, -2.55, 0]} visible={false}><mesh position={[0, -1.1, 0]} rotation-x={Math.PI}><coneGeometry args={[0.36, 2.2, 16, 1, true]} /><meshBasicMaterial color="#7fb3ff" transparent opacity={0.55} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></mesh>
      <mesh position={[0, -0.7, 0]} rotation-x={Math.PI}><coneGeometry args={[0.2, 1.4, 16, 1, true]} /><meshBasicMaterial color="#fff2d6" transparent opacity={0.85} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></mesh><pointLight color="#8fbcff" intensity={4} distance={30} /></group>
  </group></group></group></group>
  <mesh ref={hl} visible={false} renderOrder={10}><ringGeometry args={[0.97, 1, 96]} /><meshBasicMaterial color="#cfe6ff" transparent opacity={0.75} depthTest={false} /></mesh></>;
}
