'use client'
import { useState, useEffect, useRef } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { Sparkles, Calendar, MapPin, Clock, Users, Code, Trophy, ChevronDown, Zap, Globe, Shield, Cpu, ArrowRight, Menu, X, BookOpen } from 'lucide-react'

const HeroScene = dynamic(() => import('../components/HeroScene'), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 bg-gradient-to-b from-[#050510] via-[#0a0a2a] to-[#050510]">
      <div className="spinner absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"></div>
    </div>
  )
})

const CountdownTimer = () => {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 })
  useEffect(() => {
    const targetDate = new Date('2026-04-25T09:00:00').getTime()
    const interval = setInterval(() => {
      const now = new Date().getTime()
      const diff = targetDate - now
      if (diff <= 0) { clearInterval(interval); return }
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [])
  return (
    <div className="flex gap-4 md:gap-6 justify-center">
      {Object.entries(timeLeft).map(([key, val]) => (
        <div key={key} className="text-center">
          <div className="relative">
            <div className="w-16 h-16 md:w-20 md:h-20 flex items-center justify-center rounded-lg bg-[#0a0a1a] border border-[#0066ff30] shadow-[0_0_15px_rgba(0,102,255,0.2)]">
              <span className="font-orbitron text-2xl md:text-3xl font-bold text-[#00aaff]">{String(val).padStart(2, '0')}</span>
            </div>
          </div>
          <span className="text-xs md:text-sm text-[#666688] font-space mt-2 block uppercase tracking-wider">{key}</span>
        </div>
      ))}
    </div>
  )
}

export default function LandingPage() {
  const [mobileMenu, setMobileMenu] = useState(false)
  const [scrollY, setScrollY] = useState(0)

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const navLinks = [
    { label: 'About', href: '#about' },
    { label: 'Timeline', href: '#timeline' },
    { label: 'Tracks', href: '#tracks' },
    { label: 'Problems', href: '/problems' },
    { label: 'Register', href: '/register' },
    { label: 'Get ID Card', href: '/id-generator' },
  ]

  const tracks = [
    { icon: <Cpu className="w-8 h-8" />, title: 'AI/ML', desc: 'Build intelligent solutions using AI & Machine Learning', color: '#0066ff' },
    { icon: <Zap className="w-8 h-8" />, title: 'Health Care', desc: 'Improve patient care, diagnostics, and digital health workflows', color: '#00ff88' },
    { icon: <BookOpen className="w-8 h-8" />, title: 'Smart Education', desc: 'Create powerful learning tools for students, teachers, and institutions', color: '#ffaa00' },
    { icon: <Globe className="w-8 h-8" />, title: 'Web3 & Blockchain', desc: 'Decentralized applications and smart contracts', color: '#ffd700' },
    { icon: <Shield className="w-8 h-8" />, title: 'CyberSecurity', desc: 'Security tools, threat detection & prevention', color: '#00ff88' },
    { icon: <Zap className="w-8 h-8" />, title: 'IoT & Hardware', desc: 'Connected devices and embedded systems', color: '#00aaff' },
    { icon: <Users className="w-8 h-8" />, title: 'Social Impact', desc: 'Technology for social good & community', color: '#ff6600' },
    { icon: <Code className="w-8 h-8" />, title: 'Open Innovation', desc: 'Any creative tech solution that amazes', color: '#ff00aa' },
  ]

  const timeline = [
    { phase: 'Phase 1', title: 'Registration Opens', desc: 'Register your team online', icon: <Users />, status: 'active' },
    { phase: 'Phase 2', title: 'Online Screening', desc: 'Round 1 - Online evaluation of submissions', icon: <Globe />, status: 'upcoming' },
    { phase: 'Phase 3', title: 'Teams Announced', desc: 'Selected teams notified via email', icon: <Trophy />, status: 'upcoming' },
    { phase: 'Phase 4', title: '36-Hour Offline Hackathon', desc: 'Round 2 at Sant Baba Bhag Singh University', icon: <Zap />, status: 'upcoming' },
    { phase: 'Phase 5', title: 'Demo Day & Awards', desc: 'Present your projects & win prizes', icon: <Sparkles />, status: 'upcoming' },
  ]

  return (
    <div className="min-h-screen bg-[#050510] text-[#e0e0ff] overflow-hidden">
      {/* Navbar */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 bg-[#050510]/60 backdrop-blur-md ${scrollY > 50 ? 'border-b border-[#0066ff20] shadow-[0_4px_30px_rgba(0,0,0,0.5)]' : ''}`}>
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="font-orbitron font-bold text-xl">
            <span className="text-[#ffd700]">HACK</span><span className="text-[#00aaff]"> CARNIVAL</span>
          </Link>
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map(l => (
              <Link key={l.label} href={l.href} className="text-sm font-space text-[#aaaacc] hover:text-[#00aaff] transition-colors tracking-wide">
                {l.label}
              </Link>
            ))}
          </div>
          <button className="md:hidden text-[#e0e0ff]" onClick={() => setMobileMenu(!mobileMenu)}>
            {mobileMenu ? <X /> : <Menu />}
          </button>
        </div>
        {mobileMenu && (
          <div className="md:hidden bg-[#0a0a1a]/90 backdrop-blur-md border-b border-[#0066ff20] px-6 py-4">
            {navLinks.map(l => (
              <Link key={l.label} href={l.href} className="block py-3 text-sm font-space text-[#aaaacc] hover:text-[#00aaff]" onClick={() => setMobileMenu(false)}>
                {l.label}
              </Link>
            ))}
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center pt-8 pb-4">
        <HeroScene />
        <div className="relative z-10 text-center px-4 max-w-5xl mx-auto mt-8 md:mt-12">
          <div className="mb-4">
            <span className="font-fira text-xs md:text-sm text-[#00ff88] tracking-[0.3em] uppercase">{'> initializing_hackathon.exe'}</span>
          </div>
          <h1 className="font-orbitron text-5xl md:text-7xl lg:text-8xl font-black mb-4 leading-tight">
            <span className="glitch-text block" data-text="HACK">HACK</span>
            <span className="text-[#ffd700] block mt-2 glitch-text" data-text="CARNIVAL">CARNIVAL</span>
          </h1>
          <p className="text-lg md:text-xl text-[#aaaacc] font-space mb-2 max-w-2xl mx-auto">
            36 Hours of Non-Stop Innovation & Madness
          </p>
          <div className="flex items-center justify-center gap-4 text-sm text-[#666688] font-space mb-8">
            <span className="flex items-center gap-1"><MapPin className="w-4 h-4 text-[#ffd700]" /> Sant Baba Bhag Singh University</span>
            <span className="hidden md:inline">|</span>
            <span className="flex items-center gap-1"><Clock className="w-4 h-4 text-[#00ff88]" /> 36 Hours</span>
          </div>
          <div className="mb-10">
            <CountdownTimer />
          </div>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register" className="neon-btn neon-btn-gold text-center">
              Register Your Team
            </Link>
            <Link href="/problems" className="neon-btn neon-btn-green text-center">
              View Problem Statements
            </Link>
          </div>
        </div>
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <ChevronDown className="w-8 h-8 text-[#0066ff]" />
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-24 relative">
        <div className="section-divider mb-16"></div>
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="font-orbitron text-3xl md:text-5xl font-bold mb-4">
              <span className="text-[#00aaff]">WHAT IS</span> <span className="text-[#ffd700]">HACK CARNIVAL?</span>
            </h2>
            <p className="text-[#aaaacc] font-space max-w-3xl mx-auto text-lg leading-relaxed">
              Hack Carnival is the ultimate coding extravaganza where the brightest minds come together
              for 36 hours of non-stop building, creating, and innovating. It&apos;s not just a hackathon&mdash;it&apos;s a carnival of code!
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { num: '36', label: 'Hours Non-Stop', sublabel: 'Offline Coding Marathon', color: '#0066ff', icon: <Clock className="w-10 h-10" /> },
              { num: '2', label: 'Rounds', sublabel: 'Online + Offline', color: '#ffd700', icon: <Trophy className="w-10 h-10" /> },
              { num: '100+', label: 'Hackers Expected', sublabel: 'From Across The Region', color: '#00ff88', icon: <Users className="w-10 h-10" /> },
            ].map((stat, i) => (
              <div key={i} className="carnival-card text-center group">
                <div className="w-20 h-20 mx-auto mb-4 rounded-full flex items-center justify-center" style={{ background: `${stat.color}15`, border: `1px solid ${stat.color}30` }}>
                  <div style={{ color: stat.color }}>{stat.icon}</div>
                </div>
                <div className="font-orbitron text-4xl font-bold mb-2" style={{ color: stat.color }}>{stat.num}</div>
                <div className="font-orbitron text-sm font-semibold text-[#e0e0ff] mb-1">{stat.label}</div>
                <div className="text-xs text-[#666688] font-space">{stat.sublabel}</div>
              </div>
            ))}
          </div>
          <div className="mt-16 carnival-card max-w-3xl mx-auto">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-[#ffd70015] border border-[#ffd70030] flex items-center justify-center flex-shrink-0">
                <MapPin className="w-6 h-6 text-[#ffd700]" />
              </div>
              <div>
                <h3 className="font-orbitron text-lg font-bold text-[#ffd700] mb-2">Venue</h3>
                <p className="text-[#aaaacc] font-space">Sant Baba Bhag Singh University</p>
                <p className="text-[#666688] font-space text-sm mt-1">The final 36-hour offline round will take place at the university campus with all facilities provided.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Timeline Section */}
      <section id="timeline" className="py-24 relative bg-[#0a0a1a]">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="font-orbitron text-3xl md:text-5xl font-bold mb-4">
              <span className="text-[#00ff88]">EVENT</span> <span className="text-[#e0e0ff]">TIMELINE</span>
            </h2>
          </div>
          <div className="relative">
            <div className="absolute left-8 md:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-[#0066ff] via-[#ffd700] to-[#00ff88]"></div>
            {timeline.map((item, i) => (
              <div key={i} className={`relative flex items-center mb-12 ${i % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'}`}>
                <div className={`w-full md:w-1/2 ${i % 2 === 0 ? 'md:pr-12 md:text-right' : 'md:pl-12'} pl-20 md:pl-0`}>
                  <div className="carnival-card">
                    <span className="font-fira text-xs text-[#00ff88] tracking-wider">{item.phase}</span>
                    <h3 className="font-orbitron text-lg font-bold mt-1 text-[#e0e0ff]">{item.title}</h3>
                    <p className="text-sm text-[#aaaacc] font-space mt-2">{item.desc}</p>
                  </div>
                </div>
                <div className="absolute left-4 md:left-1/2 md:-translate-x-1/2 w-8 h-8 rounded-full bg-[#0a0a1a] border-2 flex items-center justify-center z-10"
                  style={{ borderColor: item.status === 'active' ? '#00ff88' : '#0066ff', boxShadow: item.status === 'active' ? '0 0 15px #00ff8840' : '0 0 10px #0066ff30' }}>
                  <div className="w-3 h-3 rounded-full" style={{ background: item.status === 'active' ? '#00ff88' : '#0066ff' }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tracks Section */}
      <section id="tracks" className="py-24 relative">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="font-orbitron text-3xl md:text-5xl font-bold mb-4">
              <span className="text-[#ffd700]">HACKATHON</span> <span className="text-[#00aaff]">TRACKS</span>
            </h2>
            <p className="text-[#aaaacc] font-space max-w-2xl mx-auto">
              Choose your battleground. Each track has unique problem statements waiting to be conquered.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tracks.map((track, i) => (
              <div key={i} className="carnival-card group cursor-pointer">
                <div className="w-14 h-14 rounded-lg flex items-center justify-center mb-4 transition-all group-hover:scale-110"
                  style={{ background: `${track.color}15`, border: `1px solid ${track.color}30`, color: track.color }}>
                  {track.icon}
                </div>
                <h3 className="font-orbitron text-lg font-bold mb-2" style={{ color: track.color }}>{track.title}</h3>
                <p className="text-sm text-[#aaaacc] font-space">{track.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative bg-[#0a0a1a]">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <div className="gradient-border inline-block">
            <div className="p-12 md:p-16">
              <h2 className="font-orbitron text-3xl md:text-5xl font-bold mb-6">
                <span className="text-[#e0e0ff]">READY TO</span><br/>
                <span className="text-[#ffd700]">JOIN THE CARNIVAL?</span>
              </h2>
              <p className="text-[#aaaacc] font-space mb-8 max-w-xl mx-auto">
                Form your team, pick your track, and get ready for 36 hours of pure coding madness.
              </p>
              <Link href="/register" className="neon-btn neon-btn-gold inline-flex items-center gap-2">
                Register Now <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-[#0066ff15]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div>
              <h3 className="font-orbitron font-bold text-xl">
                <span className="text-[#ffd700]">HACK</span> <span className="text-[#00aaff]">CARNIVAL</span>
              </h3>
              <p className="text-sm text-[#666688] font-space mt-1">36-Hour Hackathon | Sant Baba Bhag Singh University</p>
            </div>
            <div className="flex gap-6">
              <Link href="/register" className="text-sm text-[#aaaacc] hover:text-[#00aaff] font-space">Register</Link>
              <Link href="/problems" className="text-sm text-[#aaaacc] hover:text-[#00aaff] font-space">Problems</Link>
              <Link href="/admin" className="text-sm text-[#666688] hover:text-[#ffd700] font-space">Admin</Link>
            </div>
          </div>
          <div className="section-divider mt-8 mb-4"></div>
          <p className="text-center text-xs text-[#444466] font-space">
            &copy; 2025 Hack Carnival. Built with passion & code.
          </p>
        </div>
      </footer>
    </div>
  )
}
