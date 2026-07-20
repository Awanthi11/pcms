import React, { useEffect } from 'react';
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
  Clock,
  User,
  PawPrint,
  LogOut,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  BarChart3,
  ShieldCheck,
  Eye,
  Printer,
  Loader2,
  Trash2
} from 'lucide-react';
import { db } from '../../config/firestore';
import { 
  collection, 
  onSnapshot, 
  doc, 
  updateDoc, 
  deleteDoc,
  addDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp
} from 'firebase/firestore';

const AdminAppointments = () => {
  const [activeTab, setActiveTab] = React.useState('All');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [appointments, setAppointments] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [showToast, setShowToast] = React.useState(false);
  const [toastConfig, setToastConfig] = React.useState({ message: '', type: 'success' });
  const [isSaving, setIsSaving] = React.useState(false);
  
  // New States for service filter dropdown and creation modal
  const [showFilterDropdown, setShowFilterDropdown] = React.useState(false);
  const [selectedServiceFilter, setSelectedServiceFilter] = React.useState('All');
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [errors, setErrors] = React.useState({});
  const [formData, setFormData] = React.useState({
    owner: '',
    pet: '',
    service: 'Checkup',
    doctor: 'Dr. Sarah Connor',
    date: '',
    time: '10:00 AM',
    notes: '',
    status: 'Confirmed'
  });
  
  const navigate = useNavigate();
  const currentDate = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  
  const userName = localStorage.getItem('userName') || 'Awanthi';
  const initials = userName.split(' ').map(n => n[0]).join('').toUpperCase();

  useEffect(() => {
    setLoading(true);
    const apptsRef = collection(db, 'appointments');
    const q = query(apptsRef, orderBy('date', 'desc'), limit(100));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setAppointments(list);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching appointments:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const validateForm = () => {
    let tempErrors = {};
    if (!formData.owner.trim()) tempErrors.owner = "Owner name is required";
    if (!formData.pet.trim()) tempErrors.pet = "Pet name is required";
    if (!formData.date) tempErrors.date = "Date is required";
    if (!formData.time) tempErrors.time = "Time is required";
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleCreateAppointment = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSaving(true);
    try {
      await addDoc(collection(db, 'appointments'), {
        ...formData,
        createdAt: serverTimestamp()
      });

      // Add Notification Log (Mock SMS)
      await addDoc(collection(db, 'notifications'), {
        owner: formData.owner,
        pet: formData.pet,
        title: 'Appointment Booked',
        message: `Your appointment for ${formData.pet} has been scheduled on ${formData.date} at ${formData.time} with ${formData.doctor}.`,
        status: 'unread',
        type: 'success',
        channel: 'sms',
        createdAt: serverTimestamp()
      });

      setIsModalOpen(false);
      setFormData({
        owner: '',
        pet: '',
        service: 'Checkup',
        doctor: 'Dr. Sarah Connor',
        date: '',
        time: '10:00 AM',
        notes: '',
        status: 'Confirmed'
      });
      setErrors({});
      setToastConfig({ message: "Appointment created successfully!", type: 'success' });
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } catch (error) {
      console.error("Error creating appointment:", error);
      setToastConfig({ message: "Failed to create appointment.", type: 'error' });
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdateStatus = async (id, newStatus) => {
    setIsSaving(true);
    try {
      await updateDoc(doc(db, 'appointments', id), {
        status: newStatus
      });

      // Add Notification Log (Mock SMS)
      const appointment = appointments.find(a => a.id === id);
      if (appointment) {
        await addDoc(collection(db, 'notifications'), {
          owner: appointment.owner || 'Pet Owner', // Fallback if owner email not in record
          pet: appointment.pet,
          title: `Appointment ${newStatus}`,
          message: `Your appointment for ${appointment.pet} on ${appointment.date} has been ${newStatus.toLowerCase()}.`,
          status: 'unread',
          type: newStatus === 'Confirmed' ? 'success' : 'info',
          channel: 'sms', // Important for the UI log
          createdAt: serverTimestamp()
        });
      }

      setToastConfig({ message: `Appointment ${newStatus.toLowerCase()} successfully!`, type: 'success' });
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } catch (error) {
      console.error("Error updating status:", error);
      setToastConfig({ message: "Failed to update appointment status.", type: 'error' });
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteAppointment = async (id) => {
    if (window.confirm("Are you sure you want to delete this appointment?")) {
      setIsSaving(true);
      try {
        await deleteDoc(doc(db, 'appointments', id));
        setToastConfig({ message: "Appointment deleted successfully!", type: 'success' });
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
      } catch (error) {
        console.error("Error deleting appointment:", error);
        setToastConfig({ message: "Failed to delete appointment.", type: 'error' });
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
      } finally {
        setIsSaving(false);
      }
    }
  };

  const filteredAppointments = appointments.filter(app => {
    // 1. Status Filter
    const matchesTab = activeTab === 'All' || app.status === activeTab;

    // 2. Service Filter
    const matchesService = selectedServiceFilter === 'All' || app.service === selectedServiceFilter;

    // 3. Search Query Filter (Case-insensitive across pet, owner, service, and doctor)
    const searchLower = searchQuery.toLowerCase().trim();
    const matchesSearch = !searchLower || (
      (app.pet && app.pet.toLowerCase().includes(searchLower)) ||
      (app.owner && app.owner.toLowerCase().includes(searchLower)) ||
      (app.service && app.service.toLowerCase().includes(searchLower)) ||
      (app.doctor && app.doctor.toLowerCase().includes(searchLower))
    );

    return matchesTab && matchesService && matchesSearch;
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
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/60">ADMIN PANEL</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-8 overflow-y-auto py-4">
          {/* MAIN Section */}
          <div className="space-y-2">
            <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/30 mb-2">MAIN</p>
            <SidebarLink icon={<LayoutDashboard className="w-5 h-5" />} label="Dashboard" to="/admin-dashboard" />
            <SidebarLink icon={<Users className="w-5 h-5" />} label="Users" to="/admin/users" />
            <SidebarLink icon={<Calendar className="w-5 h-5" />} label="Appointments" active to="/admin/appointments" />
            <SidebarLink icon={<CreditCard className="w-5 h-5" />} label="Billing" to="/admin/billing" />
          </div>

          {/* CLINIC Section */}
          <div className="space-y-2">
            <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/30 mb-2">CLINIC</p>
            <SidebarLink icon={<PawPrint className="w-5 h-5" />} label="Pet Records" to="/admin/pet-records" />
            <SidebarLink icon={<ShieldCheck className="w-5 h-5" />} label="Doctors / Staff" to="/admin/staff" />
          </div>

          {/* INSIGHTS Section */}
          <div className="space-y-2">
            <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/30 mb-2">INSIGHTS</p>
            <SidebarLink icon={<BarChart3 className="w-5 h-5" />} label="Reports" to="/admin/reports" />
            <SidebarLink icon={<MessageSquare className="w-5 h-5" />} label="Feedback" to="/admin/feedback" />
          </div>

          {/* SYSTEM Section */}
          <div className="space-y-2">
            <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/30 mb-2">SYSTEM</p>
            <SidebarLink icon={<Settings className="w-5 h-5" />} label="Settings" to="/admin/settings" />
          </div>
        </nav>

        {/* Bottom Section */}
        <div className="p-6 border-t border-emerald-800/50 mt-auto space-y-4">
          <Link to="/admin/profile" className="flex items-center gap-4 bg-[#022c22] p-4 rounded-3xl transition-all border border-emerald-800/30 group">
            <div className="w-10 h-10 rounded-full bg-[#059669]/20 flex items-center justify-center flex-shrink-0 border border-emerald-500/20 shadow-sm">
              <User className="w-5 h-5 text-[#ecfdf5]" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-[#ecfdf5] truncate">{userName}</h3>
              <p className="text-[10px] text-[#D1FAE5]/60 font-medium">System Administrator</p>
            </div>
          </Link>
          <button onClick={() => {
            localStorage.removeItem('userRole');
            localStorage.removeItem('userName');
            navigate('/login');
          }} className="w-full flex items-center gap-4 px-4 py-3 rounded-2xl text-[#D1FAE5]/70 hover:bg-red-500/10 hover:text-red-400 transition-all group">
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
              <button onClick={() => navigate('/admin/notifications')} className="p-2 rounded-xl bg-[#F1F5F9] text-[#64748B] hover:text-[#059669] hover:bg-[#059669]/10 transition-all">
                <Bell className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        <div className="p-8 space-y-8 max-w-7xl mx-auto w-full relative flex-1 flex flex-col">
          {/* Top Section */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 flex-shrink-0">
            <div className="space-y-1">
              <h1 className="text-3xl font-extrabold text-black tracking-tight" style={{ fontFamily: "'Outfit', sans-serif" }}>Appointments</h1>
              <p className="text-[#64748B] font-medium text-base">View and manage all clinic appointments, approvals, and schedules.</p>
            </div>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="bg-[#10B981] text-white px-6 py-3 rounded-2xl font-bold text-sm flex items-center gap-2 hover:bg-[#059669] transition-all shadow-lg shadow-emerald-900/10 active:scale-95"
            >
              <Plus className="w-4 h-4" />
              New Appointment
            </button>
          </div>

          {/* Filters & Search */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200/50 shadow-sm">
            <div className="flex items-center gap-2 w-full sm:w-auto p-1 bg-slate-50 rounded-xl">
              {['All', 'Pending', 'Confirmed', 'Completed'].map((tab) => (
                <button 
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 rounded-lg font-bold text-sm transition-all ${
                    activeTab === tab 
                      ? 'bg-[#059669] text-white shadow-sm shadow-emerald-200' 
                      : 'text-[#64748B] hover:bg-white hover:text-[#059669]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto relative">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
                <input 
                  type="text" 
                  placeholder="Search by pet, owner or service..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#F1F5F9] border-none text-sm font-medium focus:ring-2 focus:ring-[#059669] focus:bg-white transition-all outline-none"
                />
              </div>
              <div className="relative">
                <button 
                  onClick={() => setShowFilterDropdown(!showFilterDropdown)}
                  className={`p-2 rounded-xl transition-all ${showFilterDropdown || selectedServiceFilter !== 'All' ? 'bg-[#D1FAE5] text-[#10B981]' : 'bg-[#F1F5F9] text-[#64748B] hover:text-[#10B981] hover:bg-[#D1FAE5]/10'}`}
                >
                  <Filter className="w-5 h-5" />
                </button>
                
                {showFilterDropdown && (
                  <>
                    <div className="fixed inset-0 z-30" onClick={() => setShowFilterDropdown(false)}></div>
                    <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-200/60 rounded-2xl shadow-xl z-40 p-2 animate-in fade-in slide-in-from-top-2 duration-200">
                      <p className="px-3 py-1.5 text-[9px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">Service Filter</p>
                      {['All', 'Checkup', 'Vaccination', 'Surgery', 'Grooming', 'Consultation'].map((srv) => (
                        <button
                          key={srv}
                          onClick={() => {
                            setSelectedServiceFilter(srv);
                            setShowFilterDropdown(false);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition-all ${selectedServiceFilter === srv ? 'bg-[#D1FAE5]/30 text-[#10B981]' : 'text-[#64748B] hover:bg-slate-50 hover:text-[#10B981]'}`}
                        >
                          {srv}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Content Area */}
          <div className="bg-white border border-slate-200/50 rounded-[28px] shadow-sm overflow-hidden flex-1 flex flex-col min-h-[400px]">
            {loading ? (
              <div className="flex-1 flex flex-col items-center justify-center p-12">
                <div className="relative">
                  <div className="w-16 h-16 border-4 border-[#10B981]/20 border-t-[#10B981] rounded-full animate-spin"></div>
                  <Calendar className="w-6 h-6 text-[#10B981] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
                </div>
                <p className="mt-6 text-lg font-black text-[#0F172A] tracking-tight">Syncing appointment calendar...</p>
                <p className="text-sm font-medium text-[#64748B]">Fetching latest schedule from the database.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F8FAFC] border-b border-slate-100">
                      <th className="px-6 py-4 text-xs font-bold text-[#94A3B8] uppercase tracking-wider">Patient & Service</th>
                      <th className="px-6 py-4 text-xs font-bold text-[#94A3B8] uppercase tracking-wider">Schedule</th>
                      <th className="px-6 py-4 text-xs font-bold text-[#94A3B8] uppercase tracking-wider">Doctor</th>
                      <th className="px-6 py-4 text-xs font-bold text-[#94A3B8] uppercase tracking-wider">Status</th>
                      <th className="px-6 py-4 text-xs font-bold text-[#94A3B8] uppercase tracking-wider text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {filteredAppointments.length > 0 ? (
                      filteredAppointments.map((app) => (
                        <tr key={app.id} className="hover:bg-[#F1F5F9]/50 transition-colors group">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-4">
                              <div className="w-10 h-10 rounded-xl bg-[#059669]/10 text-[#059669] flex items-center justify-center font-bold">
                                {app.pet?.charAt(0)}
                              </div>
                              <div>
                                <div className="text-sm font-black text-[#0F172A]">{app.pet}</div>
                                <div className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">{app.service}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm font-bold text-[#475569]">{app.date}</div>
                            <div className="text-xs text-[#94A3B8] font-medium">{app.time}</div>
                          </td>
                          <td className="px-6 py-4 text-sm font-bold text-[#475569]">
                            {app.doctor}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${
                              app.status === 'Completed' ? 'bg-emerald-100 text-emerald-600' : 
                              app.status === 'Confirmed' ? 'bg-blue-100 text-blue-600' : 
                              app.status === 'Cancelled' ? 'bg-rose-100 text-rose-600' :
                              'bg-amber-100 text-amber-600'
                            }`}>
                              {app.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-1">
                              {app.status === 'Pending' && (
                                <button 
                                  onClick={() => handleUpdateStatus(app.id, 'Confirmed')}
                                  disabled={isSaving}
                                  className="p-2 hover:bg-emerald-50 rounded-xl text-emerald-600 transition-all disabled:opacity-50" title="Confirm">
                                  <CheckCircle2 className="w-4.5 h-4.5" />
                                </button>
                              )}
                              <button 
                                onClick={() => handleUpdateStatus(app.id, 'Cancelled')}
                                disabled={isSaving}
                                className="p-2 hover:bg-rose-50 rounded-xl text-rose-500 transition-all disabled:opacity-50" title="Cancel">
                                <XCircle className="w-4.5 h-4.5" />
                              </button>
                              <button 
                                onClick={() => handleDeleteAppointment(app.id)}
                                disabled={isSaving}
                                className="p-2 hover:bg-slate-100 rounded-xl text-slate-400 transition-all disabled:opacity-50" title="Delete">
                                <Trash2 className="w-4.5 h-4.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" className="px-6 py-20 text-center text-[#64748B] font-bold">
                          No appointments found matching your criteria.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* New Appointment Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#0F172A]/40 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white w-full max-w-lg rounded-[32px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 border border-slate-100">
              <div className="p-8 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
                <div>
                  <h2 className="text-xl font-black text-[#0F172A] tracking-tight">Schedule New Appointment</h2>
                  <p className="text-xs font-medium text-[#64748B] mt-1">Book an appointment for a patient manually.</p>
                </div>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="p-2.5 bg-slate-100 text-[#64748B] rounded-2xl hover:bg-slate-200 transition-colors"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>
              
              <form className="p-8 space-y-5" onSubmit={handleCreateAppointment}>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest ml-1">Owner Name</label>
                    <input 
                      type="text" 
                      value={formData.owner}
                      onChange={(e) => {
                        setFormData({...formData, owner: e.target.value});
                        if (errors.owner) setErrors({...errors, owner: null});
                      }}
                      className={`w-full px-4 py-3 rounded-xl bg-slate-50 border ${errors.owner ? 'border-red-500' : 'border-none'} text-sm font-bold text-[#0F172A] focus:ring-2 focus:ring-[#10B981] transition-all outline-none`}
                      placeholder="e.g. Kasun Perera"
                    />
                    {errors.owner && <p className="text-[10px] font-bold text-red-500 ml-1">{errors.owner}</p>}
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest ml-1">Pet Name</label>
                    <input 
                      type="text" 
                      value={formData.pet}
                      onChange={(e) => {
                        setFormData({...formData, pet: e.target.value});
                        if (errors.pet) setErrors({...errors, pet: null});
                      }}
                      className={`w-full px-4 py-3 rounded-xl bg-slate-50 border ${errors.pet ? 'border-red-500' : 'border-none'} text-sm font-bold text-[#0F172A] focus:ring-2 focus:ring-[#10B981] transition-all outline-none`}
                      placeholder="e.g. Teddy"
                    />
                    {errors.pet && <p className="text-[10px] font-bold text-red-500 ml-1">{errors.pet}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest ml-1">Service Type</label>
                    <select 
                      value={formData.service}
                      onChange={(e) => setFormData({...formData, service: e.target.value})}
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none text-sm font-bold text-[#0F172A] focus:ring-2 focus:ring-[#10B981] transition-all outline-none"
                    >
                      <option>Checkup</option>
                      <option>Vaccination</option>
                      <option>Surgery</option>
                      <option>Grooming</option>
                      <option>Consultation</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest ml-1">Assigned Doctor</label>
                    <select 
                      value={formData.doctor}
                      onChange={(e) => setFormData({...formData, doctor: e.target.value})}
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none text-sm font-bold text-[#0F172A] focus:ring-2 focus:ring-[#10B981] transition-all outline-none"
                    >
                      <option>Dr. Sarah Connor</option>
                      <option>Dr. Alex Mercer</option>
                      <option>Dr. Evelyn Stone</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest ml-1">Date</label>
                    <input 
                      type="date" 
                      value={formData.date}
                      onChange={(e) => {
                        setFormData({...formData, date: e.target.value});
                        if (errors.date) setErrors({...errors, date: null});
                      }}
                      className={`w-full px-4 py-3 rounded-xl bg-slate-50 border ${errors.date ? 'border-red-500' : 'border-none'} text-sm font-bold text-[#0F172A] focus:ring-2 focus:ring-[#10B981] transition-all outline-none`}
                    />
                    {errors.date && <p className="text-[10px] font-bold text-red-500 ml-1">{errors.date}</p>}
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest ml-1">Time Slot</label>
                    <select 
                      value={formData.time}
                      onChange={(e) => {
                        setFormData({...formData, time: e.target.value});
                        if (errors.time) setErrors({...errors, time: null});
                      }}
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none text-sm font-bold text-[#0F172A] focus:ring-2 focus:ring-[#10B981] transition-all outline-none"
                    >
                      <option>09:00 AM</option>
                      <option>10:00 AM</option>
                      <option>11:00 AM</option>
                      <option>12:00 PM</option>
                      <option>01:00 PM</option>
                      <option>02:00 PM</option>
                      <option>03:00 PM</option>
                      <option>04:00 PM</option>
                      <option>05:00 PM</option>
                      <option>06:00 PM</option>
                      <option>07:00 PM</option>
                      <option>08:00 PM</option>
                      <option>09:00 PM</option>
                      <option>10:00 PM</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest ml-1">Status</label>
                    <select 
                      value={formData.status}
                      onChange={(e) => setFormData({...formData, status: e.target.value})}
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none text-sm font-bold text-[#0F172A] focus:ring-2 focus:ring-[#10B981] transition-all outline-none"
                    >
                      <option>Pending</option>
                      <option>Confirmed</option>
                      <option>Completed</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest ml-1">Notes (Optional)</label>
                    <textarea 
                      value={formData.notes}
                      onChange={(e) => setFormData({...formData, notes: e.target.value})}
                      placeholder="Provide context, medical complaints, or instructions..."
                      rows="3"
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none text-sm font-bold text-[#0F172A] focus:ring-2 focus:ring-[#10B981] transition-all outline-none resize-none"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-4 border-t border-slate-50">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-6 py-3 rounded-2xl font-bold text-sm text-[#64748B] hover:bg-slate-50 transition-all">Cancel</button>
                  <button 
                    type="submit" 
                    disabled={isSaving}
                    className="flex-1 px-6 py-3 bg-[#10B981] text-white rounded-2xl font-bold text-sm hover:bg-[#059669] transition-all shadow-lg shadow-emerald-900/10 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isSaving ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      'Book Appointment'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Success/Error Toast */}
        {showToast && (
          <div className="fixed bottom-8 right-8 z-[200] animate-in slide-in-from-right duration-500">
            <div className={`${toastConfig.type === 'error' ? 'bg-rose-900 border-rose-500/30' : 'bg-[#064E3B] border-emerald-400/20'} text-white px-6 py-4 rounded-[24px] shadow-2xl flex items-center gap-4 border backdrop-blur-md`}>
              <div className={`${toastConfig.type === 'error' ? 'bg-rose-500' : 'bg-[#10B981]'} p-1.5 rounded-xl`}>
                {toastConfig.type === 'error' ? <XCircle className="w-4 h-4 text-white" /> : <ShieldCheck className="w-4 h-4 text-white" />}
              </div>
              <div>
                <p className="text-sm font-bold tracking-tight">{toastConfig.message}</p>
                <p className="text-[10px] text-white/60 font-medium">{toastConfig.type === 'error' ? 'Something went wrong.' : 'The schedule has been updated.'}</p>
              </div>
            </div>
          </div>
        )}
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

export default AdminAppointments;
