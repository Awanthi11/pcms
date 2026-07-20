import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Calendar, 
  ClipboardList, 
  CreditCard, 
  MessageSquare, 
  Bell, 
  Clock, 
  Settings, 
  Plus, 
  PawPrint,
  PartyPopper,
  MoreHorizontal,
  LogOut,
  User,
  Loader2
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { db } from '../../config/firestore';
import { collection, onSnapshot, query, where, orderBy, limit } from 'firebase/firestore';

const Dashboard = () => {
  const navigate = useNavigate();
  const currentDate = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  
  const logout = () => {
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    navigate('/login');
  };
  const [loading, setLoading] = useState(true);
  const [pets, setPets] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [bills, setBills] = useState([]);
  const [notificationsCount, setNotificationsCount] = useState(0);
  const [remindersCount, setRemindersCount] = useState(0);
  const [isSpeedDialOpen, setIsSpeedDialOpen] = useState(false);

  const speedDialActions = [
    {
      label: 'Add New Pet',
      icon: <PawPrint className="w-5 h-5" />,
      onClick: () => navigate('/pet-records'),
      color: 'bg-emerald-500 hover:bg-emerald-600'
    },
    {
      label: 'Book Appointment',
      icon: <Calendar className="w-5 h-5" />,
      onClick: () => navigate('/appointments'),
      color: 'bg-teal-500 hover:bg-teal-600'
    },
    {
      label: 'Send Feedback',
      icon: <MessageSquare className="w-5 h-5" />,
      onClick: () => navigate('/feedback'),
      color: 'bg-sky-500 hover:bg-sky-600'
    }
  ];
  
  // Current user's name for filtering (assuming stored in localStorage)
  const ownerName = localStorage.getItem('userName') || 'Pet Owner';

  useEffect(() => {
    setLoading(true);

    // 1. Listen for User's Pets
    const petsQuery = query(collection(db, 'pets'), where('owner', '==', ownerName));
    const unsubscribePets = onSnapshot(petsQuery, 
      (snapshot) => {
        const petsList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setPets(petsList);
      },
      (error) => {
        console.error("Pets Listener Error:", error);
      }
    );

    // 2. Listen for User's Appointments
    const apptsQuery = query(
      collection(db, 'appointments'), 
      where('owner', '==', ownerName)
    );
    const unsubscribeAppts = onSnapshot(apptsQuery, 
      (snapshot) => {
        const allAppts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        // Filter in JS to avoid index requirement for now
        const filtered = allAppts.filter(app => ['Pending', 'Confirmed'].includes(app.status));
        setAppointments(filtered);
      },
      (error) => {
        console.error("Appointments Listener Error:", error);
      }
    );

    // 3. Listen for User's Bills (Pending Payments)
    const billsQuery = query(
      collection(db, 'bills'), 
      where('owner', '==', ownerName)
    );
    const unsubscribeBills = onSnapshot(billsQuery, 
      (snapshot) => {
        const allBills = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        // Filter in JS to avoid index requirement for now
        const pending = allBills.filter(bill => bill.status === 'Pending');
        setBills(pending);
        setLoading(false);
      },
      (error) => {
        console.error("Bills Listener Error:", error);
        setLoading(false);
      }
    );

    // 4. Listen for Notifications (Unread)
    const notifQuery = query(collection(db, 'notifications'), where('owner', '==', ownerName), where('status', '==', 'unread'));
    const unsubscribeNotif = onSnapshot(notifQuery, (snapshot) => {
      setNotificationsCount(snapshot.size);
    });

    // 5. Listen for Reminders
    const remindersQuery = query(collection(db, 'reminders'), where('owner', '==', ownerName));
    const unsubscribeReminders = onSnapshot(remindersQuery, (snapshot) => {
      setRemindersCount(snapshot.size);
    });

    return () => {
      unsubscribePets();
      unsubscribeAppts();
      unsubscribeBills();
      unsubscribeNotif();
      unsubscribeReminders();
    };
  }, [ownerName]);

  const totalPendingAmount = bills.reduce((sum, bill) => sum + parseFloat(bill.amount || 0), 0);

  const appointmentActions = [
    {
      label: 'Book New',
      icon: <Plus className="w-3.5 h-3.5 text-[#059669]" />,
      onClick: () => navigate('/appointments')
    },
    {
      label: 'View History',
      icon: <Calendar className="w-3.5 h-3.5 text-[#64748B]" />,
      onClick: () => navigate('/appointments')
    },
    {
      label: 'Refresh Data',
      icon: <Loader2 className="w-3.5 h-3.5 text-[#64748B]" />,
      onClick: () => {
        setLoading(true);
        setTimeout(() => setLoading(false), 500);
      }
    }
  ];

  const paymentActions = [
    {
      label: 'Pay Outstanding',
      icon: <CreditCard className="w-3.5 h-3.5 text-rose-500" />,
      onClick: () => navigate('/payments')
    },
    {
      label: 'View Statements',
      icon: <Clock className="w-3.5 h-3.5 text-[#64748B]" />,
      onClick: () => navigate('/payments')
    }
  ];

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
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/60">VETERINARY CLINIC</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-8 overflow-y-auto py-4">
          <div className="space-y-2">
            <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/30 mb-2">MAIN</p>
            <SidebarLink icon={<LayoutDashboard className="w-5 h-5" />} label="Dashboard" to="/dashboard" active />
          </div>

          <div className="space-y-2">
            <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/30 mb-2">PET CARE</p>
            <SidebarLink icon={<ClipboardList className="w-5 h-5" />} label="Pet Records" to="/pet-records" />
            <SidebarLink icon={<Clock className="w-5 h-5" />} label="Reminders" badge={remindersCount} badgeColor="bg-emerald-100 text-[#059669]" to="/reminders" />
          </div>

          <div className="space-y-2">
            <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/30 mb-2">SERVICES</p>
            <SidebarLink icon={<Calendar className="w-5 h-5" />} label="My Appointments" to="/appointments" />
            <SidebarLink icon={<CreditCard className="w-5 h-5" />} label="Payments" to="/payments" />
          </div>

          <div className="space-y-2">
            <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/30 mb-2">CONNECT</p>
            <SidebarLink icon={<MessageSquare className="w-5 h-5" />} label="Feedback" to="/feedback" />
            <SidebarLink icon={<Bell className="w-5 h-5" />} label="Notifications" badge={notificationsCount} to="/notifications" />
          </div>

          <div className="space-y-2">
            <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/30 mb-2">SYSTEM</p>
            <SidebarLink icon={<Settings className="w-5 h-5" />} label="Settings" to="/settings" />
          </div>
        </nav>

        {/* User Profile & Logout */}
        <div className="p-6 border-t border-emerald-800/50 mt-auto space-y-4">
          <Link to="/profile" className="flex items-center gap-4 bg-[#022c22] p-4 rounded-3xl transition-all border border-emerald-800/30 group">
            <div className="w-10 h-10 rounded-full bg-[#059669]/20 flex items-center justify-center flex-shrink-0 border border-emerald-500/20">
              <span className="text-sm font-bold text-[#ecfdf5]">PO</span>
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-[#ecfdf5] truncate">Pet Owner</h3>
            </div>
          </Link>
          <button onClick={() => navigate('/login')} className="w-full flex items-center gap-4 px-4 py-3 rounded-2xl text-[#D1FAE5]/70 hover:bg-red-500/10 hover:text-red-400 transition-all group">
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
          <h2 className="text-lg font-bold text-[#0F172A]">Dashboard</h2>
          <div className="flex items-center gap-6">
            <span className="text-sm font-bold text-[#64748B] hidden sm:block">{currentDate}</span>
            <div className="flex items-center gap-2">
              <button onClick={() => navigate('/notifications')} className="p-2 rounded-xl bg-[#F1F5F9] text-[#64748B] hover:text-[#059669] hover:bg-[#D1FAE5]/10 transition-all">
                <Bell className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        <div className="p-8 space-y-6 max-w-7xl mx-auto w-full relative flex-1 flex flex-col">
          {loading ? (
            <div className="flex-1 flex flex-col items-center justify-center">
              <Loader2 className="w-12 h-12 text-[#059669] animate-spin mb-4" />
              <p className="text-sm font-bold text-[#64748B]">Syncing your pet data...</p>
            </div>
          ) : (
            <>
              {/* Welcome Section */}
              <div className="space-y-1 flex-shrink-0">
                <h1 className="text-3xl font-extrabold text-[#0F172A] tracking-tight" style={{ fontFamily: "'Outfit', sans-serif" }}>Welcome to PawCare, {ownerName.split(' ')[0]}</h1>
                <p className="text-[#64748B] font-medium text-base">Here's what's happening with your pets today.</p>
              </div>

              {/* Welcome Banner - Only show if no pets */}
              {pets.length === 0 && (
                <div className="bg-emerald-50 border-l-[6px] border-[#059669] p-5 rounded-2xl flex items-center gap-5 animate-in fade-in slide-in-from-top-4 duration-700 flex-shrink-0 shadow-sm">
                  <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm flex-shrink-0">
                      <PartyPopper className="w-6 h-6 text-[#059669]" />
                  </div>
                  <div>
                      <h4 className="text-[#064E3B] font-bold text-base">Welcome to the family!</h4>
                      <p className="text-[#059669] text-sm font-medium opacity-80">We're excited to help you care for your pets. Start by adding your first pet to get the most out of your dashboard.</p>
                  </div>
                </div>
              )}

              {/* My Pets Section */}
              <div className="space-y-3 flex-shrink-0">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-[#0F172A]">My pets</h3>
                  <button onClick={() => navigate('/pet-records')} className="text-sm font-bold text-[#059669] hover:underline transition-all">View All</button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {pets.map((pet) => (
                    <div key={pet.id} onClick={() => navigate('/pet-records')} className="bg-white p-5 rounded-2xl border border-slate-200/50 flex items-center gap-4 hover:shadow-md transition-all cursor-pointer group shadow-sm">
                      <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center group-hover:bg-[#059669] transition-colors overflow-hidden">
                        {pet.imageUrl ? (
                          <img src={pet.imageUrl} alt={pet.name} className="w-full h-full object-cover" />
                        ) : (
                          <PawPrint className="w-7 h-7 text-[#059669] group-hover:text-white" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-bold text-[#0F172A] text-sm truncate">{pet.name}</h4>
                        <p className="text-[10px] text-[#64748B] font-bold uppercase tracking-wider">{pet.breed || pet.species}</p>
                        <div className="flex items-center gap-1.5 mt-1">
                          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                          <span className="text-[10px] font-bold text-[#059669]">Healthy</span>
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  <div 
                    onClick={() => navigate('/pet-records')}
                    className="h-[84px] border-2 border-dashed border-slate-200 rounded-2xl flex items-center justify-center gap-4 hover:border-[#059669] hover:bg-emerald-50 transition-all cursor-pointer group shadow-sm hover:shadow-md"
                  >
                    <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center group-hover:bg-[#059669] transition-colors">
                      <Plus className="w-5 h-5 text-[#64748B] group-hover:text-white" />
                    </div>
                    <div>
                      <h4 className="font-bold text-[#0F172A] text-sm">Add New Pet</h4>
                      <p className="text-[10px] text-[#64748B] font-medium mt-0.5">Create a new profile</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Activity Grid */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 flex-1 min-h-0 pb-4">
                {/* Appointments Card */}
                <DashboardCard title="Upcoming appointments" actions={appointmentActions}>
                  <div className="flex flex-col flex-1 overflow-y-auto pr-2 custom-scrollbar">
                    {appointments.length > 0 ? (
                      <div className="space-y-3">
                        {appointments.map(app => (
                          <div key={app.id} className="flex items-center justify-between p-4 bg-slate-50/50 rounded-2xl border border-slate-100 hover:bg-white transition-all group">
                             <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm text-[#059669]">
                                   <Calendar className="w-5 h-5" />
                                </div>
                                <div>
                                   <h5 className="text-sm font-bold text-[#0F172A]">{app.pet}</h5>
                                   <p className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">{app.service} • {app.date}</p>
                                </div>
                             </div>
                             <div className="text-right">
                                <p className="text-xs font-black text-[#0F172A]">{app.time}</p>
                                <span className={`text-[10px] font-black ${app.status === 'Confirmed' ? 'text-emerald-600' : 'text-amber-600'}`}>
                                   {app.status.toUpperCase()}
                                </span>
                             </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center flex-1 py-10 space-y-4 px-2 text-center">
                        <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center border border-emerald-100">
                          <Calendar className="w-7 h-7 text-[#059669]" />
                        </div>
                        <p className="text-sm font-semibold text-[#64748B] max-w-[240px]">No upcoming appointments. Schedule one today!</p>
                        <button onClick={() => navigate('/appointments')} className="bg-[#059669] text-white px-8 py-3 rounded-xl font-bold text-sm flex items-center gap-2 hover:brightness-90 transition-all shadow-lg shadow-emerald-900/10 active:scale-95">
                          <Plus className="w-4 h-4" />
                          Book Now
                        </button>
                      </div>
                    )}
                  </div>
                </DashboardCard>

                {/* Payments Card */}
                <DashboardCard title="Pending payments" actions={paymentActions}>
                  <div className="flex flex-col flex-1">
                    {bills.length > 0 ? (
                      <>
                        <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-3">
                          {bills.map(bill => (
                            <div key={bill.id} className="flex items-center justify-between p-4 bg-rose-50/30 rounded-2xl border border-rose-100 group">
                               <div className="flex items-center gap-4">
                                  <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm text-rose-500">
                                     <CreditCard className="w-5 h-5" />
                                  </div>
                                  <div>
                                     <h5 className="text-sm font-bold text-[#0F172A]">{bill.service || 'Vet Service'}</h5>
                                     <p className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">Due: {bill.dueDate || 'Soon'}</p>
                                  </div>
                               </div>
                               <p className="text-sm font-black text-rose-600">Rs. {parseFloat(bill.amount).toLocaleString()}</p>
                            </div>
                          ))}
                        </div>
                        <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                          <div className="space-y-0.5">
                            <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-widest">Total Outstanding</span>
                            <p className="text-xl font-black text-rose-500">Rs. {totalPendingAmount.toLocaleString()}</p>
                          </div>
                          <button onClick={() => navigate('/payments')} className="bg-rose-500 text-white px-6 py-2.5 rounded-xl font-bold text-xs hover:brightness-90 transition-all shadow-lg shadow-rose-900/10">
                            Pay All
                          </button>
                        </div>
                      </>
                    ) : (
                      <div className="flex flex-col items-center justify-center flex-1 py-10 space-y-4 px-2 text-center">
                        <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center border border-emerald-100">
                          <CreditCard className="w-7 h-7 text-[#059669]" />
                        </div>
                        <p className="text-sm font-semibold text-[#64748B] max-w-[240px]">No pending invoices found. You're all caught up!</p>
                        <button onClick={() => navigate('/payments')} className="bg-[#059669] text-white px-8 py-3 rounded-xl font-bold text-sm flex items-center gap-2 hover:brightness-90 transition-all shadow-lg shadow-emerald-900/10 active:scale-95">
                          <CreditCard className="w-4 h-4" />
                          View History
                        </button>
                      </div>
                    )}
                  </div>
                </DashboardCard>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Floating Speed Dial Action Button */}
      {isSpeedDialOpen && (
        <div 
          className="fixed inset-0 bg-[#0F172A]/25 backdrop-blur-[2px] z-40 transition-opacity duration-300 animate-in fade-in"
          onClick={() => setIsSpeedDialOpen(false)}
        />
      )}

      <div className="fixed bottom-6 right-6 flex flex-col items-end gap-3 z-50">
        {/* Speed Dial Menu Items */}
        {isSpeedDialOpen && (
          <div className="flex flex-col items-end gap-3 mb-2 animate-in fade-in slide-in-from-bottom-5 duration-300">
            {speedDialActions.map((action, index) => (
              <div key={index} className="flex items-center gap-3 group cursor-pointer" onClick={() => {
                action.onClick();
                setIsSpeedDialOpen(false);
              }}>
                {/* Floating Text Label */}
                <span className="bg-slate-900/95 backdrop-blur-md text-white text-xs font-bold px-3 py-1.5 rounded-xl border border-slate-700/50 shadow-xl opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap">
                  {action.label}
                </span>
                {/* Small Round Action Icon Button */}
                <button className={`w-11 h-11 ${action.color} text-white rounded-xl shadow-lg flex items-center justify-center hover:scale-110 active:scale-95 transition-all duration-300 border-2 border-white`}>
                  {action.icon}
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Main Floating Trigger Button */}
        <button 
          onClick={() => setIsSpeedDialOpen(!isSpeedDialOpen)}
          className={`w-14 h-14 bg-[#059669] text-white rounded-2xl shadow-xl shadow-emerald-900/20 flex items-center justify-center hover:bg-[#059669] transition-all hover:scale-110 active:scale-95 group border-4 border-white ${isSpeedDialOpen ? 'rotate-[135deg] bg-emerald-800' : ''} duration-[350ms]`}
        >
          <Plus className="w-6 h-6" />
        </button>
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

const DashboardCard = ({ title, children, actions = [] }) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  return (
    <div className="bg-white border border-slate-200/50 rounded-[24px] p-6 flex flex-col h-full shadow-sm min-h-[240px] hover:shadow-md transition-shadow relative">
      <div className="flex items-center justify-between mb-4 relative z-30">
        <h3 className="text-base font-bold text-[#0F172A]">{title}</h3>
        <div className="relative">
          <button 
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="text-[#64748B] hover:text-[#059669] transition-colors p-1 rounded-lg hover:bg-slate-50 relative z-40"
          >
            <MoreHorizontal className="w-5 h-5" />
          </button>

          {isDropdownOpen && actions.length > 0 && (
            <>
              {/* Overlay for clicking outside */}
              <div 
                className="fixed inset-0 z-30 cursor-default" 
                onClick={() => setIsDropdownOpen(false)}
              />
              
              {/* Dropdown Menu */}
              <div className="absolute right-0 mt-1 w-44 bg-white/95 backdrop-blur-md border border-slate-200/80 rounded-2xl shadow-xl py-2 z-40 animate-in fade-in slide-in-from-top-2 duration-200">
                {actions.map((action, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      action.onClick();
                      setIsDropdownOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 text-xs font-bold text-[#64748B] hover:text-[#059669] hover:bg-[#D1FAE5]/30 transition-all flex items-center gap-2"
                  >
                    {action.icon}
                    {action.label}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
      {children}
    </div>
  );
};

export default Dashboard;
