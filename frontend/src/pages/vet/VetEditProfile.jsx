import React, { useState, useRef } from 'react';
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
  Save,
  X,
  Camera,
  Mail,
  Phone,
  Stethoscope,
  Award,
  BookOpen,
  Plus
} from 'lucide-react';

const ClockIcon = ({ iconClassName }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={iconClassName}><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
);

const VetEditProfile = () => {
  const navigate = useNavigate();
  const currentDate = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  
  const fileInputRef = useRef(null);
  
  const [avatarPreview, setAvatarPreview] = useState(localStorage.getItem('userAvatar') || '');
  const [formData, setFormData] = useState({
    name: localStorage.getItem('userName') || 'Vet User',
    email: localStorage.getItem('userEmail') || 'vet@pawcare.com',
    phone: localStorage.getItem('userPhone') || '+94 77 987 6543',
    specialization: localStorage.getItem('userSpecialization') || '',
    education: localStorage.getItem('userEducation') || '',
    bio: localStorage.getItem('userBio') || '',
    experience: localStorage.getItem('userExperience') || ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePhotoClick = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("Image size should be less than 2MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    localStorage.setItem('userName', formData.name);
    localStorage.setItem('userEmail', formData.email);
    localStorage.setItem('userPhone', formData.phone);
    localStorage.setItem('userSpecialization', formData.specialization);
    localStorage.setItem('userEducation', formData.education);
    localStorage.setItem('userBio', formData.bio);
    localStorage.setItem('userExperience', formData.experience);
    if (avatarPreview) {
      localStorage.setItem('userAvatar', avatarPreview);
    } else {
      localStorage.removeItem('userAvatar');
    }
    navigate('/vet/profile');
  };

  const logout = () => {
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    localStorage.removeItem('userAvatar');
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen bg-[#F1F5F9] font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="w-72 bg-[#064E3B] flex flex-col h-screen sticky top-0 flex-shrink-0 shadow-2xl">
        <div className="p-8">
          <div className="flex items-center gap-3">
            <div className="bg-[#10B981] p-2 rounded-xl shadow-lg shadow-emerald-500/20">
              <PawPrint className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight text-white">PawCare</h1>
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/60">VET PANEL</p>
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
            <SidebarLink icon={<Plus className="w-5 h-5" />} label="Prescriptions" to="/vet/prescriptions" />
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
              {avatarPreview ? (
                <img src={avatarPreview} alt="avatar" className="w-full h-full object-cover" />
              ) : (
                <User className="w-5 h-5 text-[#ecfdf5]" />
              )}
            </div>
            <div className="min-w-0">
               <h3 className="text-sm font-bold text-[#ecfdf5] truncate">{formData.name}</h3>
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
          <h2 className="text-lg font-bold text-[#0F172A]">Edit Profile</h2>
          <div className="flex items-center gap-4">
             <button 
               onClick={() => navigate('/vet/profile')}
               className="p-2 rounded-xl bg-[#F1F5F9] text-[#64748B] hover:text-rose-600 hover:bg-rose-50 transition-all"
             >
               <X className="w-5 h-5" />
             </button>
          </div>
        </header>

        <div className="p-8 space-y-8 max-w-4xl mx-auto w-full relative flex-1">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Header Section */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 flex-shrink-0">
              <div className="space-y-1">
                <h1 className="text-3xl font-extrabold text-[#0F172A] tracking-tight">Edit Information</h1>
                <p className="text-[#64748B] font-medium text-base">Update your professional profile and contact details.</p>
              </div>
              <div className="flex items-center gap-3">
                <button 
                  type="button"
                  onClick={() => navigate('/vet/profile')}
                  className="px-6 py-3 rounded-xl font-bold text-sm text-[#64748B] hover:bg-[#F1F5F9] transition-all"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="bg-[#10B981] text-white px-8 py-3 rounded-xl font-bold text-sm flex items-center gap-2 hover:brightness-90 transition-all shadow-lg shadow-emerald-900/20 active:scale-95 animate-in fade-in"
                >
                  <Save className="w-4 h-4" />
                  Save Changes
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 animate-in slide-in-from-bottom-3 duration-250">
              {/* Photo Upload Card */}
              <div className="md:col-span-1">
                <div className="bg-white border border-slate-200/50 rounded-[32px] p-8 shadow-sm flex flex-col items-center text-center">
                  <div 
                    onClick={handlePhotoClick}
                    className="relative group cursor-pointer"
                  >
                    <div className="w-32 h-32 rounded-[2.5rem] bg-[#F1F5F9] flex items-center justify-center mb-4 border-2 border-dashed border-slate-200 group-hover:bg-slate-100 transition-all overflow-hidden relative shadow-inner">
                      {avatarPreview ? (
                        <img src={avatarPreview} alt="Profile Preview" className="w-full h-full object-cover" />
                      ) : (
                        <User className="w-12 h-12 text-[#64748B]" />
                      )}
                      <div className="absolute inset-0 bg-[#064E3B]/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity duration-200">
                        <Camera className="w-8 h-8 text-white scale-90 group-hover:scale-100 transition-transform" />
                      </div>
                    </div>
                    <div className="absolute bottom-2 right-2 w-10 h-10 bg-[#10B981] rounded-xl flex items-center justify-center text-white shadow-lg transform group-hover:scale-110 transition-transform">
                      <Camera className="w-5 h-5" />
                    </div>
                  </div>
                  <input 
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/*"
                    className="hidden"
                  />
                  <p className="text-[10px] font-bold text-[#64748B] uppercase tracking-widest mt-2">Upload Profile Photo</p>
                  {avatarPreview && (
                    <button
                      type="button"
                      onClick={() => setAvatarPreview('')}
                      className="mt-3 text-xs font-bold text-red-500 hover:text-red-700 transition-colors"
                    >
                      Remove Photo
                    </button>
                  )}
                </div>
              </div>

              {/* Form Fields */}
              <div className="md:col-span-2 space-y-6">
                <div className="bg-white border border-slate-200/50 rounded-[32px] p-8 shadow-sm space-y-6">
                  <h3 className="text-lg font-bold text-[#0F172A] flex items-center gap-2 mb-4">
                     <User className="w-5 h-5 text-[#10B981]" />
                     Basic Details
                  </h3>
                  
                  <div className="grid grid-cols-1 gap-6">
                    <InputField label="Full Name" name="name" value={formData.name} onChange={handleChange} icon={<User className="w-4 h-4" />} />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <InputField label="Email Address" name="email" value={formData.email} onChange={handleChange} icon={<Mail className="w-4 h-4" />} type="email" />
                      <InputField label="Phone Number" name="phone" value={formData.phone} onChange={handleChange} icon={<Phone className="w-4 h-4" />} />
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-slate-200/50 rounded-[32px] p-8 shadow-sm space-y-6">
                  <h3 className="text-lg font-bold text-[#0F172A] flex items-center gap-2 mb-4">
                     <Stethoscope className="w-5 h-5 text-[#10B981]" />
                     Professional Info
                  </h3>
                  
                  <div className="grid grid-cols-1 gap-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <InputField label="Specialization" name="specialization" value={formData.specialization} onChange={handleChange} icon={<Award className="w-4 h-4" />} placeholder="e.g. Surgery" />
                      <InputField label="Experience (Years)" name="experience" value={formData.experience} onChange={handleChange} icon={<ClockIcon iconClassName="w-4 h-4" />} placeholder="e.g. 5" />
                    </div>
                    <InputField label="Education" name="education" value={formData.education} onChange={handleChange} icon={<BookOpen className="w-4 h-4" />} placeholder="e.g. University Name" />
                    
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-[#64748B]">Bio / Professional Summary</label>
                      <textarea 
                        name="bio"
                        value={formData.bio}
                        onChange={handleChange}
                        rows="4"
                        placeholder="Tell us about your background..."
                        className="w-full p-4 rounded-2xl bg-[#F1F5F9] border-none text-sm font-medium focus:ring-2 focus:ring-[#10B981] focus:bg-white transition-all outline-none resize-none"
                      ></textarea>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

const SidebarLink = ({ icon, label, active = false, to = "#" }) => (
  <Link to={to} className={`flex items-center gap-4 px-4 py-3.5 transition-all group rounded-2xl ${active ? 'bg-[#10B981] text-white shadow-lg shadow-emerald-900/40' : 'text-[#D1FAE5]/60 hover:bg-white/5 hover:text-white'}`}>
    <div className={`${active ? 'text-white' : 'text-[#D1FAE5]/40 group-hover:text-white'} transition-colors`}>
      {icon}
    </div>
    <span className="text-sm font-black tracking-tight">{label}</span>
  </Link>
);

const InputField = ({ label, name, value, onChange, icon, type = "text", placeholder = "" }) => (
  <div className="space-y-2">
    <label className="text-xs font-bold uppercase tracking-widest text-[#64748B]">{label}</label>
    <div className="relative">
      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#64748B]">
        {icon}
      </div>
      <input 
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full pl-12 pr-4 py-3 rounded-2xl bg-[#F1F5F9] border-none text-sm font-medium focus:ring-2 focus:ring-[#10B981] focus:bg-white transition-all outline-none"
      />
    </div>
  </div>
);

export default VetEditProfile;
