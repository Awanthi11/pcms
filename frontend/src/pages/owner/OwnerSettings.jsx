import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { auth } from '../../config/auth';
import { updatePassword, reauthenticateWithCredential, EmailAuthProvider } from 'firebase/auth';
import { 
  LayoutDashboard, 
  PawPrint, 
  ClipboardList, 
  CreditCard, 
  MessageSquare, 
  Bell, 
  Clock, 
  Settings, 
  LogOut,
  User,
  Shield,
  Lock,
  Globe,
  Eye,
  ChevronRight,
  Calendar,
  Save,
  Loader2,
  CheckCircle2,
  Mail,
  Phone,
  MapPin,
  Plus
} from 'lucide-react';
import { db } from '../../config/firestore';
import { doc, getDoc, updateDoc } from 'firebase/firestore';

const OwnerSettings = () => {
  const navigate = useNavigate();
  const currentDate = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const ownerName = localStorage.getItem('userName') || 'Pet Owner';
  
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState(false);
  
  const [profile, setProfile] = useState({
    name: ownerName,
    email: '',
    phone: '',
    address: '',
    bio: 'Pet lover & PawCare member since 2024',
    photoUrl: ''
  });

  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordData, setPasswordData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [passwordSubmitting, setPasswordSubmitting] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfile(prev => ({ ...prev, photoUrl: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerPhotoInput = () => {
    document.getElementById('profile-photo-input').click();
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess(false);
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError("New passwords do not match!");
      return;
    }
    
    if (passwordData.newPassword.length < 6) {
      setPasswordError("Password must be at least 6 characters long.");
      return;
    }
    
    setPasswordSubmitting(true);
    try {
      const user = auth.currentUser;
      if (!user) {
        // Dev mode simulation
        await updateDoc(doc(db, 'users', ownerName), {
          password: passwordData.newPassword
        });
        setPasswordSuccess(true);
        setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
        setTimeout(() => {
          setShowPasswordModal(false);
          setPasswordSuccess(false);
        }, 2000);
        return;
      }
      
      const credential = EmailAuthProvider.credential(user.email, passwordData.currentPassword);
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, passwordData.newPassword);
      
      setPasswordSuccess(true);
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setTimeout(() => {
        setShowPasswordModal(false);
        setPasswordSuccess(false);
      }, 2000);
    } catch (error) {
      console.error("Change Password Error:", error);
      if (error.code === 'auth/wrong-password') {
        setPasswordError("Incorrect current password.");
      } else if (error.code === 'auth/requires-recent-login') {
        setPasswordError("Please logout and login again to perform this security operation.");
      } else {
        setPasswordError(error.message || "Failed to update password. Please try again.");
      }
    } finally {
      setPasswordSubmitting(false);
    }
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const userDoc = await getDoc(doc(db, 'users', ownerName));
        if (userDoc.exists()) {
          setProfile(prev => ({ ...prev, ...userDoc.data() }));
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [ownerName]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await updateDoc(doc(db, 'users', ownerName), profile);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
      localStorage.setItem('userName', profile.name);
    } catch (error) {
      console.error("Error updating profile:", error);
      alert("Failed to update profile.");
    } finally {
      setSubmitting(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen bg-[#F1F5F9] font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="w-72 bg-[#064E3B] flex flex-col h-screen sticky top-0 flex-shrink-0">
        <div className="p-8 text-center flex flex-col items-center">
          <div className="bg-[#10B981] p-3 rounded-2xl shadow-lg shadow-emerald-900/20 mb-4 inline-block group hover:scale-110 transition-transform cursor-pointer">
            <PawPrint className="w-8 h-8 text-white group-hover:rotate-12 transition-transform" />
          </div>
          <h1 className="text-2xl font-black tracking-tight text-white">PawCare</h1>
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#64748B] mt-1">Pet Owner Portal</p>
        </div>

        <nav className="flex-1 px-4 space-y-8 overflow-y-auto py-4">
          <div className="space-y-2">
            <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/30 mb-2">MAIN</p>
            <SidebarLink icon={<LayoutDashboard className="w-5 h-5" />} label="Dashboard" to="/dashboard" />
          </div>

          <div className="space-y-2">
            <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/30 mb-2">PET CARE</p>
            <SidebarLink icon={<ClipboardList className="w-5 h-5" />} label="Pet Records" to="/pet-records" />
            <SidebarLink icon={<Clock className="w-5 h-5" />} label="Reminders" to="/reminders" />
          </div>

          <div className="space-y-2">
            <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/30 mb-2">SERVICES</p>
            <SidebarLink icon={<Calendar className="w-5 h-5" />} label="My Appointments" to="/appointments" />
            <SidebarLink icon={<CreditCard className="w-5 h-5" />} label="Payments" to="/payments" />
          </div>

          <div className="space-y-2">
            <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/30 mb-2">CONNECT</p>
            <SidebarLink icon={<MessageSquare className="w-5 h-5" />} label="Feedback" to="/feedback" />
            <SidebarLink icon={<Bell className="w-5 h-5" />} label="Notifications" to="/notifications" />
          </div>

          <div className="space-y-2">
            <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/30 mb-2">SYSTEM</p>
            <SidebarLink icon={<Settings className="w-5 h-5" />} label="Settings" active to="/settings" />
          </div>
        </nav>

        <div className="p-6 border-t border-emerald-800/50 mt-auto">
          <button onClick={logout} className="w-full flex items-center gap-4 px-4 py-3 rounded-2xl text-[#D1FAE5]/70 hover:bg-red-500/10 hover:text-red-400 transition-all group">
            <div className="text-[#D1FAE5]/50 group-hover:text-red-400 transition-colors">
              <LogOut className="w-5 h-5" />
            </div>
            <span className="text-sm font-bold">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
        <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-8 sticky top-0 z-20 flex-shrink-0">
          <h2 className="text-lg font-bold text-[#0F172A]">Account Settings</h2>
          <div className="flex items-center gap-6">
            <span className="text-sm font-bold text-[#64748B] hidden sm:block">{currentDate}</span>
            <div className="flex items-center gap-2">
              <button onClick={() => navigate('/notifications')} className="p-2 rounded-xl bg-[#F1F5F9] text-[#64748B] hover:text-[#10B981] hover:bg-[#D1FAE5]/10 transition-all">
                <Bell className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        <div className="p-8 space-y-8 max-w-4xl mx-auto w-full">
          <div className="space-y-1">
            <h1 className="text-3xl font-extrabold text-[#0F172A] tracking-tight" style={{ fontFamily: "'Outfit', sans-serif" }}>Settings</h1>
            <p className="text-[#64748B] font-medium text-base">Manage your personal account and pet profile preferences.</p>
          </div>

          <div className="flex items-center gap-2 bg-white p-4 rounded-2xl border border-slate-200/50 shadow-sm flex-shrink-0">
             <button 
               onClick={() => setActiveTab('profile')}
               className={`px-4 py-2 rounded-lg font-bold text-sm transition-all ${activeTab === 'profile' ? 'bg-[#D1FAE5]/30 text-[#10B981]' : 'text-[#64748B] hover:bg-[#F1F5F9]'}`}
             >
               Profile Information
             </button>
             <button 
               onClick={() => setActiveTab('security')}
               className={`px-4 py-2 rounded-lg font-bold text-sm transition-all ${activeTab === 'security' ? 'bg-[#D1FAE5]/30 text-[#10B981]' : 'text-[#64748B] hover:bg-[#F1F5F9]'}`}
             >
               Security
             </button>
          </div>

          <div className="mt-8">
            {activeTab === 'profile' ? (
              <div className="bg-white border border-slate-200/50 rounded-[32px] p-8 shadow-sm animate-in fade-in zoom-in duration-300">
                {loading ? (
                  <div className="py-12 flex flex-col items-center justify-center">
                    <Loader2 className="w-10 h-10 text-emerald-500 animate-spin mb-4" />
                    <p className="text-sm font-bold text-slate-500">Loading profile data...</p>
                  </div>
                ) : (
                  <form onSubmit={handleUpdateProfile} className="space-y-8">
                    <div className="flex flex-col md:flex-row gap-8 items-start">
                      <div 
                        onClick={triggerPhotoInput}
                        className="w-32 h-32 rounded-3xl bg-emerald-50 flex items-center justify-center relative group overflow-hidden border border-emerald-100 flex-shrink-0 cursor-pointer"
                      >
                         {profile.photoUrl ? (
                           <img src={profile.photoUrl} alt="Profile" className="w-full h-full object-cover" />
                         ) : (
                           <User className="w-12 h-12 text-emerald-600" />
                         )}
                         <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <Plus className="w-6 h-6 text-white" />
                         </div>
                      </div>
                      <input 
                        type="file" 
                        id="profile-photo-input"
                        accept="image/*" 
                        className="hidden" 
                        onChange={handlePhotoUpload}
                      />
                      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
                         <div className="space-y-2">
                            <label className="text-[10px] font-black text-[#64748B] uppercase tracking-widest px-1">Full Name</label>
                            <div className="relative">
                               <User className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-[#64748B]" />
                               <input 
                                 type="text" 
                                 value={profile.name}
                                 onChange={(e) => setProfile({...profile, name: e.target.value})}
                                 className="w-full pl-12 pr-4 py-3 rounded-xl bg-slate-50 border-none text-sm font-bold focus:ring-2 focus:ring-emerald-500 transition-all outline-none"
                               />
                            </div>
                         </div>
                         <div className="space-y-2">
                            <label className="text-[10px] font-black text-[#64748B] uppercase tracking-widest px-1">Email Address</label>
                            <div className="relative">
                               <Mail className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-[#64748B]" />
                               <input 
                                 type="email" 
                                 value={profile.email}
                                 onChange={(e) => setProfile({...profile, email: e.target.value})}
                                 className="w-full pl-12 pr-4 py-3 rounded-xl bg-slate-50 border-none text-sm font-bold focus:ring-2 focus:ring-emerald-500 transition-all outline-none"
                               />
                            </div>
                         </div>
                         <div className="space-y-2">
                            <label className="text-[10px] font-black text-[#64748B] uppercase tracking-widest px-1">Phone Number</label>
                            <div className="relative">
                               <Phone className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-[#64748B]" />
                               <input 
                                 type="tel" 
                                 value={profile.phone}
                                 onChange={(e) => setProfile({...profile, phone: e.target.value})}
                                 className="w-full pl-12 pr-4 py-3 rounded-xl bg-slate-50 border-none text-sm font-bold focus:ring-2 focus:ring-emerald-500 transition-all outline-none"
                               />
                            </div>
                         </div>
                         <div className="space-y-2">
                            <label className="text-[10px] font-black text-[#64748B] uppercase tracking-widest px-1">Address</label>
                            <div className="relative">
                               <MapPin className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-[#64748B]" />
                               <input 
                                 type="text" 
                                 value={profile.address}
                                 onChange={(e) => setProfile({...profile, address: e.target.value})}
                                 className="w-full pl-12 pr-4 py-3 rounded-xl bg-slate-50 border-none text-sm font-bold focus:ring-2 focus:ring-emerald-500 transition-all outline-none"
                               />
                            </div>
                         </div>
                         <div className="col-span-2 space-y-2">
                            <label className="text-[10px] font-black text-[#64748B] uppercase tracking-widest px-1">Short Bio</label>
                            <textarea 
                               rows="3"
                               value={profile.bio}
                               onChange={(e) => setProfile({...profile, bio: e.target.value})}
                               className="w-full p-4 rounded-xl bg-slate-50 border-none text-sm font-bold focus:ring-2 focus:ring-emerald-500 transition-all outline-none resize-none"
                            ></textarea>
                         </div>
                      </div>
                    </div>

                    <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
                       <div className="flex items-center gap-2">
                          {saved && (
                            <div className="flex items-center gap-2 text-emerald-600 animate-in fade-in slide-in-from-left-2 duration-300">
                               <CheckCircle2 className="w-5 h-5" />
                               <span className="text-sm font-bold">Settings saved successfully!</span>
                            </div>
                          )}
                       </div>
                       <button 
                          type="submit"
                          disabled={submitting}
                          className="bg-[#10B981] text-white px-8 py-3 rounded-xl font-bold text-sm flex items-center gap-2 hover:brightness-90 transition-all shadow-lg shadow-emerald-900/20 active:scale-95 disabled:opacity-50"
                       >
                          {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                          Save Changes
                       </button>
                    </div>
                  </form>
                )}
              </div>
            ) : (
              <div className="bg-white border border-slate-200/50 rounded-[32px] p-12 text-center shadow-sm animate-in fade-in zoom-in duration-300">
                <div className="w-20 h-20 bg-amber-50 text-amber-500 rounded-[2rem] flex items-center justify-center mx-auto mb-6 border border-amber-100">
                   <Lock className="w-10 h-10" />
                </div>
                <h3 className="text-xl font-bold text-[#0F172A]">Security Settings</h3>
                <p className="text-sm font-medium text-[#64748B] max-w-sm mx-auto mt-2">Change your password and manage two-factor authentication to keep your account secure.</p>
                 <button 
                   onClick={() => setShowPasswordModal(true)}
                   className="mt-8 bg-slate-900 text-white px-8 py-3 rounded-xl font-bold text-sm hover:brightness-90 transition-all shadow-xl shadow-slate-900/20 active:scale-95"
                 >
                    Change Password
                 </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Change Password Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#0F172A]/40 backdrop-blur-sm" onClick={() => !passwordSubmitting && setShowPasswordModal(false)}></div>
          <div className="bg-white w-full max-w-md rounded-[32px] shadow-2xl relative z-10 overflow-hidden animate-in fade-in zoom-in duration-300">
            <div className="p-8 border-b border-slate-100 flex items-center justify-between">
               <div>
                  <h3 className="text-2xl font-black text-[#0F172A]">Change Password</h3>
                  <p className="text-xs font-bold text-[#64748B] uppercase tracking-widest mt-1">Update your security credentials</p>
               </div>
               <button onClick={() => !passwordSubmitting && setShowPasswordModal(false)} className="p-2 rounded-xl hover:bg-slate-100 transition-colors">
                  <Plus className="w-6 h-6 text-[#64748B] rotate-45" />
               </button>
            </div>
            
            <form onSubmit={handleChangePassword} className="p-8 space-y-6">
               <div className="space-y-4 text-slate-800">
                  <div className="space-y-2">
                     <label className="text-[10px] font-black text-[#64748B] uppercase tracking-widest px-1">Current Password</label>
                     <input 
                        required
                        type="password" 
                        value={passwordData.currentPassword}
                        onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                        placeholder="••••••••" 
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none text-sm font-bold focus:ring-2 focus:ring-emerald-500 transition-all outline-none"
                     />
                  </div>
                  
                  <div className="space-y-2">
                     <label className="text-[10px] font-black text-[#64748B] uppercase tracking-widest px-1">New Password</label>
                     <input 
                        required
                        type="password" 
                        value={passwordData.newPassword}
                        onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                        placeholder="Min. 6 characters" 
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none text-sm font-bold focus:ring-2 focus:ring-emerald-500 transition-all outline-none"
                     />
                  </div>
                  
                  <div className="space-y-2">
                     <label className="text-[10px] font-black text-[#64748B] uppercase tracking-widest px-1">Confirm New Password</label>
                     <input 
                        required
                        type="password" 
                        value={passwordData.confirmPassword}
                        onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                        placeholder="••••••••" 
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none text-sm font-bold focus:ring-2 focus:ring-emerald-500 transition-all outline-none"
                     />
                  </div>
               </div>

               {passwordError && (
                 <div className="p-4 bg-rose-50 text-rose-500 rounded-2xl text-xs font-bold border border-rose-100 animate-in fade-in slide-in-from-top-2">
                   {passwordError}
                 </div>
               )}

               {passwordSuccess && (
                 <div className="p-4 bg-emerald-50 text-emerald-600 rounded-2xl text-xs font-bold border border-emerald-100 animate-in fade-in slide-in-from-top-2">
                   Password updated successfully!
                 </div>
               )}

               <button 
                  type="submit"
                  disabled={passwordSubmitting}
                  className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-black text-sm hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-900/20 flex items-center justify-center gap-2 disabled:opacity-50"
               >
                  {passwordSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Update Password'}
               </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const SidebarLink = ({ icon, label, active = false, to = "#" }) => (
  <Link to={to} className={`flex items-center gap-4 px-4 py-3.5 transition-all group border-l-4 rounded-r-xl ${active ? 'bg-white/10 border-[#10B981] text-white' : 'text-[#D1FAE5]/60 border-transparent hover:bg-white/5 hover:text-white'}`}>
    <div className={`${active ? 'text-white' : 'text-[#D1FAE5]/40 group-hover:text-white'} transition-colors`}>
      {icon}
    </div>
    <span className="text-sm font-black tracking-tight">{label}</span>
  </Link>
);

export default OwnerSettings;
