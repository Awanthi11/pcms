import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Calendar, 
  ClipboardList, 
  Syringe, 
  Settings, 
  PawPrint,
  LogOut,
  User,
  Bell,
  Lock,
  Globe,
  Shield,
  Eye,
  ChevronRight,
  FileText
} from 'lucide-react';

const VetSettings = () => {
  const navigate = useNavigate();
  const currentDate = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const userName = localStorage.getItem('userName') || 'Vet User';
  const userAvatar = localStorage.getItem('userAvatar') || '';

  // Interactive Settings Modal States
  const [activeModal, setActiveModal] = useState(null);
  const [securitySuccess, setSecuritySuccess] = useState(false);
  
  const [notifyEmail, setNotifyEmail] = useState(true);
  const [notifySMS, setNotifySMS] = useState(false);
  const [notifySound, setNotifySound] = useState(true);

  const [preferredLang, setPreferredLang] = useState('English');
  const [timezone, setTimezone] = useState('Asia/Colombo (GMT+5:30)');

  const [selectedTheme, setSelectedTheme] = useState('Forest Emerald');
  
  const logout = () => {
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    localStorage.removeItem('userAvatar');
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen bg-[#F1F5F9] font-sans overflow-hidden">
      {/* Categorized Sidebar */}
      <aside className="w-72 bg-[#064E3B] flex flex-col h-screen sticky top-0 flex-shrink-0 shadow-2xl">
        <div className="p-8">
          <div className="flex items-center gap-3">
            <div className="bg-[#10B981] p-2 rounded-xl shadow-lg shadow-emerald-500/20">
              <PawPrint className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight text-white">PawCare</h1>
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/40">VET PANEL</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-8 overflow-y-auto py-4">
          <div className="space-y-2">
            <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/30 mb-2">MAIN</p>
            <SidebarLink icon={<LayoutDashboard className="w-5 h-5" />} label="Dashboard" to="/vet-dashboard" />
            <SidebarLink icon={<Calendar className="w-5 h-5" />} label="Appointments" to="/vet/appointments" />
          </div>

          <div className="space-y-2">
            <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/30 mb-2">PATIENTS</p>
            <SidebarLink icon={<ClipboardList className="w-5 h-5" />} label="Medical Records" to="/vet/medical-records" />
            <SidebarLink icon={<Syringe className="w-5 h-5" />} label="Vaccinations" to="/vet/vaccinations" />
            <SidebarLink icon={<FileText className="w-5 h-5" />} label="Prescriptions" to="/vet/prescriptions" />
          </div>

          <div className="space-y-2">
            <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/30 mb-2">SYSTEM</p>
            <SidebarLink icon={<Settings className="w-5 h-5" />} label="Settings" active to="/vet/settings" />
          </div>
        </nav>

        {/* User Profile & Logout */}
        <div className="p-6 border-t border-emerald-800/50 mt-auto space-y-4 bg-[#053d2e]/50">
          <Link to="/vet/profile" className="flex items-center gap-4 bg-[#022c22] p-4 rounded-3xl transition-all border border-emerald-800/30 group hover:border-emerald-500/50">
            <div className="w-10 h-10 rounded-full bg-[#059669]/20 flex items-center justify-center flex-shrink-0 border border-emerald-500/20 shadow-sm group-hover:scale-110 transition-transform overflow-hidden">
              {userAvatar ? (
                <img src={userAvatar} alt="avatar" className="w-full h-full object-cover" />
              ) : (
                <User className="w-5 h-5 text-[#ecfdf5]" />
              )}
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-[#ecfdf5] truncate">{userName}</h3>
              <p className="text-[10px] text-[#D1FAE5]/60 font-medium uppercase tracking-wider">Veterinary Surgeon</p>
            </div>
          </Link>
          
          <button 
            onClick={logout}
            className="w-full flex items-center gap-4 px-4 py-3 rounded-2xl text-[#D1FAE5]/70 hover:bg-red-500/10 hover:text-red-400 transition-all group"
          >
            <div className="text-[#D1FAE5]/50 group-hover:text-red-400 transition-colors">
              <LogOut className="w-5 h-5" />
            </div>
            <span className="text-sm font-bold">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-8 sticky top-0 z-20 flex-shrink-0">
          <h2 className="text-lg font-bold text-[#0F172A]">Portal Settings</h2>
          <div className="flex items-center gap-6">
            <span className="text-sm font-bold text-[#64748B] hidden sm:block">{currentDate}</span>
            <div className="flex items-center gap-2">
              <button onClick={() => navigate('/vet/notifications')} className="p-2 rounded-xl bg-[#F1F5F9] text-[#64748B] hover:text-[#10B981] hover:bg-[#D1FAE5]/10 transition-all relative">
                <Bell className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        <div className="p-8 space-y-8 max-w-4xl mx-auto w-full relative flex-1 animate-in fade-in duration-200">
          <div className="space-y-1">
            <h1 className="text-3xl font-extrabold text-[#0F172A] tracking-tight">Settings</h1>
            <p className="text-[#64748B] font-medium text-base">Customize your workspace and account preferences.</p>
          </div>

          <div className="space-y-4 animate-in slide-in-from-bottom-2 duration-250">
             <SettingsSection 
               title="Account Preferences" 
               items={[
                 { icon: <User className="w-5 h-5" />, label: "Profile Information", desc: "Update your personal details and bio", to: "/vet/profile" },
                 { icon: <Lock className="w-5 h-5" />, label: "Security", desc: "Manage your password and authentication", onClick: () => setActiveModal('security') },
                 { icon: <Bell className="w-5 h-5" />, label: "Notifications", desc: "Control how you receive alerts and updates", onClick: () => setActiveModal('notifications') }
               ]}
             />

             <SettingsSection 
               title="App Settings" 
               items={[
                 { icon: <Globe className="w-5 h-5" />, label: "Language & Region", desc: "Choose your preferred display language", onClick: () => setActiveModal('language') },
                 { icon: <Eye className="w-5 h-5" />, label: "Appearance", desc: "Switch between light and dark clinical themes", onClick: () => setActiveModal('appearance') },
                 { icon: <Shield className="w-5 h-5" />, label: "Privacy Policy", desc: "Review how we protect your data", onClick: () => setActiveModal('privacy') }
               ]}
             />
          </div>
        </div>
      </div>

      {/* Modal Overlays */}
      {activeModal && (
        <div 
          onClick={() => setActiveModal(null)}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[9999] flex items-center justify-center p-4 overflow-y-auto"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl border border-slate-100 overflow-hidden"
          >
            {/* Security Modal */}
            {activeModal === 'security' && (
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2">
                    <div className="bg-[#D1FAE5]/50 p-2 rounded-xl text-[#10B981]">
                      <Lock className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold text-[#0F172A]">Security Settings</h3>
                      <p className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">Update Surgeon Password</p>
                    </div>
                  </div>
                  <button 
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="text-slate-400 hover:text-slate-600 bg-slate-100 hover:bg-slate-200 p-2 rounded-xl transition-all font-bold text-xs"
                  >
                    ✕
                  </button>
                </div>

                {securitySuccess ? (
                  <div className="py-8 flex flex-col items-center justify-center text-center space-y-3">
                    <div className="w-16 h-16 bg-emerald-50 text-[#10B981] border border-emerald-100 rounded-full flex items-center justify-center">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-8 h-8">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                      </svg>
                    </div>
                    <h4 className="text-lg font-bold text-[#0F172A]">Password Updated</h4>
                    <p className="text-sm text-slate-500 font-medium max-w-xs">Your security credentials have been saved successfully.</p>
                  </div>
                ) : (
                  <form 
                    onSubmit={(e) => {
                      e.preventDefault();
                      setSecuritySuccess(true);
                      setTimeout(() => {
                        setSecuritySuccess(false);
                        setActiveModal(null);
                      }, 2000);
                    }}
                    className="space-y-4"
                  >
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-[#475569] uppercase tracking-wider">Current Password</label>
                      <input 
                        type="password" 
                        required
                        placeholder="••••••••"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium focus:ring-2 focus:ring-[#10B981] focus:border-[#10B981] transition-all outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-[#475569] uppercase tracking-wider">New Password</label>
                      <input 
                        type="password" 
                        required
                        placeholder="••••••••"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium focus:ring-2 focus:ring-[#10B981] focus:border-[#10B981] transition-all outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-[#475569] uppercase tracking-wider">Confirm New Password</label>
                      <input 
                        type="password" 
                        required
                        placeholder="••••••••"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium focus:ring-2 focus:ring-[#10B981] focus:border-[#10B981] transition-all outline-none"
                      />
                    </div>
                    <div className="pt-2 flex justify-end gap-3">
                      <button 
                        type="button" 
                        onClick={() => setActiveModal(null)}
                        className="px-4 py-2 rounded-xl font-bold text-xs text-[#64748B] hover:bg-slate-50 transition-all"
                      >
                        Cancel
                      </button>
                      <button 
                        type="submit"
                        className="bg-[#10B981] text-white px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 hover:brightness-90 active:scale-95 transition-all shadow-md shadow-emerald-900/10"
                      >
                        Change Password
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* Notifications Modal */}
            {activeModal === 'notifications' && (
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2">
                    <div className="bg-[#D1FAE5]/50 p-2 rounded-xl text-[#10B981]">
                      <Bell className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold text-[#0F172A]">Notifications</h3>
                      <p className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">Alert channels & sound</p>
                    </div>
                  </div>
                  <button 
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="text-slate-400 hover:text-slate-600 bg-slate-100 hover:bg-slate-200 p-2 rounded-xl transition-all font-bold text-xs"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-4 py-2">
                  <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                    <div>
                      <p className="text-xs font-bold text-slate-800">Email Alerts</p>
                      <p className="text-[10px] text-slate-500 font-medium">New appointment confirmations</p>
                    </div>
                    <button 
                      type="button"
                      onClick={() => setNotifyEmail(!notifyEmail)}
                      className={`w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none relative ${notifyEmail ? 'bg-[#10B981]' : 'bg-slate-200'}`}
                    >
                      <span className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform duration-200 ${notifyEmail ? 'translate-x-5' : 'translate-x-0'}`} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                    <div>
                      <p className="text-xs font-bold text-slate-800">SMS Alerts</p>
                      <p className="text-[10px] text-slate-500 font-medium">Urgent critical patient logs</p>
                    </div>
                    <button 
                      type="button"
                      onClick={() => setNotifySMS(!notifySMS)}
                      className={`w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none relative ${notifySMS ? 'bg-[#10B981]' : 'bg-slate-200'}`}
                    >
                      <span className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform duration-200 ${notifySMS ? 'translate-x-5' : 'translate-x-0'}`} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                    <div>
                      <p className="text-xs font-bold text-slate-800">System Sound</p>
                      <p className="text-[10px] text-slate-500 font-medium">Enable alert chimes</p>
                    </div>
                    <button 
                      type="button"
                      onClick={() => setNotifySound(!notifySound)}
                      className={`w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none relative ${notifySound ? 'bg-[#10B981]' : 'bg-slate-200'}`}
                    >
                      <span className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform duration-200 ${notifySound ? 'translate-x-5' : 'translate-x-0'}`} />
                    </button>
                  </div>
                </div>

                <div className="pt-2 flex justify-end gap-3 border-t border-slate-100 pt-4">
                  <button 
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="bg-[#10B981] text-white px-5 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center hover:brightness-90 active:scale-95 transition-all shadow-md shadow-emerald-900/10 w-full"
                  >
                    Save Preferences
                  </button>
                </div>
              </div>
            )}

            {/* Language & Region Modal */}
            {activeModal === 'language' && (
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2">
                    <div className="bg-[#D1FAE5]/50 p-2 rounded-xl text-[#10B981]">
                      <Globe className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold text-[#0F172A]">Language & Region</h3>
                      <p className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">Localization Settings</p>
                    </div>
                  </div>
                  <button 
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="text-slate-400 hover:text-slate-600 bg-slate-100 hover:bg-slate-200 p-2 rounded-xl transition-all font-bold text-xs"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-4 py-2">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-[#475569] uppercase tracking-wider">Display Language</label>
                    <div className="grid grid-cols-3 gap-2">
                      {['English', 'Sinhala', 'Tamil'].map((lang) => (
                        <button
                          key={lang}
                          type="button"
                          onClick={() => setPreferredLang(lang)}
                          className={`py-3 px-2 rounded-xl border text-xs font-bold transition-all ${preferredLang === lang ? 'bg-emerald-50 text-[#10B981] border-[#10B981]' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                        >
                          {lang === 'English' ? 'English (US)' : lang === 'Sinhala' ? 'සිංහල' : 'தமிழ்'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-[#475569] uppercase tracking-wider">Timezone</label>
                    <select
                      value={timezone}
                      onChange={(e) => setTimezone(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 bg-white focus:ring-2 focus:ring-[#10B981] outline-none"
                    >
                      <option value="Asia/Colombo (GMT+5:30)">Asia/Colombo (GMT+5:30)</option>
                      <option value="Asia/Kolkata (GMT+5:30)">Asia/Kolkata (GMT+5:30)</option>
                      <option value="UTC (GMT+0:00)">UTC (GMT+0:00)</option>
                      <option value="America/New_York (GMT-4:00)">America/New_York (GMT-4:00)</option>
                    </select>
                  </div>
                </div>

                <div className="pt-2 flex justify-end gap-3 border-t border-slate-100 pt-4">
                  <button 
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="bg-[#10B981] text-white px-5 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center hover:brightness-90 active:scale-95 transition-all shadow-md shadow-emerald-900/10 w-full"
                  >
                    Confirm Changes
                  </button>
                </div>
              </div>
            )}

            {/* Appearance Modal */}
            {activeModal === 'appearance' && (
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2">
                    <div className="bg-[#D1FAE5]/50 p-2 rounded-xl text-[#10B981]">
                      <Eye className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold text-[#0F172A]">Appearance Theme</h3>
                      <p className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">Clinical Workspace Styling</p>
                    </div>
                  </div>
                  <button 
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="text-slate-400 hover:text-slate-600 bg-slate-100 hover:bg-slate-200 p-2 rounded-xl transition-all font-bold text-xs"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-3 py-2">
                  {[
                    { id: 'Forest Emerald', name: 'Forest Emerald (Default)', color: 'bg-[#064E3B]' },
                    { id: 'Midnight Slate', name: 'Midnight Slate (Dark)', color: 'bg-slate-800' },
                    { id: 'Ocean Teal', name: 'Ocean Teal (Vibrant)', color: 'bg-[#0d9488]' }
                  ].map((theme) => (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => setSelectedTheme(theme.id)}
                      className={`w-full flex items-center justify-between p-4 bg-slate-50 rounded-2xl border transition-all ${selectedTheme === theme.id ? 'border-[#10B981] bg-emerald-50/50' : 'border-slate-100 hover:bg-slate-100'}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-6 h-6 rounded-md ${theme.color} shadow-sm border border-white/20`} />
                        <span className="text-xs font-bold text-slate-800">{theme.name}</span>
                      </div>
                      <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${selectedTheme === theme.id ? 'border-[#10B981] bg-[#10B981]' : 'border-slate-300 bg-white'}`}>
                        {selectedTheme === theme.id && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </div>
                    </button>
                  ))}
                </div>

                <div className="pt-2 flex justify-end gap-3 border-t border-slate-100 pt-4">
                  <button 
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="bg-[#10B981] text-white px-5 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center hover:brightness-90 active:scale-95 transition-all shadow-md shadow-emerald-900/10 w-full"
                  >
                    Apply Theme
                  </button>
                </div>
              </div>
            )}

            {/* Privacy Policy Modal */}
            {activeModal === 'privacy' && (
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2">
                    <div className="bg-[#D1FAE5]/50 p-2 rounded-xl text-[#10B981]">
                      <Shield className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold text-[#0F172A]">Privacy Policy</h3>
                      <p className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">GDPR & Medical Encrypts</p>
                    </div>
                  </div>
                  <button 
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="text-slate-400 hover:text-slate-600 bg-slate-100 hover:bg-slate-200 p-2 rounded-xl transition-all font-bold text-xs"
                  >
                    ✕
                  </button>
                </div>

                <div className="h-64 overflow-y-auto pr-2 space-y-3 text-slate-600 text-xs font-medium leading-relaxed">
                  <p className="font-bold text-[#0F172A]">1. HIPAA & GDPR Clinical Compliance</p>
                  <p>All clinical records, medication doses, surgical summaries, and patient diagnostics are heavily encrypted end-to-end to protect the confidentiality of veterinary surgeons and pet owners.</p>
                  
                  <p className="font-bold text-[#0F172A]">2. Veterinary Surgeon Credentials</p>
                  <p>Your local profile data, surgeon credentials, signature strings, and contact channels are securely saved locally inside highly specialized user preferences and never shared with unauthorized external operators.</p>
                  
                  <p className="font-bold text-[#0F172A]">3. Patient Records Retention</p>
                  <p>Vaccination calendars and clinical prescriptions are retained solely for the lifecycle of the patient's record profile to guide future surgeons in emergency triage situations.</p>
                </div>

                <div className="pt-2 flex justify-end gap-3 border-t border-slate-100 pt-4">
                  <button 
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="bg-[#10B981] text-white px-5 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center hover:brightness-90 active:scale-95 transition-all shadow-md shadow-emerald-900/10 w-full"
                  >
                    I Understand
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const SettingsSection = ({ title, items }) => (
  <div className="space-y-3">
    <h3 className="text-sm font-black text-[#0F172A] uppercase tracking-widest ml-1">{title}</h3>
    <div className="bg-white border border-slate-200/50 rounded-2xl overflow-hidden shadow-sm">
      {items.map((item, idx) => {
        const itemClass = `w-full text-left flex items-center justify-between p-6 hover:bg-[#064E3B] group transition-all duration-200 ${idx !== items.length - 1 ? 'border-b border-slate-100' : ''}`;
        const content = (
          <>
            <div className="flex items-center gap-5">
              <div className="w-12 h-12 rounded-2xl bg-[#D1FAE5]/30 text-[#10B981] group-hover:bg-[#10B981] group-hover:text-white flex items-center justify-center transition-all duration-200">
                {item.icon}
              </div>
              <div>
                <p className="text-sm font-bold text-[#0F172A] group-hover:text-white transition-colors">{item.label}</p>
                <p className="text-xs font-medium text-[#64748B] group-hover:text-[#D1FAE5]/70 transition-colors">{item.desc}</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-[#64748B] group-hover:text-white transition-colors" />
          </>
        );

        if (item.onClick) {
          return (
            <button 
              key={idx} 
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                item.onClick();
              }} 
              className={itemClass}
            >
              {content}
            </button>
          );
        }

        return (
          <Link key={idx} to={item.to} className={itemClass}>
            {content}
          </Link>
        );
      })}
    </div>
  </div>
);

const SidebarLink = ({ icon, label, active = false, to = "#" }) => (
  <Link to={to} className={`flex items-center gap-4 px-4 py-3.5 transition-all group border-l-4 rounded-r-xl ${active ? 'bg-white/10 border-[#10B981] text-white' : 'text-[#D1FAE5]/60 border-transparent hover:bg-white/5 hover:text-white'}`}>
    <div className={`${active ? 'text-white' : 'text-[#D1FAE5]/40 group-hover:text-white'} transition-colors`}>
      {icon}
    </div>
    <span className="text-sm font-black tracking-tight">{label}</span>
  </Link>
);

export default VetSettings;
