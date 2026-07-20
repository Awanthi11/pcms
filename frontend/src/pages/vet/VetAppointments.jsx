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
  Search,
  Filter,
  CheckCircle2,
  Clock,
  MoreHorizontal,
  ChevronRight,
  User,
  Loader2,
  FileText,
  Stethoscope,
  History,
  Phone,
  Save,
  AlertCircle
} from 'lucide-react';
import { db } from '../../config/firestore';
import { 
  collection, 
  onSnapshot, 
  query, 
  where, 
  orderBy, 
  limit,
  doc,
  updateDoc,
  addDoc
} from 'firebase/firestore';

const VetAppointments = () => {
  const [activeTab, setActiveTab] = useState('Today');
  const [searchQuery, setSearchQuery] = useState('');
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const currentDate = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  
  const userName = localStorage.getItem('userName') || 'Vet User';

  // State for Filters & Add Modal
  const [statusFilter, setStatusFilter] = useState('All');
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [savingWalkIn, setSavingWalkIn] = useState(false);

  const [newApp, setNewApp] = useState({
    pet: '',
    species: 'Dog',
    breed: '',
    owner: '',
    phone: '',
    time: '09:00 AM',
    date: new Date().toISOString().split('T')[0],
    reason: 'General Checkup',
    status: 'In-Waiting'
  });

  useEffect(() => {
    setLoading(true);
    const apptsRef = collection(db, 'appointments');
    const todayStr = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    
    let q;
    try {
      if (activeTab === 'Today') {
        q = query(apptsRef, where('date', '==', todayStr), orderBy('time', 'asc'));
      } else if (activeTab === 'Upcoming') {
        q = query(apptsRef, where('date', '>', todayStr), orderBy('date', 'asc'));
      } else { // History
        q = query(apptsRef, where('date', '<', todayStr), orderBy('date', 'desc'));
      }
    } catch (err) {
      console.error("Error building query:", err);
      q = query(apptsRef, limit(100));
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setAppointments(list);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching appointments:", error);
      // Fallback: load all to prevent empty screen if index is missing
      try {
        const fallbackQ = query(apptsRef, limit(100));
        onSnapshot(fallbackQ, (snapshot) => {
          const list = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }));
          setAppointments(list);
          setLoading(false);
        });
      } catch (e) {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [activeTab]);

  const logout = () => {
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    navigate('/login');
  };

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      await updateDoc(doc(db, 'appointments', id), { status: newStatus });
    } catch (error) {
      console.error("Error updating appointment:", error);
    }
  };

  const handleAddWalkIn = async (e) => {
    e.preventDefault();
    setSavingWalkIn(true);
    try {
      await addDoc(collection(db, 'appointments'), {
        ...newApp,
        createdAt: new Date().toISOString()
      });
      // Reset walk-in state
      setNewApp({
        pet: '',
        species: 'Dog',
        breed: '',
        owner: '',
        phone: '',
        time: '09:00 AM',
        date: new Date().toISOString().split('T')[0],
        reason: 'General Checkup',
        status: 'In-Waiting'
      });
      setShowAddModal(false);
    } catch (err) {
      console.error("Error adding walk-in:", err);
    } finally {
      setSavingWalkIn(false);
    }
  };

  // Perform robust client-side filtering and sorting for absolute reliability
  const displayAppointments = appointments
    .filter(app => {
      // 1. Date (Tab) Filter (adds absolute robustness if Firestore fallback is active)
      const todayStr = new Date().toISOString().split('T')[0];
      const appDate = app.date || '';
      if (activeTab === 'Today') {
        if (appDate !== todayStr) return false;
      } else if (activeTab === 'Upcoming') {
        if (appDate <= todayStr) return false;
      } else if (activeTab === 'History') {
        if (!appDate || appDate >= todayStr) return false;
      }

      // 2. Status Filter
      if (statusFilter !== 'All' && app.status !== statusFilter) return false;

      // 3. Search Query
      if (searchQuery.trim()) {
        const term = searchQuery.toLowerCase().trim();
        const petName = app.pet || '';
        const ownerName = app.owner || '';
        const breedName = app.breed || '';
        const speciesName = app.species || '';
        const reasonName = app.reason || app.service || '';
        
        return petName.toLowerCase().includes(term) || 
               ownerName.toLowerCase().includes(term) || 
               breedName.toLowerCase().includes(term) || 
               speciesName.toLowerCase().includes(term) || 
               reasonName.toLowerCase().includes(term);
      }

      return true;
    })
    .sort((a, b) => {
      // Sort logically based on the active tab
      const dateA = a.date || '';
      const dateB = b.date || '';
      const timeA = a.time || '';
      const timeB = b.time || '';

      if (activeTab === 'Today') {
        // Today: sort by time ascending
        return timeA.localeCompare(timeB);
      } else if (activeTab === 'Upcoming') {
        // Upcoming: sort by date ascending, then time ascending
        const dateCompare = dateA.localeCompare(dateB);
        return dateCompare !== 0 ? dateCompare : timeA.localeCompare(timeB);
      } else {
        // History: sort by date descending, then time descending
        const dateCompare = dateB.localeCompare(dateA);
        return dateCompare !== 0 ? dateCompare : timeB.localeCompare(timeA);
      }
    });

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
            <SidebarLink icon={<Calendar className="w-5 h-5" />} label="Appointments" active to="/vet/appointments" />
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
            className="w-full flex items-center gap-4 px-4 py-3 rounded-2xl text-[#D1FAE5]/70 hover:bg-red-500/10 hover:text-red-400 transition-all group focus:outline-none"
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
          <h2 className="text-lg font-bold text-[#0F172A]">Manage Appointments</h2>
          <div className="flex items-center gap-6">
            <span className="text-sm font-bold text-[#64748B] hidden sm:block">{currentDate}</span>
            <div className="flex items-center gap-2">
              <button onClick={() => navigate('/vet/notifications')} className="p-2 rounded-xl bg-[#F1F5F9] text-[#64748B] hover:text-[#10B981] hover:bg-[#D1FAE5]/10 transition-all focus:outline-none">
                <Bell className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        <div className="p-8 space-y-6 max-w-7xl mx-auto w-full relative flex-1 flex flex-col">
          {/* Top Section */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 flex-shrink-0">
            <div className="space-y-1">
              <h1 className="text-3xl font-extrabold text-[#0F172A] tracking-tight">Clinical Appointments</h1>
              <p className="text-[#64748B] font-medium text-base">Efficiently manage your schedule and patient flow.</p>
            </div>
            <button 
              onClick={() => setShowAddModal(true)}
              className="bg-[#10B981] text-white px-6 py-4 rounded-2xl font-bold text-sm flex items-center gap-3 hover:brightness-90 hover:scale-105 transition-all shadow-xl shadow-emerald-900/20 active:scale-95 group focus:outline-none"
            >
              <div className="bg-white/20 p-1.5 rounded-lg group-hover:rotate-90 transition-transform">
                <Plus className="w-4 h-4" />
              </div>
              Add Walk-in
            </button>
          </div>

          {/* Filters & Search */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-3xl border border-slate-200/50 shadow-sm">
            <div className="flex items-center gap-2 w-full sm:w-auto p-1 bg-[#F8FAFC] rounded-2xl">
              <button onClick={() => setActiveTab('Today')} className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all focus:outline-none ${activeTab === 'Today' ? 'bg-white text-[#10B981] shadow-sm' : 'text-[#64748B] hover:bg-[#F1F5F9]'}`}>Today</button>
              <button onClick={() => setActiveTab('Upcoming')} className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all focus:outline-none ${activeTab === 'Upcoming' ? 'bg-white text-[#10B981] shadow-sm' : 'text-[#64748B] hover:bg-[#F1F5F9]'}`}>Upcoming</button>
              <button onClick={() => setActiveTab('History')} className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all focus:outline-none ${activeTab === 'History' ? 'bg-white text-[#10B981] shadow-sm' : 'text-[#64748B] hover:bg-[#F1F5F9]'}`}>History</button>
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto relative">
              <div className="relative w-full sm:w-80 group">
                <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-[#64748B] group-focus-within:text-[#10B981] transition-colors" />
                <input 
                  type="text" 
                  placeholder="Search by pet name, owner or ID..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-2xl bg-[#F1F5F9] border-none text-sm font-medium focus:ring-2 focus:ring-[#10B981] focus:bg-white transition-all outline-none"
                />
              </div>
              <div className="relative">
                <button 
                  onClick={() => setShowFilterDropdown(!showFilterDropdown)}
                  className={`p-3 rounded-2xl transition-all focus:outline-none ${showFilterDropdown ? 'bg-[#10B981] text-white shadow-md' : 'bg-[#F1F5F9] text-[#64748B] hover:text-[#10B981] hover:bg-[#D1FAE5]/10'}`}
                >
                  <Filter className="w-5 h-5" />
                </button>
                {showFilterDropdown && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    <p className="px-4 py-1 text-[10px] font-black text-[#94A3B8] uppercase tracking-wider">Filter by Status</p>
                    {['All', 'In-Waiting', 'Checked-in', 'Completed'].map((status) => (
                      <button
                        key={status}
                        onClick={() => {
                          setStatusFilter(status);
                          setShowFilterDropdown(false);
                        }}
                        className={`w-full text-left px-4 py-2.5 text-xs font-bold transition-colors flex items-center justify-between focus:outline-none ${statusFilter === status ? 'text-[#10B981] bg-emerald-50/50' : 'text-[#475569] hover:bg-slate-50'}`}
                      >
                        <span>{status === 'All' ? 'All Statuses' : status}</span>
                        {statusFilter === status && <div className="w-1.5 h-1.5 bg-[#10B981] rounded-full" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
 
          {/* Content Area */}
          <div className="bg-white border border-slate-200/50 rounded-[32px] shadow-sm overflow-hidden flex-1 flex flex-col relative">
            {loading ? (
              <div className="flex-1 flex flex-col items-center justify-center p-12 bg-white/50 backdrop-blur-sm z-30">
                <div className="w-16 h-16 border-4 border-emerald-50 rounded-full relative overflow-hidden">
                  <div className="absolute inset-0 border-t-4 border-[#10B981] animate-spin"></div>
                </div>
                <p className="mt-4 text-sm font-bold text-[#64748B] animate-pulse">Syncing Appointments...</p>
              </div>
            ) : displayAppointments.length > 0 ? (
              <div className="overflow-x-auto flex-1 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F8FAFC] border-b border-slate-100">
                      <th className="px-8 py-5 text-[10px] font-black text-[#94A3B8] uppercase tracking-[0.1em]">Pet Details</th>
                      <th className="px-6 py-5 text-[10px] font-black text-[#94A3B8] uppercase tracking-[0.1em]">Owner Info</th>
                      <th className="px-6 py-5 text-[10px] font-black text-[#94A3B8] uppercase tracking-[0.1em]">Time Slot</th>
                      <th className="px-6 py-5 text-[10px] font-black text-[#94A3B8] uppercase tracking-[0.1em]">Reason</th>
                      <th className="px-6 py-5 text-[10px] font-black text-[#94A3B8] uppercase tracking-[0.1em]">Status</th>
                      <th className="px-8 py-5 text-[10px] font-black text-[#94A3B8] uppercase tracking-[0.1em] text-right">Consultation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {displayAppointments.map((app) => (
                      <tr key={app.id} className="hover:bg-[#F8FAFC]/80 transition-all group">
                        <td className="px-8 py-5">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-[#D1FAE5]/40 flex items-center justify-center text-[#059669] font-black text-sm border border-emerald-100/50 shadow-inner group-hover:scale-105 transition-transform">
                              {(app.pet || 'P')[0]}
                            </div>
                            <div>
                              <p className="text-sm font-black text-[#0F172A]">{app.pet}</p>
                              <p className="text-[10px] font-bold text-[#64748B] uppercase tracking-wide">{app.species || 'Canine'} • {app.breed || 'Unknown'}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <div className="space-y-1">
                            <p className="text-sm font-bold text-[#334155]">{app.owner}</p>
                            <div className="flex items-center gap-1.5 text-[10px] text-[#94A3B8] font-bold">
                              <Phone className="w-3 h-3" />
                              {app.phone || '+94 77 XXX XXXX'}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-[#10B981] flex items-center justify-center">
                              <Clock className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="text-sm font-black text-[#0F172A]">{app.time}</p>
                              <p className="text-[10px] text-[#94A3B8] font-bold uppercase">{app.date}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-5 text-sm font-bold text-[#475569]">{app.reason || app.service || 'Check-up'}</td>
                        <td className="px-6 py-5">
                          <select 
                            value={app.status || 'In-Waiting'} 
                            onChange={(e) => handleUpdateStatus(app.id, e.target.value)}
                            className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider cursor-pointer focus:outline-none border-none ${
                              app.status === 'In-Waiting' ? 'bg-amber-100 text-amber-600' : 
                              app.status === 'Checked-in' ? 'bg-blue-100 text-blue-600' : 
                              app.status === 'Completed' ? 'bg-emerald-100 text-emerald-600' :
                              'bg-slate-100 text-slate-500'
                            }`}
                          >
                            <option value="In-Waiting">In-Waiting</option>
                            <option value="Checked-in">Checked-in</option>
                            <option value="Completed">Completed</option>
                          </select>
                        </td>
                        <td className="px-8 py-5 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button 
                              onClick={() => navigate('/vet/medical-records')}
                              className="p-2.5 rounded-xl hover:bg-emerald-50 text-[#64748B] hover:text-[#10B981] transition-all group/btn focus:outline-none" 
                              title="View History"
                            >
                              <History className="w-5 h-5 group-hover/btn:-rotate-12 transition-transform" />
                            </button>
                            <button 
                              onClick={() => navigate('/vet/medical-records')}
                              className="flex items-center gap-2 bg-[#F1F5F9] text-[#475569] px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-[#10B981] hover:text-white transition-all shadow-sm active:scale-95 focus:outline-none"
                            >
                              <Stethoscope className="w-4 h-4" />
                              Start
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-12 min-h-[400px] text-center">
                <div className="w-24 h-24 bg-[#F8FAFC] rounded-[3rem] flex items-center justify-center mb-8 border border-slate-100 shadow-inner">
                  <Calendar className="w-12 h-12 text-[#94A3B8]" />
                </div>
                <h3 className="text-2xl font-black text-[#0F172A] mb-3">No Appointments Found</h3>
                <p className="text-sm font-bold text-[#64748B] max-w-md mx-auto leading-relaxed mb-10">
                  There are no records matching the filters. Try adjusting your search query or check other tabs.
                </p>
                <button 
                  onClick={() => {setActiveTab('Today'); setSearchQuery(''); setStatusFilter('All');}}
                  className="bg-[#10B981] text-white px-8 py-3.5 rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:brightness-90 transition-all shadow-lg shadow-emerald-500/20 active:scale-95 focus:outline-none"
                >
                  Reset Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Walk-in Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-[#022c22]/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
          <div className="bg-white rounded-[32px] w-full max-w-lg p-8 shadow-2xl relative border border-slate-100 flex flex-col gap-6 animate-in zoom-in-95 duration-200">
            <div className="space-y-1">
              <h3 className="text-2xl font-black text-[#0F172A] tracking-tight">Add Walk-in Patient</h3>
              <p className="text-sm font-medium text-[#64748B]">Schedule an immediate clinical checkup for a walk-in pet.</p>
            </div>

            <form onSubmit={handleAddWalkIn} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5 col-span-2 sm:col-span-1">
                  <label className="text-[10px] font-black uppercase text-[#0F172A] tracking-wider">Pet Name</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="e.g. Bella"
                    value={newApp.pet}
                    onChange={(e) => setNewApp(prev => ({ ...prev, pet: e.target.value }))}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-[#0F172A] focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none transition-all"
                  />
                </div>
                <div className="space-y-1.5 col-span-2 sm:col-span-1">
                  <label className="text-[10px] font-black uppercase text-[#0F172A] tracking-wider">Species</label>
                  <select 
                    value={newApp.species}
                    onChange={(e) => setNewApp(prev => ({ ...prev, species: e.target.value }))}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-[#0F172A] focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none transition-all"
                  >
                    <option value="Dog">Dog</option>
                    <option value="Cat">Cat</option>
                    <option value="Bird">Bird</option>
                    <option value="Rabbit">Rabbit</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5 col-span-2 sm:col-span-1">
                  <label className="text-[10px] font-black uppercase text-[#0F172A] tracking-wider">Breed</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Golden Retriever"
                    value={newApp.breed}
                    onChange={(e) => setNewApp(prev => ({ ...prev, breed: e.target.value }))}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-[#0F172A] focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none transition-all"
                  />
                </div>
                <div className="space-y-1.5 col-span-2 sm:col-span-1">
                  <label className="text-[10px] font-black uppercase text-[#0F172A] tracking-wider">Reason / Service</label>
                  <select 
                    value={newApp.reason}
                    onChange={(e) => setNewApp(prev => ({ ...prev, reason: e.target.value }))}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-[#0F172A] focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none transition-all"
                  >
                    <option value="General Checkup">General Checkup</option>
                    <option value="Vaccination">Vaccination</option>
                    <option value="Injury / Pain">Injury / Pain</option>
                    <option value="Surgery">Surgery</option>
                    <option value="Grooming">Grooming</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5 col-span-2 sm:col-span-1">
                  <label className="text-[10px] font-black uppercase text-[#0F172A] tracking-wider">Owner Name</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="e.g. John Doe"
                    value={newApp.owner}
                    onChange={(e) => setNewApp(prev => ({ ...prev, owner: e.target.value }))}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-[#0F172A] focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none transition-all"
                  />
                </div>
                <div className="space-y-1.5 col-span-2 sm:col-span-1">
                  <label className="text-[10px] font-black uppercase text-[#0F172A] tracking-wider">Owner Phone</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="e.g. +94 77 123 4567"
                    value={newApp.phone}
                    onChange={(e) => setNewApp(prev => ({ ...prev, phone: e.target.value }))}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-[#0F172A] focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5 col-span-2 sm:col-span-1">
                  <label className="text-[10px] font-black uppercase text-[#0F172A] tracking-wider">Time Slot</label>
                  <select 
                    value={newApp.time}
                    onChange={(e) => setNewApp(prev => ({ ...prev, time: e.target.value }))}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-[#0F172A] focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none transition-all"
                  >
                    <option value="09:00 AM">09:00 AM</option>
                    <option value="09:30 AM">09:30 AM</option>
                    <option value="10:00 AM">10:00 AM</option>
                    <option value="10:30 AM">10:30 AM</option>
                    <option value="11:00 AM">11:00 AM</option>
                    <option value="11:30 AM">11:30 AM</option>
                    <option value="02:00 PM">02:00 PM</option>
                    <option value="02:30 PM">02:30 PM</option>
                    <option value="03:00 PM">03:00 PM</option>
                    <option value="03:30 PM">03:30 PM</option>
                  </select>
                </div>
                <div className="space-y-1.5 col-span-2 sm:col-span-1">
                  <label className="text-[10px] font-black uppercase text-[#0F172A] tracking-wider">Date</label>
                  <input 
                    type="date" 
                    required 
                    value={newApp.date}
                    onChange={(e) => setNewApp(prev => ({ ...prev, date: e.target.value }))}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-[#0F172A] focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none transition-all"
                  />
                </div>
              </div>

              <div className="pt-6 border-t border-slate-100 flex justify-end gap-3">
                <button 
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-5 py-3 border border-slate-200 hover:bg-slate-50 text-[#64748B] font-bold rounded-xl text-sm transition-all focus:outline-none"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={savingWalkIn}
                  className="flex items-center gap-2 px-6 py-3 bg-[#10B981] hover:brightness-95 text-white font-bold rounded-xl transition-all shadow-md hover:shadow-lg text-sm disabled:opacity-75 focus:outline-none"
                >
                  {savingWalkIn ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  <span>{savingWalkIn ? 'Saving...' : 'Add Walk-in'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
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

export default VetAppointments;
