"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const pathname = usePathname();

  if (pathname.startsWith("/admin")) return null;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-4 flex justify-between items-center bg-[#050510]/80 backdrop-blur-md border-b border-white/5">
      <Link href="/" className="font-orbitron text-2xl font-black tracking-widest text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">
        HACK<span className="text-[#ffd700]">CARNIVAL</span>
      </Link>
      
      <div className="hidden md:flex gap-6 font-space text-sm tracking-widest">
        <Link href="/#about" className="text-[#aaaacc] hover:text-[#00aaff] transition-colors relative group">
          About
        </Link>
        <Link href="/#timeline" className="text-[#aaaacc] hover:text-[#00aaff] transition-colors relative group">
          Timeline
        </Link>
        <Link href="/#tracks" className="text-[#aaaacc] hover:text-[#00aaff] transition-colors relative group">
          Tracks
        </Link>
        <Link href="/problems" className="text-[#aaaacc] hover:text-[#00aaff] transition-colors relative group">
          Problems
        </Link>
        <Link href="/register" className="text-[#aaaacc] hover:text-[#00aaff] transition-colors relative group">
          Register
        </Link>
        <Link href="/id-generator" className="text-[#aaaacc] hover:text-[#00aaff] transition-colors relative group">
          Get ID
        </Link>
      </div>
      <div>
        <Link href="/id-generator">
          <button className="neon-btn neon-btn-blue text-xs px-6 py-2">GET ID</button>
        </Link>
      </div>
    </nav>
  );
}
