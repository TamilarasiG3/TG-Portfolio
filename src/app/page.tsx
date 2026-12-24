"use client";
import dynamic from "next/dynamic";
const Universe = dynamic(() => import("@/components/Universe"), { ssr: false, loading: () => <div className="grid h-screen place-items-center text-mist" role="status">Entering the galaxy…</div> });
export default function Home() { return <Universe />; }
