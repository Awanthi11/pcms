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
  BarChart3,
  ShieldCheck,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  Download,
  ChevronDown,
  Loader2,
  User
} from 'lucide-react';
import { db } from '../../config/firestore';
import { 
  collection, 
  onSnapshot, 
  query, 
  where,
  getDocs,
  orderBy
} from 'firebase/firestore';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend
} from 'recharts';

const AdminReports = () => {
  const [activeTab, setActiveTab] = useState('Revenue');
  const [timeRange, setTimeRange] = useState('This Month');
  const [loading, setLoading] = useState(true);
  const [ownersList, setOwnersList] = useState([]);
  const [billsList, setBillsList] = useState([]);
  const [appointmentsList, setAppointmentsList] = useState([]);
  const [petsList, setPetsList] = useState([]);
  const [isCalendarDropdownOpen, setIsCalendarDropdownOpen] = useState(false);

  const navigate = useNavigate();
  const currentDate = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  
  const userName = localStorage.getItem('userName') || 'Awanthi';

  useEffect(() => {
    setLoading(true);
    
    // 1. Fetch Users (Owners)
    const usersRef = collection(db, 'users');
    const ownersQuery = query(usersRef, where('role', '==', 'Pet Owner'));
    const unsubscribeUsers = onSnapshot(ownersQuery, (snapshot) => {
      const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setOwnersList(list);
    }, (error) => {
      console.error("Error fetching owners:", error);
    });

    // 2. Fetch Bills (Revenue)
    const billsRef = collection(db, 'bills');
    const unsubscribeBills = onSnapshot(billsRef, (snapshot) => {
      const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setBillsList(list);
    }, (error) => {
      console.error("Error fetching bills:", error);
    });

    // 3. Fetch Appointments (Demand)
    const apptsRef = collection(db, 'appointments');
    const unsubscribeAppts = onSnapshot(apptsRef, (snapshot) => {
      const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setAppointmentsList(list);
    }, (error) => {
      console.error("Error fetching appointments:", error);
    });

    // 4. Fetch Pets (Demographics)
    const petsRef = collection(db, 'pets');
    const unsubscribePets = onSnapshot(petsRef, (snapshot) => {
      const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setPetsList(list);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching pets:", error);
      setLoading(false);
    });

    return () => {
      unsubscribeUsers();
      unsubscribeBills();
      unsubscribeAppts();
      unsubscribePets();
    };
  }, []);

  // Compute stats reactively based on timeRange
  const stats = React.useMemo(() => {
    const now = new Date();
    const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfNextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    
    const lastMonthYear = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
    const lastMonthVal = now.getMonth() === 0 ? 11 : now.getMonth() - 1;
    const startOfLastMonth = new Date(lastMonthYear, lastMonthVal, 1);
    const startOfThisYear = new Date(now.getFullYear(), 0, 1);

    const parseDate = (val) => {
      if (!val) return null;
      if (val instanceof Date) return val;
      if (typeof val.toDate === 'function') return val.toDate();
      if (val.seconds) return new Date(val.seconds * 1000);
      const parsed = new Date(val);
      return isNaN(parsed.getTime()) ? null : parsed;
    };

    const isInRange = (dateObj) => {
      const d = parseDate(dateObj);
      if (!d) return false;

      if (timeRange === 'This Month') {
        return d >= startOfThisMonth && d < startOfNextMonth;
      }
      if (timeRange === 'Last Month') {
        return d >= startOfLastMonth && d < startOfThisMonth;
      }
      if (timeRange === 'This Year') {
        return d >= startOfThisYear;
      }
      return true; // All Time
    };

    // 1. Filter Owners
    const filteredOwners = ownersList.filter(owner => {
      const date = parseDate(owner.createdAt) || new Date();
      return isInRange(date);
    });

    // 2. Filter Bills
    let revenue = 0;
    const dailyRevenue = {};
    const filteredBills = billsList.filter(bill => {
      const date = parseDate(bill.createdAt) || new Date();
      return isInRange(date);
    });

    filteredBills.forEach(bill => {
      if (bill.status === 'Paid') {
        const amt = parseFloat(bill.amount || 0);
        revenue += amt;
        
        const date = parseDate(bill.createdAt) || new Date();
        const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        dailyRevenue[dateStr] = (dailyRevenue[dateStr] || 0) + amt;
      }
    });

    const chartData = Object.keys(dailyRevenue).map(date => ({
      name: date,
      revenue: dailyRevenue[date]
    })).sort((a, b) => new Date(a.name) - new Date(b.name));

    // 3. Filter Appointments
    const demand = { Surgery: 0, Vaccination: 0, Consultation: 0, Grooming: 0 };
    appointmentsList.forEach(appt => {
      const apptDate = appt.date ? parseDate(appt.date) : parseDate(appt.createdAt);
      const finalDate = apptDate || new Date();
      if (isInRange(finalDate)) {
        const service = appt.service;
        if (demand[service] !== undefined) {
          demand[service]++;
        }
      }
    });

    // 4. Filter Pets
    const demo = { Dogs: 0, Cats: 0, Others: 0 };
    petsList.forEach(pet => {
      const petDate = parseDate(pet.createdAt) || new Date();
      if (isInRange(petDate)) {
        const type = pet.species || pet.type || 'Dog';
        const typeLower = type.toLowerCase();
        if (typeLower === 'dog') demo.Dogs++;
        else if (typeLower === 'cat') demo.Cats++;
        else demo.Others++;
      }
    });

    return {
      totalRevenue: revenue,
      newOwners: filteredOwners.length,
      growthRate: 12.5,
      serviceDemand: demand,
      patientDemographics: demo,
      revenueData: chartData.length > 0 ? chartData : [{ name: 'No Data', revenue: 0 }]
    };
  }, [timeRange, ownersList, billsList, appointmentsList, petsList]);

  const logout = () => {
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    navigate('/login');
  };

  const totalPets = stats.patientDemographics.Dogs + stats.patientDemographics.Cats + stats.patientDemographics.Others;

  const handleDownload = () => {
    window.print();
  };

  return (
    <div className="flex min-h-screen bg-[#F1F5F9] font-sans overflow-hidden">
      {/* Sidebar - Hide on print */}
      <aside className="w-72 bg-[#064E3B] flex flex-col h-screen sticky top-0 flex-shrink-0 print:hidden">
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
            <SidebarLink icon={<LayoutDashboard className="w-5 h-5" />} label="Dashboard" to="/admin-dashboard" />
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
            <SidebarLink icon={<BarChart3 className="w-5 h-5" />} label="Reports" active to="/admin/reports" />
            <SidebarLink icon={<MessageSquare className="w-5 h-5" />} label="Feedback" to="/admin/feedback" />
          </div>

          <div className="space-y-2">
            <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/30 mb-2">SYSTEM</p>
            <SidebarLink icon={<Settings className="w-5 h-5" />} label="Settings" to="/admin/settings" />
          </div>
        </nav>

        <div className="p-6 border-t border-emerald-800/50 mt-auto space-y-4">
          <div className="flex items-center gap-4 bg-[#022c22] p-4 rounded-3xl border border-emerald-800/30 group">
            <div className="w-10 h-10 rounded-full bg-[#059669]/20 flex items-center justify-center flex-shrink-0 border border-emerald-500/20">
               <User className="w-5 h-5 text-[#ecfdf5]" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-[#ecfdf5] truncate">{userName}</h3>
              <p className="text-[10px] text-[#D1FAE5]/60 font-medium">System Administrator</p>
            </div>
          </div>
          <button onClick={logout} className="w-full flex items-center gap-4 px-4 py-3 rounded-2xl text-[#D1FAE5]/70 hover:bg-red-500/10 hover:text-red-400 transition-all group">
            <LogOut className="w-5 h-5" />
            <span className="text-sm font-bold">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto print:overflow-visible print:h-auto">
        <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-8 sticky top-0 z-20 flex-shrink-0 print:hidden">
          <h2 className="text-lg font-bold text-[#0F172A]">Analytics & Reports</h2>
          <div className="flex items-center gap-6">
            <div className="relative print:hidden">
              <button 
                onClick={() => setIsCalendarDropdownOpen(!isCalendarDropdownOpen)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${
                  isCalendarDropdownOpen 
                    ? 'bg-[#D1FAE5]/50 text-[#059669] border-emerald-200' 
                    : 'bg-slate-50 border-slate-100 text-[#475569] hover:bg-slate-100'
                }`}
              >
                <Calendar className="w-4 h-4 text-[#64748B]" />
                <span className="text-xs font-bold">{timeRange}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#94A3B8]" />
              </button>

              {isCalendarDropdownOpen && (
                <>
                  <div className="fixed inset-0 z-30 cursor-default" onClick={() => setIsCalendarDropdownOpen(false)} />
                  <div className="absolute right-0 mt-2 w-48 bg-white/95 backdrop-blur-md border border-slate-200/80 rounded-2xl shadow-xl py-2 z-40 animate-in fade-in slide-in-from-top-2 duration-200">
                    <p className="px-4 py-1.5 text-[9px] font-black text-[#64748B] uppercase tracking-wider border-b border-slate-100">Select Time Range</p>
                    {['This Month', 'Last Month', 'This Year', 'All Time'].map((range) => (
                      <button
                        key={range}
                        onClick={() => {
                          setTimeRange(range);
                          setIsCalendarDropdownOpen(false);
                        }}
                        className={`w-full text-left px-4 py-2.5 text-xs font-bold transition-all flex items-center justify-between ${
                          timeRange === range 
                            ? 'text-[#059669] bg-[#D1FAE5]/20' 
                            : 'text-[#64748B] hover:text-[#059669] hover:bg-[#D1FAE5]/10'
                        }`}
                      >
                        <span>{range}</span>
                        {timeRange === range && <div className="w-1.5 h-1.5 rounded-full bg-[#059669]" />}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
            <span className="text-sm font-bold text-[#64748B] hidden lg:block">{currentDate}</span>
            <div className="flex items-center gap-2 border-l border-slate-100 pl-6">
              <button onClick={() => navigate('/admin/notifications')} className="p-2 rounded-xl bg-[#F1F5F9] text-[#64748B] hover:text-[#059669] hover:bg-[#059669]/10 transition-all">
                <Bell className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        {/* Print Header - Only visible on print */}
        <div className="hidden print:block p-8 border-b-4 border-[#10B981] mb-8">
           <div className="flex justify-between items-center">
              <div>
                 <h1 className="text-4xl font-black text-[#0F172A] tracking-tighter">PawCare Analytics Report</h1>
                 <p className="text-sm font-bold text-[#64748B] mt-1 uppercase tracking-widest">Confidential System Performance Summary</p>
              </div>
              <div className="text-right">
                 <p className="text-sm font-bold text-[#0F172A]">Generated: {currentDate}</p>
                 <p className="text-xs font-medium text-[#64748B]">Administrator: {userName}</p>
              </div>
           </div>
        </div>

        <div className="p-8 space-y-8 max-w-7xl mx-auto w-full relative flex-1 flex flex-col print:p-0 print:max-w-none">
          {loading ? (
             <div className="flex-1 flex flex-col items-center justify-center p-12 print:hidden">
                <Loader2 className="w-12 h-12 text-[#059669] animate-spin mb-4" />
                <p className="text-lg font-bold text-[#64748B]">Calculating live analytics...</p>
             </div>
          ) : (
            <>
              {/* Top Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 print:grid-cols-3">
                <StatCard 
                  label="Total Revenue" 
                  value={`Rs. ${stats.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}`} 
                  trend="+12.5%" 
                  up={true} 
                  icon={<CreditCard className="w-6 h-6" />}
                  color="text-emerald-600"
                  bgColor="bg-emerald-50"
                />
                <StatCard 
                  label="Total Owners" 
                  value={stats.newOwners} 
                  trend="+8.2%" 
                  up={true} 
                  icon={<Users className="w-6 h-6" />}
                  color="text-blue-600"
                  bgColor="bg-blue-50"
                />
                <StatCard 
                  label="Total Patients" 
                  value={totalPets} 
                  trend="+3.1%" 
                  up={true} 
                  icon={<TrendingUp className="w-6 h-6" />}
                  color="text-indigo-600"
                  bgColor="bg-indigo-50"
                />
              </div>

              {/* Main Analytics Section */}
              <div className="flex flex-col gap-6 flex-1">
                <div className="flex items-center justify-between print:hidden">
                  <div className="flex items-center gap-2 p-1 bg-slate-100 rounded-2xl w-fit">
                    {['Revenue', 'Appointments', 'Patients'].map((tab) => (
                      <button 
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-6 py-2 rounded-xl font-bold text-sm transition-all ${
                          activeTab === tab 
                            ? 'bg-white text-[#059669] shadow-sm' 
                            : 'text-[#64748B] hover:text-[#059669]'
                        }`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>
                  <button 
                    onClick={handleDownload}
                    className="flex items-center gap-2 px-6 py-3 bg-[#10B981] text-white rounded-xl text-sm font-bold hover:brightness-95 transition-all shadow-lg shadow-emerald-900/10 active:scale-95"
                  >
                    <Download className="w-4 h-4" />
                    Download PDF Report
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 print:block print:space-y-8">
                  {/* Main Chart Card */}
                  <div className="lg:col-span-2 bg-white rounded-[32px] border border-slate-100 p-8 shadow-sm print:border-2 print:rounded-2xl">
                    <div className="flex items-center justify-between mb-8">
                      <div>
                        <h3 className="text-xl font-black text-[#0F172A] tracking-tight">{activeTab} Trend Analytics</h3>
                        <p className="text-xs font-medium text-[#64748B]">Performance breakdown for the selected period.</p>
                      </div>
                      <div className="flex items-center gap-4 print:hidden">
                        <div className="flex items-center gap-2">
                          <div className="w-2.5 h-2.5 rounded-full bg-[#10B981]"></div>
                          <span className="text-[10px] font-bold text-[#64748B] uppercase">Current</span>
                        </div>
                      </div>
                    </div>

                    {/* Real Recharts Line Chart */}
                    <div className="h-64 w-full print:h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={stats.revenueData}>
                          <defs>
                            <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
                              <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                          <XAxis 
                            dataKey="name" 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{ fontSize: 10, fontWeight: 700, fill: '#94A3B8' }}
                            dy={10}
                          />
                          <YAxis 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{ fontSize: 10, fontWeight: 700, fill: '#94A3B8' }}
                          />
                          <Tooltip 
                            contentStyle={{ 
                              borderRadius: '16px', 
                              border: 'none', 
                              boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                              fontSize: '12px',
                              fontWeight: 'bold'
                            }} 
                          />
                          <Area 
                            type="monotone" 
                            dataKey="revenue" 
                            stroke="#10B981" 
                            strokeWidth={3}
                            fillOpacity={1} 
                            fill="url(#colorRevenue)" 
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Breakdown Card */}
                  <div className="bg-white rounded-[32px] border border-slate-100 p-8 shadow-sm flex flex-col print:border-2 print:rounded-2xl print:page-break-inside-avoid">
                    <h3 className="text-lg font-black text-[#0F172A] tracking-tight mb-6">Service Demand Analysis</h3>
                    
                    <div className="space-y-6 flex-1">
                      <ServiceMetric label="Surgery" count={stats.serviceDemand.Surgery} total={totalPets} color="bg-emerald-500" />
                      <ServiceMetric label="Vaccination" count={stats.serviceDemand.Vaccination} total={totalPets} color="bg-blue-500" />
                      <ServiceMetric label="Consultation" count={stats.serviceDemand.Consultation} total={totalPets} color="bg-indigo-500" />
                      <ServiceMetric label="Grooming" count={stats.serviceDemand.Grooming} total={totalPets} color="bg-amber-500" />
                    </div>

                    <div className="mt-8 p-6 bg-slate-50 rounded-3xl border border-slate-100 print:bg-white">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-emerald-100 rounded-xl text-emerald-600 print:bg-slate-100">
                          <ArrowUpRight className="w-4 h-4" />
                        </div>
                        <span className="text-xs font-black text-[#0F172A]">Efficiency Insights</span>
                      </div>
                      <p className="text-[10px] font-medium text-[#64748B]">Based on live data, {Math.max(...Object.values(stats.serviceDemand))} appointments were handled recently across the clinic network.</p>
                    </div>
                  </div>
                </div>

                {/* Bottom Section - Pet Breakdown */}
                <div className="bg-white rounded-[32px] border border-slate-100 p-8 shadow-sm print:border-2 print:rounded-2xl print:page-break-inside-avoid">
                  <div className="flex items-center justify-between mb-8">
                    <div>
                      <h3 className="text-lg font-black text-[#0F172A] tracking-tight">Patient Demographics Summary</h3>
                      <p className="text-xs font-medium text-[#64748B]">Animal species distribution across the clinic registry.</p>
                    </div>
                  </div>
                  
                  <div className="flex flex-col md:flex-row items-center gap-12">
                    <div className="relative w-48 h-48 print:w-40 print:h-40">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={[
                              { name: 'Dogs', value: stats.patientDemographics.Dogs },
                              { name: 'Cats', value: stats.patientDemographics.Cats },
                              { name: 'Others', value: stats.patientDemographics.Others }
                            ]}
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                          >
                            <Cell fill="#10B981" />
                            <Cell fill="#3B82F6" />
                            <Cell fill="#F59E0B" />
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-2xl font-black text-[#0F172A]">{totalPets}</span>
                        <span className="text-[10px] font-bold text-[#64748B] uppercase">Total Pets</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-8 flex-1 print:grid-cols-3">
                      <DemographicInfo label="Dogs" count={stats.patientDemographics.Dogs} percentage={totalPets > 0 ? Math.round((stats.patientDemographics.Dogs / totalPets) * 100) : 0} color="bg-[#10B981]" />
                      <DemographicInfo label="Cats" count={stats.patientDemographics.Cats} percentage={totalPets > 0 ? Math.round((stats.patientDemographics.Cats / totalPets) * 100) : 0} color="bg-blue-500" />
                      <DemographicInfo label="Others" count={stats.patientDemographics.Others} percentage={totalPets > 0 ? Math.round((stats.patientDemographics.Others / totalPets) * 100) : 0} color="bg-amber-500" />
                    </div>
                  </div>
                </div>

                {/* Print Footer - Only visible on print */}
                <div className="hidden print:block mt-auto pt-8 border-t border-slate-100 text-center">
                   <p className="text-[10px] font-bold text-[#64748B] uppercase tracking-[0.2em]">Generated by PawCare Pet Care Management System © 2026</p>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
      
      {/* Global Print Styles */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          body { background: white !important; color: black !important; }
          .recharts-responsive-container { min-width: 500px !important; }
          @page { margin: 1cm; }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        }
      `}} />
    </div>
  );
};

const StatCard = ({ label, value, trend, up, icon, color, bgColor }) => (
  <div className="bg-white rounded-[32px] p-6 border border-slate-100 shadow-sm hover:shadow-md transition-all group print:border-2 print:rounded-2xl print:shadow-none">
    <div className="flex items-center justify-between mb-4">
      <div className={`p-3 ${bgColor} ${color} rounded-2xl group-hover:scale-110 transition-transform print:bg-slate-100`}>
        {icon}
      </div>
      <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black ${up ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'} print:border print:bg-white`}>
        {up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
        {trend}
      </div>
    </div>
    <p className="text-[10px] font-bold uppercase tracking-widest text-[#64748B] mb-1 ml-1">{label}</p>
    <h4 className="text-2xl font-black text-[#0F172A] tracking-tight">{value}</h4>
  </div>
);

const ServiceMetric = ({ label, count, total, color }) => {
  const percentage = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-[#0F172A]">{label} ({count})</span>
        <span className="text-xs font-black text-[#475569]">{percentage}%</span>
      </div>
      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full transition-all duration-1000`} style={{ width: `${percentage}%` }}></div>
      </div>
    </div>
  );
};

const DemographicInfo = ({ label, count, percentage, color }) => (
  <div className="space-y-1">
    <div className="flex items-center gap-2">
      <div className={`w-3 h-3 rounded-full ${color}`}></div>
      <span className="text-sm font-bold text-[#0F172A]">{label} ({percentage}%)</span>
    </div>
    <p className="text-xs text-[#64748B] font-medium ml-5">{count} active patients</p>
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

export default AdminReports;
