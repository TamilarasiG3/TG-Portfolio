"use client";
import { useRef, useState } from "react";
type K = "name" | "email" | "subject" | "message";
const fields: { id: K; label: string; area?: boolean }[] = [{ id: "name", label: "Name" }, { id: "email", label: "Email" }, { id: "subject", label: "Subject" }, { id: "message", label: "Message", area: true }];
export default function ContactForm() {
  const [errs, setErrs] = useState<Partial<Record<K, string>>>({}), [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null), [busy, setBusy] = useState(false), [mail, setMail] = useState("");
  const form = useRef<HTMLFormElement>(null);
  async function submit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const d = Object.fromEntries(new FormData(ev.currentTarget)) as Record<string, string>;
    if (d.website) return; // honeypot
    const e: typeof errs = {};
    if (!d.name?.trim()) e.name = "Enter your name.";
    if (!/^\S+@\S+\.\S+$/.test(d.email ?? "")) e.email = "Enter a valid email address.";
    if (!d.subject?.trim()) e.subject = "Enter a subject.";
    if ((d.message ?? "").trim().length < 10) e.message = "Message must be at least 10 characters.";
    setErrs(e); setStatus(null); if (Object.keys(e).length) return;
    setMail(`mailto:tamilarasi03@gmail.com?subject=${encodeURIComponent(d.subject)}&body=${encodeURIComponent(`${d.message}\n\n${d.name} (${d.email})`)}`);
    setBusy(true);
    try {
      const r = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) }), j = await r.json().catch(() => ({}));
      if (r.ok) { setStatus({ ok: true, text: "Message sent." }); form.current?.reset(); } else setStatus({ ok: false, text: j.error ?? "Could not send the message." });
    } catch { setStatus({ ok: false, text: "Network error. Please try again." }); }
    setBusy(false);
  }
  const cls = "w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-sm outline-none transition focus:border-white/60 focus:bg-white/10";
  return (
    <form ref={form} onSubmit={submit} noValidate className="glass grid gap-3 p-5">
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      {fields.map(f => (<div key={f.id}><label htmlFor={f.id} className="mb-1 block text-sm text-slate-300">{f.label}</label>
        {f.area ? <textarea id={f.id} name={f.id} rows={4} className={cls} aria-invalid={!!errs[f.id]} aria-describedby={`${f.id}-e`} /> : <input id={f.id} name={f.id} type={f.id === "email" ? "email" : "text"} className={cls} aria-invalid={!!errs[f.id]} aria-describedby={`${f.id}-e`} />}
        <p id={`${f.id}-e`} className="min-h-4 pt-1 text-xs text-rose-300">{errs[f.id]}</p></div>))}
      <button className="btn btn-primary justify-center" disabled={busy}>{busy ? "Sending…" : "Send message"}</button>
      <div aria-live="polite">{status && <p className={`text-sm ${status.ok ? "text-emerald-300" : "text-rose-300"}`}>{status.text}</p>}
        {status && !status.ok && mail && <a className="mt-2 inline-block text-sm underline underline-offset-4" href={mail}>Send with my email app instead</a>}</div>
    </form>
  );
}
