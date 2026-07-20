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
  LogOut,
  Search,
  Filter,
  CheckCircle2,
  Mail,
  Smartphone,
  Info,
  CheckCircle,
  AlertTriangle,
  Loader2
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { db } from '../../config/firestore';
import { 
  collection, 
  onSnapshot, 
  query, 
  where, 
  orderBy, 
  updateDoc, 
  doc, 
  writeBatch,
  getDocs
} from 'firebase/firestore';

const Notifications = () => {
  const navigate = useNavigate();
  const currentDate = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const ownerName = localStorage.getItem('userName') || 'Pet Owner';

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setLoading(true);
    const q = query(
      collection(db, 'notifications'), 
      where('owner', '==', ownerName),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        timeStr: doc.data().createdAt?.toDate()?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) || 'Just now',
        dateStr: doc.data().createdAt?.toDate()?.toLocaleDateString([], { month: 'short', day: 'numeric' }) || 'Today'
      }));
      setNotifications(list);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [ownerName]);

  const markAsRead = async (id) => {
    try {
      await updateDoc(doc(db, 'notifications', id), {
        status: 'read'
      });
    } catch (error) {
      console.error("Error marking as read:", error);
    }
  };

  const markAllAsRead = async () => {
    try {
      const batch = writeBatch(db);
      notifications.filter(n => n.status === 'unread').forEach(n => {
        batch.update(doc(db, 'notifications', n.id), { status: 'read' });
      });
      await batch.commit();
    } catch (error) {
      console.error("Error marking all as read:", error);
    }
  };

  const filteredNotifs = notifications.filter(n => {
    const matchesFilter = filter === 'All' ? true : n.status === filter.toLowerCase();
    const matchesSearch = n.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         n.message.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getIcon = (type) => {
    switch(type) {
      case 'success': return <CheckCircle className="w-5 h-5 text-emerald-500" />;
      case 'warning': return <AlertTriangle className="w-5 h-5 text-amber-500" />;
      default: return <Info className="w-5 h-5 text-blue-500" />;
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
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/60">VETERINARY CLINIC</p>
            </div>
          </div>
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
            <SidebarLink icon={<Bell className="w-5 h-5" />} label="Notifications" active to="/notifications" badge={notifications.filter(n => n.status === 'unread').length} />
          </div>

          <div className="space-y-2">
            <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/30 mb-2">SYSTEM</p>
            <SidebarLink icon={<Settings className="w-5 h-5" />} label="Settings" to="/settings" />
          </div>
        </nav>

        <div className="p-6 border-t border-emerald-800/50 mt-auto space-y-4">
          <button onClick={() => navigate('/login')} className="w-full flex items-center gap-4 px-4 py-3 rounded-2xl text-[#D1FAE5]/70 hover:bg-red-500/10 hover:text-red-400 transition-all group">
            <LogOut className="w-5 h-5 text-[#D1FAE5]/50 group-hover:text-red-400" />
            <span className="text-sm font-bold">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
        <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-8 sticky top-0 z-20 flex-shrink-0">
          <h2 className="text-lg font-bold text-[#0F172A]">Notifications Center</h2>
          <div className="flex items-center gap-6">
            <span className="text-sm font-bold text-[#64748B] hidden sm:block">{currentDate}</span>
          </div>
        </header>

        <div className="p-8 space-y-8 max-w-7xl mx-auto w-full relative flex-1 flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 flex-shrink-0">
            <div className="space-y-1">
              <h1 className="text-3xl font-extrabold text-[#0F172A] tracking-tight" style={{ fontFamily: "'Outfit', sans-serif" }}>Stay Informed</h1>
              <p className="text-[#64748B] font-medium text-base">Your personalized notifications and clinic alerts.</p>
            </div>
            {notifications.some(n => n.status === 'unread') && (
              <button 
                onClick={markAllAsRead}
                className="bg-white border border-slate-200 text-[#64748B] px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-[#F1F5F9] transition-all shadow-sm active:scale-95"
              >
                <CheckCircle2 className="w-4 h-4" />
                Mark all as read
              </button>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200/50 shadow-sm">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              {['All', 'Unread'].map(t => (
                <button 
                  key={t}
                  onClick={() => setFilter(t)}
                  className={`px-4 py-2 rounded-lg font-bold text-sm transition-all ${filter === t ? 'bg-[#D1FAE5]/30 text-[#10B981]' : 'text-[#64748B] hover:bg-[#F1F5F9]'}`}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
              <input 
                type="text" 
                placeholder="Search messages..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border-none text-sm font-medium focus:ring-2 focus:ring-emerald-500 transition-all outline-none"
              />
            </div>
          </div>

          <div className="space-y-4">
            {loading ? (
              <div className="flex flex-col items-center justify-center p-20 bg-white rounded-3xl border border-slate-200/50 shadow-sm">
                <Loader2 className="w-10 h-10 text-emerald-500 animate-spin mb-4" />
                <p className="text-sm font-bold text-slate-500">Loading your alerts...</p>
              </div>
            ) : filteredNotifs.length > 0 ? (
              filteredNotifs.map((notif) => (
                <div 
                  key={notif.id} 
                  onClick={() => notif.status === 'unread' && markAsRead(notif.id)}
                  className={`bg-white border p-6 rounded-[2rem] shadow-sm transition-all cursor-pointer group hover:shadow-md ${notif.status === 'unread' ? 'border-emerald-500/30 bg-emerald-50/20' : 'border-slate-100'}`}
                >
                  <div className="flex gap-5">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${notif.status === 'unread' ? 'bg-emerald-100 shadow-sm' : 'bg-slate-100'}`}>
                      {getIcon(notif.type)}
                    </div>
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <h4 className={`text-lg font-bold ${notif.status === 'unread' ? 'text-black' : 'text-slate-600'}`}>{notif.title}</h4>
                          {notif.status === 'unread' && <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>}
                        </div>
                        <span className="text-xs font-bold text-slate-400">{notif.dateStr}, {notif.timeStr}</span>
                      </div>
                      <p className="text-sm text-slate-500 font-medium leading-relaxed">{notif.message}</p>
                      
                      {/* Channel Badge - THE MOCK LOG */}
                      <div className="pt-2 flex items-center gap-2">
                        {notif.channel === 'sms' && (
                          <div className="flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-600 rounded-full border border-blue-100">
                            <Smartphone className="w-3 h-3" />
                            <span className="text-[10px] font-black uppercase tracking-wider italic">Sent via SMS</span>
                          </div>
                        )}
                        {notif.channel === 'email' && (
                          <div className="flex items-center gap-1.5 px-3 py-1 bg-purple-50 text-purple-600 rounded-full border border-purple-100">
                            <Mail className="w-3 h-3" />
                            <span className="text-[10px] font-black uppercase tracking-wider italic">Sent via Email</span>
                          </div>
                        )}
                        {notif.pet && (
                          <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-100 text-slate-600 rounded-full">
                            <PawPrint className="w-3 h-3" />
                            <span className="text-[10px] font-black uppercase tracking-wider">{notif.pet}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="bg-white border border-slate-200/50 rounded-[32px] p-16 flex flex-col items-center justify-center shadow-sm">
                <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mb-6">
                  <Bell className="w-10 h-10 text-slate-300" />
                </div>
                <h3 className="text-xl font-bold text-black mb-2">All quiet for now</h3>
                <p className="text-sm text-slate-400 font-medium">We'll notify you when your pets have updates or clinic news arrives.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const SidebarLink = ({ icon, label, active = false, badge = 0, to = "#" }) => (
  <Link to={to} className={`flex items-center justify-between px-4 py-3.5 transition-all group border-l-4 rounded-r-xl ${active ? 'bg-white/10 border-[#10B981] text-white' : 'text-[#D1FAE5]/60 border-transparent hover:bg-white/5 hover:text-white'}`}>
    <div className="flex items-center gap-4">
      <div className={`${active ? 'text-white' : 'text-[#D1FAE5]/40 group-hover:text-white'} transition-colors`}>
        {icon}
      </div>
      <span className="text-sm font-black tracking-tight">{label}</span>
    </div>
    {badge > 0 && (
      <span className="bg-rose-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full shadow-lg shadow-rose-900/20">
        {badge}
      </span>
    )}
  </Link>
);

export default Notifications;
