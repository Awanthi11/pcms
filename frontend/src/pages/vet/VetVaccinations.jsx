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
  ShieldCheck,
  User,
  Loader2,
  Eye,
  FileText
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
  addDoc,
  deleteDoc,
  serverTimestamp
} from 'firebase/firestore';

const VetVaccinations = () => {
  const [activeTab, setActiveTab] = useState('Upcoming');
  const [searchQuery, setSearchQuery] = useState('');
  const [vaccinations, setVaccinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const currentDate = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  
  const userName = localStorage.getItem('userName') || 'name';

  // Filters & Modal States
  const [vaccineFilter, setVaccineFilter] = useState('All');
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [activeActionDropdown, setActiveActionDropdown] = useState(null);
  
  const [newVacc, setNewVacc] = useState({
    petName: '',
    vaccineName: 'Rabies',
    date: new Date().toISOString().split('T')[0],
    nextDue: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 1 year from now
    status: 'Scheduled'
  });

  // Real-time synchronization with bulletproof index fallback
  useEffect(() => {
    setLoading(true);
    const vaccRef = collection(db, 'vaccinations');
    
    // Extremely simple, reliable query that never triggers missing index errors
    const q = query(vaccRef, limit(200));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setVaccinations(list);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching vaccinations:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Perform robust client-side filtering and sorting for maximum responsiveness
  const todayStr = new Date().toISOString().split('T')[0];
  const displayVaccinations = vaccinations
    .filter(vacc => {
      const vaccDate = vacc.date || '';
      const vaccStatus = vacc.status || 'Scheduled';

      // 1. Tab Specific Date & Status Filter
      if (activeTab === 'Upcoming') {
        if (vaccDate < todayStr || vaccStatus === 'Completed') return false;
      } else if (activeTab === 'Overdue') {
        if (vaccDate >= todayStr || vaccStatus === 'Completed') return false;
      } else if (activeTab === 'Completed') {
        if (vaccStatus !== 'Completed') return false;
      }

      // 2. Vaccine Dropdown Filter
      if (vaccineFilter !== 'All' && vacc.vaccineName !== vaccineFilter) {
        return false;
      }

      // 3. Search query
      if (searchQuery.trim()) {
        const term = searchQuery.toLowerCase().trim();
        const petName = vacc.petName || '';
        const vaccineName = vacc.vaccineName || '';
        return petName.toLowerCase().includes(term) || vaccineName.toLowerCase().includes(term);
      }

      return true;
    })
    .sort((a, b) => {
      const dateA = a.date || '';
      const dateB = b.date || '';
      // Upcoming: sort ascending (closest date first)
      // Overdue & Completed: sort descending (most recent date first)
      if (activeTab === 'Upcoming') {
        return dateA.localeCompare(dateB);
      } else {
        return dateB.localeCompare(dateA);
      }
    });

  const logout = () => {
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    navigate('/login');
  };

  const handleMarkAsCompleted = async (id) => {
    try {
      await updateDoc(doc(db, 'vaccinations', id), { status: 'Completed' });
    } catch (error) {
      console.error("Error updating vaccination:", error);
    }
  };

  const handleCreateVaccination = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await addDoc(collection(db, 'vaccinations'), {
        ...newVacc,
        createdAt: serverTimestamp()
      });
      setShowModal(false);
      setNewVacc({
        petName: '',
        vaccineName: 'Rabies',
        date: new Date().toISOString().split('T')[0],
        nextDue: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: 'Scheduled'
      });
    } catch (error) {
      console.error("Error creating vaccination:", error);
      alert("Failed to create vaccination record.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div 
      onClick={() => {
        setShowFilterDropdown(false);
        setActiveActionDropdown(null);
      }}
      className="flex min-h-screen bg-[#F1F5F9] font-sans overflow-hidden"
    >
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
            <SidebarLink icon={<Calendar className="w-5 h-5" />} label="Appointments" to="/vet/appointments" />
          </div>

          <div className="space-y-2">
            <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/30 mb-2">PATIENTS</p>
            <SidebarLink icon={<ClipboardList className="w-5 h-5" />} label="Medical Records" to="/vet/medical-records" />
            <SidebarLink icon={<Syringe className="w-5 h-5" />} label="Vaccinations" active to="/vet/vaccinations" />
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
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-8 sticky top-0 z-20 flex-shrink-0">
          <h2 className="text-lg font-bold text-[#0F172A]">Vaccinations</h2>
          <div className="flex items-center gap-6">
            <span className="text-sm font-bold text-[#64748B] hidden sm:block">{currentDate}</span>
            <div className="flex items-center gap-2">
              <button onClick={() => navigate('/vet/notifications')} className="p-2 rounded-xl bg-[#F1F5F9] text-[#64748B] hover:text-[#10B981] hover:bg-[#D1FAE5]/10 transition-all">
                <Bell className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        <div className="p-8 space-y-6 max-w-7xl mx-auto w-full relative flex-1 flex flex-col">
          {/* Top Section */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 flex-shrink-0">
            <div className="space-y-1">
              <h1 className={`text-3xl font-extrabold tracking-tight ${activeTab === 'Overdue' ? 'text-rose-600' : 'text-[#0F172A]'}`}>Vaccinations</h1>
              <p className="text-[#64748B] font-medium text-base">Track and manage immunization schedules for all patients.</p>
            </div>
            <button 
              onClick={() => setShowModal(true)}
              className="bg-[#10B981] text-white px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2 hover:brightness-90 transition-all shadow-lg shadow-emerald-900/20 active:scale-95"
            >
              <Plus className="w-4 h-4" />
              Record Vaccine
            </button>
          </div>

          {/* Filters & Search */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-3xl border border-slate-200/50 shadow-sm">
            <div className="flex items-center gap-2 w-full sm:w-auto p-1 bg-[#F8FAFC] rounded-2xl">
              <button onClick={() => setActiveTab('Upcoming')} className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all focus:outline-none ${activeTab === 'Upcoming' ? 'bg-white text-[#10B981] shadow-sm' : 'text-[#64748B] hover:bg-[#F1F5F9]'}`}>Upcoming</button>
              <button onClick={() => setActiveTab('Completed')} className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all focus:outline-none ${activeTab === 'Completed' ? 'bg-white text-[#10B981] shadow-sm' : 'text-[#64748B] hover:bg-[#F1F5F9]'}`}>Completed</button>
              <button onClick={() => setActiveTab('Overdue')} className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all focus:outline-none ${activeTab === 'Overdue' ? 'bg-white text-rose-600 shadow-sm' : 'text-[#64748B] hover:bg-[#F1F5F9]'}`}>Overdue</button>
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto relative">
              <div className="relative w-full sm:w-64 group">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B] group-focus-within:text-[#10B981] transition-colors" />
                <input 
                  type="text" 
                  placeholder="Search pet..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#F1F5F9] border-none text-sm font-medium focus:ring-2 focus:ring-[#10B981] focus:bg-white transition-all outline-none"
                />
              </div>
              <div className="relative">
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowFilterDropdown(!showFilterDropdown);
                    setActiveActionDropdown(null);
                  }}
                  className={`relative p-2 rounded-xl transition-all focus:outline-none ${showFilterDropdown || vaccineFilter !== 'All' ? 'bg-[#10B981] text-white shadow-md' : 'bg-[#F1F5F9] text-[#64748B] hover:text-[#10B981] hover:bg-[#D1FAE5]/10'}`}
                >
                  <Filter className="w-5 h-5" />
                  {vaccineFilter !== 'All' && (
                    <span className="absolute -top-1 -right-1 block h-2.5 w-2.5 rounded-full ring-2 ring-white bg-[#10B981]" />
                  )}
                </button>
                {showFilterDropdown && (
                  <div 
                    onClick={(e) => e.stopPropagation()}
                    className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150 text-slate-800"
                  >
                    <p className="px-4 py-1 text-[10px] font-black text-[#94A3B8] uppercase tracking-wider">Vaccine Type</p>
                    {['All', 'Rabies', 'DHPP', 'FVRCP', 'Leukemia', 'Parvovirus', 'Bordetella'].map((vaccName) => (
                      <button
                        key={vaccName}
                        onClick={() => {
                          setVaccineFilter(vaccName);
                          setShowFilterDropdown(false);
                        }}
                        className={`w-full text-left px-4 py-2.5 text-xs font-bold transition-colors flex items-center justify-between focus:outline-none ${vaccineFilter === vaccName ? 'text-[#10B981] bg-emerald-50/50' : 'text-[#475569] hover:bg-slate-50'}`}
                      >
                        <span>{vaccName === 'All' ? 'All Vaccines' : vaccName}</span>
                        {vaccineFilter === vaccName && <div className="w-1.5 h-1.5 bg-[#10B981] rounded-full" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Content Area */}
          <div className="bg-white border border-slate-200/50 rounded-[24px] shadow-sm overflow-hidden flex-1 flex flex-col">
            {loading ? (
              <div className="flex-1 flex flex-col items-center justify-center p-12">
                <Loader2 className="w-12 h-12 text-[#10B981] animate-spin mb-4" />
                <p className="text-lg font-bold text-[#64748B]">Loading vaccinations...</p>
              </div>
            ) : displayVaccinations.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F1F5F9] border-b border-slate-200/50">
                      <th className="px-6 py-4 text-xs font-bold text-[#64748B] uppercase tracking-wider">Patient</th>
                      <th className="px-6 py-4 text-xs font-bold text-[#64748B] uppercase tracking-wider">Vaccine Name</th>
                      <th className="px-6 py-4 text-xs font-bold text-[#64748B] uppercase tracking-wider">Date</th>
                      <th className="px-6 py-4 text-xs font-bold text-[#64748B] uppercase tracking-wider">Next Due</th>
                      <th className="px-6 py-4 text-xs font-bold text-[#64748B] uppercase tracking-wider">Status</th>
                      <th className="px-6 py-4 text-xs font-bold text-[#64748B] uppercase tracking-wider text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {displayVaccinations.map((vacc) => (
                      <tr key={vacc.id} className="hover:bg-[#F1F5F9]/50 transition-colors group">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-[#D1FAE5]/30 flex items-center justify-center text-[#10B981] font-bold text-xs border border-emerald-100">
                              {vacc.petName?.[0]}
                            </div>
                            <p className="text-sm font-bold text-[#0F172A]">{vacc.petName}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm font-bold text-slate-700">{vacc.vaccineName}</td>
                        <td className="px-6 py-4 text-sm font-medium text-[#64748B]">{vacc.date}</td>
                        <td className="px-6 py-4 text-sm font-medium text-[#64748B]">{vacc.nextDue || 'N/A'}</td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-[10px] font-bold ${
                            vacc.status === 'Completed' ? 'bg-emerald-50 text-emerald-600' : 
                            activeTab === 'Overdue' ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-600'
                          }`}>
                            {vacc.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-1">
                            {vacc.status !== 'Completed' && (
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleMarkAsCompleted(vacc.id);
                                }}
                                className="p-2 hover:bg-emerald-50 text-emerald-600 transition-all animate-pulse" title="Mark Completed">
                                <CheckCircle2 className="w-5 h-5" />
                              </button>
                            )}
                            <div className="relative">
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveActionDropdown(activeActionDropdown === vacc.id ? null : vacc.id);
                                  setShowFilterDropdown(false);
                                }}
                                className="p-2 rounded-lg hover:bg-white hover:shadow-sm text-[#64748B] hover:text-[#10B981] transition-all"
                              >
                                <MoreHorizontal className="w-5 h-5" />
                              </button>
                              {activeActionDropdown === vacc.id && (
                                <div className="absolute right-0 mt-2 w-36 bg-white rounded-2xl shadow-xl border border-slate-100 py-1.5 z-30 animate-in fade-in slide-in-from-top-1 duration-100 text-slate-800 text-left">
                                  <button
                                    onClick={async (e) => {
                                      e.stopPropagation();
                                      if (confirm(`Are you sure you want to delete the vaccination record for ${vacc.petName}?`)) {
                                        try {
                                          await deleteDoc(doc(db, 'vaccinations', vacc.id));
                                          setActiveActionDropdown(null);
                                        } catch (error) {
                                          console.error("Error deleting vaccination:", error);
                                        }
                                      }
                                    }}
                                    className="w-full text-left px-4 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 transition-colors focus:outline-none"
                                  >
                                    Delete Record
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-12 min-h-[400px]">
                <div className="w-20 h-20 bg-[#F1F5F9] rounded-[2rem] flex items-center justify-center mb-6 border border-slate-200/50">
                  <ShieldCheck className="w-10 h-10 text-[#64748B]" />
                </div>
                <h3 className="text-xl font-bold text-[#0F172A] mb-2">No vaccinations found</h3>
                <p className="text-sm font-medium text-[#64748B] text-center max-w-md mb-8">No results matching your filters.</p>
                <button 
                  onClick={() => {
                    setActiveTab('Upcoming');
                    setSearchQuery('');
                    setVaccineFilter('All');
                  }}
                  className="bg-[#10B981] text-white px-8 py-3.5 rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:brightness-90 transition-all shadow-lg shadow-emerald-500/20 active:scale-95 focus:outline-none"
                >
                  Clear Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Record Vaccine Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-[#022c22]/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
          <div className="bg-white rounded-[32px] w-full max-w-lg p-8 shadow-2xl relative border border-slate-100 flex flex-col gap-6 animate-in zoom-in-95 duration-200 text-slate-800">
            <div className="space-y-1">
              <h3 className="text-2xl font-black text-[#0F172A] tracking-tight">Record Vaccination</h3>
              <p className="text-sm font-medium text-[#64748B]">Add a scheduled or completed vaccine immunization record.</p>
            </div>

            <form onSubmit={handleCreateVaccination} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5 col-span-2">
                  <label className="text-[10px] font-black uppercase text-[#0F172A] tracking-wider">Pet Name</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="e.g. Max"
                    value={newVacc.petName}
                    onChange={(e) => setNewVacc(prev => ({ ...prev, petName: e.target.value }))}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-[#0F172A] focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5 col-span-2 sm:col-span-1">
                  <label className="text-[10px] font-black uppercase text-[#0F172A] tracking-wider">Vaccine Name</label>
                  <select 
                    value={newVacc.vaccineName}
                    onChange={(e) => setNewVacc(prev => ({ ...prev, vaccineName: e.target.value }))}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-[#0F172A] focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none transition-all"
                  >
                    <option value="Rabies">Rabies</option>
                    <option value="DHPP">DHPP (Parvovirus/Distemper)</option>
                    <option value="FVRCP">FVRCP (Feline Distemper)</option>
                    <option value="Leukemia">Feline Leukemia</option>
                    <option value="Parvovirus">Parvovirus Only</option>
                    <option value="Bordetella">Bordetella (Kennel Cough)</option>
                  </select>
                </div>
                <div className="space-y-1.5 col-span-2 sm:col-span-1">
                  <label className="text-[10px] font-black uppercase text-[#0F172A] tracking-wider">Immunization Status</label>
                  <select 
                    value={newVacc.status}
                    onChange={(e) => setNewVacc(prev => ({ ...prev, status: e.target.value }))}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-[#0F172A] focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none transition-all"
                  >
                    <option value="Scheduled">Scheduled</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5 col-span-2 sm:col-span-1">
                  <label className="text-[10px] font-black uppercase text-[#0F172A] tracking-wider">Date Administered</label>
                  <input 
                    type="date" 
                    required 
                    value={newVacc.date}
                    onChange={(e) => setNewVacc(prev => ({ ...prev, date: e.target.value }))}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-[#0F172A] focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none transition-all"
                  />
                </div>
                <div className="space-y-1.5 col-span-2 sm:col-span-1">
                  <label className="text-[10px] font-black uppercase text-[#0F172A] tracking-wider">Next Due Date</label>
                  <input 
                    type="date" 
                    required 
                    value={newVacc.nextDue}
                    onChange={(e) => setNewVacc(prev => ({ ...prev, nextDue: e.target.value }))}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-[#0F172A] focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none transition-all"
                  />
                </div>
              </div>

              <div className="pt-6 border-t border-slate-100 flex justify-end gap-3">
                <button 
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-5 py-3 border border-slate-200 hover:bg-slate-50 text-[#64748B] font-bold rounded-xl text-sm transition-all focus:outline-none"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={submitting}
                  className="flex items-center gap-2 px-6 py-3 bg-[#10B981] hover:brightness-95 text-white font-bold rounded-xl transition-all shadow-md hover:shadow-lg text-sm disabled:opacity-75 focus:outline-none"
                >
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
                  <span>{submitting ? 'Saving...' : 'Record'}</span>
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

export default VetVaccinations;
