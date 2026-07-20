import React, { useEffect, useState } from 'react';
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
  Clock,
  MoreHorizontal,
  User,
  TrendingUp,
  Star,
  CheckCircle2,
  BarChart3,
  ShieldCheck,
  Activity,
  AlertTriangle,
  Loader2,
  DollarSign
} from 'lucide-react';
import { db } from '../../config/firestore';
import { 
  collection, 
  onSnapshot, 
  query, 
  where, 
  orderBy, 
  limit 
} from 'firebase/firestore';

const AdminDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalPets: 0,
    activeAppointments: 0,
    monthlyRevenue: 0,
    avgRating: 0
  });
  const [doctors, setDoctors] = useState([]);
  const [recentAppts, setRecentAppts] = useState([]);
  const [recentPayments, setRecentPayments] = useState([]);
  const [pendingApprovals, setPendingApprovals] = useState([]);

  const navigate = useNavigate();
  const currentDate = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  
  const userName = localStorage.getItem('userName') || 'Awanthi';

  useEffect(() => {
    setLoading(true);

    // 1. Total Pets
    const petsUnsubscribe = onSnapshot(collection(db, 'pets'), (snapshot) => {
      setStats(prev => ({ ...prev, totalPets: snapshot.size }));
    }, (error) => {
      console.error("Error fetching pets count:", error);
    });

    // 2. Active Appointments
    const apptsQuery = query(collection(db, 'appointments'), where('status', 'in', ['Pending', 'Confirmed']));
    const apptsUnsubscribe = onSnapshot(apptsQuery, (snapshot) => {
      setStats(prev => ({ ...prev, activeAppointments: snapshot.size }));
      const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setRecentAppts(list.slice(0, 3));
    }, (error) => {
      console.error("Error fetching active appointments:", error);
    });

    // 3. Monthly Revenue
    const billsUnsubscribe = onSnapshot(collection(db, 'bills'), (snapshot) => {
      let revenue = 0;
      snapshot.docs.forEach(doc => {
        const data = doc.data();
        if (data.status === 'Paid') revenue += parseFloat(data.amount || 0);
      });
      setStats(prev => ({ ...prev, monthlyRevenue: revenue }));
      
      const payments = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .filter(b => b.status === 'Paid')
        .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      setRecentPayments(payments.slice(0, 3));
    }, (error) => {
      console.error("Error fetching bills:", error);
    });

    // 4. Doctors on Duty
    const staffQuery = query(collection(db, 'staff'), where('role', '==', 'Vet'));
    const staffUnsubscribe = onSnapshot(staffQuery, (snapshot) => {
      const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setDoctors(list.slice(0, 4));
    }, (error) => {
      console.error("Error fetching doctors:", error);
    });

    // 5. Pending Approvals (Appointments & Users)
    const pendingApptsQuery = query(collection(db, 'appointments'), where('status', '==', 'Pending'));
    const pendingApptsUnsubscribe = onSnapshot(pendingApptsQuery, (snapshot) => {
       const list = snapshot.docs.map(doc => ({ 
         id: doc.id, 
         title: 'New Appointment Request', 
         desc: `${doc.data().owner} for ${doc.data().pet}`,
         type: 'appointment' 
       }));
       setPendingApprovals(list.slice(0, 3));
       setLoading(false);
    }, (error) => {
      console.error("Error fetching pending approvals:", error);
      setLoading(false);
    });

    // 6. Average Rating from Feedback
    const feedbackUnsubscribe = onSnapshot(collection(db, 'feedback'), (snapshot) => {
      if (snapshot.size > 0) {
        let total = 0;
        snapshot.docs.forEach(doc => {
          total += parseFloat(doc.data().rating || 0);
        });
        const avg = total / snapshot.size;
        setStats(prev => ({ ...prev, avgRating: avg }));
      } else {
        setStats(prev => ({ ...prev, avgRating: 0 }));
      }
    }, (error) => {
      console.error("Error fetching feedback average rating:", error);
    });

    return () => {
      petsUnsubscribe();
      apptsUnsubscribe();
      billsUnsubscribe();
      staffUnsubscribe();
      pendingApptsUnsubscribe();
      feedbackUnsubscribe();
    };
  }, []);

  const logout = () => {
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    navigate('/login');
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
          <div className="space-y-2">
            <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/30 mb-2">MAIN</p>
            <SidebarLink icon={<LayoutDashboard className="w-5 h-5" />} label="Dashboard" active to="/admin-dashboard" />
            <SidebarLink icon={<Users className="w-5 h-5" />} label="Users" to="/admin/users" />
            <SidebarLink icon={<Calendar className="w-5 h-5" />} label="Appointments" to="/admin/appointments" />
            <SidebarLink icon={<CreditCard className="w-5 h-5" />} label="Billing" to="/admin/billing" />
          </div>

          <div className="space-y-2">
            <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/30 mb-2">CLINIC</p>
            <SidebarLink icon={<PawPrint className="w-5 h-5" />} label="Pet Records" to="/admin/pet-records" />
            <SidebarLink icon={<ShieldCheck className="w-5 h-5" />} label="Doctors / Staff" to="/admin/staff" />
          </div>

          <div className="space-y-2">
            <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/30 mb-2">INSIGHTS</p>
            <SidebarLink icon={<BarChart3 className="w-5 h-5" />} label="Reports" to="/admin/reports" />
            <SidebarLink icon={<DollarSign className="w-5 h-5" />} label="Services & Pricing" to="/admin/services" />
            <SidebarLink icon={<MessageSquare className="w-5 h-5" />} label="Feedback" to="/admin/feedback" />
          </div>

          <div className="space-y-2">
            <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/30 mb-2">SYSTEM</p>
            <SidebarLink icon={<Settings className="w-5 h-5" />} label="Settings" to="/admin/settings" />
          </div>
        </nav>

        <div className="p-6 border-t border-emerald-800/50 mt-auto space-y-4">
          <Link to="/admin/profile" className="flex items-center gap-4 bg-[#022c22] p-4 rounded-3xl transition-all border border-emerald-800/30 group">
            <div className="w-10 h-10 rounded-full bg-[#059669]/20 flex items-center justify-center flex-shrink-0 border border-emerald-500/20">
              <User className="w-5 h-5 text-[#ecfdf5]" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-[#ecfdf5] truncate">{userName}</h3>
              <p className="text-[10px] text-[#D1FAE5]/60 font-medium">System Administrator</p>
            </div>
          </Link>
          <button onClick={logout} className="w-full flex items-center gap-4 px-4 py-3 rounded-2xl text-[#D1FAE5]/70 hover:bg-red-500/10 hover:text-red-400 transition-all group">
            <LogOut className="w-5 h-5 text-[#D1FAE5]/50 group-hover:text-red-400" />
            <span className="text-sm font-bold">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
        <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-8 sticky top-0 z-20 flex-shrink-0">
          <h2 className="text-lg font-bold text-[#0F172A]">Admin Overview</h2>
          <div className="flex items-center gap-6">
            <div className="hidden md:flex items-center gap-3">
              <button onClick={() => navigate('/admin/users')} className="flex items-center gap-2 px-3 py-1.5 bg-[#059669]/10 text-[#059669] rounded-lg text-xs font-bold hover:bg-[#059669] hover:text-white transition-all">
                <Plus className="w-3.5 h-3.5" />
                <span>New User</span>
              </button>
              <button onClick={() => navigate('/admin/billing')} className="flex items-center gap-2 px-3 py-1.5 bg-[#059669]/10 text-[#059669] rounded-lg text-xs font-bold hover:bg-[#059669] hover:text-white transition-all">
                <Plus className="w-3.5 h-3.5" />
                <span>Invoice</span>
              </button>
            </div>
            <span className="text-sm font-bold text-[#64748B] hidden lg:block">{currentDate}</span>
            <div className="flex items-center gap-2 border-l border-slate-100 pl-6">
              <button onClick={() => navigate('/admin/notifications')} className="p-2 rounded-xl bg-[#F1F5F9] text-[#64748B] hover:text-[#059669] hover:bg-[#D1FAE5]/10 transition-all">
                <Bell className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        <div className="p-8 space-y-6 max-w-7xl mx-auto w-full relative flex-1 flex flex-col">
          {loading ? (
             <div className="flex-1 flex flex-col items-center justify-center p-12">
               <Loader2 className="w-12 h-12 text-[#059669] animate-spin mb-4" />
               <p className="text-lg font-bold text-[#64748B]">Syncing dashboard data...</p>
             </div>
          ) : (
            <>
              <div className="space-y-1 flex-shrink-0">
                <h1 className="text-3xl font-extrabold text-black tracking-tight">Welcome back, Admin</h1>
                <p className="text-[#64748B] font-medium text-base">System-wide summary of clinic operations and revenue for today.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 flex-shrink-0">
                <StatCard label="Total pets" value={stats.totalPets} subtext="Registered in system" icon={<PawPrint className="w-6 h-6" />} />
                <StatCard label="Active appointments" value={stats.activeAppointments} subtext="Scheduled for today" icon={<Calendar className="w-6 h-6" />} />
                <StatCard label="Total Revenue" value={`Rs. ${stats.monthlyRevenue.toLocaleString()}`} subtext="Total paid bills" icon={<TrendingUp className="w-6 h-6" />} />
                <StatCard label="Average rating" value={stats.avgRating === 0 ? 'N/A' : `${stats.avgRating.toFixed(1)} / 5.0`} subtext="From pet owners" icon={<Star className="w-6 h-6 text-amber-400 fill-amber-400" />} />
              </div>

              <div className="bg-white border border-slate-200/50 rounded-[32px] p-8 shadow-sm flex-shrink-0">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-3">
                    <div className="bg-[#10B981]/10 p-2.5 rounded-2xl text-[#059669]">
                      <Activity className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-[#0F172A] tracking-tight">Doctors on Duty</h3>
                      <p className="text-[10px] font-bold text-[#64748B] uppercase tracking-widest mt-0.5">Real-time status & workload</p>
                    </div>
                  </div>
                  <button onClick={() => navigate('/admin/staff')} className="px-4 py-2 bg-slate-50 text-[#64748B] hover:text-[#059669] hover:bg-emerald-50 rounded-xl text-xs font-bold transition-all border border-slate-100 flex items-center gap-2 group">
                    <span>Manage Staff</span>
                    <MoreHorizontal className="w-4 h-4 group-hover:rotate-90 transition-transform" />
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {doctors.length > 0 ? doctors.map((doc, index) => (
                    <DoctorStatusCard 
                      key={doc.id}
                      name={doc.name} 
                      role={doc.specialization} 
                      status={doc.status} 
                      appts={index + 2} 
                      statusColor={doc.status === 'Active' ? 'bg-emerald-500' : 'bg-amber-500'} 
                      bgColor={doc.status === 'Active' ? 'bg-emerald-50' : 'bg-amber-50'} 
                      iconColor={doc.status === 'Active' ? 'text-emerald-600' : 'text-amber-600'}
                    />
                  )) : (
                    <p className="text-xs font-bold text-slate-400 col-span-full py-4 text-center">No doctors listed in staff records.</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 flex-1 min-h-0 pb-4">
                <div className="xl:col-span-2 bg-white border border-slate-200/50 rounded-[32px] p-8 flex flex-col h-full shadow-sm min-h-[300px]">
                  <div className="flex items-center justify-between mb-8">
                    <h3 className="text-lg font-bold text-[#0F172A]">Recent appointments</h3>
                    <button onClick={() => navigate('/admin/appointments')} className="text-[#059669] text-sm font-bold hover:underline transition-all">View All</button>
                  </div>
                  <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                    <div className="space-y-4">
                      {recentAppts.length > 0 ? recentAppts.map(app => (
                        <AppointmentItem 
                          key={app.id}
                          petName={app.pet} 
                          breed={app.service} 
                          owner={app.owner} 
                          time={app.time} 
                          service={app.service} 
                          status={app.status}
                        />
                      )) : (
                        <div className="text-center py-12 opacity-50">
                          <Calendar className="w-12 h-12 mx-auto mb-2 text-slate-300" />
                          <p className="text-xs font-bold">No recent appointments found</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-6 h-full">
                  <div className="bg-white border border-slate-200/50 rounded-[28px] p-8 flex flex-col flex-1 shadow-sm min-h-[220px]">
                    <h3 className="text-base font-bold text-[#0F172A] mb-6">Recent payments</h3>
                    <div className="flex-1 space-y-4">
                      {recentPayments.length > 0 ? recentPayments.map(pay => (
                        <PaymentItem key={pay.id} amount={`Rs. ${pay.amount}`} owner={pay.owner} time="Paid recently" />
                      )) : (
                        <p className="text-xs font-bold text-slate-400 text-center py-8">No recent payments recorded.</p>
                      )}
                      <div className="pt-2 text-center">
                        <button onClick={() => navigate('/admin/billing')} className="text-[10px] font-bold text-[#059669] uppercase tracking-widest hover:underline">View All Records</button>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white border border-slate-200/50 rounded-[28px] p-8 flex flex-col flex-1 shadow-sm min-h-[220px]">
                    <h3 className="text-base font-bold text-[#0F172A] mb-6">Pending approvals</h3>
                    <div className="flex-1 space-y-3">
                      {pendingApprovals.length > 0 ? pendingApprovals.map((appr, idx) => (
                        <ApprovalItem 
                          key={idx}
                          title={appr.title} 
                          desc={appr.desc} 
                          type={appr.type}
                        />
                      )) : (
                        <div className="flex flex-col items-center justify-center h-full opacity-40">
                           <CheckCircle2 className="w-8 h-8 mb-2" />
                           <p className="text-[10px] font-bold">ALL CAUGHT UP</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ label, value, subtext, icon }) => (
  <div className="bg-white border border-slate-200/50 rounded-[32px] p-8 flex flex-col shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden group">
    <div className="flex justify-between items-start mb-6">
      <div className="space-y-1">
        <p className="text-[10px] font-bold uppercase tracking-widest text-[#64748B]">{label}</p>
        <h4 className="text-2xl font-black text-[#0F172A]">{value}</h4>
      </div>
      <div className="p-4 bg-[#10B981]/10 text-[#059669] rounded-[22px] group-hover:bg-[#059669] group-hover:text-white transition-all duration-500 shadow-sm">
        {React.cloneElement(icon, { className: `${icon.props.className || ''} transition-colors duration-500` })}
      </div>
    </div>
    <div className="flex items-center gap-2">
      <div className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse"></div>
      <p className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">{subtext}</p>
    </div>
  </div>
);

const DoctorStatusCard = ({ name, role, status, appts, conflicts = 0, statusColor, bgColor, iconColor }) => (
  <div className="bg-slate-50/50 p-6 rounded-[28px] border border-slate-100 flex flex-col gap-4 hover:bg-white hover:shadow-lg hover:border-transparent transition-all duration-300 group">
    <div className="flex items-center gap-4">
      <div className={`w-12 h-12 rounded-2xl ${bgColor} flex items-center justify-center ${iconColor} transition-all group-hover:scale-110`}>
        <User className="w-6 h-6" />
      </div>
      <div className="min-w-0">
        <h4 className="font-bold text-[#0F172A] truncate text-sm">{name}</h4>
        <p className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">{role}</p>
      </div>
    </div>
    
    <div className="space-y-3 pt-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${statusColor} ${status === 'Active' ? 'animate-pulse' : ''}`}></div>
          <span className={`text-[11px] font-bold ${status === 'Busy' ? 'text-amber-600' : status === 'Active' ? 'text-emerald-600' : 'text-slate-500'}`}>{status}</span>
        </div>
        <div className="flex items-center gap-1.5 text-[#64748B]">
          <Clock className="w-3.5 h-3.5" />
          <span className="text-[11px] font-bold">{appts} Appts</span>
        </div>
      </div>
    </div>
  </div>
);

const AppointmentItem = ({ petName, breed, owner, time, service, status }) => (
  <div className="flex items-center justify-between p-4 bg-slate-50/50 rounded-2xl border border-slate-100 hover:bg-white hover:shadow-md transition-all group">
    <div className="flex items-center gap-4">
      <div className="w-12 h-12 rounded-xl bg-white border border-slate-100 flex items-center justify-center shadow-sm group-hover:bg-emerald-50 transition-colors">
        <PawPrint className="w-6 h-6 text-[#059669]" />
      </div>
      <div>
        <h4 className="text-sm font-bold text-[#0F172A]">{petName} <span className="text-[10px] font-medium text-[#64748B]">({breed})</span></h4>
        <p className="text-xs text-[#64748B] font-medium">Owner: {owner} • <span className="text-[#059669] font-bold">{service}</span></p>
      </div>
    </div>
    <div className="text-right">
      <div className="flex items-center gap-1.5 text-[#0F172A] mb-1 justify-end">
        <Clock className="w-3.5 h-3.5" />
        <span className="text-xs font-bold">{time}</span>
      </div>
      <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${status === 'Confirmed' ? 'bg-emerald-100 text-emerald-600' : status === 'Pending' ? 'bg-amber-100 text-amber-600' : 'bg-blue-100 text-blue-600'}`}>
        {status}
      </span>
    </div>
  </div>
);

const PaymentItem = ({ amount, owner, time }) => (
  <div className="flex items-center justify-between py-3 border-b border-slate-50 last:border-0 group">
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-[#059669] group-hover:bg-[#059669] group-hover:text-white transition-all">
        <CreditCard className="w-5 h-5" />
      </div>
      <div>
        <p className="text-xs font-bold text-[#0F172A]">{owner}</p>
        <p className="text-[10px] text-[#64748B] font-medium">{time}</p>
      </div>
    </div>
    <span className="text-sm font-black text-[#0F172A]">{amount}</span>
  </div>
);

const ApprovalItem = ({ title, desc, type }) => (
  <div className="p-4 bg-emerald-50/40 rounded-2xl border border-emerald-100/50 hover:bg-emerald-50 transition-all flex items-start gap-4 group">
    <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center text-[#059669] shadow-sm flex-shrink-0 group-hover:scale-110 transition-transform">
      {type === 'appointment' ? <Calendar className="w-4 h-4" /> : <Users className="w-4 h-4" />}
    </div>
    <div className="min-w-0 flex-1">
      <h5 className="text-xs font-bold text-[#064E3B]">{title}</h5>
      <p className="text-[10px] text-[#059669] font-medium truncate mt-0.5">{desc}</p>
    </div>
    <button className="p-1.5 bg-[#059669] text-white rounded-lg opacity-0 group-hover:opacity-100 transition-all active:scale-90">
      <Plus className="w-3 h-3" />
    </button>
  </div>
);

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

export default AdminDashboard;
