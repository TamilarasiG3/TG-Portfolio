import { NextResponse } from "next/server";
export async function POST(req: Request) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return NextResponse.json({ error: "Messages cannot be sent right now. Please email tamilarasi03@gmail.com directly." }, { status: 503 });
  const { name, email, subject, message, website } = await req.json().catch(() => ({}));
  if (website) return NextResponse.json({ error: "Invalid form data." }, { status: 400 });
  if (![name, email, subject, message].every(v => typeof v === "string" && v.trim()) || !/^\S+@\S+\.\S+$/.test(email)) return NextResponse.json({ error: "Invalid form data." }, { status: 400 });
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.CONTACT_FROM_EMAIL ?? "onboarding@resend.dev", to: process.env.CONTACT_TO_EMAIL ?? "tamilarasi03@gmail.com", reply_to: email, subject: `[Portfolio] ${subject}`, text: `From: ${name} <${email}>\n\n${message}` }),
  });
  return r.ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Email service rejected the request." }, { status: 502 });
}
