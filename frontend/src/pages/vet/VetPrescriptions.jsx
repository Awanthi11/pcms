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
  Printer,
  MoreHorizontal,
  Download,
  User,
  Loader2,
  CheckCircle2,
  Clock,
  ExternalLink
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
  addDoc,
  deleteDoc,
  serverTimestamp
} from 'firebase/firestore';

const VetPrescriptions = () => {
  const [activeTab, setActiveTab] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const currentDate = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  
  const userName = localStorage.getItem('userName') || 'name';

  // State for Modal, Submitting & Filter interactions
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [typeFilter, setTypeFilter] = useState('All');
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [activeActionDropdown, setActiveActionDropdown] = useState(null);
  
  const [newRecord, setNewRecord] = useState({
    petName: '',
    date: new Date().toISOString().split('T')[0],
    type: 'General',
    diagnosis: '',
    prescription: ''
  });

  // Real-time synchronization
  useEffect(() => {
    setLoading(true);
    const recordsRef = collection(db, 'medical_records');
    
    // Fetch last 200 medical records ordered by date
    const q = query(recordsRef, orderBy('date', 'desc'), limit(200));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setPrescriptions(list);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching prescriptions:", error);
      // Fail-safe limit query fallback in case orderBy fails due to un-indexed Firestore
      try {
        const fallbackQ = query(recordsRef, limit(200));
        onSnapshot(fallbackQ, (snap) => {
          const list = snap.docs.map(d => ({
            id: d.id,
            ...d.data()
          }));
          setPrescriptions(list);
          setLoading(false);
        });
      } catch (e) {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  // Responsive client-side filter computation
  const displayPrescriptions = prescriptions
    .filter(record => {
      // Must contain active prescription data
      const prescText = record.prescription || '';
      if (!prescText.trim()) return false;

      // 1. Tab-specific filter: 'Recent' shows last 7 days
      if (activeTab === 'Recent') {
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        const sevenDaysAgoStr = sevenDaysAgo.toISOString().split('T')[0];
        const recordDate = record.date || '';
        if (recordDate < sevenDaysAgoStr) return false;
      }

      // 2. Category Dropdown Filter
      if (typeFilter !== 'All' && record.type !== typeFilter) {
        return false;
      }

      // 3. Search query filter
      if (searchQuery.trim()) {
        const term = searchQuery.toLowerCase().trim();
        const petName = record.petName || '';
        const diag = record.diagnosis || '';
        const prescription = record.prescription || '';
        return petName.toLowerCase().includes(term) ||
               diag.toLowerCase().includes(term) ||
               prescription.toLowerCase().includes(term);
      }

      return true;
    })
    .sort((a, b) => {
      const dateA = a.date || '';
      const dateB = b.date || '';
      return dateB.localeCompare(dateA); // ordered newest first
    });

  const logout = () => {
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    navigate('/login');
  };

  const handlePrint = (record) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert("Please allow popups to print prescriptions.");
      return;
    }
    printWindow.document.write(`
      <html>
        <head>
          <title>Prescription - ${record.petName}</title>
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #1e293b; padding: 40px; line-height: 1.5; }
            .header { border-bottom: 2px solid #10b981; padding-bottom: 20px; margin-bottom: 30px; display: flex; justify-content: space-between; align-items: center; }
            .clinic-name { font-size: 24px; font-weight: bold; color: #064e3b; margin: 0; }
            .title { font-size: 28px; font-weight: 800; color: #0f172a; margin: 20px 0; text-transform: uppercase; letter-spacing: 1px; }
            .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 40px; background: #f8fafc; padding: 20px; border-radius: 12px; border: 1px solid #e2e8f0; }
            .meta-item { font-size: 14px; }
            .meta-label { font-weight: bold; color: #64748b; text-transform: uppercase; font-size: 11px; margin-bottom: 4px; }
            .meta-value { font-size: 16px; font-weight: 600; color: #0f172a; }
            .section { margin-bottom: 30px; }
            .section-title { font-size: 12px; font-weight: 800; color: #064e3b; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 10px; border-bottom: 1px solid #e2e8f0; padding-bottom: 5px; }
            .section-content { font-size: 16px; color: #334155; white-space: pre-wrap; font-weight: 500; }
            .footer { margin-top: 80px; border-top: 1px dashed #cbd5e1; padding-top: 20px; display: flex; justify-content: space-between; align-items: flex-end; }
            .signature-line { border-top: 1px solid #94a3b8; width: 200px; text-align: center; padding-top: 5px; font-size: 12px; color: #64748b; font-weight: 600; }
            @media print {
              body { padding: 20px; }
              @page { margin: 2cm; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <h1 class="clinic-name">🐾 PawCare Veterinary Clinic</h1>
              <p style="margin: 4px 0 0 0; font-size: 12px; color: #64748b; font-weight: 500;">Premium Pet Care & Veterinary Services</p>
            </div>
            <div style="text-align: right;">
              <p style="margin: 0; font-size: 14px; font-weight: bold; color: #0f172a;">Prescription Record</p>
              <p style="margin: 4px 0 0 0; font-size: 11px; color: #64748b; font-weight: bold; text-transform: uppercase;">ID: #${record.id.slice(0, 8).toUpperCase()}</p>
            </div>
          </div>
          
          <h2 class="title">Rx Prescription</h2>
          
          <div class="meta-grid">
            <div class="meta-item">
              <div class="meta-label">Patient Name</div>
              <div class="meta-value">🐶 ${record.petName}</div>
            </div>
            <div class="meta-item">
              <div class="meta-label">Date Issued</div>
              <div class="meta-value">📅 ${record.date}</div>
            </div>
            <div class="meta-item">
              <div class="meta-label">Case Category</div>
              <div class="meta-value">🏷️ ${record.type || 'General'}</div>
            </div>
            <div class="meta-item">
              <div class="meta-label">Prescribing Surgeon</div>
              <div class="meta-value">👨‍⚕️ ${userName}</div>
            </div>
          </div>
          
          <div class="section">
            <div class="section-title">Diagnosis & Clinical Notes</div>
            <div class="section-content">${record.diagnosis || 'General Checkup / Prescription Issue'}</div>
          </div>
          
          <div class="section" style="margin-top: 40px;">
            <div class="section-title">Medication & Dosage Instructions</div>
            <div class="section-content" style="background: #f0fdf4; padding: 20px; border-left: 4px solid #10b981; border-radius: 4px; font-size: 18px; font-family: monospace; color: #065f46;">${record.prescription}</div>
          </div>
          
          <div class="footer">
            <div>
              <p style="margin: 0; font-size: 11px; color: #94a3b8;">PawCare Veterinary Clinic &bull; Tel: +1 (555) 987-6543 &bull; info@pawcare.com</p>
            </div>
            <div class="signature-line">
              Authorized Signature
            </div>
          </div>
          
          <script>
            window.onload = function() {
              window.print();
              setTimeout(function() { window.close(); }, 500);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handleCreatePrescription = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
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
        prescription: ''
      });
    } catch (error) {
      console.error("Error creating prescription record:", error);
      alert("Failed to issue prescription.");
    } finally {
      setSubmitting(false);
    }
  };

  const getCategoryStyles = (type) => {
    switch (type) {
      case 'Critical':
        return { bg: 'bg-red-50 text-red-600 border-red-100', dot: 'bg-red-500' };
      case 'Surgery':
        return { bg: 'bg-purple-50 text-purple-600 border-purple-100', dot: 'bg-purple-500' };
      case 'Infection':
        return { bg: 'bg-amber-50 text-amber-600 border-amber-100', dot: 'bg-amber-500' };
      default:
        return { bg: 'bg-emerald-50 text-[#10B981] border-emerald-100', dot: 'bg-emerald-500' };
    }
  };

  const hasActiveFilters = searchQuery.trim() !== '' || typeFilter !== 'All' || activeTab !== 'All';

  const clearFilters = () => {
    setSearchQuery('');
    setTypeFilter('All');
    setActiveTab('All');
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
            <SidebarLink icon={<Syringe className="w-5 h-5" />} label="Vaccinations" to="/vet/vaccinations" />
            <SidebarLink icon={<FileText className="w-5 h-5" />} label="Prescriptions" active to="/vet/prescriptions" />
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
          <h2 className="text-lg font-bold text-[#0F172A]">Prescriptions</h2>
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
              <h1 className="text-3xl font-extrabold text-[#0F172A] tracking-tight">Prescriptions</h1>
              <p className="text-[#64748B] font-medium text-base">Manage and track medication history for your patients.</p>
            </div>
             <button 
              onClick={() => setShowModal(true)}
              className="bg-[#10B981] text-white px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2 hover:brightness-90 transition-all shadow-lg shadow-emerald-900/20 active:scale-95">
              <Plus className="w-4 h-4" />
              New Prescription
            </button>
          </div>

          {/* Filters & Search */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-3xl border border-slate-200/50 shadow-sm">
            <div className="flex items-center gap-2 w-full sm:w-auto p-1 bg-[#F8FAFC] rounded-2xl">
              <button onClick={() => setActiveTab('All')} className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all focus:outline-none ${activeTab === 'All' ? 'bg-white text-[#10B981] shadow-sm' : 'text-[#64748B] hover:bg-[#F1F5F9]'}`}>All</button>
              <button onClick={() => setActiveTab('Recent')} className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all focus:outline-none ${activeTab === 'Recent' ? 'bg-white text-[#10B981] shadow-sm' : 'text-[#64748B] hover:bg-[#F1F5F9]'}`}>Recent</button>
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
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
                  className={`relative p-2 rounded-xl transition-all focus:outline-none ${showFilterDropdown || typeFilter !== 'All' ? 'bg-[#10B981] text-white shadow-md' : 'bg-[#F1F5F9] text-[#64748B] hover:text-[#10B981] hover:bg-[#D1FAE5]/10'}`}
                >
                  <Filter className="w-5 h-5" />
                  {typeFilter !== 'All' && (
                    <span className="absolute -top-1 -right-1 block h-2.5 w-2.5 rounded-full ring-2 ring-white bg-[#10B981]" />
                  )}
                </button>
                {showFilterDropdown && (
                  <div 
                    onClick={(e) => e.stopPropagation()}
                    className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150 text-slate-800 text-left"
                  >
                    <p className="px-4 py-1 text-[10px] font-black text-[#94A3B8] uppercase tracking-wider">Case Type</p>
                    {['All', 'General', 'Critical', 'Surgery', 'Infection'].map((tName) => (
                      <button
                        key={tName}
                        onClick={() => {
                          setTypeFilter(tName);
                          setShowFilterDropdown(false);
                        }}
                        className={`w-full text-left px-4 py-2.5 text-xs font-bold transition-colors flex items-center justify-between focus:outline-none ${typeFilter === tName ? 'text-[#10B981] bg-emerald-50/50' : 'text-[#475569] hover:bg-slate-50'}`}
                      >
                        <span>{tName === 'All' ? 'All Types' : tName}</span>
                        {typeFilter === tName && <div className="w-1.5 h-1.5 bg-[#10B981] rounded-full" />}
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
                <p className="text-lg font-bold text-[#64748B]">Loading prescriptions...</p>
              </div>
            ) : displayPrescriptions.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F1F5F9] border-b border-slate-200/50">
                      <th className="px-6 py-4 text-xs font-bold text-[#64748B] uppercase tracking-wider">Patient</th>
                      <th className="px-6 py-4 text-xs font-bold text-[#64748B] uppercase tracking-wider">Date Issued</th>
                      <th className="px-6 py-4 text-xs font-bold text-[#64748B] uppercase tracking-wider">Medication & Dosage</th>
                      <th className="px-6 py-4 text-xs font-bold text-[#64748B] uppercase tracking-wider">Case Type</th>
                      <th className="px-6 py-4 text-xs font-bold text-[#64748B] uppercase tracking-wider text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {displayPrescriptions.map((p) => {
                      const categoryStyle = getCategoryStyles(p.type);
                      return (
                        <tr key={p.id} className="hover:bg-[#F1F5F9]/50 transition-colors group">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className={`w-10 h-10 rounded-xl ${categoryStyle.bg} border flex items-center justify-center font-bold text-sm shadow-sm`}>
                                {p.petName?.[0] || '?'}
                              </div>
                              <div>
                                <p className="text-sm font-bold text-[#0F172A]">{p.petName}</p>
                                <p className="text-[10px] font-medium text-[#64748B]">Case #{p.id.slice(0, 6).toUpperCase()}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                              <Calendar className="w-4 h-4 text-[#64748B]" />
                              {p.date}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="space-y-1">
                              <p className="text-sm font-bold text-[#10B981]">{p.prescription}</p>
                              <p className="text-[10px] font-medium text-[#64748B]">Diagnosis: {p.diagnosis || 'General'}</p>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-3 py-1 rounded-full ${categoryStyle.bg} text-[10px] font-black uppercase tracking-wider flex items-center gap-1 w-fit border`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${categoryStyle.dot}`} /> {p.type || 'General'}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handlePrint(p);
                                }}
                                className="p-2 rounded-lg hover:bg-emerald-50 text-emerald-600 transition-all" 
                                title="Print Prescription"
                              >
                                <Printer className="w-5 h-5" />
                              </button>
                              
                              <div className="relative">
                                <button 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setActiveActionDropdown(activeActionDropdown === p.id ? null : p.id);
                                    setShowFilterDropdown(false);
                                  }}
                                  className={`p-2 rounded-lg transition-all ${activeActionDropdown === p.id ? 'bg-slate-100 text-slate-800' : 'hover:bg-slate-100 text-[#64748B]'}`}
                                >
                                  <MoreHorizontal className="w-5 h-5" />
                                </button>
                                {activeActionDropdown === p.id && (
                                  <div 
                                    onClick={(e) => e.stopPropagation()}
                                    className="absolute right-0 mt-1 w-44 bg-white rounded-xl shadow-xl border border-slate-100 py-1.5 z-40 animate-in fade-in slide-in-from-top-1 duration-100"
                                  >
                                    <button
                                      onClick={async (e) => {
                                        e.stopPropagation();
                                        if (window.confirm(`Are you sure you want to delete the prescription for ${p.petName}?`)) {
                                          try {
                                            await deleteDoc(doc(db, 'medical_records', p.id));
                                            setActiveActionDropdown(null);
                                          } catch (err) {
                                            console.error("Error deleting prescription:", err);
                                            alert("Failed to delete prescription.");
                                          }
                                        }
                                      }}
                                      className="w-full text-left px-4 py-2 text-xs font-bold text-red-600 hover:bg-red-50 transition-colors flex items-center gap-2 focus:outline-none"
                                    >
                                      Delete Prescription
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-12 min-h-[400px]">
                <div className="w-20 h-20 bg-[#F1F5F9] rounded-[2rem] flex items-center justify-center mb-6 border border-slate-200/50">
                  <FileText className="w-10 h-10 text-[#64748B]" />
                </div>
                {hasActiveFilters ? (
                  <>
                    <h3 className="text-xl font-bold text-[#0F172A] mb-2">No matching prescriptions</h3>
                    <p className="text-sm font-medium text-[#64748B] text-center max-w-md mb-8">We couldn't find any prescriptions matching your search terms or active filters. Try adjusting your selections or clearing the filters.</p>
                    <button 
                      onClick={clearFilters}
                      className="bg-[#10B981] text-white px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2 hover:brightness-90 transition-all shadow-sm active:scale-95">
                      Clear Active Filters
                    </button>
                  </>
                ) : (
                  <>
                    <h3 className="text-xl font-bold text-[#0F172A] mb-2">No prescriptions found</h3>
                    <p className="text-sm font-medium text-[#64748B] text-center max-w-md mb-8">All medication records issued to patients will appear here.</p>
                    <button 
                      onClick={() => setShowModal(true)}
                      className="bg-[#10B981] text-white px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2 hover:brightness-90 transition-all shadow-sm active:scale-95">
                      <Plus className="w-4 h-4" />
                      Issue New Prescription
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div 
          onClick={() => setShowModal(false)}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-lg rounded-[2rem] shadow-2xl border border-slate-100 overflow-hidden transform transition-all duration-300 animate-in zoom-in-95"
          >
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-[#F8FAFC]">
              <div className="flex items-center gap-2">
                <div className="bg-[#D1FAE5]/50 p-2 rounded-xl text-[#10B981]">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-[#0F172A]">Issue New Prescription</h3>
                  <p className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">Veterinary Surgeon Direct Portal</p>
                </div>
              </div>
              <button 
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-600 bg-slate-100 hover:bg-slate-200 p-2 rounded-xl transition-all font-bold text-xs"
              >
                ✕
              </button>
            </div>
            
            <form onSubmit={handleCreatePrescription} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-[#475569] uppercase tracking-wider">Patient Name</label>
                <input 
                  type="text"
                  required
                  placeholder="e.g. Buddy, Max"
                  value={newRecord.petName}
                  onChange={(e) => setNewRecord({...newRecord, petName: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-medium focus:ring-2 focus:ring-[#10B981] focus:border-[#10B981] transition-all outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#475569] uppercase tracking-wider">Date Issued</label>
                  <input 
                    type="date"
                    required
                    value={newRecord.date}
                    onChange={(e) => setNewRecord({...newRecord, date: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-medium focus:ring-2 focus:ring-[#10B981] focus:border-[#10B981] transition-all outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#475569] uppercase tracking-wider">Case Category</label>
                  <select
                    value={newRecord.type}
                    onChange={(e) => setNewRecord({...newRecord, type: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-medium focus:ring-2 focus:ring-[#10B981] focus:border-[#10B981] transition-all bg-white outline-none"
                  >
                    <option value="General">General</option>
                    <option value="Critical">Critical</option>
                    <option value="Surgery">Surgery</option>
                    <option value="Infection">Infection</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[#475569] uppercase tracking-wider">Diagnosis</label>
                <input 
                  type="text"
                  required
                  placeholder="e.g. Otitis Externa, Skin Allergy"
                  value={newRecord.diagnosis}
                  onChange={(e) => setNewRecord({...newRecord, diagnosis: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-medium focus:ring-2 focus:ring-[#10B981] focus:border-[#10B981] transition-all outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[#475569] uppercase tracking-wider">Medication & Dosage Instructions</label>
                <textarea 
                  required
                  rows="3"
                  placeholder="e.g. Amoxicillin 250mg - Twice daily for 7 days"
                  value={newRecord.prescription}
                  onChange={(e) => setNewRecord({...newRecord, prescription: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-medium focus:ring-2 focus:ring-[#10B981] focus:border-[#10B981] transition-all outline-none resize-none"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button 
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-5 py-3 rounded-xl font-bold text-sm text-[#64748B] hover:bg-slate-50 active:scale-95 transition-all"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={submitting}
                  className="bg-[#10B981] text-white px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2 hover:brightness-90 transition-all shadow-md active:scale-95 disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Recording...
                    </>
                  ) : (
                    'Record Prescription'
                  )}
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

export default VetPrescriptions;
