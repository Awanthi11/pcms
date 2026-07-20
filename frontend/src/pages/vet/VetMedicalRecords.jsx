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
  FileText,
  History,
  MoreHorizontal,
  Download,
  User,
  Loader2,
  Eye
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

const VetMedicalRecords = () => {
  const [activeTab, setActiveTab] = useState('All Records');
  const [searchQuery, setSearchQuery] = useState('');
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const currentDate = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  
  const userName = localStorage.getItem('userName') || 'name';

  // State for Filters & Interactions
  const [typeFilter, setTypeFilter] = useState('All');
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);

  const [newRecord, setNewRecord] = useState({
    petName: '',
    date: new Date().toISOString().split('T')[0],
    type: 'General', // General, Critical, Surgery, Vaccination
    diagnosis: '',
    prescription: '',
    surgeryDetails: {
      procedure: '',
      anesthesia: '',
      surgeon: userName,
      postOpCare: ''
    }
  });

  const handleCreateRecord = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { collection, addDoc, serverTimestamp } = await import('firebase/firestore');
      await addDoc(collection(db, 'medical_records'), {
        ...newRecord,
        createdAt: serverTimestamp()
      });
      setShowModal(false);
      setNewRecord({
        petName: '',
        date: new Date().toISOString().split('T')[0],
        type: 'General',
        diagnosis: '',
        prescription: '',
        surgeryDetails: { procedure: '', anesthesia: '', surgeon: userName, postOpCare: '' }
      });
    } catch (error) {
      console.error("Error creating record:", error);
      alert("Failed to create record.");
    } finally {
      setSubmitting(false);
    }
  };

  // Real-time synchronization with bulletproof index fallback
  useEffect(() => {
    setLoading(true);
    const recordsRef = collection(db, 'medical_records');
    
    // Simple, reliable query that never triggers missing composite index errors
    const q = query(recordsRef, orderBy('date', 'desc'), limit(200));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setRecords(list);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching records:", error);
      // Fallback limit query in case orderBy fails
      try {
        const fallbackQ = query(recordsRef, limit(200));
        onSnapshot(fallbackQ, (snapshot) => {
          const list = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }));
          setRecords(list);
          setLoading(false);
        });
      } catch (e) {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  // Perform robust client-side filtering and sorting for maximum responsiveness
  const displayRecords = records
    .filter(record => {
      // 1. Tab Specific Filter
      if (activeTab === 'Critical' && record.type !== 'Critical') {
        return false;
      }

      // 2. Category/Type Dropdown Filter
      if (typeFilter !== 'All' && record.type !== typeFilter) {
        return false;
      }

      // 3. Search query
      if (searchQuery.trim()) {
        const term = searchQuery.toLowerCase().trim();
        const petName = record.petName || '';
        const diagnosis = record.diagnosis || '';
        const prescription = record.prescription || '';
        const procedure = record.surgeryDetails?.procedure || '';
        
        return petName.toLowerCase().includes(term) ||
               diagnosis.toLowerCase().includes(term) ||
               prescription.toLowerCase().includes(term) ||
               procedure.toLowerCase().includes(term);
      }

      return true;
    })
    .sort((a, b) => {
      // Always guarantee date-descending order
      const dateA = a.date || '';
      const dateB = b.date || '';
      return dateB.localeCompare(dateA);
    })
    // 4. Tab Specific Limit for "Recent"
    .slice(0, activeTab === 'Recent' ? 10 : undefined);

  const logout = () => {
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen bg-[#F1F5F9] font-sans overflow-hidden text-slate-900">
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
            <SidebarLink icon={<ClipboardList className="w-5 h-5" />} label="Medical Records" active to="/vet/medical-records" />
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
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-8 sticky top-0 z-20 flex-shrink-0">
          <h2 className="text-lg font-bold text-[#0F172A]">Medical Records</h2>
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
              <h1 className="text-3xl font-extrabold text-[#0F172A] tracking-tight">Medical Records</h1>
              <p className="text-[#64748B] font-medium text-base">Comprehensive history and clinical records of all patients.</p>
            </div>
            <button 
              onClick={() => setShowModal(true)}
              className="bg-[#10B981] text-white px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2 hover:brightness-90 transition-all shadow-lg shadow-emerald-900/20 active:scale-95"
            >
              <Plus className="w-4 h-4" />
              New Record
            </button>
          </div>

          {/* Filters & Search */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-3xl border border-slate-200/50 shadow-sm">
            <div className="flex items-center gap-2 w-full sm:w-auto p-1 bg-[#F8FAFC] rounded-2xl">
              <button onClick={() => setActiveTab('All Records')} className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all focus:outline-none ${activeTab === 'All Records' ? 'bg-white text-[#10B981] shadow-sm' : 'text-[#64748B] hover:bg-[#F1F5F9]'}`}>All Records</button>
              <button onClick={() => setActiveTab('Recent')} className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all focus:outline-none ${activeTab === 'Recent' ? 'bg-white text-[#10B981] shadow-sm' : 'text-[#64748B] hover:bg-[#F1F5F9]'}`}>Recent</button>
              <button onClick={() => setActiveTab('Critical')} className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all focus:outline-none ${activeTab === 'Critical' ? 'bg-white text-[#10B981] shadow-sm' : 'text-[#64748B] hover:bg-[#F1F5F9]'}`}>Critical</button>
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
                  onClick={() => setShowFilterDropdown(!showFilterDropdown)}
                  className={`p-2 rounded-xl transition-all focus:outline-none ${showFilterDropdown ? 'bg-[#10B981] text-white shadow-md' : 'bg-[#F1F5F9] text-[#64748B] hover:text-[#10B981] hover:bg-[#D1FAE5]/10'}`}
                >
                  <Filter className="w-5 h-5" />
                </button>
                {showFilterDropdown && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150 text-slate-800">
                    <p className="px-4 py-1 text-[10px] font-black text-[#94A3B8] uppercase tracking-wider">Record Type</p>
                    {['All', 'General', 'Critical', 'Surgery', 'Vaccination'].map((type) => (
                      <button
                        key={type}
                        onClick={() => {
                          setTypeFilter(type);
                          setShowFilterDropdown(false);
                        }}
                        className={`w-full text-left px-4 py-2.5 text-xs font-bold transition-colors flex items-center justify-between focus:outline-none ${typeFilter === type ? 'text-[#10B981] bg-emerald-50/50' : 'text-[#475569] hover:bg-slate-50'}`}
                      >
                        <span>{type === 'All' ? 'All Types' : type}</span>
                        {typeFilter === type && <div className="w-1.5 h-1.5 bg-[#10B981] rounded-full" />}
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
                <p className="text-lg font-bold text-[#64748B]">Loading records...</p>
              </div>
            ) : displayRecords.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F1F5F9] border-b border-slate-200/50">
                      <th className="px-6 py-4 text-xs font-bold text-[#64748B] uppercase tracking-wider">Patient & ID</th>
                      <th className="px-6 py-4 text-xs font-bold text-[#64748B] uppercase tracking-wider">Date</th>
                      <th className="px-6 py-4 text-xs font-bold text-[#64748B] uppercase tracking-wider">Type</th>
                      <th className="px-6 py-4 text-xs font-bold text-[#64748B] uppercase tracking-wider">Diagnosis</th>
                      <th className="px-6 py-4 text-xs font-bold text-[#64748B] uppercase tracking-wider text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {displayRecords.map((record) => (
                      <tr key={record.id} className="hover:bg-[#F1F5F9]/50 transition-colors group">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs border ${record.type === 'Critical' ? 'bg-rose-50 text-rose-500 border-rose-100' : record.type === 'Surgery' ? 'bg-indigo-50 text-indigo-500 border-indigo-100' : 'bg-[#D1FAE5]/30 text-[#10B981] border-emerald-100'}`}>
                              {record.petName?.[0]}
                            </div>
                            <div>
                              <p className="text-sm font-bold text-[#0F172A]">{record.petName}</p>
                              <p className="text-[10px] font-medium text-[#64748B]">ID: {record.id.slice(0, 8).toUpperCase()}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-sm font-bold text-slate-700">{record.date}</p>
                        </td>
                        <td className="px-6 py-4">
                           <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                              record.type === 'Surgery' ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-100' :
                              record.type === 'Critical' ? 'bg-rose-500 text-white shadow-lg shadow-rose-100' :
                              record.type === 'Vaccination' ? 'bg-blue-500 text-white' :
                              'bg-emerald-500 text-white'
                           }`}>
                              {record.type}
                           </span>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-sm font-medium text-[#64748B] line-clamp-1">{record.diagnosis || record.surgeryDetails?.procedure || 'N/A'}</p>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button className="p-2 rounded-lg hover:bg-emerald-50 text-emerald-600 transition-all" title="View Details">
                              <Eye className="w-5 h-5" />
                            </button>
                            <button className="p-2 rounded-lg hover:bg-slate-100 text-[#64748B] transition-all">
                              <MoreHorizontal className="w-5 h-5" />
                            </button>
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
                  <FileText className="w-10 h-10 text-[#64748B]" />
                </div>
                <h3 className="text-xl font-bold text-[#0F172A] mb-2">No medical records found</h3>
                <p className="text-sm font-medium text-[#64748B] text-center max-w-md mb-8">No records match your current search and filters.</p>
                <button 
                  onClick={() => {
                    setActiveTab('All Records');
                    setSearchQuery('');
                    setTypeFilter('All');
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

      {/* New Record Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#0F172A]/40 backdrop-blur-sm" onClick={() => !submitting && setShowModal(false)}></div>
          <div className="bg-white w-full max-w-2xl rounded-[32px] shadow-2xl relative z-10 overflow-hidden animate-in fade-in zoom-in duration-300">
            <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-emerald-50/50">
               <div>
                  <h3 className="text-2xl font-black text-[#0F172A]">New Medical Record</h3>
                  <p className="text-xs font-bold text-[#64748B] uppercase tracking-widest mt-1">Record clinical findings & procedures</p>
               </div>
               <button onClick={() => !submitting && setShowModal(false)} className="p-2 rounded-xl hover:bg-white/50 transition-colors">
                  <Plus className="w-6 h-6 text-[#64748B] rotate-45" />
               </button>
            </div>
            
            <form onSubmit={handleCreateRecord} className="p-8 space-y-6 max-h-[70vh] overflow-y-auto">
               <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                     <label className="text-[10px] font-black text-[#64748B] uppercase tracking-widest px-1">Pet Name</label>
                     <input 
                        required
                        type="text"
                        placeholder="e.g. Rex"
                        value={newRecord.petName}
                        onChange={(e) => setNewRecord({...newRecord, petName: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none text-sm font-bold focus:ring-2 focus:ring-emerald-500 transition-all outline-none"
                     />
                  </div>
                  <div className="space-y-2">
                     <label className="text-[10px] font-black text-[#64748B] uppercase tracking-widest px-1">Date</label>
                     <input 
                        required
                        type="date"
                        value={newRecord.date}
                        onChange={(e) => setNewRecord({...newRecord, date: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none text-sm font-bold focus:ring-2 focus:ring-emerald-500 transition-all outline-none"
                     />
                  </div>
                  <div className="col-span-2 space-y-2">
                     <label className="text-[10px] font-black text-[#64748B] uppercase tracking-widest px-1">Record Category</label>
                     <div className="flex gap-2">
                        {['General', 'Critical', 'Surgery', 'Vaccination'].map((cat) => (
                           <button
                              key={cat}
                              type="button"
                              onClick={() => setNewRecord({...newRecord, type: cat})}
                              className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${newRecord.type === cat ? 'bg-[#10B981] text-white shadow-lg shadow-emerald-200' : 'bg-slate-50 text-[#64748B] hover:bg-slate-100'}`}
                           >
                              {cat}
                           </button>
                        ))}
                     </div>
                  </div>

                  {newRecord.type === 'Surgery' ? (
                     /* Surgery Specific Fields */
                     <div className="col-span-2 grid grid-cols-2 gap-4 p-6 bg-indigo-50/50 rounded-2xl border border-indigo-100 animate-in slide-in-from-top-2 duration-300">
                        <div className="col-span-2">
                           <h4 className="text-xs font-black text-indigo-600 uppercase tracking-[0.2em] mb-4">Surgical Management Details</h4>
                        </div>
                        <div className="space-y-2">
                           <label className="text-[10px] font-black text-indigo-400 uppercase tracking-widest px-1">Procedure Name</label>
                           <input 
                              required
                              type="text"
                              placeholder="e.g. Sterilization"
                              value={newRecord.surgeryDetails.procedure}
                              onChange={(e) => setNewRecord({...newRecord, surgeryDetails: {...newRecord.surgeryDetails, procedure: e.target.value}})}
                              className="w-full px-4 py-3 rounded-xl bg-white border-none text-sm font-bold focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                           />
                        </div>
                        <div className="space-y-2">
                           <label className="text-[10px] font-black text-indigo-400 uppercase tracking-widest px-1">Anesthesia</label>
                           <input 
                              type="text"
                              placeholder="e.g. General Anesthesia"
                              value={newRecord.surgeryDetails.anesthesia}
                              onChange={(e) => setNewRecord({...newRecord, surgeryDetails: {...newRecord.surgeryDetails, anesthesia: e.target.value}})}
                              className="w-full px-4 py-3 rounded-xl bg-white border-none text-sm font-bold focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                           />
                        </div>
                        <div className="col-span-2 space-y-2">
                           <label className="text-[10px] font-black text-indigo-400 uppercase tracking-widest px-1">Post-Operative Care Instructions</label>
                           <textarea 
                              rows="3"
                              placeholder="Explain medication, rest and follow-up requirements..."
                              value={newRecord.surgeryDetails.postOpCare}
                              onChange={(e) => setNewRecord({...newRecord, surgeryDetails: {...newRecord.surgeryDetails, postOpCare: e.target.value}})}
                              className="w-full px-4 py-3 rounded-xl bg-white border-none text-sm font-bold focus:ring-2 focus:ring-indigo-500 transition-all outline-none resize-none"
                           ></textarea>
                        </div>
                     </div>
                  ) : (
                     /* Standard Medical Fields */
                     <div className="col-span-2 space-y-4 animate-in slide-in-from-top-2 duration-300">
                        <div className="space-y-2">
                           <label className="text-[10px] font-black text-[#64748B] uppercase tracking-widest px-1">Diagnosis / Clinical Findings</label>
                           <textarea 
                              required
                              rows="3"
                              placeholder="Enter findings..."
                              value={newRecord.diagnosis}
                              onChange={(e) => setNewRecord({...newRecord, diagnosis: e.target.value})}
                              className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none text-sm font-bold focus:ring-2 focus:ring-emerald-500 transition-all outline-none resize-none"
                           ></textarea>
                        </div>
                        <div className="space-y-2">
                           <label className="text-[10px] font-black text-[#64748B] uppercase tracking-widest px-1">Initial Prescription / Medication</label>
                           <input 
                              type="text"
                              placeholder="e.g. Amoxicillin 500mg"
                              value={newRecord.prescription}
                              onChange={(e) => setNewRecord({...newRecord, prescription: e.target.value})}
                              className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none text-sm font-bold focus:ring-2 focus:ring-emerald-500 transition-all outline-none"
                           />
                        </div>
                     </div>
                  )}
               </div>

               <button 
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-black text-sm hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-900/20 flex items-center justify-center gap-2 disabled:opacity-50 mt-4"
               >
                  {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Save Medical Record'}
               </button>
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

export default VetMedicalRecords;
