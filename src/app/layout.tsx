import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "TG Developer", description: "TG Developer: the space-exploration portfolio of Tamilarasi G (Data Analytics, Digital Marketing, Backend Development)." };
export default function RootLayout({ children }: { children: React.ReactNode }) { return <html lang="en"><body>{children}</body></html>; }
