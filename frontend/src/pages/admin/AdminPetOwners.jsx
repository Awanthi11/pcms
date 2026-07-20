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
  Plus, 
  PawPrint,
  LogOut,
  Search,
  Filter,
  User,
  UserCheck,
  BarChart3,
  ShieldCheck
} from 'lucide-react';

const AdminPetOwners = () => {
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [showToast, setShowToast] = React.useState(false);
  const navigate = useNavigate();
  const currentDate = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  
  const logout = () => {
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    navigate('/login');
  };

  const dummyPetOwners = [];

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
            <SidebarLink icon={<Users className="w-5 h-5" />} label="Users" active to="/admin/users" />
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
            <SidebarLink icon={<Settings className="w-5 h-5" />} label="Settings" to="/admin/settings" />
          </div>
        </nav>

        {/* Bottom Section */}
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
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-8 sticky top-0 z-20 flex-shrink-0">
          <h2 className="text-lg font-bold text-[#0F172A]">User Management</h2>
          <div className="flex items-center gap-6">
            <div className="hidden md:flex items-center gap-3">
              <button onClick={() => navigate('/admin/users')} className="flex items-center gap-2 px-3 py-1.5 bg-[#059669]/10 text-[#059669] rounded-lg text-xs font-bold hover:bg-[#059669] hover:text-white transition-all">
                <Plus className="w-3.5 h-3.5" />
                <span>New User</span>
              </button>
            </div>
            <span className="text-sm font-bold text-[#64748B] hidden lg:block">{currentDate}</span>
            <div className="flex items-center gap-2 border-l border-slate-100 pl-6">
              <button onClick={() => navigate('/admin/notifications')} className="p-2 rounded-xl bg-[#F1F5F9] text-[#64748B] hover:text-[#059669] hover:bg-[#059669]/10 transition-all">
                <Bell className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        <div className="p-8 space-y-6 max-w-7xl mx-auto w-full relative flex-1 flex flex-col">
          {/* Top Section */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 flex-shrink-0">
            <div className="space-y-1">
              <h1 className="text-3xl font-extrabold text-black tracking-tight">Pet Owners</h1>
              <p className="text-[#64748B] font-medium text-base">View and manage registered pet owner accounts.</p>
            </div>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="bg-[#10B981] text-white px-6 py-3 rounded-2xl font-bold text-sm flex items-center gap-2 hover:bg-[#059669] transition-all shadow-lg shadow-emerald-900/10 active:scale-95"
            >
              <Plus className="w-4 h-4" />
              Add Owner
            </button>
          </div>

          {/* Filters & Search */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200/50 shadow-sm flex-shrink-0">
            <div className="flex items-center gap-2 w-full sm:w-auto p-1 bg-slate-50 rounded-xl">
              <Link to="/admin/users" className="px-4 py-2 rounded-lg text-[#64748B] hover:bg-white hover:text-[#10B981] font-bold text-sm transition-all">All Users</Link>
              <Link to="/admin/users/pet-owners" className="px-4 py-2 rounded-lg bg-[#10B981] text-white shadow-sm shadow-emerald-200 font-bold text-sm transition-all">Pet Owners</Link>
              <Link to="/admin/users/staff" className="px-4 py-2 rounded-lg text-[#64748B] hover:bg-white hover:text-[#10B981] font-bold text-sm transition-all">Staff</Link>
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
                <input 
                  type="text" 
                  placeholder="Search by name, email or role..." 
                  className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#F1F5F9] border-none text-sm font-medium focus:ring-2 focus:ring-[#10B981] focus:bg-white transition-all outline-none"
                />
              </div>
              <button className="p-2 rounded-xl bg-[#F1F5F9] text-[#64748B] hover:text-[#10B981] hover:bg-[#D1FAE5]/10 transition-all">
                <Filter className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Content Area */}
          <div className="bg-white border border-slate-200/50 rounded-[28px] shadow-sm overflow-hidden flex-1 flex flex-col min-h-[400px]">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-slate-100">
                    <th className="px-6 py-4 text-xs font-bold text-[#94A3B8] uppercase tracking-wider">Owner Name</th>
                    <th className="px-6 py-4 text-xs font-bold text-[#94A3B8] uppercase tracking-wider">Contact Email</th>
                    <th className="px-6 py-4 text-xs font-bold text-[#94A3B8] uppercase tracking-wider">Joined Date</th>
                    <th className="px-6 py-4 text-xs font-bold text-[#94A3B8] uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-xs font-bold text-[#94A3B8] uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {/* Rows will appear here */}
                </tbody>
              </table>
            </div>

            {dummyPetOwners.length === 0 && (
              <div className="flex-1 flex flex-col items-center justify-center p-12 bg-slate-50/30">
                <div className="w-24 h-24 bg-white rounded-[2.5rem] flex items-center justify-center mb-6 shadow-sm border border-slate-100">
                  <UserCheck className="w-10 h-10 text-slate-300" />
                </div>
                <h3 className="text-2xl font-black text-[#0F172A] mb-2 tracking-tight">No pet owners found</h3>
                <div className="text-center space-y-1">
                  <p className="text-sm font-medium text-[#64748B] max-w-md">Detailed records of pet owners will appear here once they register.</p>
                  <p className="text-xs font-bold text-[#059669]">You can also manually add an owner to get started.</p>
                </div>
                <button 
                  onClick={() => setIsModalOpen(true)}
                  className="mt-8 bg-white text-[#059669] border-2 border-[#059669] px-8 py-3 rounded-2xl font-bold text-sm hover:bg-[#059669] hover:text-white transition-all active:scale-95 shadow-sm"
                >
                  Add Your First Owner
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Modal Overlay */}
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#0F172A]/40 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white w-full max-w-lg rounded-[32px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 border border-slate-100 max-h-[90vh] overflow-y-auto">
              <div className="p-8 border-b border-slate-50 flex items-center justify-between bg-slate-50/50 sticky top-0 z-10 backdrop-blur-md">
                <div>
                  <h2 className="text-xl font-black text-[#0F172A] tracking-tight">Add New Pet Owner</h2>
                  <p className="text-xs font-medium text-[#64748B] mt-1">Register a new owner and their pet details.</p>
                </div>
                <div className="p-2.5 bg-emerald-50 text-[#059669] rounded-2xl">
                  <UserCheck className="w-5 h-5" />
                </div>
              </div>
              
              <form className="p-8 space-y-6" onSubmit={(e) => {
                e.preventDefault();
                setIsModalOpen(false);
                setShowToast(true);
                setTimeout(() => setShowToast(false), 3000);
              }}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest ml-1">Owner's Name</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. John Doe"
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none text-sm font-bold text-[#0F172A] focus:ring-2 focus:ring-[#10B981] transition-all outline-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest ml-1">Contact Number</label>
                    <input 
                      type="tel" 
                      required
                      placeholder="+94 7X XXX XXXX"
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none text-sm font-bold text-[#0F172A] focus:ring-2 focus:ring-[#10B981] transition-all outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest ml-1">Address</label>
                  <textarea 
                    rows="2"
                    required
                    placeholder="Enter permanent address..."
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none text-sm font-bold text-[#0F172A] focus:ring-2 focus:ring-[#10B981] transition-all outline-none resize-none"
                  ></textarea>
                </div>

                <div className="p-6 bg-slate-50/50 rounded-3xl border border-slate-100 space-y-4">
                  <h3 className="text-xs font-black text-[#0F172A] uppercase tracking-widest flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#10B981]"></div>
                    Pet Details (Optional)
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-[#94A3B8] ml-1">Pet Name</label>
                      <input 
                        type="text" 
                        placeholder="Buddy"
                        className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-100 text-sm font-bold text-[#0F172A] focus:ring-2 focus:ring-[#10B981] transition-all outline-none"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-[#94A3B8] ml-1">Breed / Type</label>
                      <input 
                        type="text" 
                        placeholder="Golden Retriever"
                        className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-100 text-sm font-bold text-[#0F172A] focus:ring-2 focus:ring-[#10B981] transition-all outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 pt-4 border-t border-slate-50">
                  <button 
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 px-6 py-3 rounded-2xl font-bold text-sm text-[#64748B] hover:bg-slate-50 transition-all active:scale-95"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 px-6 py-3 bg-[#10B981] text-white rounded-2xl font-bold text-sm hover:bg-[#059669] transition-all active:scale-95 shadow-lg shadow-emerald-900/10"
                  >
                    Add Owner
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Success Toast */}
        {showToast && (
          <div className="fixed bottom-8 right-8 z-[200] animate-in slide-in-from-right duration-500">
            <div className="bg-[#0F172A] text-white px-6 py-4 rounded-3xl shadow-2xl flex items-center gap-4 border border-slate-700/50">
              <div className="bg-[#10B981] p-1.5 rounded-xl">
                <Plus className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-sm font-bold">Owner added successfully!</p>
                <p className="text-[10px] text-slate-400 font-medium">New pet owner profile has been created.</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const SidebarLink = ({ icon, label, active = false, badge = null, badgeColor = "bg-rose-100 text-rose-600", to = "#" }) => (
  <Link to={to} className={`flex items-center justify-between px-4 py-3.5 transition-all group border-l-4 rounded-r-xl ${active ? 'bg-white/10 border-[#10B981] text-white' : 'text-[#D1FAE5]/60 border-transparent hover:bg-white/5 hover:text-white'}`}>
    <div className="flex items-center gap-4">
      <div className={`${active ? 'text-white' : 'text-[#D1FAE5]/40 group-hover:text-white'} transition-colors`}>
        {icon}
      </div>
      <span className="text-sm font-black tracking-tight">{label}</span>
    </div>
    {badge !== null && badge > 0 && (
      <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${badgeColor}`}>
        {badge}
      </span>
    )}
  </Link>
);

export default AdminPetOwners;
