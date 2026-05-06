"use client";

import { useState, useEffect } from "react";
import { AlertCircle, Terminal, FileCode, CheckCircle2 } from "lucide-react";
import Link from "next/link";

export default function ProblemsPage() {
  const [problems, setProblems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/problems")
      .then(res => res.json())
      .then(data => {
        if(data.problems) {
            setProblems(data.problems);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-[#050510] text-[#e0e0ff] py-24 px-6 font-space">
      <div className="max-w-6xl mx-auto">
        <h1 className="font-orbitron font-black text-4xl text-white mb-2 glitch-text" data-text="DIRECTIVES">
            DIRECTIVES
        </h1>
        <p className="text-[#00aaff] text-sm tracking-widest uppercase mb-12">{'// Authorized Mission Parameters'}</p>

        {loading ? (
            <div className="text-center py-20 font-fira text-[#aaaacc] animate-pulse">
              LOADING DATABANKS...
            </div>
        ) : problems.length === 0 ? (
            <div className="text-center py-20 font-fira text-[#666688]">
              NO DIRECTIVES FOUND IN SYSTEM.
            </div>
        ) : (
            <div className="grid md:grid-cols-2 gap-6">
                {problems.map((p, i) => (
                    <div key={p.id} className="carnival-card flex flex-col relative group">
                        <div className="absolute top-4 right-4 text-[#ffffff20] text-6xl font-orbitron font-black pointer-events-none group-hover:text-[#00aaff20] transition-colors">
                            0{i+1}
                        </div>
                        <h2 className="font-orbitron text-xl text-[#ffd700] mb-2">{p.title}</h2>
                        <div className="bg-[#111128] border border-white/5 p-4 rounded-lg flex-1 mb-4">
                            <p className="text-sm text-[#aaaacc] leading-relaxed">{p.description}</p>
                        </div>
                        <div className="flex justify-between items-center mt-auto border-t border-white/5 pt-4">
                            {p.tags && p.tags.length > 0 && (
                                <div className="flex gap-2">
                                    {p.tags.slice(0,3).map((tag:string) => (
                                        <span key={tag} className="text-[10px] font-fira px-2 py-1 bg-[#00aaff10] text-[#00aaff] rounded">
                                            #{tag}
                                        </span>
                                    ))}
                                </div>
                            )}
                            <Link href="/register" className="text-[#00ff88] hover:text-white transition-colors text-sm font-bold tracking-wider flex items-center gap-2">
                                ACCEPT <CheckCircle2 className="w-4 h-4" />
                            </Link>
                        </div>
                    </div>
                ))}
            </div>
        )}
      </div>
    </div>
  );
}
