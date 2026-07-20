import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Calendar, 
  ClipboardList, 
  Syringe, 
  Bell, 
  Settings, 
  Plus, 
  PawPrint,
  LogOut,
  Clock,
  History,
  Stethoscope,
  ChevronRight,
  User,
  CheckCircle2,
  FileText,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip,
  PieChart,
  Pie,
  Cell 
} from 'recharts';
import { db } from '../../config/firestore';
import { 
  collection, 
  onSnapshot, 
  query, 
  where, 
  orderBy, 
  limit 
} from 'firebase/firestore';

const VetDashboard = () => {
  const navigate = useNavigate();
  const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const todayStr = new Date().toISOString().split('T')[0];
  
  const [userName, setUserName] = useState(localStorage.getItem('userName') || 'name');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    todayConsultations: 0,
    vaccinesDueWeek: 0,
    pendingRecords: 0
  });
  const [todaySchedule, setTodaySchedule] = useState([]);
  const [recentRecords, setRecentRecords] = useState([]);
  const [vaccinesDue, setVaccinesDue] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [speciesData, setSpeciesData] = useState([]);

  useEffect(() => {
    setLoading(true);
    
    // ... listeners (No changes to listener logic)
    // 1. Today's Schedule Listener
    const apptsQuery = query(
      collection(db, 'appointments'),
      where('date', '==', todayStr),
      orderBy('time', 'asc'),
      limit(10)
    );

    const unsubscribeAppts = onSnapshot(apptsQuery, (snapshot) => {
      const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setTodaySchedule(list);
      setStats(prev => ({ ...prev, todayConsultations: list.length }));
    });

    // 2. Recent Medical Records Listener
    const recordsQuery = query(
      collection(db, 'medical_records'),
      orderBy('date', 'desc'),
      limit(5)
    );

    const unsubscribeRecords = onSnapshot(recordsQuery, (snapshot) => {
      const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setRecentRecords(list);
    });

    // 3. Vaccines Due Soon (Next 7 days)
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    const nextWeekStr = nextWeek.toISOString().split('T')[0];

    const vaccQuery = query(
      collection(db, 'vaccinations'),
      where('date', '>=', todayStr),
      where('date', '<=', nextWeekStr),
      where('status', '!=', 'Completed'),
      limit(5)
    );

    const unsubscribeVacc = onSnapshot(vaccQuery, (snapshot) => {
      const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setVaccinesDue(list);
      setStats(prev => ({ ...prev, vaccinesDueWeek: list.length }));
    });

    // 4. Chart Data (Last 7 Days Trend)
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      last7Days.push(d.toISOString().split('T')[0]);
    }

    const trendQuery = query(
      collection(db, 'appointments'),
      where('date', '>=', last7Days[0]),
      where('date', '<=', todayStr)
    );

    const unsubscribeTrend = onSnapshot(trendQuery, (snapshot) => {
      const counts = {};
      last7Days.forEach(day => counts[day] = 0);
      
      snapshot.docs.forEach(doc => {
        const date = doc.data().date;
        if (counts[date] !== undefined) counts[date]++;
      });

      const formattedData = last7Days.map(day => ({
        name: new Date(day).toLocaleDateString('en-US', { weekday: 'short' }),
        consultations: counts[day]
      }));
      setChartData(formattedData);
    });

    // 5. Patients by Species Listener
    const petsQuery = query(collection(db, 'pets'), limit(100));
    const unsubscribePets = onSnapshot(petsQuery, (snapshot) => {
      const speciesCounts = {};
      snapshot.docs.forEach(doc => {
        const species = doc.data().species || 'Other';
        speciesCounts[species] = (speciesCounts[species] || 0) + 1;
      });
      const formatted = Object.keys(speciesCounts).map(key => ({
        name: key,
        value: speciesCounts[key]
      }));
      setSpeciesData(formatted);
    });

    // Artificial delay for premium feel
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1200);

    return () => {
      unsubscribeAppts();
      unsubscribeRecords();
      unsubscribeVacc();
      unsubscribeTrend();
      unsubscribePets();
      clearTimeout(timer);
    };
  }, [todayStr]);

  const COLORS = ['#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6'];

  const logout = () => {
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#F1F5F9]">
        <div className="relative">
          <div className="w-20 h-20 border-4 border-emerald-100 rounded-full"></div>
          <div className="w-20 h-20 border-4 border-[#10B981] border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>
          <PawPrint className="w-8 h-8 text-[#10B981] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
        </div>
        <div className="mt-8 text-center space-y-2">
          <h2 className="text-xl font-bold text-[#0F172A] tracking-tight">Preparing your workspace</h2>
          <p className="text-sm font-medium text-[#64748B]">Syncing your clinical data...</p>
        </div>
      </div>
    );
  }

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
            <SidebarLink icon={<LayoutDashboard className="w-5 h-5" />} label="Dashboard" active to="/vet-dashboard" />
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
            <div className="w-10 h-10 rounded-full bg-[#059669]/20 flex items-center justify-center flex-shrink-0 border border-emerald-500/20 shadow-sm group-hover:scale-110 transition-transform">
              <User className="w-5 h-5 text-[#ecfdf5]" />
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
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto relative">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-8 sticky top-0 z-20 flex-shrink-0">
          <h2 className="text-lg font-bold text-[#0F172A]">Clinical Intelligence Dashboard</h2>
          <div className="flex items-center gap-6">
            <span className="text-sm font-bold text-[#64748B] hidden sm:block">{today}</span>
            <div className="flex items-center gap-2">
              <button onClick={() => navigate('/vet/notifications')} className="p-2 rounded-xl bg-[#F1F5F9] text-[#64748B] hover:text-[#059669] hover:bg-[#D1FAE5]/10 transition-all">
                <Bell className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        <div className="p-8 space-y-6 max-w-7xl mx-auto w-full relative">
          {/* Welcome Section */}
          <div className="bg-white border border-slate-200/50 p-8 rounded-[32px] shadow-sm relative overflow-hidden group">
            <div className="relative z-10 space-y-2">
              <h1 className="text-3xl font-extrabold text-[#0F172A] tracking-tight">Clinical Insights, {userName.split(' ')[0]}</h1>
              <p className="text-[#64748B] font-medium text-base">Real-time status of your consultations and patient vaccination cycles.</p>
            </div>
            <div className="absolute top-[-20px] right-[-20px] opacity-[0.03] group-hover:scale-110 transition-transform duration-700">
              <PawPrint className="w-64 h-64 text-[#064E3B]" />
            </div>
          </div>

          {/* Stat Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StatCard label="Today's consultations" value={stats.todayConsultations} icon={<Stethoscope className="w-6 h-6" />} />
            <StatCard label="Vaccines due this week" value={stats.vaccinesDueWeek} icon={<Syringe className="w-6 h-6" />} />
            <StatCard label="Recent Records" value={recentRecords.length} icon={<ClipboardList className="w-6 h-6" />} />
          </div>

          {/* Analytics Grids */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Trend Chart */}
            <div className="lg:col-span-2 bg-white border border-slate-200/50 p-8 rounded-[32px] shadow-sm">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="text-lg font-bold text-[#0F172A]">Consultations Trend</h3>
                  <p className="text-sm text-[#64748B] font-medium">Weekly patient visits</p>
                </div>
                <div className="text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full">Last 7 Days</div>
              </div>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorConsults" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10B981" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94A3B8', fontSize: 12, fontWeight: 600}} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#94A3B8', fontSize: 12, fontWeight: 600}} />
                    <Tooltip contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
                    <Area type="monotone" dataKey="consultations" stroke="#10B981" strokeWidth={4} fillOpacity={1} fill="url(#colorConsults)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Species Distribution */}
            <div className="bg-white border border-slate-200/50 p-8 rounded-[32px] shadow-sm">
              <div className="mb-8">
                <h3 className="text-lg font-bold text-[#0F172A]">Patient Mix</h3>
                <p className="text-sm text-[#64748B] font-medium">Distribution by species</p>
              </div>
              <div className="h-[300px] w-full flex items-center justify-center">
                {speciesData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={speciesData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {speciesData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-center space-y-2">
                    <PawPrint className="w-12 h-12 text-slate-200 mx-auto" />
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">No data</p>
                  </div>
                )}
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                {speciesData.map((entry, index) => (
                  <div key={entry.name} className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{backgroundColor: COLORS[index % COLORS.length]}}></div>
                    <span className="text-[10px] font-bold text-[#64748B] uppercase">{entry.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Today's Schedule Table */}
          <div className="bg-white rounded-[24px] p-8 border border-slate-200/50 shadow-sm min-h-[400px] flex flex-col">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-lg font-bold text-[#0F172A]">Today's Schedule</h3>
              <Link to="/vet/appointments" className="text-[#10B981] text-sm font-bold flex items-center gap-1 hover:underline">
                View Full List <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
            
            <div className="overflow-x-auto flex-1">
              {todaySchedule.length > 0 ? (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100">
                      <th className="px-4 py-3 text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest">Time</th>
                      <th className="px-4 py-3 text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest">Pet / Owner</th>
                      <th className="px-4 py-3 text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest">Service</th>
                      <th className="px-4 py-3 text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest">Status</th>
                      <th className="px-4 py-3 text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {todaySchedule.map((app) => (
                      <tr key={app.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-4 py-4 text-sm font-bold text-[#0F172A]">{app.time}</td>
                        <td className="px-4 py-4">
                          <div className="text-sm font-bold text-[#0F172A]">{app.pet}</div>
                          <div className="text-[10px] text-[#64748B] font-medium">{app.owner}</div>
                        </td>
                        <td className="px-4 py-4 text-sm font-medium text-[#475569]">{app.service}</td>
                        <td className="px-4 py-4">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${app.status === 'Confirmed' ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
                            {app.status}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-right">
                          <button onClick={() => navigate('/vet/appointments')} className="text-[10px] font-black text-[#10B981] hover:underline uppercase tracking-widest">Open</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-center space-y-4 py-12">
                  <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center">
                    <Calendar className="w-8 h-8 text-slate-300" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-[#0F172A]">No appointments today</h4>
                    <p className="text-sm text-[#64748B] max-w-xs mx-auto">Your schedule for today is currently clear. You can relax or catch up on paperwork!</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 pb-10">
            {/* Vaccines Due Soon */}
            <div className="bg-white rounded-[24px] p-8 border border-slate-200/50 shadow-sm flex flex-col min-h-[260px]">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center">
                  <Bell className="w-5 h-5 text-[#10B981]" />
                </div>
                <h3 className="text-base font-bold text-[#0F172A]">Vaccines due soon</h3>
              </div>
              
              {vaccinesDue.length > 0 ? (
                <div className="space-y-4">
                  {vaccinesDue.map(vacc => (
                    <div key={vacc.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 group">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center"><Syringe className="w-5 h-5" /></div>
                        <div>
                          <h4 className="text-sm font-bold text-[#0F172A]">{vacc.petName}</h4>
                          <p className="text-[10px] text-[#64748B] font-medium">{vacc.vaccineName} - Due {vacc.date}</p>
                        </div>
                      </div>
                      <button onClick={() => navigate('/vet/vaccinations')} className="p-2 bg-white rounded-lg opacity-0 group-hover:opacity-100 transition-all text-[#10B981] shadow-sm"><ChevronRight className="w-4 h-4" /></button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-[#10B981]/20" />
                  <p className="text-sm font-medium text-[#64748B]">Your upcoming vaccine list is clear.</p>
                </div>
              )}
            </div>

            {/* Recent Medical Records */}
            <div className="bg-white rounded-[24px] p-8 border border-slate-200/50 shadow-sm flex flex-col min-h-[260px]">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center">
                  <History className="w-5 h-5 text-[#10B981]" />
                </div>
                <h3 className="text-base font-bold text-[#0F172A]">Recent medical records</h3>
              </div>
              
              {recentRecords.length > 0 ? (
                <div className="space-y-4">
                  {recentRecords.map(record => (
                    <div key={record.id} onClick={() => navigate('/vet/medical-records')} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:border-emerald-200 transition-colors cursor-pointer group">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-emerald-100 text-[#10B981] font-bold flex items-center justify-center text-xs">
                          {record.petName?.[0]}
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-[#0F172A]">{record.petName}</h4>
                          <p className="text-[10px] text-[#64748B] font-medium">{record.diagnosis || 'Checkup'} - {record.date}</p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#94A3B8] group-hover:text-[#10B981] transition-colors" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center space-y-3">
                  <AlertCircle className="w-10 h-10 text-slate-300/20" />
                  <p className="text-sm font-medium text-[#64748B]">No medical records found.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* FAB */}
        <button 
          onClick={() => navigate('/vet/medical-records')}
          className="fixed bottom-8 right-8 w-16 h-16 bg-[#10B981] text-white rounded-2xl shadow-2xl shadow-emerald-900/20 flex items-center justify-center hover:bg-[#059669] transition-all hover:scale-110 active:scale-95 group z-50 border-4 border-white"
        >
          <Plus className="w-8 h-8 group-hover:rotate-90 transition-transform duration-300" />
        </button>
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

const StatCard = ({ label, value, icon }) => (
  <div className="bg-white rounded-[24px] p-6 border border-slate-200/50 shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group cursor-pointer active:scale-95">
    <div className="flex justify-between items-start">
      <div className="space-y-1">
        <p className="text-[10px] font-bold uppercase tracking-widest text-[#64748B]">{label}</p>
        <h4 className="text-2xl font-black text-[#0F172A]">{value}</h4>
      </div>
      <div className="p-4 bg-emerald-50 text-[#10B981] rounded-2xl group-hover:bg-[#10B981] group-hover:text-white transition-all duration-300 shadow-sm">
        {icon}
      </div>
    </div>
  </div>
);

export default VetDashboard;

