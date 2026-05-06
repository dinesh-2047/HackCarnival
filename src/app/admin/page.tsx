'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Download, Lock, Users, BookOpen, Mail, ArrowLeft, CheckCircle, XCircle, Clock, Eye, Send, Plus, Trash2, Edit3, Save, X as XIcon, BarChart3, Loader2, Globe, Lock as LockIcon, RefreshCw, Paperclip } from 'lucide-react'

type TeamStatus = 'pending' | 'accepted' | 'rejected'
type StatusFilter = 'all' | TeamStatus
type RecipientType = 'all' | TeamStatus | 'specific'

type TeamMember = {
  id?: string
  name: string
  email: string
  phone?: string
  college?: string
  github?: string
  linkedin?: string
}

type TeamData = {
  id: string
  teamName: string
  theme?: string
  projectIdea?: string
  techStack?: string
  members: TeamMember[]
  status: TeamStatus
  createdAt: string
}

type StatsData = {
  totalTeams: number
  pendingTeams: number
  acceptedTeams: number
  rejectedTeams: number
  totalMembers: number
  totalProblems: number
}

type ProblemData = {
  id: string
  title: string
  description: string
  theme: string
  difficulty: 'Easy' | 'Medium' | 'Hard'
  isPublic: boolean
}

type ProblemForm = {
  title: string
  description: string
  theme: string
  difficulty: 'Easy' | 'Medium' | 'Hard'
  isPublic: boolean
}

type EmailAttachment = {
  name: string
  content: string
  type: string
}

type EmailForm = {
  subject: string
  text: string
  html: string
  recipientType: RecipientType
  specificEmail: string
  attachments: EmailAttachment[]
}

type NotificationState = { msg: string; type: 'success' | 'error' } | null

export default function AdminPage() {
  const [token, setToken] = useState('')
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [loginLoading, setLoginLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('overview')
  const [stats, setStats] = useState<StatsData | null>(null)
  const [teams, setTeams] = useState<TeamData[]>([])
  const [problems, setProblems] = useState<ProblemData[]>([])
  const [teamsLoading, setTeamsLoading] = useState(false)
  const [problemsLoading, setProblemsLoading] = useState(false)
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [exportFilter, setExportFilter] = useState<StatusFilter>('accepted')
  const [emailExportFilter, setEmailExportFilter] = useState<StatusFilter>('all')
  const [showProblemForm, setShowProblemForm] = useState(false)
  const [editingProblem, setEditingProblem] = useState<ProblemData | null>(null)
  const [problemForm, setProblemForm] = useState<ProblemForm>({ title: '', description: '', theme: 'Open Innovation', difficulty: 'Medium', isPublic: true })
  const [emailForm, setEmailForm] = useState<EmailForm>({ subject: '', text: '', html: '', recipientType: 'all', specificEmail: '', attachments: [] })
  const [actionLoading, setActionLoading] = useState('')
  const [notification, setNotification] = useState<NotificationState>(null)
  const [expandedTeam, setExpandedTeam] = useState<string | null>(null)

  useEffect(() => {
    const savedToken = localStorage.getItem('hc_admin_token')
    if (savedToken) setToken(savedToken)
  }, [])

  useEffect(() => {
    if (token) {
      fetchStats()
      fetchTeams()
      fetchProblems()
    }
  }, [token])

  const showNotif = (msg: string, type: 'success' | 'error' = 'success') => {
    setNotification({ msg, type })
    setTimeout(() => setNotification(null), 4000)
  }

  const headers = { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }

  const getTeamsByFilter = (filter: StatusFilter) => {
    if (filter === 'all') return teams
    return teams.filter((team) => team.status === filter)
  }

  const login = async () => {
    setLoginLoading(true)
    setLoginError('')
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      })
      const data = await res.json()
      if (res.ok) {
        setToken(data.token)
        localStorage.setItem('hc_admin_token', data.token)
      } else {
        setLoginError(data.error || 'Invalid password')
      }
    } catch { setLoginError('Connection error') }
    setLoginLoading(false)
  }

  const logout = () => {
    setToken('')
    localStorage.removeItem('hc_admin_token')
  }

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/stats', { headers })
      if (res.ok) setStats(await res.json())
    } catch {}
  }

  const fetchTeams = async () => {
    setTeamsLoading(true)
    try {
      const res = await fetch('/api/teams', { headers })
      if (res.ok) {
        const data = await res.json()
        setTeams(data.teams || [])
      }
    } catch {}
    setTeamsLoading(false)
  }

  const fetchProblems = async () => {
    setProblemsLoading(true)
    try {
      const res = await fetch('/api/problems?public=false', { headers })
      if (res.ok) {
        const data = await res.json()
        setProblems(data.problems || [])
      }
    } catch {}
    setProblemsLoading(false)
  }

  const updateTeamStatus = async (teamId: string, status: TeamStatus) => {
    setActionLoading(teamId)
    try {
      const res = await fetch(`/api/teams/${teamId}/status`, {
        method: 'PATCH', headers, body: JSON.stringify({ status })
      })
      const data = await res.json()
      if (res.ok) {
        showNotif(`Team ${status}! ${data.message || ''}`)
        fetchTeams()
        fetchStats()
      } else {
        showNotif(data.error || 'Failed', 'error')
      }
    } catch { showNotif('Error updating status', 'error') }
    setActionLoading('')
  }

  const saveProblem = async () => {
    setActionLoading('problem')
    try {
      const url = editingProblem ? `/api/problems/${editingProblem.id}` : '/api/problems'
      const method = editingProblem ? 'PUT' : 'POST'
      const res = await fetch(url, { method, headers, body: JSON.stringify(problemForm) })
      if (res.ok) {
        showNotif(editingProblem ? 'Problem updated!' : 'Problem created!')
        setShowProblemForm(false)
        setEditingProblem(null)
        setProblemForm({ title: '', description: '', theme: 'Open Innovation', difficulty: 'Medium', isPublic: true })
        fetchProblems()
        fetchStats()
      } else {
        const data = await res.json()
        showNotif(data.error || 'Failed', 'error')
      }
    } catch { showNotif('Error saving problem', 'error') }
    setActionLoading('')
  }

  const deleteProblem = async (id: string) => {
    if (!confirm('Delete this problem statement?')) return
    try {
      const res = await fetch(`/api/problems/${id}`, { method: 'DELETE', headers })
      if (res.ok) {
        showNotif('Problem deleted')
        fetchProblems()
        fetchStats()
      }
    } catch { showNotif('Error deleting', 'error') }
  }

  const fileToBase64 = (file: File) =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result || ''))
      reader.onerror = reject
      reader.readAsDataURL(file)
    })

  const handleAttachmentChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || [])
    if (files.length === 0) return

    try {
      const parsed = await Promise.all(
        files.map(async (file) => ({
          name: file.name,
          content: await fileToBase64(file),
          type: file.type || 'application/octet-stream'
        }))
      )

      setEmailForm((prev) => ({
        ...prev,
        attachments: [...prev.attachments, ...parsed]
      }))
    } catch {
      showNotif('Failed to attach one or more files', 'error')
    }

    event.target.value = ''
  }

  const removeAttachment = (index: number) => {
    setEmailForm((prev) => ({
      ...prev,
      attachments: prev.attachments.filter((_, idx) => idx !== index)
    }))
  }

  const sendBulkEmail = async () => {
    if (!emailForm.subject.trim() || (!emailForm.text.trim() && !emailForm.html.trim())) {
      showNotif('Subject and message are required', 'error')
      return
    }

    if (emailForm.recipientType === 'specific' && !emailForm.specificEmail.trim()) {
      showNotif('Specific email is required', 'error')
      return
    }

    setActionLoading('email')
    try {
      const body = {
        subject: emailForm.subject.trim(),
        text: emailForm.text,
        html: emailForm.html,
        recipientType: emailForm.recipientType,
        specificEmail: emailForm.specificEmail.trim(),
        attachments: emailForm.attachments
      }

      const res = await fetch('/api/email/bulk', { method: 'POST', headers, body: JSON.stringify(body) })
      const data = await res.json()

      if (res.ok) {
        showNotif(`Emails sent to ${data.sentCount || 0} recipients`)
        setEmailForm({
          subject: '',
          text: '',
          html: '',
          recipientType: 'all',
          specificEmail: '',
          attachments: []
        })
      } else {
        showNotif(data.error || 'Failed to send emails', 'error')
      }
    } catch {
      showNotif('Error sending emails', 'error')
    }
    setActionLoading('')
  }

  const downloadCsv = (rows: Array<Array<string | number>>, filename: string) => {
    const escaped = rows.map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(','))
    const csvContent = escaped.join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.setAttribute('href', url)
    link.setAttribute('download', filename)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const exportTeamData = (filter: StatusFilter) => {
    const selectedTeams = getTeamsByFilter(filter)
    if (selectedTeams.length === 0) {
      showNotif('No teams found for selected filter', 'error')
      return
    }

    const rows: Array<Array<string | number>> = [
      ['Seq', 'Team Name', 'Team Status', 'Theme', 'Member No', 'Role', 'Member Name', 'Email', 'Phone', 'College', 'GitHub', 'LinkedIn']
    ]

    let seq = 1
    selectedTeams.forEach((team) => {
      team.members.forEach((member, memberIndex) => {
        rows.push([
          seq++,
          team.teamName,
          team.status,
          team.theme || '',
          memberIndex + 1,
          memberIndex === 0 ? 'Leader' : 'Member',
          member.name,
          member.email,
          member.phone || '',
          member.college || '',
          member.github || '',
          member.linkedin || ''
        ])
      })
    })

    downloadCsv(rows, `participants_${filter}.csv`)
  }

  const exportEmailData = (filter: StatusFilter) => {
    const selectedTeams = getTeamsByFilter(filter)
    const rows: Array<Array<string | number>> = [['Seq', 'Email', 'Member Name', 'Team Name', 'Team Status', 'Phone']]

    let seq = 1
    selectedTeams.forEach((team) => {
      team.members.forEach((member) => {
        rows.push([
          seq++,
          member.email,
          member.name,
          team.teamName,
          team.status,
          member.phone || ''
        ])
      })
    })

    if (rows.length === 1) {
      showNotif('No recipient emails found for selected filter', 'error')
      return
    }

    downloadCsv(rows, `recipient_emails_${filter}.csv`)
  }


  const filteredTeams = statusFilter === 'all' ? teams : teams.filter(t => t.status === statusFilter)

  // Login screen
  if (!token) {
    return (
      <div className="min-h-screen bg-[#050510] flex items-center justify-center p-4">
        <div className="carnival-card max-w-md w-full">
          <div className="text-center mb-8">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[#0066ff15] border border-[#0066ff30] flex items-center justify-center">
              <Lock className="w-8 h-8 text-[#0066ff]" />
            </div>
            <h1 className="font-orbitron text-2xl font-bold"><span className="text-[#ffd700]">ADMIN</span> <span className="text-[#00aaff]">PANEL</span></h1>
            <p className="text-sm text-[#666688] font-space mt-2">Hack Carnival Dashboard</p>
          </div>
          {loginError && (
            <div className="mb-4 p-3 rounded-lg bg-[#ff505015] border border-[#ff505030] text-[#ff5050] text-sm font-space text-center">
              {loginError}
            </div>
          )}
          <div className="space-y-4">
            <input className="carnival-input" type="password" placeholder="Enter admin password" value={password}
              onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === 'Enter' && login()} />
            <button onClick={login} disabled={loginLoading} className="neon-btn neon-btn-gold w-full flex items-center justify-center gap-2">
              {loginLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
              {loginLoading ? 'Authenticating...' : 'Access Dashboard'}
            </button>
          </div>
          <div className="mt-6 text-center">
            <Link href="/" className="text-sm text-[#666688] hover:text-[#00aaff] font-space"><ArrowLeft className="w-3 h-3 inline mr-1" /> Back to Home</Link>
          </div>
        </div>
      </div>
    )
  }

  // Dashboard
  return (
    <div className="min-h-screen bg-[#050510] text-[#e0e0ff]">
      {/* Notification */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg border font-space text-sm flex items-center gap-2 shadow-lg ${
          notification.type === 'error' ? 'bg-[#ff505015] border-[#ff505030] text-[#ff5050]' : 'bg-[#00ff8815] border-[#00ff8830] text-[#00ff88]'
        }`}>
          {notification.type === 'error' ? <XCircle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
          {notification.msg}
        </div>
      )}

      {/* Top Bar */}
      <div className="border-b border-[#0066ff15] bg-[#0a0a1a]">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="font-orbitron text-sm"><span className="text-[#ffd700]">HACK</span> <span className="text-[#00aaff]">CARNIVAL</span></span>
            <span className="text-xs text-[#666688] font-fira">// admin_panel</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/" className="text-xs text-[#666688] hover:text-[#00aaff] font-space">View Site</Link>
            <button onClick={logout} className="text-xs text-[#ff5050] hover:text-[#ff8080] font-space">Logout</button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-6">
        {/* Tabs */}
        <div className="flex gap-1 mb-8 border-b border-[#222244] overflow-x-auto">
          {[
            { id: 'overview', label: 'Overview', icon: <BarChart3 className="w-4 h-4" /> },
            { id: 'teams', label: 'Teams', icon: <Users className="w-4 h-4" /> },
            { id: 'problems', label: 'Problem Statements', icon: <BookOpen className="w-4 h-4" /> },
            { id: 'email', label: 'Email', icon: <Mail className="w-4 h-4" /> },
          ].map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-3 text-sm font-space whitespace-nowrap border-b-2 transition-all ${
                activeTab === tab.id ? 'text-[#ffd700] border-[#ffd700]' : 'text-[#666688] border-transparent hover:text-[#aaaacc]'
              }`}>
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="fade-in-up">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
              {[
                { label: 'Total Teams', value: stats?.totalTeams || 0, color: '#00aaff' },
                { label: 'Pending', value: stats?.pendingTeams || 0, color: '#ffaa00' },
                { label: 'Accepted', value: stats?.acceptedTeams || 0, color: '#00ff88' },
                { label: 'Rejected', value: stats?.rejectedTeams || 0, color: '#ff5050' },
                { label: 'Total Members', value: stats?.totalMembers || 0, color: '#ffd700' },
                { label: 'Problems', value: stats?.totalProblems || 0, color: '#0066ff' },
              ].map((s, i) => (
                <div key={i} className="carnival-card text-center">
                  <div className="font-orbitron text-2xl font-bold" style={{ color: s.color }}>{s.value}</div>
                  <div className="text-xs text-[#666688] font-space mt-1">{s.label}</div>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="carnival-card">
                <h3 className="font-orbitron text-sm font-bold text-[#00aaff] mb-4">Recent Registrations</h3>
                {teams.slice(0, 5).map(t => (
                  <div key={t.id} className="flex items-center justify-between py-2 border-b border-[#111128] last:border-0">
                    <div>
                      <span className="text-sm font-space">{t.teamName}</span>
                      <span className="text-xs text-[#666688] ml-2">{t.members?.length || 0} members</span>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full font-fira badge-${t.status}`}>{t.status}</span>
                  </div>
                ))}
              </div>
              <div className="carnival-card">
                <h3 className="font-orbitron text-sm font-bold text-[#ffd700] mb-4">Quick Actions</h3>
                <div className="space-y-3">
                  <button onClick={() => { setActiveTab('teams'); setStatusFilter('pending') }} className="w-full text-left p-3 rounded-lg bg-[#050510] border border-[#222244] hover:border-[#ffaa00] transition-colors font-space text-sm">
                    <Clock className="w-4 h-4 inline mr-2 text-[#ffaa00]" /> Review Pending Applications ({stats?.pendingTeams || 0})
                  </button>
                  <button onClick={() => { setActiveTab('problems'); setShowProblemForm(true) }} className="w-full text-left p-3 rounded-lg bg-[#050510] border border-[#222244] hover:border-[#0066ff] transition-colors font-space text-sm">
                    <Plus className="w-4 h-4 inline mr-2 text-[#0066ff]" /> Create Problem Statement
                  </button>
                  <button onClick={() => setActiveTab('email')} className="w-full text-left p-3 rounded-lg bg-[#050510] border border-[#222244] hover:border-[#00ff88] transition-colors font-space text-sm">
                    <Mail className="w-4 h-4 inline mr-2 text-[#00ff88]" /> Send Email to Teams
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Teams Tab */}
        {activeTab === 'teams' && (
          <div className="fade-in-up">
            <div className="flex items-center justify-between mb-6">
              <div className="flex flex-wrap gap-2 items-center">
                <select
                  value={exportFilter}
                  onChange={(e) => setExportFilter(e.target.value as StatusFilter)}
                  className="px-3 py-2 rounded-lg text-xs font-space bg-[#111128] text-[#e0e0ff] border border-[#222244]"
                >
                  {['all', 'accepted', 'pending', 'rejected'].map((filterOption) => (
                    <option key={filterOption} value={filterOption} style={{ background: '#0a0a1a' }}>
                      Export: {filterOption}
                    </option>
                  ))}
                </select>

                <button
                  onClick={() => exportTeamData(exportFilter)}
                  className="mr-2 px-4 py-2 rounded-lg text-xs font-bold text-[#001f11] bg-[#00ff88] hover:opacity-80 transition-all flex items-center gap-2"
                >
                  <Download className="w-4 h-4" /> EXPORT PARTICIPANT CSV
                </button>

                {['all', 'pending', 'accepted', 'rejected'].map((f) => (
                  <button key={f} onClick={() => setStatusFilter(f as StatusFilter)}
                    className={`px-4 py-2 rounded-lg text-xs font-space capitalize transition-all ${
                      statusFilter === f ? 'bg-[#0066ff] text-white' : 'bg-[#111128] text-[#aaaacc] border border-[#222244] hover:border-[#0066ff]'
                    }`}>
                    {f} {f !== 'all' && `(${teams.filter(t => t.status === f).length})`}
                  </button>
                ))}
              </div>
              <button onClick={fetchTeams} className="text-xs text-[#666688] hover:text-[#00aaff] font-space flex items-center gap-1">
                <RefreshCw className="w-3 h-3" /> Refresh
              </button>
            </div>
            {teamsLoading ? (
              <div className="flex justify-center py-12"><div className="spinner"></div></div>
            ) : filteredTeams.length === 0 ? (
              <div className="text-center py-12 text-[#666688] font-space">No teams found</div>
            ) : (
              <div className="space-y-4">
                {filteredTeams.map(team => (
                  <div key={team.id} className="carnival-card">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-lg bg-[#0066ff15] border border-[#0066ff30] flex items-center justify-center font-orbitron text-sm text-[#00aaff]">
                          {team.teamName.charAt(0)}
                        </div>
                        <div>
                          <h3 className="font-orbitron text-sm font-bold">{team.teamName}</h3>
                          <p className="text-xs text-[#666688] font-space">{team.members?.length || 0} members | {new Date(team.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`text-xs px-3 py-1 rounded-full font-fira badge-${team.status}`}>{team.status}</span>
                        <button onClick={() => setExpandedTeam(expandedTeam === team.id ? null : team.id)}
                          className="text-[#666688] hover:text-[#00aaff] transition-colors">
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    {expandedTeam === team.id && (
                      <div className="mt-4 pt-4 border-t border-[#222244]">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                          <div>
                            <span className="text-xs text-[#666688] font-space">Project Idea</span>
                            <p className="text-sm font-space mt-1">{team.projectIdea || 'Not specified'}</p>
                          </div>
                          <div>
                            <span className="text-xs text-[#666688] font-space">Tech Stack</span>
                            <p className="text-sm font-space mt-1">{team.techStack || 'Not specified'}</p>
                          </div>
                        </div>
                        <div className="mb-4">
                          <span className="text-xs text-[#666688] font-space">Members</span>
                          <div className="mt-2 space-y-2">
                            {team.members?.map((m, i) => (
                              <div key={m.id || i} className="flex items-center gap-3 p-2 rounded-lg bg-[#050510] border border-[#111128]">
                                <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-orbitron" style={{ background: i === 0 ? '#ffd70020' : '#0066ff15', color: i === 0 ? '#ffd700' : '#00aaff' }}>
                                  {m.name.charAt(0)}
                                </div>
                                <div className="flex-1">
                                  <span className="text-sm font-space">{m.name}</span>
                                  {i === 0 && <span className="text-xs text-[#ffd700] ml-1">(Leader)</span>}
                                  <div className="text-xs text-[#666688]">{m.email} {m.phone && `| ${m.phone}`} {m.college && `| ${m.college}`}</div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div className="flex gap-3">
                          {team.status !== 'accepted' && (
                            <button onClick={() => updateTeamStatus(team.id, 'accepted')} disabled={actionLoading === team.id}
                              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#00ff8815] border border-[#00ff8830] text-[#00ff88] text-xs font-space hover:bg-[#00ff8825] transition-colors">
                              {actionLoading === team.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle className="w-3 h-3" />} Accept
                            </button>
                          )}
                          {team.status !== 'rejected' && (
                            <button onClick={() => updateTeamStatus(team.id, 'rejected')} disabled={actionLoading === team.id}
                              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#ff505015] border border-[#ff505030] text-[#ff5050] text-xs font-space hover:bg-[#ff505025] transition-colors">
                              {actionLoading === team.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <XCircle className="w-3 h-3" />} Reject
                            </button>
                          )}
                          {team.status !== 'pending' && (
                            <button onClick={() => updateTeamStatus(team.id, 'pending')} disabled={actionLoading === team.id}
                              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#ffaa0015] border border-[#ffaa0030] text-[#ffaa00] text-xs font-space hover:bg-[#ffaa0025] transition-colors">
                              <Clock className="w-3 h-3" /> Set Pending
                            </button>
                          )}
                          <Link href={`/idcard/${team.id}`} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0066ff15] border border-[#0066ff30] text-[#00aaff] text-xs font-space hover:bg-[#0066ff25] transition-colors">
                            <Eye className="w-3 h-3" /> View ID Cards
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Problems Tab */}
        {activeTab === 'problems' && (
          <div className="fade-in-up">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-orbitron text-lg font-bold">Problem Statements</h2>
              <button onClick={() => { setShowProblemForm(true); setEditingProblem(null); setProblemForm({ title: '', description: '', theme: 'Open Innovation', difficulty: 'Medium', isPublic: true }) }}
                className="flex items-center gap-2 neon-btn text-xs">
                <Plus className="w-4 h-4" /> New Problem
              </button>
            </div>

            {/* Problem Form Modal */}
            {showProblemForm && (
              <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
                <div className="carnival-card max-w-xl w-full max-h-[90vh] overflow-y-auto">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-orbitron text-lg font-bold">{editingProblem ? 'Edit' : 'Create'} Problem Statement</h3>
                    <button onClick={() => setShowProblemForm(false)} className="text-[#666688] hover:text-[#ff5050]"><XIcon className="w-5 h-5" /></button>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs text-[#aaaacc] font-space mb-1">Title *</label>
                      <input className="carnival-input" placeholder="Problem statement title" value={problemForm.title}
                        onChange={e => setProblemForm({...problemForm, title: e.target.value})} />
                    </div>
                    <div>
                      <label className="block text-xs text-[#aaaacc] font-space mb-1">Description *</label>
                      <textarea className="carnival-input min-h-[150px] resize-none" placeholder="Detailed description..."
                        value={problemForm.description} onChange={e => setProblemForm({...problemForm, description: e.target.value})} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-[#aaaacc] font-space mb-1">Theme</label>
                        <select className="carnival-input" value={problemForm.theme}
                          onChange={e => setProblemForm({...problemForm, theme: e.target.value})}>
                          {['Open Innovation', 'Health Care', 'Smart Education', 'AI/ML', 'Web3 & Blockchain', 'CyberSecurity', 'IoT & Hardware', 'Social Impact', 'FinTech'].map(t => (
                            <option key={t} value={t} style={{background: '#0a0a1a'}}>{t}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs text-[#aaaacc] font-space mb-1">Difficulty</label>
                        <select className="carnival-input" value={problemForm.difficulty}
                          onChange={e => setProblemForm({...problemForm, difficulty: e.target.value as ProblemForm['difficulty']})}>
                          {['Easy', 'Medium', 'Hard'].map(d => (
                            <option key={d} value={d} style={{background: '#0a0a1a'}}>{d}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <button onClick={() => setProblemForm({...problemForm, isPublic: !problemForm.isPublic})}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-space transition-all ${
                          problemForm.isPublic ? 'bg-[#00ff8815] border border-[#00ff8830] text-[#00ff88]' : 'bg-[#ff505015] border border-[#ff505030] text-[#ff5050]'
                        }`}>
                        {problemForm.isPublic ? <Globe className="w-3 h-3" /> : <LockIcon className="w-3 h-3" />}
                        {problemForm.isPublic ? 'Public' : 'Private'}
                      </button>
                    </div>
                    <div className="flex gap-3 pt-4">
                      <button onClick={saveProblem} disabled={actionLoading === 'problem'}
                        className="neon-btn neon-btn-green text-xs flex items-center gap-2">
                        {actionLoading === 'problem' ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
                        {editingProblem ? 'Update' : 'Create'}
                      </button>
                      <button onClick={() => setShowProblemForm(false)} className="neon-btn text-xs">Cancel</button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {problemsLoading ? (
              <div className="flex justify-center py-12"><div className="spinner"></div></div>
            ) : problems.length === 0 ? (
              <div className="text-center py-12 text-[#666688] font-space">No problem statements yet. Create one!</div>
            ) : (
              <div className="space-y-4">
                {problems.map(p => (
                  <div key={p.id} className="carnival-card">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xs font-fira px-2 py-0.5 rounded bg-[#0066ff15] text-[#00aaff]">{p.theme}</span>
                          <span className="text-xs font-fira px-2 py-0.5 rounded" style={{
                            background: p.difficulty === 'Hard' ? '#ff505015' : p.difficulty === 'Easy' ? '#00ff8815' : '#ffd70015',
                            color: p.difficulty === 'Hard' ? '#ff5050' : p.difficulty === 'Easy' ? '#00ff88' : '#ffd700'
                          }}>{p.difficulty}</span>
                          {p.isPublic ? (
                            <span className="text-xs text-[#00ff88] flex items-center gap-1"><Globe className="w-3 h-3" /> Public</span>
                          ) : (
                            <span className="text-xs text-[#ff5050] flex items-center gap-1"><LockIcon className="w-3 h-3" /> Private</span>
                          )}
                        </div>
                        <h3 className="font-orbitron text-sm font-bold mb-1">{p.title}</h3>
                        <p className="text-xs text-[#aaaacc] font-space">{p.description}</p>
                      </div>
                      <div className="flex gap-2 ml-4">
                        <button onClick={() => { setEditingProblem(p); setProblemForm({ title: p.title, description: p.description, theme: p.theme, difficulty: p.difficulty, isPublic: p.isPublic }); setShowProblemForm(true) }}
                          className="text-[#666688] hover:text-[#00aaff] transition-colors"><Edit3 className="w-4 h-4" /></button>
                        <button onClick={() => deleteProblem(p.id)} className="text-[#666688] hover:text-[#ff5050] transition-colors">
                          <Trash2 className="w-4 h-4" /></button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Email Tab */}
        {activeTab === 'email' && (
          <div className="fade-in-up">
            <div className="carnival-card max-w-3xl">
              <h2 className="font-orbitron text-lg font-bold mb-6"><Mail className="w-5 h-5 inline mr-2 text-[#00aaff]" />Send Email to Teams</h2>
              <div className="space-y-5">
                <div>
                  <label className="block text-xs text-[#aaaacc] font-space mb-1">Recipients</label>
                  <div className="flex flex-wrap gap-2">
                    {(['all', 'accepted', 'pending', 'rejected', 'specific'] as RecipientType[]).map((recipientOption) => (
                      <button
                        key={recipientOption}
                        onClick={() => setEmailForm({ ...emailForm, recipientType: recipientOption })}
                        className={`px-4 py-2 rounded-lg text-xs font-space transition-all capitalize ${emailForm.recipientType === recipientOption ? 'bg-[#0066ff] text-white' : 'bg-[#111128] text-[#aaaacc] border border-[#222244]'}`}
                      >
                        {recipientOption}
                      </button>
                    ))}
                  </div>
                </div>

                {emailForm.recipientType === 'specific' && (
                  <div>
                    <label className="block text-xs text-[#aaaacc] font-space mb-1">Specific Email Address *</label>
                    <input
                      className="carnival-input"
                      type="email"
                      placeholder="participant@example.com"
                      value={emailForm.specificEmail}
                      onChange={(e) => setEmailForm({ ...emailForm, specificEmail: e.target.value })}
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs text-[#aaaacc] font-space mb-1">Subject</label>
                  <input className="carnival-input" placeholder="Email subject... (supports {{teamName}}, {{memberName}}, {{teamId}}, {{status}})"
                    value={emailForm.subject} onChange={e => setEmailForm({...emailForm, subject: e.target.value})} />
                </div>
                <div>
                  <label className="block text-xs text-[#aaaacc] font-space mb-1">Message (Plain Text)</label>
                  <textarea
                    className="carnival-input min-h-[180px] resize-none font-space text-sm"
                    placeholder="Write your email content like Gmail..."
                    value={emailForm.text}
                    onChange={(e) => setEmailForm({ ...emailForm, text: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#aaaacc] font-space mb-1">Optional HTML Content</label>
                  <textarea
                    className="carnival-input min-h-[120px] resize-none font-fira text-xs"
                    placeholder="Optional rich HTML template"
                    value={emailForm.html}
                    onChange={(e) => setEmailForm({ ...emailForm, html: e.target.value })}
                  />
                  <p className="text-xs text-[#666688] font-space mt-1">If left empty, the plain text message will be sent as a formatted email body.</p>
                </div>

                <div>
                  <label className="block text-xs text-[#aaaacc] font-space mb-1">Attachments</label>
                  <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#111128] border border-[#222244] hover:border-[#00aaff] cursor-pointer text-xs font-space">
                    <Paperclip className="w-4 h-4 text-[#00aaff]" />
                    Add Attachments
                    <input type="file" multiple className="hidden" onChange={handleAttachmentChange} />
                  </label>

                  {emailForm.attachments.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {emailForm.attachments.map((attachment, index) => (
                        <div key={`${attachment.name}-${index}`} className="flex items-center justify-between gap-3 p-2 rounded bg-[#050510] border border-[#222244]">
                          <span className="text-xs text-[#aaaacc] font-space truncate">{attachment.name}</span>
                          <button
                            onClick={() => removeAttachment(index)}
                            className="text-[#ff5050] hover:text-[#ff8080]"
                          >
                            <XIcon className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <button onClick={sendBulkEmail} disabled={actionLoading === 'email'}
                  className="neon-btn neon-btn-green flex items-center gap-2">
                  {actionLoading === 'email' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  {actionLoading === 'email' ? 'Sending...' : 'Send Emails'}
                </button>

                <div className="pt-6 border-t border-[#222244]">
                  <h3 className="font-orbitron text-sm font-bold text-[#ffd700] mb-3">Export Recipient Email Lists</h3>
                  <div className="flex flex-wrap items-center gap-3">
                    <select
                      value={emailExportFilter}
                      onChange={(e) => setEmailExportFilter(e.target.value as StatusFilter)}
                      className="px-3 py-2 rounded-lg text-xs font-space bg-[#111128] text-[#e0e0ff] border border-[#222244]"
                    >
                      {['all', 'accepted', 'pending', 'rejected'].map((filterOption) => (
                        <option key={filterOption} value={filterOption} style={{ background: '#0a0a1a' }}>
                          {filterOption}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => exportEmailData(emailExportFilter)}
                      className="px-4 py-2 rounded-lg text-xs font-bold text-[#001f11] bg-[#ffd700] hover:opacity-80 transition-all flex items-center gap-2"
                    >
                      <Download className="w-4 h-4" /> EXPORT EMAIL CSV
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

