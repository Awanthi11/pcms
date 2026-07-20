import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Calendar, 
  CreditCard, 
  MessageSquare, 
  Bell, 
  Settings, 
  PawPrint,
  LogOut,
  User,
  Shield,
  Lock,
  Globe,
  Database,
  BellRing,
  ChevronRight,
  Plus,
  BarChart3,
  ShieldCheck,
  ArrowLeft,
  Save,
  CheckCircle2,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../../config/firestore';

// ==========================================
// 1. SECURITY & PERMISSIONS PANEL
// ==========================================
const SecurityPanel = ({ onBack, showToast }) => {
  const [securitySettings, setSecuritySettings] = React.useState({
    enableAuditLogs: true,
    restrictIpRanges: false,
    sessionTimeout: '30m',
    passwordExpiration: '90d'
  });

  React.useEffect(() => {
    const sec = localStorage.getItem('pcms_security_settings');
    if (sec) setSecuritySettings(JSON.parse(sec));
  }, []);

  const handleSave = (e) => {
    e.preventDefault();
    localStorage.setItem('pcms_security_settings', JSON.stringify(securitySettings));
    showToast("Security settings saved successfully!");
  };

  return (
    <div className="bg-white border border-slate-200/60 rounded-3xl p-8 shadow-sm">
      <div className="flex flex-col gap-3 pb-6 border-b border-slate-200/60 mb-8">
        <button 
          onClick={onBack} 
          className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-[#059669] hover:text-[#047857] transition-colors w-fit focus:outline-none"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Settings</span>
        </button>
        <div className="space-y-1">
          <h2 className="text-2xl font-black text-[#0F172A] tracking-tight">Security & Permissions</h2>
          <p className="text-sm font-medium text-[#64748B]">Manage role-based access control, auditing, and session expiration.</p>
        </div>
      </div>
      <form onSubmit={handleSave} className="space-y-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <div>
              <p className="text-sm font-bold text-[#0F172A]">Detailed Audit Logging</p>
              <p className="text-xs text-[#64748B]">Log all system modifications, logins, and clinical edits for regulatory compliance.</p>
            </div>
            <button 
              type="button"
              onClick={() => setSecuritySettings(prev => ({ ...prev, enableAuditLogs: !prev.enableAuditLogs }))}
              className={`w-12 h-6 rounded-full p-1 transition-colors duration-200 focus:outline-none ${securitySettings.enableAuditLogs ? 'bg-[#10B981]' : 'bg-slate-300'}`}
            >
              <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${securitySettings.enableAuditLogs ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>

          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <div>
              <p className="text-sm font-bold text-[#0F172A]">Restrict Login IP Ranges</p>
              <p className="text-xs text-[#64748B]">Restrict administrator access to authorized local clinic network IPs only.</p>
            </div>
            <button 
              type="button"
              onClick={() => setSecuritySettings(prev => ({ ...prev, restrictIpRanges: !prev.restrictIpRanges }))}
              className={`w-12 h-6 rounded-full p-1 transition-colors duration-200 focus:outline-none ${securitySettings.restrictIpRanges ? 'bg-[#10B981]' : 'bg-slate-300'}`}
            >
              <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${securitySettings.restrictIpRanges ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
            <div className="space-y-2">
              <label className="text-xs font-black uppercase text-[#0F172A] tracking-wider">Session Timeout Duration</label>
              <select 
                value={securitySettings.sessionTimeout} 
                onChange={(e) => setSecuritySettings(prev => ({ ...prev, sessionTimeout: e.target.value }))}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-[#0F172A] focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none transition-all"
              >
                <option value="15m">15 Minutes</option>
                <option value="30m">30 Minutes</option>
                <option value="1h">1 Hour</option>
                <option value="4h">4 Hours</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black uppercase text-[#0F172A] tracking-wider">Password Expiration Policy</label>
              <select 
                value={securitySettings.passwordExpiration} 
                onChange={(e) => setSecuritySettings(prev => ({ ...prev, passwordExpiration: e.target.value }))}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-[#0F172A] focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none transition-all"
              >
                <option value="never">Never Expire</option>
                <option value="30d">Every 30 Days</option>
                <option value="90d">Every 90 Days</option>
                <option value="180d">Every 180 Days</option>
              </select>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-100 flex justify-end">
          <button 
            type="submit" 
            className="flex items-center gap-2 px-6 py-3 bg-[#059669] hover:bg-[#047857] text-white font-bold rounded-xl transition-all shadow-md hover:shadow-lg text-sm focus:outline-none"
          >
            <Save className="w-4 h-4" />
            <span>Save Settings</span>
          </button>
        </div>
      </form>
    </div>
  );
};

// ==========================================
// 2. CLINIC PROFILE PANEL
// ==========================================
const ClinicProfilePanel = ({ onBack, showToast }) => {
  const [clinicProfile, setClinicProfile] = React.useState({
    name: 'PawCare Veterinary Clinic',
    phone: '+94 77 123 4567',
    email: 'info@pawcare.com',
    address: '123 Galle Road, Colombo 03',
    website: 'https://pawcare.com',
    businessHours: 'Mon - Fri: 8:00 AM - 6:00 PM | Sat: 9:00 AM - 4:00 PM',
    currency: 'LKR (₨)'
  });
  const [loading, setLoading] = React.useState(false);
  const [saving, setSaving] = React.useState(false);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const docRef = doc(db, 'settings', 'clinic_profile');
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setClinicProfile(docSnap.data());
      }
    } catch (error) {
      console.error("Error loading clinic profile:", error);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchProfile();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const docRef = doc(db, 'settings', 'clinic_profile');
      await setDoc(docRef, clinicProfile);
      showToast("Clinic Profile updated successfully!");
    } catch (error) {
      console.error("Error saving clinic profile:", error);
      showToast("Failed to save Clinic Profile.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200/60 rounded-3xl p-8 shadow-sm">
      <div className="flex flex-col gap-3 pb-6 border-b border-slate-200/60 mb-8">
        <button 
          onClick={onBack} 
          className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-[#059669] hover:text-[#047857] transition-colors w-fit focus:outline-none"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Settings</span>
        </button>
        <div className="space-y-1">
          <h2 className="text-2xl font-black text-[#0F172A] tracking-tight">Clinic Profile</h2>
          <p className="text-sm font-medium text-[#64748B]">Configure core contact details, address, and operational hours of your clinic.</p>
        </div>
      </div>
      {loading ? (
        <div className="flex flex-col items-center justify-center py-12">
          <Loader2 className="w-8 h-8 text-[#10B981] animate-spin mb-4" />
          <p className="text-sm text-slate-500 font-bold">Fetching profile from database...</p>
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-black uppercase text-[#0F172A] tracking-wider">Clinic Name</label>
              <input 
                type="text" 
                value={clinicProfile.name}
                required
                onChange={(e) => setClinicProfile(prev => ({ ...prev, name: e.target.value }))}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-[#0F172A] focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none transition-all"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black uppercase text-[#0F172A] tracking-wider">Primary Phone</label>
              <input 
                type="text" 
                value={clinicProfile.phone}
                required
                onChange={(e) => setClinicProfile(prev => ({ ...prev, phone: e.target.value }))}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-[#0F172A] focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none transition-all"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black uppercase text-[#0F172A] tracking-wider">Support Email</label>
              <input 
                type="email" 
                value={clinicProfile.email}
                required
                onChange={(e) => setClinicProfile(prev => ({ ...prev, email: e.target.value }))}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-[#0F172A] focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none transition-all"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black uppercase text-[#0F172A] tracking-wider">Clinic Website</label>
              <input 
                type="url" 
                value={clinicProfile.website}
                onChange={(e) => setClinicProfile(prev => ({ ...prev, website: e.target.value }))}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-[#0F172A] focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none transition-all"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-xs font-black uppercase text-[#0F172A] tracking-wider">Street Address</label>
              <input 
                type="text" 
                value={clinicProfile.address}
                required
                onChange={(e) => setClinicProfile(prev => ({ ...prev, address: e.target.value }))}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-[#0F172A] focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none transition-all"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black uppercase text-[#0F172A] tracking-wider">Business Hours</label>
              <input 
                type="text" 
                value={clinicProfile.businessHours}
                onChange={(e) => setClinicProfile(prev => ({ ...prev, businessHours: e.target.value }))}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-[#0F172A] focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none transition-all"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black uppercase text-[#0F172A] tracking-wider">Standard Currency</label>
              <select 
                value={clinicProfile.currency}
                onChange={(e) => setClinicProfile(prev => ({ ...prev, currency: e.target.value }))}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-[#0F172A] focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none transition-all"
              >
                <option value="LKR (₨)">LKR (₨)</option>
                <option value="USD ($)">USD ($)</option>
                <option value="EUR (€)">EUR (€)</option>
                <option value="GBP (£)">GBP (£)</option>
              </select>
            </div>
          </div>
          <div className="pt-6 border-t border-slate-100 flex justify-end">
            <button 
              type="submit" 
              disabled={saving}
              className="flex items-center gap-2 px-6 py-3 bg-[#059669] hover:bg-[#047857] text-white font-bold rounded-xl transition-all shadow-md hover:shadow-lg text-sm disabled:opacity-75 focus:outline-none"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>{saving ? 'Saving...' : 'Save Profile'}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

// ==========================================
// 3. DATA MANAGEMENT PANEL
// ==========================================
const DataPanel = ({ onBack, showToast }) => {
  const [dataSettings, setDataSettings] = React.useState({
    autoBackup: 'daily',
    retentionPeriod: '5y',
    encryptBackups: true
  });
  const [backingUp, setBackingUp] = React.useState(false);

  React.useEffect(() => {
    const dat = localStorage.getItem('pcms_data_settings');
    if (dat) setDataSettings(JSON.parse(dat));
  }, []);

  const handleSave = (e) => {
    e.preventDefault();
    localStorage.setItem('pcms_data_settings', JSON.stringify(dataSettings));
    showToast("Data Management settings saved!");
  };

  const handleBackupNow = () => {
    setBackingUp(true);
    setTimeout(() => {
      setBackingUp(false);
      const backupFilename = `pawcare-backup-${new Date().toISOString().slice(0, 10)}.json`;
      
      const simulatedData = {
        backupDate: new Date().toISOString(),
        status: "SUCCESSFUL_CLINICAL_EXPORT"
      };
      const blob = new Blob([JSON.stringify(simulatedData, null, 2)], { type: 'application/json' });
      const href = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = href;
      link.download = backupFilename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      showToast(`Backup successfully generated & downloaded!`, "success");
    }, 2000);
  };

  return (
    <div className="bg-white border border-slate-200/60 rounded-3xl p-8 shadow-sm">
      <div className="flex flex-col gap-3 pb-6 border-b border-slate-200/60 mb-8">
        <button 
          onClick={onBack} 
          className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-[#059669] hover:text-[#047857] transition-colors w-fit focus:outline-none"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Settings</span>
        </button>
        <div className="space-y-1">
          <h2 className="text-2xl font-black text-[#0F172A] tracking-tight">Data Management</h2>
          <p className="text-sm font-medium text-[#64748B]">Manage clinical data retention, backups, and security exports.</p>
        </div>
      </div>
      <form onSubmit={handleSave} className="space-y-6">
        <div className="p-5 bg-emerald-50/50 rounded-2xl border border-emerald-100/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h4 className="text-sm font-bold text-[#064E3B]">Instant System Backup</h4>
            <p className="text-xs text-[#064E3B]/70 mt-0.5">Generate a full export JSON of all clinic configurations and database indices instantly.</p>
          </div>
          <button 
            type="button" 
            onClick={handleBackupNow}
            disabled={backingUp}
            className="flex items-center justify-center gap-2 px-5 py-2.5 bg-[#059669] hover:bg-[#047857] text-white font-bold rounded-xl text-xs transition-all shadow-sm disabled:opacity-70 flex-shrink-0 focus:outline-none"
          >
            {backingUp ? <Loader2 className="w-4 h-4 animate-spin" /> : <Database className="w-4 h-4" />}
            <span>{backingUp ? 'Generating Backup...' : 'Backup Database Now'}</span>
          </button>
        </div>

        <div className="space-y-4 pt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-black uppercase text-[#0F172A] tracking-wider">Auto-Backup Frequency</label>
              <select 
                value={dataSettings.autoBackup} 
                onChange={(e) => setDataSettings(prev => ({ ...prev, autoBackup: e.target.value }))}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-[#0F172A] focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none transition-all"
              >
                <option value="disabled">Disabled</option>
                <option value="hourly">Every Hour</option>
                <option value="daily">Daily (At Midnight)</option>
                <option value="weekly">Weekly (Every Sunday)</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black uppercase text-[#0F172A] tracking-wider">Clinical Retention Period</label>
              <select 
                value={dataSettings.retentionPeriod} 
                onChange={(e) => setDataSettings(prev => ({ ...prev, retentionPeriod: e.target.value }))}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-[#0F172A] focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none transition-all"
              >
                <option value="1y">1 Year</option>
                <option value="3y">3 Years</option>
                <option value="5y">5 Years</option>
                <option value="indefinite">Indefinite (Keep Forever)</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 mt-2">
            <div>
              <p className="text-sm font-bold text-[#0F172A]">Encrypt Backup Files</p>
              <p className="text-xs text-[#64748B]">Automatically encrypt clinical exports with AES-256 algorithm before download/storage.</p>
            </div>
            <button 
              type="button"
              onClick={() => setDataSettings(prev => ({ ...prev, encryptBackups: !prev.encryptBackups }))}
              className={`w-12 h-6 rounded-full p-1 transition-colors duration-200 focus:outline-none ${dataSettings.encryptBackups ? 'bg-[#10B981]' : 'bg-slate-300'}`}
            >
              <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${dataSettings.encryptBackups ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-100 flex justify-end">
          <button 
            type="submit" 
            className="flex items-center gap-2 px-6 py-3 bg-[#059669] hover:bg-[#047857] text-white font-bold rounded-xl transition-all shadow-md hover:shadow-lg text-sm focus:outline-none"
          >
            <Save className="w-4 h-4" />
            <span>Save Configuration</span>
          </button>
        </div>
      </form>
    </div>
  );
};

// ==========================================
// 4. SYSTEM ALERTS PANEL
// ==========================================
const AlertsPanel = ({ onBack, showToast }) => {
  const [alertSettings, setAlertSettings] = React.useState({
    enableSms: true,
    enableEmail: true,
    appointmentsSMS: true,
    appointmentsEmail: true,
    billingSMS: true,
    billingEmail: true,
    vaccinationSMS: true,
    vaccinationEmail: true,
    digestTime: '08:00'
  });

  React.useEffect(() => {
    const ale = localStorage.getItem('pcms_alert_settings');
    if (ale) setAlertSettings(JSON.parse(ale));
  }, []);

  const handleSave = (e) => {
    e.preventDefault();
    localStorage.setItem('pcms_alert_settings', JSON.stringify(alertSettings));
    showToast("System alerts preferences updated!");
  };

  return (
    <div className="bg-white border border-slate-200/60 rounded-3xl p-8 shadow-sm">
      <div className="flex flex-col gap-3 pb-6 border-b border-slate-200/60 mb-8">
        <button 
          onClick={onBack} 
          className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-[#059669] hover:text-[#047857] transition-colors w-fit focus:outline-none"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Settings</span>
        </button>
        <div className="space-y-1">
          <h2 className="text-2xl font-black text-[#0F172A] tracking-tight">System Alerts</h2>
          <p className="text-sm font-medium text-[#64748B]">Control and trigger automatic notifications for staff and animal owners.</p>
        </div>
      </div>
      <form onSubmit={handleSave} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <div>
              <p className="text-sm font-bold text-[#0F172A]">SMS Notifications</p>
              <p className="text-xs text-[#64748B]">Allow SMS texts to customer phones.</p>
            </div>
            <button 
              type="button"
              onClick={() => setAlertSettings(prev => ({ ...prev, enableSms: !prev.enableSms }))}
              className={`w-12 h-6 rounded-full p-1 transition-colors duration-200 focus:outline-none ${alertSettings.enableSms ? 'bg-[#10B981]' : 'bg-slate-300'}`}
            >
              <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${alertSettings.enableSms ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>

          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <div>
              <p className="text-sm font-bold text-[#0F172A]">Email Notifications</p>
              <p className="text-xs text-[#64748B]">Allow billing, reminder emails to customers.</p>
            </div>
            <button 
              type="button"
              onClick={() => setAlertSettings(prev => ({ ...prev, enableEmail: !prev.enableEmail }))}
              className={`w-12 h-6 rounded-full p-1 transition-colors duration-200 focus:outline-none ${alertSettings.enableEmail ? 'bg-[#10B981]' : 'bg-slate-300'}`}
            >
              <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${alertSettings.enableEmail ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t border-slate-100">
          <h4 className="text-xs font-black uppercase text-[#0F172A] tracking-wider mb-2">Notification Categories</h4>
          
          <div className="space-y-2">
            <div className="flex flex-col md:flex-row md:items-center justify-between p-3 hover:bg-slate-50 rounded-xl gap-2">
              <div>
                <p className="text-sm font-bold text-[#0F172A]">Appointment Bookings & Edits</p>
                <p className="text-xs text-[#64748B]">Remind owners automatically when appointments are scheduled or moved.</p>
              </div>
              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={alertSettings.appointmentsSMS} 
                    onChange={(e) => setAlertSettings(prev => ({ ...prev, appointmentsSMS: e.target.checked }))}
                    disabled={!alertSettings.enableSms}
                    className="w-4 h-4 rounded border-slate-300 text-[#10B981] focus:ring-[#10B981] accent-[#10B981] cursor-pointer"
                  />
                  <span className="text-xs font-bold text-[#0F172A]">SMS</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={alertSettings.appointmentsEmail} 
                    onChange={(e) => setAlertSettings(prev => ({ ...prev, appointmentsEmail: e.target.checked }))}
                    disabled={!alertSettings.enableEmail}
                    className="w-4 h-4 rounded border-slate-300 text-[#10B981] focus:ring-[#10B981] accent-[#10B981] cursor-pointer"
                  />
                  <span className="text-xs font-bold text-[#0F172A]">Email</span>
                </label>
              </div>
            </div>

            <div className="flex flex-col md:flex-row md:items-center justify-between p-3 hover:bg-slate-50 rounded-xl gap-2">
              <div>
                <p className="text-sm font-bold text-[#0F172A]">Invoicing & Billing Receipts</p>
                <p className="text-xs text-[#64748B]">Automatically email receipt copies or text payment links to clients.</p>
              </div>
              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={alertSettings.billingSMS} 
                    onChange={(e) => setAlertSettings(prev => ({ ...prev, billingSMS: e.target.checked }))}
                    disabled={!alertSettings.enableSms}
                    className="w-4 h-4 rounded border-slate-300 text-[#10B981] focus:ring-[#10B981] accent-[#10B981] cursor-pointer"
                  />
                  <span className="text-xs font-bold text-[#0F172A]">SMS</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={alertSettings.billingEmail} 
                    onChange={(e) => setAlertSettings(prev => ({ ...prev, billingEmail: e.target.checked }))}
                    disabled={!alertSettings.enableEmail}
                    className="w-4 h-4 rounded border-slate-300 text-[#10B981] focus:ring-[#10B981] accent-[#10B981] cursor-pointer"
                  />
                  <span className="text-xs font-bold text-[#0F172A]">Email</span>
                </label>
              </div>
            </div>

            <div className="flex flex-col md:flex-row md:items-center justify-between p-3 hover:bg-slate-50 rounded-xl gap-2">
              <div>
                <p className="text-sm font-bold text-[#0F172A]">Vaccination & Health Reminders</p>
                <p className="text-xs text-[#64748B]">Notify pet parents when pet immunization milestones are upcoming.</p>
              </div>
              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={alertSettings.vaccinationSMS} 
                    onChange={(e) => setAlertSettings(prev => ({ ...prev, vaccinationSMS: e.target.checked }))}
                    disabled={!alertSettings.enableSms}
                    className="w-4 h-4 rounded border-slate-300 text-[#10B981] focus:ring-[#10B981] accent-[#10B981] cursor-pointer"
                  />
                  <span className="text-xs font-bold text-[#0F172A]">SMS</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={alertSettings.vaccinationEmail} 
                    onChange={(e) => setAlertSettings(prev => ({ ...prev, vaccinationEmail: e.target.checked }))}
                    disabled={!alertSettings.enableEmail}
                    className="w-4 h-4 rounded border-slate-300 text-[#10B981] focus:ring-[#10B981] accent-[#10B981] cursor-pointer"
                  />
                  <span className="text-xs font-bold text-[#0F172A]">Email</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-100 flex justify-end">
          <button 
            type="submit" 
            className="flex items-center gap-2 px-6 py-3 bg-[#059669] hover:bg-[#047857] text-white font-bold rounded-xl transition-all shadow-md hover:shadow-lg text-sm focus:outline-none"
          >
            <Save className="w-4 h-4" />
            <span>Save Preferences</span>
          </button>
        </div>
      </form>
    </div>
  );
};

// ==========================================
// 5. AUTHENTICATION & ACCESS PANEL
// ==========================================
const AuthPanel = ({ onBack, showToast }) => {
  const [authSettings, setAuthSettings] = React.useState({
    allowPasswordLogin: true,
    allowGoogleSso: true,
    maxLoginAttempts: 5,
    lockoutDuration: 15,
    staffRegistration: false
  });

  React.useEffect(() => {
    const aut = localStorage.getItem('pcms_auth_settings');
    if (aut) setAuthSettings(JSON.parse(aut));
  }, []);

  const handleSave = (e) => {
    e.preventDefault();
    localStorage.setItem('pcms_auth_settings', JSON.stringify(authSettings));
    showToast("Authentication security settings updated!");
  };

  return (
    <div className="bg-white border border-slate-200/60 rounded-3xl p-8 shadow-sm">
      <div className="flex flex-col gap-3 pb-6 border-b border-slate-200/60 mb-8">
        <button 
          onClick={onBack} 
          className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-[#059669] hover:text-[#047857] transition-colors w-fit focus:outline-none"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Settings</span>
        </button>
        <div className="space-y-1">
          <h2 className="text-2xl font-black text-[#0F172A] tracking-tight">Authentication</h2>
          <p className="text-sm font-medium text-[#64748B]">Configure how clinic staff members authenticate and sign in to the panel.</p>
        </div>
      </div>
      <form onSubmit={handleSave} className="space-y-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <div>
              <p className="text-sm font-bold text-[#0F172A]">Allow Password Sign-In</p>
              <p className="text-xs text-[#64748B]">Permit staff members to authenticate via standard username/email and passwords.</p>
            </div>
            <button 
              type="button"
              onClick={() => setAuthSettings(prev => ({ ...prev, allowPasswordLogin: !prev.allowPasswordLogin }))}
              className={`w-12 h-6 rounded-full p-1 transition-colors duration-200 focus:outline-none ${authSettings.allowPasswordLogin ? 'bg-[#10B981]' : 'bg-slate-300'}`}
            >
              <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${authSettings.allowPasswordLogin ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>

          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <div>
              <p className="text-sm font-bold text-[#0F172A]">Google Single Sign-On (SSO)</p>
              <p className="text-xs text-[#64748B]">Allow clinic staff to securely authenticate with their authorized Google work accounts.</p>
            </div>
            <button 
              type="button"
              onClick={() => setAuthSettings(prev => ({ ...prev, allowGoogleSso: !prev.allowGoogleSso }))}
              className={`w-12 h-6 rounded-full p-1 transition-colors duration-200 focus:outline-none ${authSettings.allowGoogleSso ? 'bg-[#10B981]' : 'bg-slate-300'}`}
            >
              <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${authSettings.allowGoogleSso ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>

          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <div>
              <p className="text-sm font-bold text-[#0F172A]">Staff Self-Registration</p>
              <p className="text-xs text-[#64748B]">Permit new clinic staff to register profiles. (If disabled, only admins can create users).</p>
            </div>
            <button 
              type="button"
              onClick={() => setAuthSettings(prev => ({ ...prev, staffRegistration: !prev.staffRegistration }))}
              className={`w-12 h-6 rounded-full p-1 transition-colors duration-200 focus:outline-none ${authSettings.staffRegistration ? 'bg-[#10B981]' : 'bg-slate-300'}`}
            >
              <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${authSettings.staffRegistration ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
            <div className="space-y-2">
              <label className="text-xs font-black uppercase text-[#0F172A] tracking-wider">Maximum Failed Login Attempts</label>
              <input 
                type="number" 
                min="3"
                max="10"
                value={authSettings.maxLoginAttempts}
                onChange={(e) => setAuthSettings(prev => ({ ...prev, maxLoginAttempts: parseInt(e.target.value) || 5 }))}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-[#0F172A] focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none transition-all"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black uppercase text-[#0F172A] tracking-wider">Lockout Duration (Minutes)</label>
              <input 
                type="number" 
                min="5"
                max="120"
                value={authSettings.lockoutDuration}
                onChange={(e) => setAuthSettings(prev => ({ ...prev, lockoutDuration: parseInt(e.target.value) || 15 }))}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-[#0F172A] focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none transition-all"
              />
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-100 flex justify-end">
          <button 
            type="submit" 
            className="flex items-center gap-2 px-6 py-3 bg-[#059669] hover:bg-[#047857] text-white font-bold rounded-xl transition-all shadow-md hover:shadow-lg text-sm focus:outline-none"
          >
            <Save className="w-4 h-4" />
            <span>Save Policies</span>
          </button>
        </div>
      </form>
    </div>
  );
};

// ==========================================
// 6. MAIN ADMIN SETTINGS COMPONENT
// ==========================================
const AdminSettings = () => {
  const navigate = useNavigate();
  const currentDate = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const userName = localStorage.getItem('userName') || 'Awanthi';
  const userRole = localStorage.getItem('userRole');
  
  React.useEffect(() => {
    if (userRole !== 'admin') {
      navigate('/login');
    }
  }, [userRole, navigate]);

  const logout = () => {
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    navigate('/login');
  };

  // Active panel state: 'menu', 'security', 'data', 'clinic', 'alerts', 'auth'
  const [activePanel, setActivePanel] = React.useState('menu');
  const [toast, setToast] = React.useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const renderActivePanel = () => {
    switch (activePanel) {
      case 'security':
        return <SecurityPanel onBack={() => setActivePanel('menu')} showToast={showToast} />;
      case 'data':
        return <DataPanel onBack={() => setActivePanel('menu')} showToast={showToast} />;
      case 'clinic':
        return <ClinicProfilePanel onBack={() => setActivePanel('menu')} showToast={showToast} />;
      case 'alerts':
        return <AlertsPanel onBack={() => setActivePanel('menu')} showToast={showToast} />;
      case 'auth':
        return <AuthPanel onBack={() => setActivePanel('menu')} showToast={showToast} />;
      default:
        return (
          <div className="space-y-6 animate-in fade-in duration-200">
             <SettingsSection 
               title="Global Configuration" 
               onSelect={setActivePanel}
               items={[
                 { id: "security", icon: <Shield className="w-5 h-5" />, label: "Security & Permissions", desc: "Manage role-based access control and clinic security" },
                 { id: "data", icon: <Database className="w-5 h-5" />, label: "Data Management", desc: "Configure backups and clinical data retention" },
                 { id: "clinic", icon: <Globe className="w-5 h-5" />, label: "Clinic Profile", desc: "Update official clinic info and contact details" }
               ]}
             />

             <SettingsSection 
               title="Preferences" 
               onSelect={setActivePanel}
               items={[
                 { id: "alerts", icon: <BellRing className="w-5 h-5" />, label: "System Alerts", desc: "Control automated SMS and Email notifications" },
                 { id: "auth", icon: <Lock className="w-5 h-5" />, label: "Authentication", desc: "Update system-wide login and MFA settings" }
               ]}
             />
          </div>
        );
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F1F5F9] font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="w-72 bg-[#064E3B] flex flex-col h-screen sticky top-0 flex-shrink-0">
        <div className="p-8">
          <div className="flex items-center gap-3">
            <div className="bg-[#10B981] p-2 rounded-xl">
              <PawPrint className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight text-white">PawCare</h1>
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/60">ADMIN PANEL</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-8 overflow-y-auto py-4">
          {/* MAIN Section */}
          <div className="space-y-2">
            <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/30 mb-2">MAIN</p>
            <SidebarLink icon={<LayoutDashboard className="w-5 h-5" />} label="Dashboard" to="/admin-dashboard" />
            <SidebarLink icon={<Users className="w-5 h-5" />} label="Users" to="/admin/users" />
            <SidebarLink icon={<Calendar className="w-5 h-5" />} label="Appointments" to="/admin/appointments" />
            <SidebarLink icon={<CreditCard className="w-5 h-5" />} label="Billing" to="/admin/billing" />
          </div>

          {/* CLINIC Section */}
          <div className="space-y-2">
            <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/30 mb-2">CLINIC</p>
            <SidebarLink icon={<PawPrint className="w-5 h-5" />} label="Pet Records" to="/admin/pet-records" />
            <SidebarLink icon={<ShieldCheck className="w-5 h-5" />} label="Doctors / Staff" to="/admin/staff" />
          </div>

          {/* INSIGHTS Section */}
          <div className="space-y-2">
            <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/30 mb-2">INSIGHTS</p>
            <SidebarLink icon={<BarChart3 className="w-5 h-5" />} label="Reports" to="/admin/reports" />
            <SidebarLink icon={<MessageSquare className="w-5 h-5" />} label="Feedback" to="/admin/feedback" />
          </div>

          {/* SYSTEM Section */}
          <div className="space-y-2">
            <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/30 mb-2">SYSTEM</p>
            <SidebarLink icon={<Settings className="w-5 h-5" />} label="Settings" active to="/admin/settings" />
          </div>
        </nav>

        {/* Profile Section */}
        <div className="p-6 border-t border-emerald-800/50 mt-auto space-y-4">
          <Link to="/admin/profile" className="flex items-center gap-4 bg-[#022c22] p-4 rounded-3xl transition-all border border-emerald-800/30 group">
            <div className="w-10 h-10 rounded-full bg-[#059669]/20 flex items-center justify-center flex-shrink-0 border border-emerald-500/20 shadow-sm">
              <User className="w-5 h-5 text-[#ecfdf5]" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-[#ecfdf5] truncate">{userName}</h3>
              <p className="text-[10px] text-[#D1FAE5]/60 font-medium">System Administrator</p>
            </div>
          </Link>
          <button onClick={logout} className="w-full flex items-center gap-4 px-4 py-3 rounded-2xl text-[#D1FAE5]/70 hover:bg-red-500/10 hover:text-red-400 transition-all group focus:outline-none">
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
          <h2 className="text-lg font-bold text-[#0F172A]">System Settings</h2>
          <div className="flex items-center gap-6">
            <div className="hidden md:flex items-center gap-3">
              <button onClick={() => navigate('/admin/users')} className="flex items-center gap-2 px-3 py-1.5 bg-[#059669]/10 text-[#059669] rounded-lg text-xs font-bold hover:bg-[#059669] hover:text-white transition-all focus:outline-none">
                <Plus className="w-3.5 h-3.5" />
                <span>New User</span>
              </button>
              <button onClick={() => navigate('/admin/billing')} className="flex items-center gap-2 px-3 py-1.5 bg-[#059669]/10 text-[#059669] rounded-lg text-xs font-bold hover:bg-[#059669] hover:text-white transition-all focus:outline-none">
                <Plus className="w-3.5 h-3.5" />
                <span>Invoice</span>
              </button>
            </div>
            <span className="text-sm font-bold text-[#64748B] hidden lg:block">{currentDate}</span>
            <div className="flex items-center gap-2 border-l border-slate-100 pl-6">
              <button onClick={() => navigate('/admin/notifications')} className="p-2 rounded-xl bg-[#F1F5F9] text-[#64748B] hover:text-[#10B981] hover:bg-[#D1FAE5]/10 transition-all focus:outline-none">
                <Bell className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        <div className="p-8 space-y-8 max-w-4xl mx-auto w-full">
          {activePanel === 'menu' && (
            <div className="space-y-1">
              <h1 className="text-3xl font-extrabold text-black tracking-tight animate-in fade-in duration-200">Admin Settings</h1>
              <p className="text-[#64748B] font-medium text-base animate-in fade-in duration-200">Configure global clinic parameters and system security.</p>
            </div>
          )}

          {renderActivePanel()}
        </div>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-4 bg-white border border-slate-200 rounded-2xl shadow-xl animate-in slide-in-from-bottom-5 fade-in duration-300">
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-[#10B981]" />
          ) : (
            <AlertCircle className="w-5 h-5 text-red-500" />
          )}
          <span className="text-sm font-bold text-slate-800">{toast.message}</span>
        </div>
      )}
    </div>
  );
};

const SettingsSection = ({ title, items, onSelect }) => (
  <div className="space-y-3">
    <h3 className="text-sm font-black text-[#0F172A] uppercase tracking-widest ml-1">{title}</h3>
    <div className="bg-white border border-slate-200/50 rounded-2xl overflow-hidden shadow-sm">
      {items.map((item, idx) => (
        <button 
          key={idx} 
          onClick={() => onSelect(item.id)}
          className={`w-full flex items-center justify-between p-6 hover:bg-[#064E3B] text-left group transition-all duration-200 focus:outline-none ${idx !== items.length - 1 ? 'border-b border-slate-100' : ''}`}
        >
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
        </button>
      ))}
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

export default AdminSettings;
