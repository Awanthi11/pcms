import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Calendar, 
  ClipboardList, 
  Syringe, 
  Bell, 
  Settings, 
  PawPrint,
  LogOut,
  User,
  Edit,
  Stethoscope,
  FileText,
  Mail,
  Phone,
  Award,
  BookOpen,
  Clock
} from 'lucide-react';

const VetProfile = () => {
  const navigate = useNavigate();
  const currentDate = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  
  const userName = localStorage.getItem('userName') || 'Vet User';
  const userEmail = localStorage.getItem('userEmail') || 'vet@pawcare.com';
  const userPhone = localStorage.getItem('userPhone') || '+94 77 987 6543';
  const userSpecialization = localStorage.getItem('userSpecialization') || '';
  const userEducation = localStorage.getItem('userEducation') || '';
  const userBio = localStorage.getItem('userBio') || '';
  const userExperience = localStorage.getItem('userExperience') || '';
  const userAvatar = localStorage.getItem('userAvatar') || '';

  const hasProfileDetails = userSpecialization || userEducation || userBio || userAvatar;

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
            <SidebarLink icon={<Settings className="w-5 h-5" />} label="Settings" to="/vet/settings" />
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
          <h2 className="text-lg font-bold text-[#0F172A]">Profile</h2>
          <div className="flex items-center gap-6">
            <span className="text-sm font-bold text-[#64748B] hidden sm:block">{currentDate}</span>
            <div className="flex items-center gap-2">
              <button onClick={() => navigate('/vet/notifications')} className="p-2 rounded-xl bg-[#F1F5F9] text-[#64748B] hover:text-[#10B981] hover:bg-[#D1FAE5]/10 transition-all">
                <Bell className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        <div className="p-8 space-y-8 max-w-5xl mx-auto w-full relative flex-1 flex flex-col">
          {/* Header Section */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 flex-shrink-0">
            <div className="space-y-1">
              <h1 className="text-3xl font-extrabold text-[#0F172A] tracking-tight">My Profile</h1>
              <p className="text-[#64748B] font-medium text-base">
                {hasProfileDetails ? 'View and manage your surgeon credentials and contact information.' : 'Your profile information is currently empty. Click edit to add your details.'}
              </p>
            </div>
            <Link 
              to="/vet/edit-profile"
              className="bg-[#10B981] text-white px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2 hover:brightness-90 transition-all shadow-lg shadow-emerald-900/20 active:scale-95 animate-in fade-in"
            >
              <Edit className="w-4 h-4" />
              Edit Profile
            </Link>
          </div>

          {/* Conditional Profile View */}
          {hasProfileDetails ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 animate-in slide-in-from-bottom-3 duration-250">
              {/* Profile Card Left */}
              <div className="md:col-span-1 space-y-6">
                <div className="bg-white border border-slate-200/50 rounded-[32px] p-8 shadow-sm flex flex-col items-center text-center">
                  <div className="w-32 h-32 rounded-[2.5rem] bg-[#F1F5F9] flex items-center justify-center mb-6 shadow-md overflow-hidden border border-slate-100">
                    {userAvatar ? (
                      <img src={userAvatar} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-12 h-12 text-[#64748B]" />
                    )}
                  </div>
                  <h3 className="text-xl font-bold text-[#0F172A]">{userName}</h3>
                  <p className="text-xs font-semibold text-[#10B981] bg-emerald-50 px-4 py-1.5 rounded-full uppercase tracking-wider mt-2 border border-emerald-100">
                    {userSpecialization || 'Veterinary Surgeon'}
                  </p>
                  
                  <div className="w-full border-t border-slate-100 my-6"></div>
                  
                  <div className="w-full space-y-4 text-left">
                    <div className="flex items-center gap-3 text-slate-600 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                      <Mail className="w-4 h-4 text-[#10B981] flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Email Address</p>
                        <p className="text-xs font-bold truncate">{userEmail}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-slate-600 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                      <Phone className="w-4 h-4 text-[#10B981] flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Phone Number</p>
                        <p className="text-xs font-bold truncate">{userPhone}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Profile Details Right */}
              <div className="md:col-span-2 space-y-6">
                <div className="bg-white border border-slate-200/50 rounded-[32px] p-8 shadow-sm space-y-6">
                  <div>
                    <h3 className="text-lg font-bold text-[#0F172A] flex items-center gap-2 mb-3">
                      <Award className="w-5 h-5 text-[#10B981]" />
                      Professional Bio
                    </h3>
                    <p className="text-sm font-medium text-slate-600 leading-relaxed italic bg-[#F8FAFC] p-5 rounded-2xl border border-slate-100 whitespace-pre-wrap">
                      "{userBio || 'No professional bio added yet. Click Edit Profile to share your professional background and clinical expertise.'}"
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                    <div className="bg-slate-50 p-5 rounded-[20px] border border-slate-100 space-y-2">
                      <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
                        <BookOpen className="w-4 h-4 text-[#10B981]" />
                        Education
                      </h4>
                      <p className="text-sm font-bold text-[#0F172A]">{userEducation || 'Not Specified'}</p>
                    </div>
                    
                    <div className="bg-slate-50 p-5 rounded-[20px] border border-slate-100 space-y-2">
                      <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-[#10B981]" />
                        Experience
                      </h4>
                      <p className="text-sm font-bold text-[#0F172A]">{userExperience ? `${userExperience} Years Practice` : 'Not Specified'}</p>
                    </div>
                  </div>
                </div>

                {/* Live Clinic Stats */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-white border border-slate-200/50 rounded-2xl p-5 shadow-sm text-center">
                    <p className="text-2xl font-black text-[#10B981]">150+</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Cases Treated</p>
                  </div>
                  <div className="bg-white border border-slate-200/50 rounded-2xl p-5 shadow-sm text-center">
                    <p className="text-2xl font-black text-[#10B981]">98%</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Satisfaction</p>
                  </div>
                  <div className="bg-white border border-slate-200/50 rounded-2xl p-5 shadow-sm text-center">
                    <p className="text-2xl font-black text-[#10B981]">8</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Active Rx</p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Empty State Card */
            <div className="bg-white border border-slate-200/50 rounded-[32px] p-12 shadow-sm flex flex-col items-center justify-center text-center space-y-6 animate-in fade-in">
              <div className="w-32 h-32 rounded-[2.5rem] bg-[#F1F5F9] flex items-center justify-center mb-6 border-2 border-dashed border-slate-200">
                 <User className="w-12 h-12 text-[#64748B]" />
              </div>
              <div className="space-y-2">
                 <h3 className="text-xl font-bold text-[#0F172A]">No profile details added yet</h3>
                 <p className="text-sm font-medium text-[#64748B] max-w-xs mx-auto leading-relaxed">
                   Complete your profile to share your professional background and clinical expertise.
                 </p>
              </div>
            </div>
          )}
        </div>
      </div>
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

export default VetProfile;
