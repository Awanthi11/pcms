import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Calendar as CalendarIcon, 
  ClipboardList, 
  Syringe, 
  Settings, 
  PawPrint,
  LogOut,
  User,
  ChevronLeft,
  ChevronRight,
  Plus,
  Bell,
  Search,
  Filter
} from 'lucide-react';

const VetCalendar = () => {
  const navigate = useNavigate();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  
  const userName = localStorage.getItem('userName') || 'Vet User';
  const initials = userName.split(' ').map(n => n[0]).join('').toUpperCase();

  const daysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

  const monthNames = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const logout = () => {
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    navigate('/login');
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const prevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const renderCalendar = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const days = daysInMonth(year, month);
    const startDay = firstDayOfMonth(year, month);
    const calendarDays = [];

    // Empty slots for previous month
    for (let i = 0; i < startDay; i++) {
      calendarDays.push(<div key={`empty-${i}`} className="h-32 border-b border-r border-[#065F46] bg-[#F1F5F9]/30"></div>);
    }

    // Actual days
    for (let d = 1; d <= days; d++) {
      const isToday = new Date().toDateString() === new Date(year, month, d).toDateString();
      calendarDays.push(
        <div key={d} className={`h-32 border-b border-r border-[#065F46] p-2 hover:bg-[#D1FAE5]/10/30 transition-colors group relative cursor-pointer`}>
          <div className="flex justify-between items-start">
            <span className={`text-sm font-bold ${isToday ? 'bg-[#10B981] text-white w-7 h-7 rounded-full flex items-center justify-center' : 'text-[#64748B] group-hover:text-[#10B981]'}`}>
              {d}
            </span>
          </div>
          {/* Dummy appointments */}
          {d === 15 && (
            <div className="mt-2 p-1.5 bg-emerald-100/50 border-l-4 border-[#10B981]-active0 rounded-r-lg">
              <p className="text-[10px] font-bold text-[#10B981] truncate">Consultation - Bella</p>
            </div>
          )}
          {d === 20 && (
            <div className="mt-2 p-1.5 bg-blue-100/50 border-l-4 border-blue-500 rounded-r-lg">
              <p className="text-[10px] font-bold text-blue-700 truncate">Surgery - Max</p>
            </div>
          )}
        </div>
      );
    }

    return calendarDays;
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
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/60">VET PANEL</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-8 overflow-y-auto py-4">
          <div className="space-y-2">
            <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/30 mb-2">MAIN</p>
            <SidebarLink icon={<LayoutDashboard className="w-5 h-5" />} label="Dashboard" to="/vet-dashboard" />
            <SidebarLink icon={<CalendarIcon className="w-5 h-5" />} label="Appointments" active to="/vet/appointments" />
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
        <div className="p-6 border-t border-emerald-800/50 mt-auto space-y-4">
          <Link to="/vet/profile" className="flex items-center gap-4 bg-[#022c22] p-4 rounded-3xl transition-all border border-emerald-800/30 group">
            <div className="w-10 h-10 rounded-full bg-[#059669]/20 flex items-center justify-center flex-shrink-0 border border-emerald-500/20 shadow-sm">
              <User className="w-5 h-5 text-[#ecfdf5]" />
            </div>
            <div className="min-w-0">
               <h3 className="text-sm font-bold text-[#ecfdf5] truncate">{userName}</h3>
               <p className="text-[10px] text-[#D1FAE5]/60 font-medium">Veterinary Surgeon</p>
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
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto relative">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-8 sticky top-0 z-20 flex-shrink-0">
          <h2 className="text-lg font-bold text-[#0F172A]">Appointment Calendar</h2>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <button onClick={() => navigate('/vet/notifications')} className="p-2 rounded-xl bg-[#F1F5F9] text-[#64748B] hover:text-[#10B981] hover:bg-[#D1FAE5]/10 transition-all">
                <Bell className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        <div className="p-8 space-y-6 max-w-[1600px] mx-auto w-full relative">
           {/* Calendar Controls */}
           <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-6">
                 <h1 className="text-3xl font-black text-[#0F172A]">{monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}</h1>
                 <div className="flex items-center bg-white border border-slate-200/50 rounded-xl p-1 shadow-sm">
                    <button onClick={prevMonth} className="p-2 hover:bg-[#F1F5F9] rounded-lg text-[#64748B] transition-colors">
                       <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button onClick={() => setCurrentMonth(new Date())} className="px-4 py-2 text-xs font-bold text-[#10B981] hover:bg-[#D1FAE5]/10 rounded-lg transition-colors">
                       Today
                    </button>
                    <button onClick={nextMonth} className="p-2 hover:bg-[#F1F5F9] rounded-lg text-[#64748B] transition-colors">
                       <ChevronRight className="w-5 h-5" />
                    </button>
                 </div>
              </div>

              <div className="flex items-center gap-3">
                 <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
                    <input 
                      type="text" 
                      placeholder="Search appointments..." 
                      className="pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200/50 text-sm font-medium focus:ring-2 focus:ring-[#0D9488] transition-all outline-none"
                    />
                 </div>
                 <button className="p-2.5 rounded-xl bg-white border border-slate-200/50 text-[#64748B] hover:text-[#10B981] transition-all shadow-sm">
                    <Filter className="w-5 h-5" />
                 </button>
                 <button className="bg-[#10B981] text-white px-6 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 hover:brightness-90 transition-all shadow-lg shadow-emerald-900/20">
                    <Plus className="w-4 h-4" />
                    New Event
                 </button>
              </div>
           </div>

           {/* Calendar Grid */}
           <div className="bg-white border border-slate-200/50 rounded-[32px] shadow-sm overflow-hidden">
              {/* Day Headers */}
              <div className="grid grid-cols-7 border-b border-[#065F46] bg-[#F1F5F9]/50">
                 {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                    <div key={day} className="py-4 text-center">
                       <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#64748B]">{day}</span>
                    </div>
                 ))}
              </div>

              {/* Grid Body */}
              <div className="grid grid-cols-7">
                 {renderCalendar()}
              </div>
           </div>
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

export default VetCalendar;
