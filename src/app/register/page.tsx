"use client";

import { useState } from "react";
import { Users, AlertCircle, Plus, Loader2, CheckCircle } from "lucide-react";
import Link from "next/link";

export default function RegisterPage() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  
  const [teamName, setTeamName] = useState("");
  const [theme, setTheme] = useState("Open Innovation");
  const [projectIdea, setProjectIdea] = useState("");
  const [techStack, setTechStack] = useState("");
  
  const [members, setMembers] = useState([{ name: "", email: "", college: "", phone: "", github: "", linkedin: "" }]);

  const addMember = () => {
    if (members.length >= 4) return;
    setMembers([...members, { name: "", email: "", college: "", phone: "", github: "", linkedin: "" }]);
  };

  const updateMember = (index: number, field: string, value: string) => {
    const updated = [...members];
    updated[index] = { ...updated[index], [field]: value };
    setMembers(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // Lowercase emails for consistency
      const processedMembers = members.map(m => ({...m, email: m.email.toLowerCase().trim()}));

      const res = await fetch("/api/teams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teamName, theme, projectIdea, techStack, members: processedMembers }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Registration failed");
      }

      setSuccess(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-[#050510] text-[#e0e0ff] py-24 flex items-center justify-center">
        <div className="carnival-card max-w-md w-full text-center fade-in-up">
          <div className="w-20 h-20 mx-auto bg-[#00ff8815] border-2 border-[#00ff8850] rounded-full flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(0,255,136,0.3)]">
            <CheckCircle className="w-10 h-10 text-[#00ff88]" />
          </div>
          <h1 className="font-orbitron font-bold text-3xl mb-4 text-[#ffd700]">REGISTRATION SUCCESSFUL!</h1>
          <p className="font-space text-[#aaaacc] mb-8 leading-relaxed">
            Your team <span className="text-white font-bold">{teamName}</span> has applied for Hack Carnival Round 1.
            <br/><br/>
            <span className="text-[#00aaff] font-bold">Please wait for the Confirmation email</span> that will let your team proceed. Don&apos;t forget to bring your 3D Generated pass on offline day!
          </p>
          <div className="flex gap-4 justify-center">
            <Link href="/" className="neon-btn neon-btn-gold">Back to Base</Link>
            <Link href="/id-generator" className="neon-btn neon-btn-green">Test Pass Generator</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050510] text-[#e0e0ff] py-24 flex items-center justify-center">
      <div className="max-w-4xl w-full px-6">
        <div className="text-center mb-12">
          <h1 className="font-orbitron text-3xl md:text-5xl font-bold mb-4 glitch-text" data-text="TEAM REGISTRATION">
            <span className="text-[#00aaff]">TEAM</span> <span className="text-[#ffd700]">REGISTRATION</span>
          </h1>
          <p className="text-[#aaaacc] font-space text-sm">Assemble your squad for the ultimate 36-hour hackathon.</p>
        </div>

        <form onSubmit={handleSubmit} className="carnival-card p-6 md:p-10 space-y-10">
          {error && (
            <div className="p-4 rounded-lg bg-[#ff505015] border border-[#ff505030] text-[#ff5050] text-sm font-space flex items-center gap-2 animate-pulse">
              <AlertCircle className="w-4 h-4" /> {error}
            </div>
          )}

          {/* TEAM DETAILS */}
          <div className="space-y-6">
            <h3 className="font-orbitron font-bold text-[#00aaff] border-b border-[#0066ff20] pb-2 uppercase tracking-widest text-lg">Team Protocol</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-[10px] uppercase font-orbitron text-[#aaaacc] mb-2 tracking-wider">Team Name *</label>
                <input required className="carnival-input p-3" placeholder="E.g. Binary Beasts" value={teamName} onChange={e => setTeamName(e.target.value)} />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-orbitron text-[#aaaacc] mb-2 tracking-wider">Primary Theme *</label>
                <select required className="carnival-input p-3" value={theme} onChange={e => setTheme(e.target.value)}>
                  {['AI/ML', 'Health Care', 'Smart Education', 'Web3 & Blockchain', 'CyberSecurity', 'IoT & Hardware', 'Social Impact', 'Open Innovation'].map(t => (
                    <option key={t} value={t} style={{background: '#0a0a1a'}}>{t}</option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-[10px] uppercase font-orbitron text-[#aaaacc] mb-2 tracking-wider">Project Idea / Concept</label>
                <textarea className="carnival-input p-3 min-h-[80px] resize-none" placeholder="Briefly describe what you're planning to build (Optional but Recommended)..." value={projectIdea} onChange={e => setProjectIdea(e.target.value)} />
              </div>
              <div className="md:col-span-2">
                <label className="block text-[10px] uppercase font-orbitron text-[#aaaacc] mb-2 tracking-wider">Tech Stack</label>
                <input className="carnival-input p-3" placeholder="React, Node.js, Python, OpenCV..." value={techStack} onChange={e => setTechStack(e.target.value)} />
              </div>
            </div>
          </div>

          {/* TEAM MEMBERS */}
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-[#ffd70030] pb-2">
              <h3 className="font-orbitron font-bold text-[#ffd700] uppercase tracking-widest text-lg flex items-center gap-2">
                <Users className="w-5 h-5" /> Operators ({members.length}/4)
              </h3>
            </div>

            {members.map((member, idx) => (
              <div key={idx} className="p-6 rounded-xl bg-[#050510] border border-[#222244] hover:border-[#ffd70040] transition-colors relative shadow-[0_0_15px_rgba(0,0,0,0.5)]">
                <span className="absolute top-4 right-4 px-3 py-1 bg-[#ffd70020] text-[#ffd700] rounded text-[10px] font-orbitron font-bold tracking-widest">
                  {idx === 0 ? "LEADER" : `OPERATOR 0${idx + 1}`}
                </span>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-4">
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-[#aaaacc] mb-1 font-space">Full Name *</label>
                    <input required type="text" className="carnival-input py-3 text-sm" placeholder="Participant Name" value={member.name} onChange={(e) => updateMember(idx, "name", e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-[#aaaacc] mb-1 font-space">Email Address *</label>
                    <input required type="email" className="carnival-input py-3 text-sm" placeholder="Requires exact email for ID Generator" value={member.email} onChange={(e) => updateMember(idx, "email", e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-[#aaaacc] mb-1 font-space">Phone Number *</label>
                    <input required type="tel" className="carnival-input py-3 text-sm" placeholder="+91 12345 67890" value={member.phone} onChange={(e) => updateMember(idx, "phone", e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-[#aaaacc] mb-1 font-space">University/College *</label>
                    <input required type="text" className="carnival-input py-3 text-sm" placeholder="SBBSU..." value={member.college} onChange={(e) => updateMember(idx, "college", e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-[#aaaacc] mb-1 font-space">GitHub Username</label>
                    <input type="text" className="carnival-input py-3 text-sm" placeholder="@username" value={member.github} onChange={(e) => updateMember(idx, "github", e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-[#aaaacc] mb-1 font-space">LinkedIn Profile</label>
                    <input type="url" className="carnival-input py-3 text-sm" placeholder="https://linkedin.com/..." value={member.linkedin} onChange={(e) => updateMember(idx, "linkedin", e.target.value)} />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {members.length < 4 && (
            <button type="button" onClick={addMember} className="mt-4 flex items-center justify-center w-full py-4 border-2 border-dashed border-[#222244] hover:border-[#00aaff] rounded-xl text-sm font-space text-[#aaaacc] hover:text-[#00aaff] hover:bg-[#0066ff0a] transition-all group">
              <Plus className="w-5 h-5 mr-2 group-hover:scale-125 transition-transform" /> Recruit Additional Operator
            </button>
          )}

          <div className="pt-8 flex flex-col md:flex-row gap-6">
            <button type="submit" disabled={loading} className="neon-btn neon-btn-green w-full md:w-2/3 flex items-center justify-center gap-3 text-lg py-4">
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
              {loading ? "Processing..." : "DEPLOY REGISTRATION"}
            </button>
            <Link href="/" className="neon-btn w-full md:w-1/3 text-center py-4 flex items-center justify-center">
              ABORT
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
