const fs = require("fs");
const path = require("path");

const filePath = path.join(process.cwd(), "src/app/admin/page.tsx");
let content = fs.readFileSync(filePath, "utf-8");

content = content.replace("useState({ subject: '', html: '', sendToAll: true, teamIds: [] })", "useState({ subject: '', message: '', recipientType: 'all', specificEmail: '', attachment: null })");

const exportFunc = `
  const exportToExcel = () => {
    const acceptedTeams = teams.filter(t => t.status === 'accepted');
    if (acceptedTeams.length === 0) {
      showNotif('No accepted teams to export', 'error');
      return;
    }
    
    let rows = [];
    rows.push(["Sequence No.", "Team Name", "Theme", "Team Lead", "Member 1 Name", "Member 1 Email", "Member 1 Phone", "Member 2 Name", "Member 2 Email", "Member 2 Phone", "Member 3 Name", "Member 3 Email", "Member 3 Phone", "Member 4 Name", "Member 4 Email", "Member 4 Phone"]);
    
    let seqNo = 1;
    acceptedTeams.forEach(team => {
      let row = [
        seqNo++,
        team.teamName || '',
        team.theme || '',
        team.members[0]?.name || ''
      ];
      
      for(let i=0; i<4; i++) {
        row.push(team.members[i] ? team.members[i].name || '' : '');
        row.push(team.members[i] ? team.members[i].email || '' : '');
        row.push(team.members[i] ? team.members[i].phone || '' : '');
      }
      
      const escapedRow = row.map(v => '"' + String(v).replace(/"/g, '""') + '"');
      rows.push(escapedRow);
    });

    const csvContent = rows.map(r => r.join(",")).join("\\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "accepted_participants.csv");
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
`;

content = content.replace("const filteredTeams = statusFilter === 'all' ? teams : teams.filter(t => t.status === statusFilter)", exportFunc + "\n\n  const filteredTeams = statusFilter === 'all' ? teams : teams.filter(t => t.status === statusFilter)");

content = content.replace("actionLoading === 'email'", "actionLoading === 'email'");

const newSendBulkEmail = `const sendBulkEmail = async () => {
    if (!emailForm.subject || !emailForm.message) {
      showNotif('Subject and message required', 'error');
      return;
    }
    if (emailForm.recipientType === 'specific' && !emailForm.specificEmail) {
      showNotif('Specific email required', 'error');
      return;
    }
    setActionLoading('email');
    try {
      const body = {
        subject: emailForm.subject,
        message: emailForm.message,
        recipientType: emailForm.recipientType,
        specificEmail: emailForm.specificEmail,
        attachment: emailForm.attachment
      };
      const res = await fetch('/api/email/bulk', { method: 'POST', headers, body: JSON.stringify(body) });
      const data = await res.json();
      if (res.ok) {
        showNotif(\`Emails sent to \${data.sentCount || 0} recipients!\`);
        setEmailForm({ subject: '', message: '', recipientType: 'all', specificEmail: '', attachment: null });
      } else {
        showNotif(data.error || 'Failed to send', 'error');
      }
    } catch (err) {
      showNotif('Error sending emails', 'error');
    }
    setActionLoading('');
  }`;

content = content.replace(/const sendBulkEmail = async \(\) => \{[\s\S]*?setActionLoading\(''\)\s*\}/, newSendBulkEmail);

content = content.replace(
  "{['all', 'pending', 'accepted', 'rejected'].map(f => (",
  `<button onClick={exportToExcel} className="mr-4 px-4 py-2 rounded-lg text-xs font-bold text-[#001f11] bg-[#00ff88] hover:opacity-80 transition-all flex items-center gap-2"><Download className="w-4 h-4"/> EXPORT CSV</button>\n                  {['all', 'pending', 'accepted', 'rejected'].map(f => (`
);
content = content.replace("import { Lock, LayoutDashboard", "import { Download, Lock, LayoutDashboard");

const emailUI = `<div>
                    <label className="block text-xs text-[#aaaacc] font-space mb-1">Recipients</label>
                    <div className="flex gap-3 mb-3">
                      <select className="carnival-input p-2 text-sm max-w-xs" value={emailForm.recipientType} onChange={e => setEmailForm({...emailForm, recipientType: e.target.value})}>
                          <option value="all">All Teams</option>
                          <option value="accepted">Accepted Teams Only</option>
                          <option value="specific">Specific Email</option>
                      </select>
                    </div>
                    {emailForm.recipientType === 'specific' && (
                        <div className="mb-4">
                            <label className="block text-xs text-[#aaaacc] font-space mb-1">Specific Email</label>
                            <input className="carnival-input" placeholder="participant@example.com" value={emailForm.specificEmail} onChange={e => setEmailForm({...emailForm, specificEmail: e.target.value})} />
                        </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs text-[#aaaacc] font-space mb-1">Subject</label>
                    <input className="carnival-input" placeholder="Email subject..." value={emailForm.subject} onChange={e => setEmailForm({...emailForm, subject: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs text-[#aaaacc] font-space mb-1">Email Message (Plain Text)</label>
                    <textarea className="carnival-input min-h-[200px] resize-none font-fira text-sm mt-3" placeholder="Write your message here. No HTML required, simply type the real message just like Gmail." value={emailForm.message} onChange={e => setEmailForm({...emailForm, message: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs text-[#aaaacc] font-space mb-1 mb-2 mt-4">Attachment (Optional)</label>
                    <input type="file" className="carnival-input cursor-pointer" onChange={e => {
                        const file = e.target.files[0];
                        if(!file) return;
                        if(file.size > 2 * 1024 * 1024) {
                            showNotif('Limit attachment to 2MB', 'error');
                            return;
                        }
                        const reader = new FileReader();
                        reader.onload = (event) => {
                            setEmailForm({...emailForm, attachment: {
                                name: file.name,
                                type: file.type,
                                content: event.target.result.split(',')[1]
                            }});
                        };
                        reader.readAsDataURL(file);
                    }} />
                    {emailForm.attachment && <p className="text-xs text-[#00ff88] mt-2">Attached: {emailForm.attachment.name}</p>}
                  </div>`;

content = content.replace(/<div>\s*<label className="block text-[^>]*>Recipients<\/label>[\s\S]*?\{\'\}\}\s*<\/p>\s*<\/div>/, emailUI);

fs.writeFileSync(filePath, content);
console.log("Updated admin page successfully!");
