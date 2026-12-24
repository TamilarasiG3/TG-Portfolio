"use client";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Menu as MenuIcon } from "lucide-react";
import { person } from "@/data/site";
import { bodies } from "@/data/planets";
import SoundControl from "./SoundControl";
import { M, type Ctl, type ShipState } from "@/lib/shared";
const Section = dynamic(() => import("./Sections"), { loading: () => <div className="grid h-full place-items-center bg-[#02030a] text-slate-300" role="status">Loading…</div> });
const Scene = dynamic(() => import("./Scene"), { ssr: false, loading: () => <div className="grid h-full place-items-center text-slate-400" role="status">Loading 3D scene…</div> });
const typing = (t: EventTarget | null) => t instanceof HTMLElement && (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName));
export default function Universe() {
  const ctl = useRef<Ctl>({ keys: new Set(), joy: { x: 0, y: 0 }, paused: false, play: false, near: -1, sel: -1 });
  const ship = useRef<ShipState>({ x: 0, z: 130, yaw: 0 }); // survives opening/closing sections
  const [help, setHelp] = useState(false), [stage, setStage] = useState(0), [sel, setSel] = useState(-1), [open, setOpen] = useState<number | null>(null), [opened, setOpened] = useState(-1), [menu, setMenu] = useState(false), [gl, setGl] = useState<boolean | null>(null), [mobile, setMobile] = useState(false);
  const rootEl = useRef<HTMLDivElement>(null), joyEl = useRef<HTMLDivElement>(null), knob = useRef<HTMLDivElement>(null), enterBtn = useRef<HTMLButtonElement>(null), menuBtn = useRef<HTMLButtonElement>(null), items = useRef<(HTMLButtonElement | null)[]>([]);
  const paused = open !== null || menu;
  const select = useCallback((i: number) => { if (ctl.current.sel !== i) { ctl.current.sel = i; setSel(i); } }, []); // single source of truth for planet + menu
  const onNear = useCallback((n: number) => { if (n >= 0) select(n); }, [select]);
  const openIdx = useCallback((i: number) => { setMenu(false); setOpened(i); setOpen(i); }, []);
  const openSel = useCallback(() => { const c = ctl.current; if (c.sel >= 0 && c.play && !c.paused) openIdx(c.sel); }, [openIdx]);
  const closeMenu = useCallback(() => { setMenu(false); setTimeout(() => menuBtn.current?.focus(), 0); }, []);
  useEffect(() => { ctl.current.paused = paused; if (paused) { ctl.current.keys.clear(); ctl.current.joy = { x: 0, y: 0 }; } }, [paused]);
  useEffect(() => { if (!menu) return; const t = setTimeout(() => items.current[Math.max(ctl.current.sel, 0)]?.focus(), 60); const k = (e: KeyboardEvent) => { if (e.key === "Escape") closeMenu(); }; window.addEventListener("keydown", k); return () => { clearTimeout(t); window.removeEventListener("keydown", k); }; }, [menu, closeMenu]);
  const enter = useCallback(() => { ctl.current.play = true; setStage(3); setHelp(true); }, []);
  useEffect(() => {
    const c = document.createElement("canvas"); setGl(!!(c.getContext("webgl2") || c.getContext("webgl"))); setMobile(window.innerWidth < 768);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches; M.v = reduce ? 0 : 1;
    const a = setTimeout(() => setStage(s => (s < 1 ? 1 : s)), reduce ? 500 : 3200), b = setTimeout(() => setStage(s => (s < 2 ? 2 : s)), reduce ? 1000 : 7000);
    const down = (ev: KeyboardEvent) => {
      if (typing(ev.target)) return; const k = ctl.current;
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(ev.code) && k.play && !k.paused) ev.preventDefault();
      if (ev.code === "Enter" && !ev.repeat && k.play && !k.paused && k.sel >= 0) { ev.preventDefault(); openSel(); }
      if (k.play && !k.paused) k.keys.add(ev.code);
    };
    const up = (ev: KeyboardEvent) => ctl.current.keys.delete(ev.code), blur = () => ctl.current.keys.clear();
    window.addEventListener("keydown", down); window.addEventListener("keyup", up); window.addEventListener("blur", blur);
    return () => { clearTimeout(a); clearTimeout(b); window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); window.removeEventListener("blur", blur); document.body.style.cursor = ""; };
  }, [openSel]);
  useEffect(() => { if (stage === 2) enterBtn.current?.focus(); }, [stage]);
  const joy = (ev: React.PointerEvent) => { const r = joyEl.current!.getBoundingClientRect(), x = Math.max(-1, Math.min(1, (ev.clientX - r.left - r.width / 2) / (r.width / 2))), y = Math.max(-1, Math.min(1, (ev.clientY - r.top - r.height / 2) / (r.height / 2))); ctl.current.joy = { x, y: -y }; if (knob.current) knob.current.style.transform = `translate(${x * 28}px,${y * 28}px)`; };
  const joyEnd = () => { ctl.current.joy = { x: 0, y: 0 }; if (knob.current) knob.current.style.transform = ""; };
  const back = useCallback(() => { setOpen(null); setTimeout(() => rootEl.current?.focus(), 0); }, []);
  const menuKey = (e: React.KeyboardEvent) => { const n = bodies.length, cur = items.current.findIndex(b => b === document.activeElement), go = (i: number) => { e.preventDefault(); items.current[(i + n) % n]?.focus(); }; if (e.key === "ArrowDown") go(cur + 1); else if (e.key === "ArrowUp") go(cur - 1); else if (e.key === "Home") go(0); else if (e.key === "End") go(n - 1); };
  const sb = sel >= 0 ? bodies[sel] : null;
  return (
    <div ref={rootEl} tabIndex={-1} className="fixed inset-0 overflow-hidden bg-[#02030a] outline-none">
      <div className="absolute inset-0" role="img" aria-label="Interactive 3D solar system flown with a rocket. Use the Menu for an accessible alternative.">{gl && <Scene ctl={ctl} ship={ship} onNear={onNear} onPick={select} mobile={mobile} paused={open !== null} />}</div>
      {gl === false && <p className="absolute inset-x-0 top-1/3 px-6 text-center text-slate-300">3D is not supported on this device. Use the Menu to explore each section.</p>}
      <div aria-hidden={stage > 0} className={`pointer-events-none fixed inset-0 z-30 bg-black transition-opacity duration-[2500ms] ${stage >= 1 ? "opacity-0" : "opacity-100"}`}>
        <div className="absolute inset-0 grid place-content-center justify-items-center gap-4 text-center">
          <motion.p initial={{ opacity: 0, letterSpacing: "0.2em" }} animate={{ opacity: 1, letterSpacing: "0.6em" }} transition={{ duration: 2 }} className="pl-[0.6em] text-6xl font-light text-white/90">TG</motion.p>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4, duration: 1.2 }} className="text-sm uppercase tracking-[.4em] text-slate-300">{person.brand}</motion.p></div>
      </div>
      {stage < 3 && <button onClick={enter} className="fixed right-4 top-4 z-40 rounded px-2 py-1 text-sm text-white/70 underline hover:text-white">Skip intro</button>}
      <AnimatePresence>{stage === 2 && (
        <motion.div key="intro" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 1.2 }} className="fixed inset-0 z-20 grid place-items-center bg-gradient-to-t from-black/75 via-black/20 to-transparent p-6 text-center">
          <div className="max-w-xl"><h1 className="text-4xl font-semibold tracking-wide sm:text-6xl">{person.brand}</h1>
            <p className="mt-3 text-sm uppercase tracking-[.25em] text-slate-300">{person.name} · {person.headline}</p><p className="mt-4 text-slate-300">{person.intro}</p>
            <button ref={enterBtn} onClick={enter} className="btn btn-primary mt-8 tracking-widest">ENTER SPACE</button></div>
        </motion.div>)}</AnimatePresence>
      {stage === 3 && <>
        <header className="pointer-events-none absolute left-4 top-4 md:left-6 md:top-6"><p className="text-lg font-light tracking-[.3em]">{person.brand}</p></header>
        <div className="absolute right-4 top-4 z-20 flex items-center gap-2 md:right-6 md:top-6"><SoundControl />
          <button className="btn btn-ghost btn-icon" aria-label="How to explore" aria-expanded={help} onClick={() => setHelp(h => !h)}>?</button>
          <button ref={menuBtn} className="btn btn-ghost btn-icon" aria-label="Menu" aria-haspopup="true" aria-expanded={menu} aria-controls="main-menu" onClick={() => setMenu(m => !m)}><MenuIcon size={18} /><span className="hidden sm:inline">Menu</span></button></div>
        <AnimatePresence>{menu && <>
          <div className="fixed inset-0 z-10" onClick={closeMenu} aria-hidden />
          <motion.nav id="main-menu" aria-label="Portfolio sections" initial={{ opacity: 0, y: -8, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.97 }} transition={{ duration: 0.18 }} onKeyDown={menuKey}
            className="glass absolute right-4 top-[3.75rem] z-20 max-h-[75vh] w-[min(20rem,calc(100vw-2rem))] overflow-y-auto p-2 md:right-6 md:top-[4.25rem]" style={{ background: "rgba(5,7,15,.94)" }}>
            <ul>{bodies.map((b, i) => <li key={b.id}><button ref={el => { items.current[i] = el; }} aria-current={sel === i ? "true" : undefined} className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left transition ${sel === i ? "bg-white/15 ring-1 ring-white/30" : "hover:bg-white/10"}`}
              onPointerEnter={() => select(i)} onFocus={() => select(i)} onClick={() => openIdx(i)}>
              <span className="flex items-center gap-3"><span aria-hidden className="h-4 w-4 shrink-0 rounded-full" style={{ background: `radial-gradient(circle at 30% 30%, #ffffffb0, ${b.accent} 55%, #000 150%)` }} /><span><span className="block text-sm font-medium">{b.planet}</span><span className="block text-xs text-slate-400">{b.category}</span></span></span>
              {opened === i && <Check size={14} aria-label="Opened" className="text-slate-300" />}</button></li>)}</ul>
          </motion.nav></>}</AnimatePresence>
        {help && open === null && <div className="glass absolute inset-x-4 top-[3.75rem] z-10 mx-auto max-w-sm p-5 text-sm md:left-auto md:right-6 md:top-[4.25rem] md:mx-0" role="dialog" aria-label="How to explore" style={{ background: "rgba(5,7,15,.94)" }}><p className="font-semibold">How to explore</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-slate-300"><li>Fly the rocket: arrow keys or WASD (Shift boosts), or the joystick on touch screens.</li><li>Select a planet: hover, click or tap it, or fly close.</li><li>Open a section: press ENTER or the ENTER button.</li><li>Return: use Back to Solar System (or Esc). The rocket stays where you left it.</li><li>In a hurry? Open Menu and pick any section.</li></ul><button className="btn btn-primary mt-4" onClick={() => setHelp(false)}>Got it</button></div>}
        {sb && open === null && !menu && <div className="absolute inset-x-0 bottom-32 text-center md:bottom-14" role="status"><p className="text-xs uppercase tracking-[.3em]" style={{ color: sb.accent }}>{sb.planet}</p><p className="text-2xl font-semibold">{sb.category}</p><button className="btn btn-primary mt-3" onClick={openSel}>ENTER</button></div>}
        <div className="touch-ui absolute bottom-6 left-5" onContextMenu={ev => ev.preventDefault()}>
          <div ref={joyEl} aria-label="Movement joystick" className="grid h-28 w-28 place-items-center rounded-full border border-white/25 bg-white/5" style={{ touchAction: "none" }} onPointerDown={ev => { ev.currentTarget.setPointerCapture(ev.pointerId); joy(ev); }} onPointerMove={ev => ev.buttons && joy(ev)} onPointerUp={joyEnd} onPointerCancel={joyEnd}><div ref={knob} className="h-12 w-12 rounded-full bg-white/40" /></div></div>
      </>}
      <AnimatePresence>{open !== null && <motion.div key="sec" className="fixed inset-0 z-50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}><Section index={open} onBack={back} /></motion.div>}</AnimatePresence>
    </div>
  );
}
