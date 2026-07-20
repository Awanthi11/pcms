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
  Search,
  Filter,
  User,
  ShieldCheck,
  BarChart3,
  Edit2,
  Trash2,
  UserX,
  Clock,
  Loader2
} from 'lucide-react';
import { db } from '../../config/firestore';
import { 
  collection, 
  onSnapshot, 
  addDoc, 
  deleteDoc, 
  doc, 
  query, 
  where,
  orderBy,
  limit,
  updateDoc,
  serverTimestamp 
} from 'firebase/firestore';

const AdminStaff = () => {
  const [selectedRoleFilter, setSelectedRoleFilter] = useState('All Staff');
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingStaffId, setEditingStaffId] = useState(null);
  const [showToast, setShowToast] = useState(false);
  const [toastConfig, setToastConfig] = useState({ message: '', type: 'success' });
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    name: '',
    role: 'Vet',
    specialization: '',
    shift: 'Morning (08:00 - 16:00)',
    employeeId: ''
  });

  const navigate = useNavigate();
  const currentDate = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  
  const userName = localStorage.getItem('userName') || 'Awanthi';

  // Real-time listener for staff
  useEffect(() => {
    setLoading(true);
    const staffRef = collection(db, 'staff');
    const q = query(staffRef, orderBy('name', 'asc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setStaffList(list);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching staff:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const logout = () => {
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    navigate('/login');
  };

  const validateForm = () => {
    let tempErrors = {};
    if (!formData.name.trim()) tempErrors.name = "Name is required";
    if (!formData.employeeId.trim()) tempErrors.employeeId = "Employee ID is required";
    if (formData.role === 'Vet' && !formData.specialization.trim()) {
      tempErrors.specialization = "Specialization is required for Vets";
    }
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleAddStaff = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSaving(true);
    try {
      if (isEditing) {
        await updateDoc(doc(db, 'staff', editingStaffId), {
          ...formData
        });
        setToastConfig({ message: "Staff member updated successfully!", type: 'success' });
      } else {
        await addDoc(collection(db, 'staff'), {
          ...formData,
          status: 'Active',
          createdAt: serverTimestamp()
        });
        setToastConfig({ message: "New staff member added successfully!", type: 'success' });
      }
      setIsModalOpen(false);
      setIsEditing(false);
      setEditingStaffId(null);
      setFormData({ name: '', role: 'Vet', specialization: '', shift: 'Morning (08:00 - 16:00)', employeeId: '' });
      setErrors({});
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } catch (error) {
      console.error("Error saving staff:", error);
      setToastConfig({ message: "Failed to save staff record. Please try again.", type: 'error' });
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } finally {
      setIsSaving(false);
    }
  };

  const handleEditClick = (staff) => {
    setFormData({
      name: staff.name || '',
      role: staff.role || 'Vet',
      specialization: staff.specialization || '',
      shift: staff.shift || 'Morning (08:00 - 16:00)',
      employeeId: staff.employeeId || ''
    });
    setEditingStaffId(staff.id);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleOpenAddModal = () => {
    setFormData({ name: '', role: 'Vet', specialization: '', shift: 'Morning (08:00 - 16:00)', employeeId: '' });
    setIsEditing(false);
    setEditingStaffId(null);
    setIsModalOpen(true);
  };

  const handleDeleteStaff = async (id) => {
    if (window.confirm("Are you sure you want to remove this staff member?")) {
      try {
        await deleteDoc(doc(db, 'staff', id));
        setToastConfig({ message: "Staff record removed successfully.", type: 'success' });
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
      } catch (error) {
        console.error("Error deleting staff:", error);
        setToastConfig({ message: "Failed to remove staff record.", type: 'error' });
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
      }
    }
  };

  const filteredStaff = staffList.filter(staff => {
    const nameLower = (staff.name || '').toLowerCase();
    const roleLower = (staff.role || '').toLowerCase();
    const specializationLower = (staff.specialization || '').toLowerCase();
    const queryLower = searchQuery.toLowerCase().trim();

    const matchesSearch = !queryLower || 
      nameLower.includes(queryLower) ||
      roleLower.includes(queryLower) ||
      specializationLower.includes(queryLower);

    const matchesRole = selectedRoleFilter === 'All Staff' || 
      (selectedRoleFilter === 'Veterinarians' && (roleLower === 'vet' || roleLower === 'veterinarian')) ||
      (selectedRoleFilter === 'Support Staff' && (roleLower === 'support' || roleLower === 'assistant' || roleLower === 'support staff')) ||
      (selectedRoleFilter === 'Administrators' && (roleLower === 'admin' || roleLower === 'administrator'));

    return matchesSearch && matchesRole;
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
            <SidebarLink icon={<Calendar className="w-5 h-5" />} label="Appointments" to="/admin/appointments" />
            <SidebarLink icon={<CreditCard className="w-5 h-5" />} label="Billing" to="/admin/billing" />
          </div>

          {/* CLINIC Section */}
          <div className="space-y-2">
            <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/30 mb-2">CLINIC</p>
            <SidebarLink icon={<PawPrint className="w-5 h-5" />} label="Pet Records" to="/admin/pet-records" />
            <SidebarLink icon={<ShieldCheck className="w-5 h-5" />} label="Doctors / Staff" active to="/admin/staff" />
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
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-8 sticky top-0 z-20 flex-shrink-0">
          <h2 className="text-lg font-bold text-[#0F172A]">Doctors / Staff</h2>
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

        <div className="p-8 space-y-6 max-w-7xl mx-auto w-full relative flex-1 flex flex-col">
          {/* Top Section */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 flex-shrink-0">
            <div className="space-y-1">
              <h1 className="text-3xl font-extrabold text-black tracking-tight">Clinic Staff</h1>
              <p className="text-[#64748B] font-medium text-base">Manage clinic administrators, veterinarians, and support staff.</p>
            </div>
            <button 
              onClick={handleOpenAddModal}
              className="bg-[#10B981] text-white px-6 py-3 rounded-2xl font-bold text-sm flex items-center gap-2 hover:bg-[#059669] transition-all shadow-lg shadow-emerald-900/10 active:scale-95"
            >
              <Plus className="w-4 h-4" />
              Add Staff
            </button>
          </div>

          {/* Filters & Search */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200/50 shadow-sm flex-shrink-0">
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto p-1 bg-slate-50 rounded-xl">
              {['All Staff', 'Veterinarians', 'Support Staff', 'Administrators'].map((tab) => (
                <button 
                  key={tab}
                  onClick={() => setSelectedRoleFilter(tab)}
                  className={`px-4 py-2 rounded-lg font-bold text-sm transition-all ${
                    selectedRoleFilter === tab 
                      ? 'bg-[#059669] text-white shadow-sm shadow-emerald-200' 
                      : 'text-[#64748B] hover:bg-white hover:text-[#059669]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
                <input 
                  type="text" 
                  placeholder="Search by name, role or specialization..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#F1F5F9] border-none text-sm font-medium focus:ring-2 focus:ring-[#059669] focus:bg-white transition-all outline-none"
                />
              </div>
              <div className="relative">
                <button 
                  onClick={() => setIsFilterDropdownOpen(!isFilterDropdownOpen)}
                  className={`p-2 rounded-xl transition-all ${isFilterDropdownOpen || selectedRoleFilter !== 'All Staff' ? 'bg-[#D1FAE5]/50 text-[#10B981]' : 'bg-[#F1F5F9] text-[#64748B] hover:text-[#10B981] hover:bg-[#D1FAE5]/10'}`}
                >
                  <Filter className="w-5 h-5" />
                </button>

                {isFilterDropdownOpen && (
                  <>
                    <div className="fixed inset-0 z-30 cursor-default" onClick={() => setIsFilterDropdownOpen(false)} />
                    <div className="absolute right-0 mt-2 w-48 bg-white/95 backdrop-blur-md border border-slate-200/80 rounded-2xl shadow-xl py-2 z-40 animate-in fade-in slide-in-from-top-2 duration-200">
                      <p className="px-4 py-1.5 text-[9px] font-black text-[#64748B] uppercase tracking-wider border-b border-slate-100">Filter by Role</p>
                      {['All Staff', 'Veterinarians', 'Support Staff', 'Administrators'].map((role) => (
                        <button
                          key={role}
                          onClick={() => {
                            setSelectedRoleFilter(role);
                            setIsFilterDropdownOpen(false);
                          }}
                          className={`w-full text-left px-4 py-2.5 text-xs font-bold transition-all flex items-center justify-between ${selectedRoleFilter === role ? 'text-[#10B981] bg-[#D1FAE5]/20' : 'text-[#64748B] hover:text-[#10B981] hover:bg-[#D1FAE5]/10'}`}
                        >
                          <span>{role}</span>
                          {selectedRoleFilter === role && <div className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />}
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
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-slate-100">
                    <th className="px-6 py-4 text-xs font-bold text-[#94A3B8] uppercase tracking-wider">Doctor/Staff Name</th>
                    <th className="px-6 py-4 text-xs font-bold text-[#94A3B8] uppercase tracking-wider">Specialization</th>
                    <th className="px-6 py-4 text-xs font-bold text-[#94A3B8] uppercase tracking-wider">Shift/Working Hours</th>
                    <th className="px-6 py-4 text-xs font-bold text-[#94A3B8] uppercase tracking-wider">Status (Real-time)</th>
                    <th className="px-6 py-4 text-xs font-bold text-[#94A3B8] uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {loading ? (
                    <tr>
                      <td colSpan="5" className="px-6 py-20 text-center">
                        <div className="flex flex-col items-center justify-center">
                          <div className="relative">
                            <div className="w-16 h-16 border-4 border-[#10B981]/20 border-t-[#10B981] rounded-full animate-spin"></div>
                            <ShieldCheck className="w-6 h-6 text-[#10B981] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
                          </div>
                          <p className="mt-6 text-lg font-black text-[#0F172A] tracking-tight">Syncing staff directory...</p>
                          <p className="text-sm font-medium text-[#64748B]">Verifying clinical team credentials.</p>
                        </div>
                      </td>
                    </tr>
                  ) : filteredStaff.length > 0 ? (
                    filteredStaff.map((staff) => (
                      <tr key={staff.id} className="hover:bg-[#F1F5F9]/50 transition-colors group">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-[#059669]/10 text-[#059669] font-bold flex items-center justify-center text-sm border border-emerald-500/10 shadow-sm transition-transform group-hover:scale-110">
                              {staff.name?.split(' ').map(n => n[0]).join('') || 'S'}
                            </div>
                            <div>
                              <div className="text-sm font-bold text-[#0F172A]">{staff.name}</div>
                              <div className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">{staff.role}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-bold text-[#475569]">{staff.specialization}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2 text-sm text-[#64748B] font-bold">
                            <Clock className="w-3.5 h-3.5" />
                            {staff.shift}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${staff.status === 'Active' ? 'bg-emerald-100 text-[#059669]' : 'bg-amber-100 text-amber-600'}`}>
                            {staff.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button 
                              onClick={() => handleEditClick(staff)}
                              className="p-2 hover:bg-[#059669]/10 rounded-xl text-[#64748B] hover:text-[#059669] transition-all" title="Edit Staff">
                              <Edit2 className="w-4.5 h-4.5" />
                            </button>
                            <button onClick={() => handleDeleteStaff(staff.id)} className="p-2 hover:bg-red-50 rounded-xl text-[#64748B] hover:text-red-600 transition-all" title="Delete Staff">
                              <Trash2 className="w-4.5 h-4.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="px-6 py-12 text-center bg-slate-50/30">
                        <div className="flex flex-col items-center justify-center">
                          <div className="w-20 h-20 bg-white rounded-[2rem] flex items-center justify-center mb-6 shadow-sm border border-slate-100">
                            <ShieldCheck className="w-10 h-10 text-slate-300" />
                          </div>
                          <h3 className="text-xl font-black text-[#0F172A] mb-2 tracking-tight">No {selectedRoleFilter.toLowerCase()} found</h3>
                          <p className="text-sm font-medium text-[#64748B] max-w-xs">Staff profiles and access levels will be listed here for administrative control.</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Modal Overlay */}
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#0F172A]/40 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white w-full max-w-md rounded-[32px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 border border-slate-100">
              <div className="p-8 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
                <div>
                  <h2 className="text-xl font-black text-[#0F172A] tracking-tight">{isEditing ? 'Edit Staff Member' : 'Add New Staff'}</h2>
                  <p className="text-xs font-medium text-[#64748B] mt-1">{isEditing ? 'Update staff credentials and shift details.' : 'Fill in the details to register a new clinical team member.'}</p>
                </div>
                <div className="p-2.5 bg-emerald-50 text-[#059669] rounded-2xl">
                  <ShieldCheck className="w-5 h-5" />
                </div>
              </div>
              
              <form className="p-8 space-y-5" onSubmit={handleAddStaff}>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest ml-1">Staff Name</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Dr. Sarah Smith"
                    value={formData.name}
                    onChange={(e) => {
                      setFormData({...formData, name: e.target.value});
                      if (errors.name) setErrors({...errors, name: null});
                    }}
                    className={`w-full px-4 py-3 rounded-xl bg-slate-50 border ${errors.name ? 'border-red-500' : 'border-none'} text-sm font-bold text-[#0F172A] focus:ring-2 focus:ring-[#10B981] transition-all outline-none`}
                  />
                  {errors.name && <p className="text-[10px] font-bold text-red-500 ml-1">{errors.name}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest ml-1">Position / Role</label>
                  <select 
                    value={formData.role}
                    onChange={(e) => setFormData({...formData, role: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none text-sm font-bold text-[#0F172A] focus:ring-2 focus:ring-[#10B981] transition-all outline-none appearance-none cursor-pointer"
                  >
                    <option value="Vet">Veterinarian</option>
                    <option value="Support">Support Staff / Assistant</option>
                    <option value="Admin">Administrator</option>
                  </select>
                </div>

                <div className="space-y-2">
                   <label className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest ml-1">Specialization</label>
                   <input 
                    type="text" 
                    placeholder="e.g. Senior Surgeon"
                    value={formData.specialization}
                    onChange={(e) => {
                      setFormData({...formData, specialization: e.target.value});
                      if (errors.specialization) setErrors({...errors, specialization: null});
                    }}
                    className={`w-full px-4 py-3 rounded-xl bg-slate-50 border ${errors.specialization ? 'border-red-500' : 'border-none'} text-sm font-bold text-[#0F172A] focus:ring-2 focus:ring-[#10B981] transition-all outline-none`}
                  />
                  {errors.specialization && <p className="text-[10px] font-bold text-red-500 ml-1">{errors.specialization}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest ml-1">Employee ID</label>
                    <input 
                      type="text" 
                      placeholder="PW-100X"
                      value={formData.employeeId}
                      onChange={(e) => {
                        setFormData({...formData, employeeId: e.target.value});
                        if (errors.employeeId) setErrors({...errors, employeeId: null});
                      }}
                      className={`w-full px-4 py-3 rounded-xl bg-slate-50 border ${errors.employeeId ? 'border-red-500' : 'border-none'} text-sm font-bold text-[#0F172A] focus:ring-2 focus:ring-[#10B981] transition-all outline-none`}
                    />
                    {errors.employeeId && <p className="text-[10px] font-bold text-red-500 ml-1">{errors.employeeId}</p>}
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest ml-1">Shift</label>
                    <select 
                      value={formData.shift}
                      onChange={(e) => setFormData({...formData, shift: e.target.value})}
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none text-sm font-bold text-[#0F172A] focus:ring-2 focus:ring-[#10B981] transition-all outline-none appearance-none cursor-pointer"
                    >
                      <option value="Morning (08:00 - 16:00)">Morning</option>
                      <option value="Evening (14:00 - 22:00)">Evening</option>
                      <option value="Full Day">Full Day</option>
                    </select>
                  </div>
                </div>

                <div className="flex gap-3 pt-4 border-t border-slate-50">
                  <button 
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 px-6 py-3 rounded-2xl font-bold text-sm text-[#64748B] hover:bg-slate-50 transition-all active:scale-95"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    disabled={isSaving}
                    className="flex-1 px-6 py-3 bg-[#10B981] text-white rounded-2xl font-bold text-sm hover:bg-[#059669] transition-all active:scale-95 shadow-lg shadow-emerald-900/10 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isSaving ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      isEditing ? 'Update Member' : 'Add Staff Member'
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
                <p className="text-[10px] text-white/60 font-medium">{toastConfig.type === 'error' ? 'Operation failed.' : 'Clinical records updated.'}</p>
              </div>
            </div>
          </div>
        )}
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

export default AdminStaff;
