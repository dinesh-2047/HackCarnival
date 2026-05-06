const fs = require('fs');
let code = fs.readFileSync('src/app/admin/page.tsx', 'utf8');

// Update Email state and sendBulkEmail functionality
code = code.replace(/const sendBulkEmail = async \(\) => {[\s\S]*?setActionLoading\(''\);\n\s+}/, `
    const sendBulkEmail = async () => {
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
          document.getElementById('attachmentInput').value = '';
        } else {
          showNotif(data.error || 'Failed to send', 'error');
        }
      } catch (err) {
        showNotif('Error sending emails', 'error');
      }
      setActionLoading('');
    }
`);

// Update Email Tab rendering
const emailTabReplacement = `
          {/* Email Tab */}
          {activeTab === 'email' && (
            <div className="fade-in-up">
              <div className="carnival-card max-w-3xl">
                <h2 className="font-orbitron text-lg font-bold mb-6"><Mail className="w-5 h-5 inline mr-2 text-[#00aaff]" />Compose Email</h2>
                <div className="space-y-5">
                  <div>
                    <label className="block text-xs text-[#aaaacc] font-space mb-1">Recipients</label>
                    <div className="flex flex-wrap gap-2">
                       {['all', 'accepted', 'rejected', 'pending', 'specific'].map(t => (
                         <button key={t} onClick={() => setEmailForm({...emailForm, recipientType: t})} className={\`px-4 py-2 rounded-lg text-xs font-space capitalize transition-all \${emailForm.recipientType === t ? 'bg-[#0066ff] text-white' : 'bg-[#111128] text-[#aaaacc] border border-[#222244]'}\`}>{t}</button>
                       ))}
                    </div>
                  </div>
                  
                  {emailForm.recipientType === 'specific' && (
                    <div>
                      <label className="block text-xs text-[#aaaacc] font-space mb-1">Specific Email Address</label>
                      <input type="email" className="carnival-input" placeholder="participant@domain.com"
                        value={emailForm.specificEmail} onChange={e => setEmailForm({...emailForm, specificEmail: e.target.value})} />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs text-[#aaaacc] font-space mb-1">Subject</label>
                    <input className="carnival-input" placeholder="Email subject..."
                      value={emailForm.subject} onChange={e => setEmailForm({...emailForm, subject: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs text-[#aaaacc] font-space mb-1">Message Text</label>
                    <textarea className="carnival-input min-h-[250px] resize-y font-mono text-sm leading-relaxed whitespace-pre-wrap"
                      placeholder="Write your email here..."
                      value={emailForm.message} onChange={e => setEmailForm({...emailForm, message: e.target.value})} />
                  </div>
                  
                  <div>
                    <label className="block text-xs text-[#aaaacc] font-space mb-1">Attachment (Optional)</label>
                    <input type="file" id="attachmentInput" className="carnival-input p-2 text-xs" onChange={(e) => {
                       const file = e.target.files[0];
                       if (file) {
                          if (file.size > 5 * 1024 * 1024) {
                             showNotif('Attachment too large (Max 5MB)', 'error');
                             e.target.value = '';
                             return;
                          }
                          const reader = new FileReader();
                          reader.onloadend = () => {
                             setEmailForm({...emailForm, attachment: { name: file.name, content: reader.result }});
                          };
                          reader.readAsDataURL(file);
                       } else {
                          setEmailForm({...emailForm, attachment: null});
                       }
                    }} />
                  </div>

                  <button onClick={sendBulkEmail} disabled={actionLoading === 'email'}
                    className="neon-btn neon-btn-blue flex items-center justify-center gap-2 w-full mt-4">
                    {actionLoading === 'email' ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                    {actionLoading === 'email' ? 'TRANSMITTING...' : 'SEND FIREWIRE'}
                  </button>
                </div>
              </div>
            </div>
          )}
`;

code = code.replace(/{\/\* Email Tab \*\/}[\s\S]*?(?={\/\* Teams Tab \*\/})/, emailTabReplacement);

fs.writeFileSync('src/app/admin/page.tsx', code);
