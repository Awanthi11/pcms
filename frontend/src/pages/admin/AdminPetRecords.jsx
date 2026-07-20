import React from 'react';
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
  Edit2,
  Trash2,
  User,
  BarChart3,
  ShieldCheck,
  Clock,
  Heart,
  ChevronRight,
  Loader2
} from 'lucide-react';
import { db } from '../../config/firestore';
import { 
  collection, 
  onSnapshot, 
  doc, 
  addDoc,
  updateDoc, 
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp
} from 'firebase/firestore';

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

const AdminPetRecords = () => {
  const [selectedSpeciesFilter, setSelectedSpeciesFilter] = React.useState('All Pet');
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [pets, setPets] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [isEditing, setIsEditing] = React.useState(false);
  const [editingPetId, setEditingPetId] = React.useState(null);
  const [showToast, setShowToast] = React.useState(false);
  const [toastConfig, setToastConfig] = React.useState({ message: '', type: 'success' });
  const [isSaving, setIsSaving] = React.useState(false);
  const [errors, setErrors] = React.useState({});
  const userName = localStorage.getItem('userName') || 'Awanthi';
  const [formData, setFormData] = React.useState({
    name: '',
    species: 'Dog',
    breed: '',
    owner: '',
    status: 'Healthy'
  });
  const navigate = useNavigate();
  const currentDate = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  
  // Real-time listener for pets
  React.useEffect(() => {
    setLoading(true);
    const petsRef = collection(db, 'pets');
    const q = query(petsRef, orderBy('name', 'asc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setPets(list);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching pets:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const validateForm = () => {
    let tempErrors = {};
    if (!formData.name.trim()) tempErrors.name = "Pet name is required";
    if (!formData.breed.trim()) tempErrors.breed = "Breed is required";
    if (!formData.owner.trim()) tempErrors.owner = "Owner name is required";
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSavePet = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    
    setIsSaving(true);
    try {
      if (isEditing) {
        await updateDoc(doc(db, 'pets', editingPetId), formData);
        setToastConfig({ message: "Pet record updated successfully!", type: 'success' });
      } else {
        await addDoc(collection(db, 'pets'), {
          ...formData,
          createdAt: serverTimestamp()
        });
        setToastConfig({ message: "New pet record added successfully!", type: 'success' });
      }
      setIsModalOpen(false);
      setFormData({ name: '', species: 'Dog', breed: '', owner: '', status: 'Healthy' });
      setErrors({});
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } catch (error) {
      console.error("Error saving pet:", error);
      setToastConfig({ message: "Failed to save pet record. Please try again.", type: 'error' });
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeletePet = async (id) => {
    if (window.confirm('Are you sure you want to delete this record?')) {
      try {
        await deleteDoc(doc(db, 'pets', id));
        setToastConfig({ message: "Record deleted successfully.", type: 'success' });
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
      } catch (error) {
        console.error("Error deleting pet:", error);
        setToastConfig({ message: "Failed to delete record.", type: 'error' });
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
      }
    }
  };

  const handleEditClick = (pet) => {
    setFormData({
      name: pet.name || '',
      species: pet.species || 'Dog',
      breed: pet.breed || '',
      owner: pet.owner || '',
      status: pet.status || 'Healthy'
    });
    setEditingPetId(pet.id);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const filteredPets = pets.filter(pet => {
    const nameLower = (pet.name || '').toLowerCase();
    const breedLower = (pet.breed || '').toLowerCase();
    const ownerLower = (pet.owner || '').toLowerCase();
    const speciesLower = (pet.species || '').toLowerCase();
    const queryLower = searchQuery.toLowerCase().trim();

    const matchesSearch = !queryLower || 
      nameLower.includes(queryLower) ||
      breedLower.includes(queryLower) ||
      ownerLower.includes(queryLower) ||
      speciesLower.includes(queryLower);

    const matchesSpecies = selectedSpeciesFilter === 'All Pet' || 
      (selectedSpeciesFilter === 'Others' 
        ? !['dog', 'cat', 'bird', 'rabbit'].includes(speciesLower)
        : speciesLower === selectedSpeciesFilter.toLowerCase());

    return matchesSearch && matchesSpecies;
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
          <div className="space-y-2">
            <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/30 mb-2">MAIN</p>
            <SidebarLink icon={<LayoutDashboard className="w-5 h-5" />} label="Dashboard" to="/admin-dashboard" />
            <SidebarLink icon={<Users className="w-5 h-5" />} label="Users" to="/admin/users" />
            <SidebarLink icon={<Calendar className="w-5 h-5" />} label="Appointments" to="/admin/appointments" />
            <SidebarLink icon={<CreditCard className="w-5 h-5" />} label="Billing" to="/admin/billing" />
          </div>

          <div className="space-y-2">
            <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/30 mb-2">CLINIC</p>
            <SidebarLink icon={<PawPrint className="w-5 h-5" />} label="Pet Records" active to="/admin/pet-records" />
            <SidebarLink icon={<ShieldCheck className="w-5 h-5" />} label="Doctors / Staff" to="/admin/staff" />
          </div>

          <div className="space-y-2">
            <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/30 mb-2">INSIGHTS</p>
            <SidebarLink icon={<BarChart3 className="w-5 h-5" />} label="Reports" to="/admin/reports" />
            <SidebarLink icon={<MessageSquare className="w-5 h-5" />} label="Feedback" to="/admin/feedback" />
          </div>

          <div className="space-y-2">
            <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/30 mb-2">SYSTEM</p>
            <SidebarLink icon={<Settings className="w-5 h-5" />} label="Settings" to="/admin/settings" />
          </div>
        </nav>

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
          <h2 className="text-lg font-bold text-[#0F172A]">Pet Records Management</h2>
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
              <button onClick={() => navigate('/admin/notifications')} className="p-2 rounded-xl bg-[#F1F5F9] text-[#64748B] hover:text-[#059669] hover:bg-[#D1FAE5]/10 transition-all">
                <Bell className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        <div className="p-8 space-y-6 max-w-7xl mx-auto w-full relative flex-1 flex flex-col">
          {/* Top Section */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 flex-shrink-0">
            <div className="space-y-1">
              <h1 className="text-3xl font-extrabold text-black tracking-tight">Pet Records</h1>
              <p className="text-[#64748B] font-medium text-base">Comprehensive database of all registered pets and their clinical history.</p>
            </div>
            <button 
              onClick={() => { setIsEditing(false); setFormData({ name: '', species: 'Dog', breed: '', owner: '', status: 'Healthy' }); setIsModalOpen(true); }}
              className="bg-[#10B981] text-white px-6 py-3 rounded-2xl font-bold text-sm flex items-center gap-2 hover:bg-[#059669] transition-all shadow-lg shadow-emerald-900/10 active:scale-95"
            >
              <Plus className="w-4 h-4" />
              Add New Record
            </button>
          </div>

          {/* Filters & Search */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200/50 shadow-sm flex-shrink-0">
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto p-1 bg-slate-50 rounded-xl">
              {['All Pet', 'Dog', 'Cat', 'Bird', 'Rabbit', 'Others'].map((tab) => (
                <button 
                  key={tab}
                  onClick={() => setSelectedSpeciesFilter(tab)}
                  className={`px-4 py-2 rounded-lg font-bold text-sm transition-all ${
                    selectedSpeciesFilter === tab 
                      ? 'bg-[#059669] text-white shadow-sm shadow-emerald-200' 
                      : 'text-[#64748B] hover:bg-white hover:text-[#059669]'
                  }`}
                >
                  {tab === 'All Pet' ? 'All Pets' : tab === 'Others' ? 'Others' : tab + 's'}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
                <input 
                  type="text" 
                  placeholder="Search by pet name, breed or owner..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#F1F5F9] border-none text-sm font-medium focus:ring-2 focus:ring-[#059669] focus:bg-white transition-all outline-none"
                />
              </div>
              <div className="relative">
                <button 
                  onClick={() => setIsFilterDropdownOpen(!isFilterDropdownOpen)}
                  className={`p-2 rounded-xl transition-all ${isFilterDropdownOpen || selectedSpeciesFilter !== 'All Pet' ? 'bg-[#D1FAE5]/50 text-[#10B981]' : 'bg-[#F1F5F9] text-[#64748B] hover:text-[#10B981] hover:bg-[#D1FAE5]/10'}`}
                >
                  <Filter className="w-5 h-5" />
                </button>

                {isFilterDropdownOpen && (
                  <>
                    <div className="fixed inset-0 z-30 cursor-default" onClick={() => setIsFilterDropdownOpen(false)} />
                    <div className="absolute right-0 mt-2 w-48 bg-white/95 backdrop-blur-md border border-slate-200/80 rounded-2xl shadow-xl py-2 z-40 animate-in fade-in slide-in-from-top-2 duration-200">
                      <p className="px-4 py-1.5 text-[9px] font-black text-[#64748B] uppercase tracking-wider border-b border-slate-100">Filter by Species</p>
                      {['All Pet', 'Dog', 'Cat', 'Bird', 'Rabbit', 'Others'].map((species) => (
                        <button
                          key={species}
                          onClick={() => {
                            setSelectedSpeciesFilter(species);
                            setIsFilterDropdownOpen(false);
                          }}
                          className={`w-full text-left px-4 py-2.5 text-xs font-bold transition-all flex items-center justify-between ${selectedSpeciesFilter === species ? 'text-[#10B981] bg-[#D1FAE5]/20' : 'text-[#64748B] hover:text-[#10B981] hover:bg-[#D1FAE5]/10'}`}
                        >
                          <span>{species}</span>
                          {selectedSpeciesFilter === species && <div className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />}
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
                  <PawPrint className="w-6 h-6 text-[#10B981] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
                </div>
                <p className="mt-6 text-lg font-black text-[#0F172A] tracking-tight">Syncing pet database...</p>
                <p className="text-sm font-medium text-[#64748B]">Please wait while we fetch the clinical records.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F8FAFC] border-b border-slate-100">
                      <th className="px-6 py-4 text-xs font-bold text-[#94A3B8] uppercase tracking-wider">Pet</th>
                      <th className="px-6 py-4 text-xs font-bold text-[#94A3B8] uppercase tracking-wider">Species / Breed</th>
                      <th className="px-6 py-4 text-xs font-bold text-[#94A3B8] uppercase tracking-wider">Owner</th>
                      <th className="px-6 py-4 text-xs font-bold text-[#94A3B8] uppercase tracking-wider">Status</th>
                      <th className="px-6 py-4 text-xs font-bold text-[#94A3B8] uppercase tracking-wider text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {filteredPets.length > 0 ? (
                      filteredPets.map((pet) => (
                        <tr key={pet.id} className="hover:bg-[#F1F5F9]/50 transition-colors group">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 rounded-2xl bg-[#059669]/10 text-[#059669] font-bold flex items-center justify-center text-sm border border-emerald-500/10 shadow-sm transition-transform group-hover:scale-110">
                                <PawPrint className="w-6 h-6" />
                              </div>
                              <div>
                                <div className="text-sm font-black text-[#0F172A]">{pet.name}</div>
                                <div className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">ID: #{pet.id.slice(0, 5).toUpperCase()}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm font-bold text-[#475569]">{pet.species}</div>
                            <div className="text-xs text-[#64748B] font-medium">{pet.breed}</div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                              <User className="w-3.5 h-3.5 text-[#64748B]" />
                              {pet.owner}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${
                              pet.status === 'Healthy' ? 'bg-emerald-100 text-[#059669]' : 
                              pet.status === 'Treatment' ? 'bg-amber-100 text-amber-600' : 
                              'bg-blue-100 text-blue-600'
                            }`}>
                              {pet.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <button 
                                onClick={() => handleEditClick(pet)}
                                className="p-2 hover:bg-blue-50 rounded-xl text-[#64748B] hover:text-blue-600 transition-all" title="Edit Record">
                                <Edit2 className="w-4.5 h-4.5" />
                              </button>
                              <button 
                                onClick={() => handleDeletePet(pet.id)}
                                className="p-2 hover:bg-red-50 rounded-xl text-[#64748B] hover:text-red-600 transition-all" title="Delete Record">
                                <Trash2 className="w-4.5 h-4.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" className="px-6 py-20 text-center text-[#64748B] font-bold">
                          No pet records found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Modal for Add/Edit Pet */}
          {isModalOpen && (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
              <div className="bg-white w-full max-w-md rounded-[32px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 border border-slate-100">
                <div className="p-8 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
                  <div>
                    <h2 className="text-xl font-black text-[#0F172A] tracking-tight">{isEditing ? 'Edit Pet Record' : 'Add New Pet'}</h2>
                    <p className="text-xs font-medium text-[#64748B] mt-1">Register a new patient in the system.</p>
                  </div>
                </div>
                
                <form className="p-8 space-y-5" onSubmit={handleSavePet}>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest ml-1">Pet Name</label>
                    <input 
                      type="text" 
                      value={formData.name}
                      onChange={(e) => {
                        setFormData({...formData, name: e.target.value});
                        if (errors.name) setErrors({...errors, name: null});
                      }}
                      className={`w-full px-4 py-3 rounded-xl bg-slate-50 border ${errors.name ? 'border-red-500' : 'border-none'} text-sm font-bold text-[#0F172A] focus:ring-2 focus:ring-[#10B981] transition-all outline-none`}
                      placeholder="e.g. Buddy"
                    />
                    {errors.name && <p className="text-[10px] font-bold text-red-500 ml-1">{errors.name}</p>}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest ml-1">Species</label>
                      <select 
                        value={formData.species}
                        onChange={(e) => setFormData({...formData, species: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none text-sm font-bold text-[#0F172A] focus:ring-2 focus:ring-[#10B981] transition-all outline-none appearance-none cursor-pointer"
                      >
                        <option value="Dog">Dog</option>
                        <option value="Cat">Cat</option>
                        <option value="Bird">Bird</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest ml-1">Breed</label>
                      <input 
                        type="text" 
                        value={formData.breed}
                        onChange={(e) => {
                          setFormData({...formData, breed: e.target.value});
                          if (errors.breed) setErrors({...errors, breed: null});
                        }}
                        className={`w-full px-4 py-3 rounded-xl bg-slate-50 border ${errors.breed ? 'border-red-500' : 'border-none'} text-sm font-bold text-[#0F172A] focus:ring-2 focus:ring-[#10B981] transition-all outline-none`}
                        placeholder="e.g. Golden Retriever"
                      />
                      {errors.breed && <p className="text-[10px] font-bold text-red-500 ml-1">{errors.breed}</p>}
                    </div>
                  </div>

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
                      placeholder="e.g. Kamal Silva"
                    />
                    {errors.owner && <p className="text-[10px] font-bold text-red-500 ml-1">{errors.owner}</p>}
                  </div>

                  <div className="space-y-2 pb-2">
                    <label className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest ml-1">Status</label>
                    <select 
                      value={formData.status}
                      onChange={(e) => setFormData({...formData, status: e.target.value})}
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none text-sm font-bold text-[#0F172A] focus:ring-2 focus:ring-[#10B981] transition-all outline-none"
                    >
                      <option value="Healthy">Healthy</option>
                      <option value="Treatment">Treatment</option>
                      <option value="Recovery">Recovery</option>
                    </select>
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
                          Processing...
                        </>
                      ) : (
                        isEditing ? 'Update Pet' : 'Add Pet'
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
                  <p className="text-[10px] text-white/60 font-medium">{toastConfig.type === 'error' ? 'Something went wrong.' : 'The system has been updated.'}</p>
                </div>
              </div>
            </div>
          )}
         </div>
      </div>
    </div>
  );
};

export default AdminPetRecords;
