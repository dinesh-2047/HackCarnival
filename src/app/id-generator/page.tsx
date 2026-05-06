"use client";

import { useState, useRef } from "react";
import { toPng } from 'html-to-image';
import { Download, AlertCircle, Fingerprint, MapPin, Code2, Disc, Users } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function GenIDPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [cardData, setCardData] = useState<any>(null);
  
  const cardRef = useRef<HTMLDivElement>(null);

  const handleFetch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setCardData(null);

    try {
      const res = await fetch("/api/participant/idcard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      setCardData(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    if (cardRef.current === null) return;
    try {
      const dataUrl = await toPng(cardRef.current, { cacheBust: true, pixelRatio: 3, quality: 1 });
      const link = document.createElement('a');
      link.download = `HC_PASS_${cardData.member.name.replace(/ /g,'_')}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-[#050510] text-[#e0e0ff] py-24 flex items-center justify-center flex-col px-4">
      <div className="max-w-xl w-full text-center mb-10">
        <h1 className="font-orbitron text-4xl md:text-5xl font-black mb-4 glitch-text" data-text="ID TERMINAL">
          <span className="text-[#00aaff]">ID</span> <span className="text-[#ffd700]">TERMINAL</span>
        </h1>
        <p className="text-[#aaaacc] font-space text-sm">Enter your registered email below to deploy your holographic offline entry pass.</p>
      </div>

      {!cardData ? (
        <form onSubmit={handleFetch} className="carnival-card w-full max-w-md mt-6 space-y-6">
          {error && (
             <div className="p-4 rounded-lg bg-[#ff505015] border border-[#ff505030] text-[#ff5050] text-sm font-space flex items-center gap-2 animate-pulse">
                <AlertCircle className="w-5 h-5 flex-shrink-0" /> {error}
             </div>
          )}
          <div>
            <label className="block text-[10px] uppercase font-orbitron tracking-widest text-[#00aaff] mb-2">Registered Email Address</label>
            <div className="relative">
              <Fingerprint className="w-5 h-5 text-[#0066ff] absolute left-3 top-3 opacity-50" />
              <input 
                type="email" required 
                className="carnival-input pl-10" 
                placeholder="operator@system.com" 
                value={email} onChange={e => setEmail(e.target.value)} 
              />
            </div>
          </div>
          <button type="submit" disabled={loading} className="w-full neon-btn neon-btn-gold">
            {loading ? "SCANNING MAINFRAME..." : "GENERATE PASS"}
          </button>
        </form>
      ) : (
        <div className="w-full max-w-sm flex justify-center flex-col items-center">
            
          {/* THE GAMIFIED CARD - Designed for Download */}
          <div ref={cardRef} className="w-[360px] h-[580px] bg-[#050510] rounded-[24px] border-[3px] border-[#00aaff50] shadow-[0_0_40px_rgba(0,170,255,0.4)] relative overflow-hidden flex flex-col p-1 mt-6">
            <div className="absolute inset-0 background-noise opacity-20 pointer-events-none" style={{ backgroundImage: 'radial-gradient(ellipse at 50% 120%, rgba(0, 102, 255, 0.4) 0%, transparent 80%)'}}></div>
            
            <div className="p-6 pb-2 relative z-10 flex justify-between items-start border-b border-white/5">
              <div className="flex flex-col">
                 <h2 className="font-orbitron font-black text-2xl text-white tracking-widest leading-none drop-shadow-[0_0_10px_rgba(255,255,255,0.8)]">HACK</h2>
                 <h2 className="font-orbitron font-black text-2xl text-[#ffd700] tracking-widest leading-none">CARNIVAL</h2>
              </div>
              <div className="w-12 h-12 border-2 border-[#00ff8850] bg-[#00ff8810] flex items-center justify-center rounded-lg shadow-[0_0_15px_rgba(0,255,136,0.3)]">
                <Code2 className="w-6 h-6 text-[#00ff88]" />
              </div>
            </div>

            <div className="flex-grow flex flex-col items-center justify-center p-6 relative z-10">
               {/* High-Tech Avatar Border */}
               <div className="w-32 h-32 rounded-2xl bg-[#0066ff10] border-2 border-[#00aaff] flex items-center justify-center mb-6 shadow-[inset_0_0_20px_rgba(0,170,255,0.3),_0_0_20px_rgba(0,170,255,0.5)] transform rotate-45 relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-tr from-[#0066ff] to-[#ffd700] opacity-30"></div>
                  <span className="font-orbitron text-5xl font-black text-white transform -rotate-45 relative z-20" style={{textShadow: '0 0 10px #00aaff'}}>
                    {cardData.member.name.charAt(0)}
                  </span>
                  <div className="absolute w-full h-[1px] bg-white/40 shadow-[0_0_5px_#fff] scanline z-10"></div>
               </div>

               <h1 className="font-orbitron text-2xl font-bold text-center text-white mb-1 uppercase drop-shadow-[0_0_5px_rgba(255,255,255,0.5)]">{cardData.member.name}</h1>
               <div className="bg-[#ffd70020] text-[#ffd700] px-4 py-1 text-xs font-orbitron font-bold rounded-sm tracking-widest border border-[#ffd70040] mb-4">
                  {cardData.member.role}
               </div>

               <div className="w-full space-y-3 font-space text-xs text-[#aaaacc] tracking-wider relative">
                  <div className="absolute left-[-24px] top-0 bottom-0 w-[2px] bg-[#00aaff30]"></div>
                  
                  <div className="flex items-center gap-3">
                     <Users className="w-4 h-4 text-[#00aaff]" />
                     <span className="truncate flex-1"><span className="text-[#666688] font-fira text-[10px]">TEAM:</span> {cardData.teamName}</span>
                  </div>
                  
                  <div className="flex items-center gap-3">
                     <Disc className="w-4 h-4 text-[#00aaff]" />
                     <span className="truncate flex-1"><span className="text-[#666688] font-fira text-[10px]">THEME:</span> {cardData.theme}</span>
                  </div>

                  <div className="flex items-center gap-3">
                     <MapPin className="w-4 h-4 text-[#00aaff]" />
                     <span className="truncate flex-1"><span className="text-[#666688] font-fira text-[10px]">AUTH:</span> {cardData.member.college}</span>
                  </div>
               </div>
            </div>

            <div className="p-4 bg-[#111128] m-2 rounded-xl flex justify-between items-center z-10 border border-white/5">
                <div className="flex flex-col gap-1">
                   <div className="flex gap-1.5 ml-1">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#00ff88] animate-pulse"></div>
                      <div className="w-1.5 h-1.5 rounded-full bg-[#00ff88] opacity-40"></div>
                      <div className="w-1.5 h-1.5 rounded-full bg-[#00ff88] opacity-20"></div>
                   </div>
                   <span className="font-fira text-[9px] text-[#00ff88] tracking-widest">ACCESS GRANTED</span>
                </div>
                
                <div className="text-right">
                   <span className="font-fira text-[10px] text-[#666688] tracking-widest block">UID_{cardData.member.id.slice(-6).toUpperCase()}</span>
                </div>
            </div>
            
          </div>

          <div className="flex w-[360px] gap-4 mt-8">
             <button onClick={handleDownload} className="neon-btn neon-btn-green w-full flex justify-center items-center gap-2">
                <Download className="w-4 h-4" /> EXPORT TO DEVICE
             </button>
          </div>
          <button onClick={() => setCardData(null)} className="mt-4 text-[#666688] hover:text-white font-space text-xs transition-colors">
              GENERATE ANOTHER PASS
          </button>
        </div>
      )}
    </div>
  );
}
