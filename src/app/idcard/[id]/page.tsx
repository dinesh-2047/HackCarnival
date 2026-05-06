'use client'
import { useState, useEffect, useRef } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { AlertCircle, ArrowLeft, Printer, User, MapPin, Clock } from 'lucide-react'

type TeamMember = {
  id?: string
  name: string
  email: string
  college?: string
  role?: string
}

type TeamData = {
  id: string
  teamName: string
  status: 'pending' | 'accepted' | 'rejected'
  members: TeamMember[]
}

export default function IDCardPage() {
  const params = useParams()
  const teamId = String(params.id || '')
  const [team, setTeam] = useState<TeamData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const cardRefs = useRef<Array<HTMLDivElement | null>>([])

  useEffect(() => {
    fetchTeam()
  }, [teamId])

  const fetchTeam = async () => {
    try {
      const res = await fetch(`/api/teams/${teamId}`)
      const data = await res.json()
      if (res.ok) {
        setTeam(data.team)
      } else {
        setError(data.error || 'Team not found')
      }
    } catch {
      setError('Failed to load team data')
    }
    setLoading(false)
  }

  const handlePrint = () => {
    window.print()
  }

  const getRandomPattern = (seed: number) => {
    const patterns = [
      'repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(0,102,255,0.03) 10px, rgba(0,102,255,0.03) 20px)',
      'repeating-linear-gradient(-45deg, transparent, transparent 10px, rgba(255,215,0,0.03) 10px, rgba(255,215,0,0.03) 20px)',
      'radial-gradient(circle at 20% 80%, rgba(0,255,136,0.05) 0%, transparent 50%)',
    ]
    return patterns[seed % patterns.length]
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050510] flex items-center justify-center">
        <div className="spinner"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#050510] flex items-center justify-center p-4">
        <div className="carnival-card max-w-md w-full text-center">
          <AlertCircle className="w-16 h-16 text-[#ff5050] mx-auto mb-4" />
          <h1 className="font-orbitron text-xl font-bold text-[#ff5050] mb-2">Error</h1>
          <p className="text-[#aaaacc] font-space mb-6">{error}</p>
          <Link href="/" className="neon-btn text-sm">Back to Home</Link>
        </div>
      </div>
    )
  }

  if (!team) {
    return null
  }

  return (
    <div className="min-h-screen bg-[#050510] text-[#e0e0ff]">
      {/* Header - No Print */}
      <div className="no-print border-b border-[#0066ff15] bg-[#0a0a1a]">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-[#aaaacc] hover:text-[#00aaff] font-space text-sm">
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Link>
          <div className="flex items-center gap-3">
            <button onClick={handlePrint} className="neon-btn text-xs flex items-center gap-2">
              <Printer className="w-4 h-4" /> Print All Cards
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="text-center mb-12 no-print">
          <h1 className="font-orbitron text-3xl md:text-4xl font-bold mb-4">
            <span className="text-[#ffd700]">ID CARDS</span> <span className="text-[#00aaff]">- {team.teamName}</span>
          </h1>
          <p className="text-[#aaaacc] font-space">Team ID cards for Hack Carnival</p>
          {team.status !== 'accepted' && (
            <div className="mt-4 inline-block px-4 py-2 rounded-lg bg-[#ffaa0015] border border-[#ffaa0030] text-[#ffaa00] text-sm font-space">
              <AlertCircle className="w-4 h-4 inline mr-2" />
              Team status: {team.status} - ID cards are available after acceptance
            </div>
          )}
        </div>

        {/* ID Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 justify-items-center">
          {team.members?.map((member: TeamMember, idx: number) => (
            <div key={member.id || idx} ref={(el) => { cardRefs.current[idx] = el }}
              className="w-full max-w-[420px]">
              {/* ID Card */}
              <div className="holo-card p-1">
                <div className="bg-[#050510] rounded-[14px] overflow-hidden" style={{ backgroundImage: getRandomPattern(idx) }}>
                  {/* Top Banner */}
                  <div className="relative h-24 overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-[#0066ff] via-[#0033aa] to-[#001166]"></div>
                    <div className="absolute inset-0" style={{ background: 'repeating-linear-gradient(90deg, transparent, transparent 2px, rgba(255,255,255,0.03) 2px, rgba(255,255,255,0.03) 4px)' }}></div>
                    <div className="absolute inset-0 flex items-center justify-between px-6">
                      <div>
                        <h2 className="font-orbitron text-xl font-black text-white tracking-wider">HACK CARNIVAL</h2>
                        <p className="font-fira text-[10px] text-[#00aaff] tracking-[0.3em]">36-HOUR HACKATHON</p>
                      </div>
                      <div className="w-14 h-14 rounded-full bg-[#ffd700] flex items-center justify-center">
                        <span className="font-orbitron text-xl font-black text-[#050510]">HC</span>
                      </div>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="px-6 py-5">
                    <div className="flex items-start gap-5">
                      {/* Avatar */}
                      <div className="flex-shrink-0">
                        <div className="w-20 h-20 rounded-xl flex items-center justify-center text-2xl font-orbitron font-black relative overflow-hidden"
                          style={{
                            background: `linear-gradient(135deg, ${idx === 0 ? '#ffd700' : '#0066ff'}30, ${idx === 0 ? '#ffaa00' : '#00aaff'}15)`,
                            border: `2px solid ${idx === 0 ? '#ffd700' : '#0066ff'}50`
                          }}>
                          <span style={{ color: idx === 0 ? '#ffd700' : '#00aaff' }}>{member.name.charAt(0).toUpperCase()}</span>
                          <div className="absolute bottom-0 left-0 right-0 h-1" style={{ background: idx === 0 ? '#ffd700' : '#0066ff' }}></div>
                        </div>
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-orbitron text-lg font-bold text-[#e0e0ff] truncate">{member.name}</h3>
                        <div className="inline-block px-2 py-0.5 rounded text-[10px] font-fira tracking-wider mt-1" style={{
                          background: idx === 0 ? '#ffd70020' : '#0066ff15',
                          color: idx === 0 ? '#ffd700' : '#00aaff',
                          border: `1px solid ${idx === 0 ? '#ffd700' : '#0066ff'}30`
                        }}>
                          {member.role || (idx === 0 ? 'TEAM LEADER' : 'MEMBER')}
                        </div>
                        <div className="mt-3 space-y-1.5">
                          <div className="flex items-center gap-2 text-xs text-[#aaaacc] font-space">
                            <User className="w-3 h-3 text-[#666688]" />
                            <span className="truncate">{team.teamName}</span>
                          </div>
                          {member.college && (
                            <div className="flex items-center gap-2 text-xs text-[#aaaacc] font-space">
                              <MapPin className="w-3 h-3 text-[#666688]" />
                              <span className="truncate">{member.college}</span>
                            </div>
                          )}
                          <div className="flex items-center gap-2 text-xs text-[#aaaacc] font-space">
                            <Clock className="w-3 h-3 text-[#666688]" />
                            <span>36-Hour Offline Round</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Bottom Bar */}
                  <div className="px-6 py-3 border-t border-[#0066ff15] flex items-center justify-between bg-[#0a0a1a50]">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ background: team.status === 'accepted' ? '#00ff88' : team.status === 'rejected' ? '#ff5050' : '#ffaa00' }}></div>
                      <span className="text-[10px] font-fira tracking-wider" style={{ color: team.status === 'accepted' ? '#00ff88' : team.status === 'rejected' ? '#ff5050' : '#ffaa00' }}>
                        {team.status?.toUpperCase()}
                      </span>
                    </div>
                    <span className="text-[10px] font-fira text-[#444466] tracking-wider">
                      ID: {member.id?.slice(0, 8).toUpperCase()}
                    </span>
                    <div className="flex gap-1">
                      {[...Array(5)].map((_, i) => (
                        <div key={i} className="w-1.5 h-1.5 rounded-full" style={{
                          background: i < 3 ? ['#0066ff', '#ffd700', '#00ff88'][i] : '#222244'
                        }}></div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Venue Info */}
        <div className="mt-12 carnival-card max-w-lg mx-auto text-center no-print">
          <MapPin className="w-8 h-8 text-[#ffd700] mx-auto mb-3" />
          <h3 className="font-orbitron text-lg font-bold text-[#ffd700] mb-2">Venue</h3>
          <p className="text-[#aaaacc] font-space">Sant Baba Bhag Singh University</p>
          <p className="text-xs text-[#666688] font-space mt-2">Please carry your ID card to the venue for verification.</p>
        </div>
      </div>
    </div>
  )
}

