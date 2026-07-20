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
  AlertCircle,
  Loader2
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { db } from '../../config/firestore';
import { collection, onSnapshot, query, where, orderBy, addDoc, serverTimestamp } from 'firebase/firestore';

const Reminders = () => {
  const navigate = useNavigate();
  const currentDate = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const [showAddModal, setShowAddModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [reminders, setReminders] = useState([]);
  const [pets, setPets] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('All'); // 'All', 'Upcoming', 'Overdue'
  const [submitting, setSubmitting] = useState(false);
  const ownerName = localStorage.getItem('userName') || 'Ann Fernando';

  const [newReminder, setNewReminder] = useState({
    petName: '',
    type: 'Vaccination',
    title: '',
    date: ''
  });

  const logout = () => {
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    navigate('/login');
  };

  useEffect(() => {
    setLoading(true);
    const remindersQuery = query(
      collection(db, 'reminders'), 
      where('owner', '==', ownerName),
      orderBy('date', 'asc')
    );
    const unsubscribeReminders = onSnapshot(remindersQuery, (snapshot) => {
      const list = snapshot.docs.map(doc => {
        const data = doc.data();
        // Calculate status dynamically based on date
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const remDate = new Date(data.date);
        const status = remDate < today ? 'Overdue' : 'Upcoming';
        return { id: doc.id, ...data, status };
      });
      setReminders(list);
      setLoading(false);
    }, (error) => {
      console.error("Error loading reminders:", error);
      setLoading(false);
    });
    return () => unsubscribeReminders();
  }, [ownerName]);

  useEffect(() => {
    const petsQuery = query(collection(db, 'pets'), where('owner', '==', ownerName));
    const unsubscribePets = onSnapshot(petsQuery, (snapshot) => {
      const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setPets(list);
      if (list.length > 0) {
        setNewReminder(prev => ({ ...prev, petName: list[0].name }));
      }
    });
    return () => unsubscribePets();
  }, [ownerName]);

  const handleAddReminder = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await addDoc(collection(db, 'reminders'), {
        ...newReminder,
        owner: ownerName,
        createdAt: serverTimestamp()
      });
      setShowAddModal(false);
      setNewReminder({
        petName: pets.length > 0 ? pets[0].name : '',
        type: 'Vaccination',
        title: '',
        date: ''
      });
    } catch (error) {
      console.error("Error adding reminder:", error);
      alert("Failed to add reminder. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const filteredReminders = reminders.filter(rem => {
    const matchesSearch = rem.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      rem.petName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rem.type.toLowerCase().includes(searchQuery.toLowerCase());
      
    const matchesFilter = activeFilter === 'All' || 
      rem.status.toLowerCase() === activeFilter.toLowerCase();
      
    return matchesSearch && matchesFilter;
  });
  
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
            <SidebarLink icon={<Clock className="w-5 h-5" />} label="Reminders" badge={reminders.length} badgeColor="bg-emerald-100 text-[#059669]" to="/reminders" active />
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
            <SidebarLink icon={<Settings className="w-5 h-5" />} label="Settings" to="/settings" />
          </div>
        </nav>

        <div className="p-6 border-t border-emerald-800/50 mt-auto space-y-4">
          <Link to="/profile" className="flex items-center gap-4 bg-[#022c22] p-4 rounded-3xl transition-all border border-emerald-800/30 group">
            <div className="w-10 h-10 rounded-full bg-[#059669]/20 flex items-center justify-center flex-shrink-0 border border-emerald-500/20">
              <span className="text-sm font-bold text-[#ecfdf5]">{ownerName.substring(0, 2).toUpperCase()}</span>
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-[#ecfdf5] truncate">{ownerName}</h3>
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
        <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-8 sticky top-0 z-20 flex-shrink-0">
          <h2 className="text-lg font-bold text-[#0F172A]">Reminders</h2>
          <div className="flex items-center gap-6">
            <span className="text-sm font-bold text-[#64748B] hidden sm:block">{currentDate}</span>
            <div className="flex items-center gap-2">
              <button onClick={() => navigate('/notifications')} className="p-2 rounded-xl bg-[#F1F5F9] text-[#64748B] hover:text-[#10B981] hover:bg-[#D1FAE5]/10 transition-all">
                <Bell className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        <div className="p-8 space-y-8 max-w-7xl mx-auto w-full relative flex-1 flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 flex-shrink-0">
            <div className="space-y-1">
              <h1 className="text-3xl font-extrabold text-[#0F172A] tracking-tight" style={{ fontFamily: "'Outfit', sans-serif" }}>Reminders</h1>
              <p className="text-[#64748B] font-medium text-base">Keep track of your pet's vaccinations, medications, and upcoming checkups.</p>
            </div>
            <button 
              onClick={() => setShowAddModal(true)}
              className="bg-[#10B981] text-white px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2 hover:brightness-90 transition-all shadow-lg shadow-emerald-900/20 active:scale-95 animate-in fade-in duration-300"
            >
              <Plus className="w-4 h-4" />
              Add Reminder
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200/50 shadow-sm flex-shrink-0">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              {['All', 'Upcoming', 'Overdue'].map((filter) => (
                <button
                  key={filter}
                  onClick={() => setActiveFilter(filter)}
                  className={`px-4 py-2 rounded-lg font-bold text-sm transition-all ${activeFilter === filter ? 'bg-[#D1FAE5]/30 text-[#10B981]' : 'text-[#64748B] hover:bg-[#F1F5F9]'}`}
                >
                  {filter}
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search reminders..." 
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border-none text-sm font-medium focus:ring-2 focus:ring-emerald-500 transition-all outline-none"
              />
            </div>
          </div>

          {/* Reminders List */}
          {loading ? (
             <div className="flex-1 flex flex-col items-center justify-center p-12">
               <Loader2 className="w-12 h-12 text-[#10B981] animate-spin mb-4" />
               <p className="text-lg font-bold text-[#64748B]">Loading reminders...</p>
             </div>
          ) : filteredReminders.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in duration-300">
              {filteredReminders.map((rem) => (
                <div key={rem.id} className={`bg-white border ${rem.status === 'Overdue' ? 'border-rose-200 shadow-rose-100' : 'border-slate-200/50 shadow-slate-100'} rounded-[32px] p-6 shadow-xl transition-all hover:scale-[1.02] relative overflow-hidden group`}>
                  {rem.status === 'Overdue' && (
                    <div className="absolute top-0 right-0 bg-rose-500 text-white px-4 py-1 rounded-bl-2xl text-[10px] font-black uppercase tracking-widest animate-in fade-in duration-300">
                      Overdue
                    </div>
                  )}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className={`p-3 rounded-2xl ${rem.status === 'Overdue' ? 'bg-rose-50 text-rose-500' : 'bg-emerald-50 text-emerald-500'}`}>
                        <Clock className="w-6 h-6" />
                      </div>
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{rem.type}</span>
                    </div>
                    
                    <div>
                      <h3 className="text-xl font-black text-[#0F172A]">{rem.title}</h3>
                      <p className="text-sm font-bold text-emerald-600">{rem.petName}</p>
                    </div>

                    <div className="flex items-center gap-2 text-slate-500">
                      <Calendar className="w-4 h-4" />
                      <span className="text-sm font-bold">{rem.date}</span>
                    </div>

                    <div className="pt-4 flex items-center gap-2">
                      {rem.status === 'Overdue' ? (
                        <div className="flex items-center gap-2 text-rose-600 bg-rose-50 px-3 py-1.5 rounded-xl w-full">
                          <AlertCircle className="w-4 h-4" />
                          <span className="text-[10px] font-black uppercase tracking-tight">Needs immediate attention</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-xl w-full">
                          <CheckCircle2 className="w-4 h-4" />
                          <span className="text-[10px] font-black uppercase tracking-tight">Scheduled</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* Empty State */
            <div className="bg-white border border-slate-200/50 rounded-[32px] p-12 flex flex-col items-center justify-center flex-1 shadow-sm min-h-[350px] animate-in fade-in duration-300">
               <div className="w-20 h-20 bg-[#D1FAE5]/30 rounded-[2rem] flex items-center justify-center mb-6">
                  <Clock className="w-10 h-10 text-[#10B981]" />
               </div>
               <h3 className="text-xl font-bold text-[#0F172A] mb-2">
                 {searchQuery || activeFilter !== 'All' ? 'No reminders found' : 'No reminders scheduled'}
               </h3>
               <p className="text-sm font-medium text-[#64748B] text-center max-w-md mb-8">
                 {searchQuery || activeFilter !== 'All' 
                   ? "We couldn't find any reminders matching your current search or filter criteria." 
                   : "Keep track of your pet's health by scheduling alerts for vaccinations, medications, and clinical checkups."}
               </p>
               {!(searchQuery || activeFilter !== 'All') && (
                 <button 
                   onClick={() => setShowAddModal(true)}
                   className="bg-[#10B981] text-white px-8 py-3 rounded-xl font-bold text-sm flex items-center gap-2 hover:brightness-90 transition-all shadow-lg shadow-emerald-900/20 active:scale-95"
                 >
                    <Plus className="w-4 h-4" />
                    Add Reminder
                 </button>
               )}
            </div>
          )}

        </div>
      </div>

      {/* Add Reminder Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#0F172A]/40 backdrop-blur-sm" onClick={() => !submitting && setShowAddModal(false)}></div>
          <div className="bg-white w-full max-w-lg rounded-[32px] shadow-2xl relative z-10 overflow-hidden animate-in fade-in zoom-in duration-300">
            <div className="p-8 border-b border-slate-100 flex items-center justify-between">
               <div>
                  <h3 className="text-2xl font-black text-[#0F172A]">Add Reminder</h3>
                  <p className="text-xs font-bold text-[#64748B] uppercase tracking-widest mt-1">Set a new alert for your pet</p>
               </div>
               <button onClick={() => !submitting && setShowAddModal(false)} className="p-2 rounded-xl hover:bg-slate-100 transition-colors">
                  <Plus className="w-6 h-6 text-[#64748B] rotate-45" />
               </button>
            </div>
            
            <form onSubmit={handleAddReminder} className="p-8 space-y-6">
               <div className="grid grid-cols-1 gap-4">
                  <div className="space-y-2">
                     <label className="text-[10px] font-black text-[#64748B] uppercase tracking-widest px-1">Pet Name</label>
                     {pets.length > 0 ? (
                       <select 
                          className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none text-sm font-bold focus:ring-2 focus:ring-emerald-500 transition-all outline-none"
                          value={newReminder.petName}
                          onChange={(e) => setNewReminder({...newReminder, petName: e.target.value})}
                       >
                          {pets.map(pet => (
                            <option key={pet.id} value={pet.name}>{pet.name}</option>
                          ))}
                       </select>
                     ) : (
                       <div className="text-xs font-bold text-rose-500 bg-rose-50 p-3 rounded-xl border border-rose-100">
                         No pets registered. Please register a pet first.
                       </div>
                     )}
                  </div>

                  <div className="space-y-2">
                     <label className="text-[10px] font-black text-[#64748B] uppercase tracking-widest px-1">Reminder Category</label>
                     <select 
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none text-sm font-bold focus:ring-2 focus:ring-emerald-500 transition-all outline-none"
                        value={newReminder.type}
                        onChange={(e) => setNewReminder({...newReminder, type: e.target.value})}
                     >
                        <option>Vaccination</option>
                        <option>Medication</option>
                        <option>Checkup</option>
                        <option>Surgery</option>
                     </select>
                  </div>

                  <div className="space-y-2">
                     <label className="text-[10px] font-black text-[#64748B] uppercase tracking-widest px-1">Reminder Title</label>
                     <input 
                        required
                        type="text" 
                        value={newReminder.title}
                        onChange={(e) => setNewReminder({...newReminder, title: e.target.value})}
                        placeholder="e.g. Parvovirus Booster" 
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none text-sm font-bold focus:ring-2 focus:ring-emerald-500 transition-all outline-none"
                     />
                  </div>

                  <div className="space-y-2">
                     <label className="text-[10px] font-black text-[#64748B] uppercase tracking-widest px-1">Date</label>
                     <input 
                        required
                        type="date" 
                        value={newReminder.date}
                        onChange={(e) => setNewReminder({...newReminder, date: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none text-sm font-bold focus:ring-2 focus:ring-emerald-500 transition-all outline-none"
                     />
                  </div>
               </div>

               <button 
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-black text-sm hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-900/20 flex items-center justify-center gap-2 disabled:opacity-50"
               >
                  {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Create Reminder'}
               </button>
            </form>
          </div>
        </div>
      )}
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

export default Reminders;
