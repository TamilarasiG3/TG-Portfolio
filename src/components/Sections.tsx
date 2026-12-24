"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Award, BarChart3, Briefcase, GraduationCap, Layers, Linkedin, Github, Mail, Megaphone, Server, Target, Trophy } from "lucide-react";
import ContactForm from "./ContactForm";
import { person, experience as xp } from "@/data/site";
import { projects, inProgress } from "@/data/projects";
import { skillGroups, certifications, focus, roadmap, achievements } from "@/data/portfolio";
import { bodies } from "@/data/planets";
const icons = { data: BarChart3, mkt: Megaphone, server: Server, layers: Layers };
const Card = ({ children }: { children: React.ReactNode }) => <div className="glass h-full p-4 transition hover:border-white/30">{children}</div>;
const Chip = ({ t }: { t: string }) => <li className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-xs sm:text-sm">{t}</li>;
const Chips = ({ items }: { items: string[] }) => <ul className="flex flex-wrap gap-1.5">{items.map(t => <Chip key={t} t={t} />)}</ul>;
const H3 = ({ children }: { children: React.ReactNode }) => <h3 className="mb-2 text-xs font-semibold uppercase tracking-widest text-slate-400">{children}</h3>;
const Ext = ({ href, children }: { href: string; children: React.ReactNode }) => <a className="underline underline-offset-4 hover:text-white" href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">{children}</a>;
const Grid = ({ children, cols = "sm:grid-cols-2" }: { children: React.ReactNode; cols?: string }) => <div className={`grid gap-3 ${cols}`}>{children}</div>;
function Filters({ items, value, onChange, all }: { items: string[]; value: string; onChange: (v: string) => void; all: string }) {
  return <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Filter">{["All", ...items].map(i => <button key={i} aria-pressed={value === i} onClick={() => onChange(i)} className={`rounded-full border px-3.5 py-1.5 text-sm transition ${value === i ? "border-white bg-white text-black" : "border-white/20 hover:bg-white/10"}`}>{i === "All" ? all : i}</button>)}</div>;
}
const Flow = ({ steps }: { steps: string[] }) => <ol className="flex flex-wrap items-center gap-1.5 text-xs">{steps.map((s, i) => <li key={s} className="flex items-center gap-1.5"><span className="rounded-md border border-white/20 bg-white/5 px-2 py-1">{s}</span>{i < steps.length - 1 && <ArrowRight size={12} className="text-slate-400" />}</li>)}</ol>;
function Projects() {
  const [f, setF] = useState("All"), cats = [...new Set(projects.map(p => p.category))], list = projects.filter(p => f === "All" || p.category === f);
  return <><Filters items={cats} value={f} onChange={setF} all="All Projects" />
    <Grid>{list.map(p => <Card key={p.id}><div className="flex items-start justify-between gap-2"><h3 className="font-semibold leading-snug">{p.title}</h3><span className="shrink-0 rounded-full border border-white/15 px-2 py-0.5 text-[11px] text-slate-400">{p.category}</span></div>
      {p.image && <img src={p.image} alt={`${p.title} preview`} loading="lazy" className="mt-3 rounded-lg border border-white/10" />}
      {p.description && <p className="mt-2 text-sm text-slate-300">{p.description}</p>}
      {!!p.stack?.length && <div className="mt-3"><Chips items={p.stack} /></div>}
      {!!p.features?.length && <ul className="mt-3 list-disc space-y-0.5 pl-4 text-sm text-slate-300">{p.features.map(x => <li key={x}>{x}</li>)}</ul>}
      {p.contribution && <p className="mt-3 text-sm"><span className="text-slate-400">Contribution: </span>{p.contribution}</p>}
      {!!p.flow?.length && <div className="mt-3"><Flow steps={p.flow} /></div>}
      {(p.github || p.demo) && <div className="mt-3 flex gap-4 text-sm">{p.github && <Ext href={p.github}>GitHub</Ext>}{p.demo && <Ext href={p.demo}>Live Demo</Ext>}</div>}</Card>)}</Grid>
    {inProgress.length > 0 && <div className="mt-4"><H3>Currently working on</H3><ul className="list-disc pl-5 text-slate-300">{inProgress.map(x => <li key={x}>{x}</li>)}</ul></div>}</>;
}
function Certs() {
  const [f, setF] = useState("All"), cats = [...new Set(certifications.map(c => c.category))], list = certifications.filter(c => f === "All" || c.category === f);
  return <><Filters items={cats} value={f} onChange={setF} all="All" />
    <Grid cols="sm:grid-cols-2 lg:grid-cols-3">{list.map(c => <Card key={c.title + c.issuer}>{c.image && <img src={c.image} alt={`${c.title} certificate`} loading="lazy" className="mb-3 rounded-lg border border-white/10" />}
      <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-slate-400"><Award size={14} />{c.issuer}</div><h3 className="mt-2 font-semibold leading-snug">{c.title}</h3>
      {c.note && <p className="mt-1 text-sm text-slate-300">{c.note}</p>}<p className="mt-2 text-xs text-slate-400">{c.category}{c.date ? ` · ${c.date}` : ""}</p>{c.url && <p className="mt-2 text-sm"><Ext href={c.url}>Verify</Ext></p>}</Card>)}</Grid></>;
}
const e = person.education;
const Row = ({ I, label, href, text }: { I: typeof Mail; label: string; href: string; text: string }) => <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 transition hover:border-white/30 hover:bg-white/10"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white/10"><I size={16} /></span><span className="min-w-0"><span className="block text-xs text-slate-400">{label}</span><span className="block truncate text-sm">{text}</span></span></a>;
const body: Record<string, () => React.ReactNode> = {
  sun: () => <div className="space-y-3"><Card><p className="text-lg font-semibold">{person.name}</p><p className="text-sm text-slate-400">{person.headline}</p><p className="mt-3 max-w-2xl text-slate-200">{person.intro}</p></Card>
    <Grid><Card><H3>Interests</H3><Chips items={["Data Analytics", "Digital Marketing", "Backend Development", "Technology", "Entrepreneurship"]} /></Card><Card><H3>How I learn and build</H3><p className="text-sm text-slate-300">I learn through practical projects and enjoy building solutions that connect technology with real-world needs.</p></Card></Grid>
    <Card><H3>Education</H3><p className="font-medium">{e.degree}</p><p className="text-sm text-slate-300">{e.college} · Expected graduation {e.graduation} · CGPA {e.cgpa}</p></Card></div>,
  mercury: () => <Card><GraduationCap className="mb-3" /><h3 className="text-lg font-semibold">{e.college}</h3><p className="text-slate-300">{e.degree}</p>
    <dl className="mt-4 grid grid-cols-3 gap-3 text-sm"><div><dt className="text-slate-400">Department</dt><dd>CSE</dd></div><div><dt className="text-slate-400">Expected graduation</dt><dd>{e.graduation}</dd></div><div><dt className="text-slate-400">CGPA</dt><dd>{e.cgpa}</dd></div></dl></Card>,
  venus: () => <Card><div className="flex items-start gap-3"><Briefcase className="mt-1 shrink-0" /><div><h3 className="text-lg font-semibold">{xp.role}</h3><p className="text-slate-300">{xp.company}</p></div></div>
    <dl className="mt-4 grid grid-cols-3 gap-3 text-sm"><div><dt className="text-slate-400">Duration</dt><dd>{xp.period}</dd></div><div><dt className="text-slate-400">Length</dt><dd>{xp.length}</dd></div><div><dt className="text-slate-400">Mode</dt><dd>{xp.mode}</dd></div></dl>
    <p className="mt-4 text-sm"><span className="text-slate-400">Work: </span>{xp.project}</p><ul className="mt-2 list-disc space-y-0.5 pl-5 text-sm text-slate-300">{xp.work.map(w => <li key={w}>{w}</li>)}</ul></Card>,
  earth: () => <Grid>{skillGroups.map(g => { const I = icons[g.icon as keyof typeof icons]; return <Card key={g.title}><div className="flex items-center gap-2"><I size={18} /><h3 className="font-semibold">{g.title}</h3></div><p className="mb-3 mt-1 text-sm text-slate-400">{g.note}</p><Chips items={g.items} /></Card>; })}</Grid>,
  mars: () => <Projects />,
  jupiter: () => <Certs />,
  saturn: () => <div className="space-y-4"><p className="text-sm text-slate-400">Goals and learning priorities, not completed achievements.</p><Chips items={focus} />
    <Grid cols="sm:grid-cols-2 lg:grid-cols-3">{roadmap.map((g, i) => <Card key={g}><div className="flex items-center gap-2 text-xs text-slate-400"><Target size={14} />Stage {i + 1}</div><p className="mt-1 font-medium leading-snug">{g}</p></Card>)}</Grid></div>,
  uranus: () => <Grid cols="sm:grid-cols-2 lg:grid-cols-3">{achievements.map(a => <Card key={a.title}><Trophy className="mb-2" size={20} /><h3 className="font-semibold leading-snug">{a.title}</h3><p className="mt-1 text-sm text-slate-300">{a.detail}</p><p className="mt-3 inline-block rounded-full border border-white/20 px-2.5 py-0.5 text-xs">{a.badge}</p>
    {a.organizer && <dl className="mt-3 grid grid-cols-2 gap-3 text-sm"><div><dt className="text-slate-400">Organizer</dt><dd>{a.organizer}</dd></div><div><dt className="text-slate-400">Cash prize</dt><dd>{a.prize}</dd></div></dl>}</Card>)}</Grid>,
  neptune: () => <div className="grid items-start gap-6 md:grid-cols-2"><div><h3 className="text-2xl font-semibold leading-tight md:text-3xl">Let&apos;s Build Something Together</h3><p className="mt-3 text-slate-300">I welcome project discussions, collaborations and professional connections. Send a message or reach out through any of the channels below.</p>
    <div className="mt-5 grid gap-2.5"><Row I={Mail} label="Email" href={`mailto:${person.email}`} text={person.email} /><Row I={Linkedin} label="LinkedIn" href={person.linkedin} text="linkedin.com/in/tamilarasi-ganesan" /><Row I={Github} label="GitHub" href={person.github} text="github.com/TamilarasiG3" /></div></div><ContactForm /></div>,
};
export default function Section({ index, onBack }: { index: number; onBack: () => void }) {
  const b = bodies[index], h = useRef<HTMLHeadingElement>(null);
  useEffect(() => { h.current?.focus(); const k = (ev: KeyboardEvent) => ev.key === "Escape" && onBack(); window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [onBack]);
  return (
    <section role="dialog" aria-modal="true" aria-label={b.category} className="h-full overflow-y-auto text-white" style={{ background: `radial-gradient(900px 500px at 85% -10%, ${b.accent}2e, transparent), linear-gradient(180deg,#05070f,#02030a)` }}>
      <div className="mx-auto flex min-h-full max-w-4xl flex-col px-4 md:px-6">
        <div className="sticky top-0 z-10 -mx-4 bg-[#05070f]/85 px-4 py-3 backdrop-blur md:-mx-6 md:px-6"><button onClick={onBack} className="btn btn-ghost"><ArrowLeft size={16} /> Back to Solar System</button></div>
        <header className="mb-5 mt-5"><span className="mb-3 block h-1 w-10 rounded" style={{ background: b.accent }} /><p className="text-xs uppercase tracking-[.3em]" style={{ color: b.accent }}>{b.planet}</p><h2 ref={h} tabIndex={-1} className="mt-1 text-3xl font-semibold outline-none md:text-4xl">{b.category}</h2></header>
        <div className="flex-1">{body[b.id]()}</div>
        <footer className="mt-10 grid gap-4 border-t border-white/10 py-6 text-sm text-slate-400 md:grid-cols-3 md:items-start">
          <div><p className="font-medium text-slate-200">{person.name}</p><p className="mt-1">{person.headline}</p></div>
          <p className="flex flex-wrap gap-4 md:justify-center"><Ext href={`mailto:${person.email}`}>Email</Ext><Ext href={person.linkedin}>LinkedIn</Ext><Ext href={person.github}>GitHub</Ext></p>
          <p className="md:text-right">© {new Date().getFullYear()} {person.name}</p></footer>
      </div>
    </section>
  );
}
