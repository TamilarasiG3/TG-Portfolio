"use client";
import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
// Original synthesized ambient drone (no audio files, no licensing). Muted by default; starts only on click.
export default function SoundControl() {
  const ctx = useRef<AudioContext | null>(null), master = useRef<GainNode | null>(null), osc = useRef<OscillatorNode[]>([]);
  const [on, setOn] = useState(false), [vol, setVol] = useState(0.4);
  useEffect(() => { try { const v = localStorage.getItem("tg-volume"); if (v) setVol(Math.min(1, Math.max(0, +v))); } catch {} return () => { osc.current.forEach(o => { try { o.stop(); } catch {} }); ctx.current?.close(); }; }, []);
  useEffect(() => { if (master.current) master.current.gain.value = on ? vol * 0.25 : 0; try { localStorage.setItem("tg-volume", String(vol)); } catch {} }, [on, vol]);
  const toggle = async () => {
    if (!ctx.current) {
      const c = new AudioContext(), m = c.createGain(), f = c.createBiquadFilter(); m.gain.value = 0; f.type = "lowpass"; f.frequency.value = 500; f.connect(m); m.connect(c.destination);
      [55, 82.4, 110.3, 164.8].forEach((hz, i) => { const o = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain(); o.type = i % 2 ? "triangle" : "sine"; o.frequency.value = hz; g.gain.value = 0.25; l.frequency.value = 0.05 + i * 0.03; lg.gain.value = 0.12; l.connect(lg); lg.connect(g.gain); o.connect(g); g.connect(f); o.start(); l.start(); osc.current.push(o, l); });
      ctx.current = c; master.current = m;
    }
    if (ctx.current.state === "suspended") await ctx.current.resume();
    setOn(o => !o);
  };
  return (
    <div className="flex items-center gap-2">
      {on && <input type="range" min={0} max={1} step={0.05} value={vol} onChange={e => setVol(+e.target.value)} aria-label="Volume" className="w-20 accent-white" />}
      <button className="btn btn-ghost btn-icon" aria-pressed={on} aria-label={on ? "Turn ambient sound off" : "Turn ambient sound on"} onClick={toggle}>{on ? <Volume2 size={16} /> : <VolumeX size={16} />}</button>
    </div>
  );
}
