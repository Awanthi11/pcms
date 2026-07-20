import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  DollarSign, 
  Tag, 
  MoreVertical,
  CheckCircle2,
  AlertCircle,
  LayoutGrid,
  List,
  LayoutDashboard,
  Users,
  Calendar,
  CreditCard,
  MessageSquare,
  Bell,
  Settings,
  PawPrint,
  LogOut,
  User,
  ShieldCheck,
  BarChart3
} from 'lucide-react';
import { db } from '../../config/firestore';
import { useNavigate, Link } from 'react-router-dom';
import { 
  collection, 
  addDoc, 
  onSnapshot, 
  doc, 
  deleteDoc, 
  updateDoc,
  query,
  orderBy 
} from 'firebase/firestore';

const AdminServices = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentService, setCurrentService] = useState({ name: '', price: '', category: 'Consultation' });
  const [isEditing, setIsEditing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // grid or list
  const navigate = useNavigate();
  const userName = localStorage.getItem('userName') || 'Awanthi';

  const categories = ['Consultation', 'Vaccination', 'Surgery', 'Laboratory', 'Pharmacy', 'Other'];

  useEffect(() => {
    const q = query(collection(db, 'services'), orderBy('name', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const servicesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setServices(servicesData);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!currentService.name || !currentService.price) return;

    try {
      if (isEditing) {
        await updateDoc(doc(db, 'services', currentService.id), {
          name: currentService.name,
          price: parseFloat(currentService.price),
          category: currentService.category
        });
      } else {
        await addDoc(collection(db, 'services'), {
          name: currentService.name,
          price: parseFloat(currentService.price),
          category: currentService.category,
          createdAt: new Date().toISOString()
        });
      }
      resetForm();
    } catch (error) {
      console.error("Error saving service:", error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this service?")) {
      await deleteDoc(doc(db, 'services', id));
    }
  };

  const handleEdit = (service) => {
    setCurrentService(service);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setCurrentService({ name: '', price: '', category: 'Consultation' });
    setIsEditing(false);
    setIsModalOpen(false);
  };

  const filteredServices = services.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const logout = () => {
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    navigate('/login');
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
            <SidebarLink icon={<PawPrint className="w-5 h-5" />} label="Pet Records" to="/admin/pet-records" />
            <SidebarLink icon={<ShieldCheck className="w-5 h-5" />} label="Doctors / Staff" to="/admin/staff" />
          </div>

          <div className="space-y-2">
            <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/30 mb-2">INSIGHTS</p>
            <SidebarLink icon={<BarChart3 className="w-5 h-5" />} label="Reports" to="/admin/reports" />
            <SidebarLink icon={<DollarSign className="w-5 h-5" />} label="Services & Pricing" active to="/admin/services" />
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
          <button onClick={logout} className="w-full flex items-center gap-4 px-4 py-3 rounded-2xl text-[#D1FAE5]/70 hover:bg-red-500/10 hover:text-red-400 transition-all group">
            <div className="text-[#D1FAE5]/50 group-hover:text-red-400 transition-colors">
              <LogOut className="w-5 h-5" />
            </div>
            <span className="text-sm font-bold">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto bg-[#F8FAFC]">
        <div className="p-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
            <div className="space-y-1">
              <h1 className="text-3xl font-black text-[#0F172A] tracking-tight">Services & Pricing</h1>
              <p className="text-sm font-bold text-[#64748B] uppercase tracking-widest">Manage clinic service catalog and rates</p>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex bg-white p-1 rounded-xl shadow-sm border border-slate-200">
                <button 
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-[#10B981] text-white shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
                >
                    <LayoutGrid size={20} />
                </button>
                <button 
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-[#10B981] text-white shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
                >
                    <List size={20} />
                </button>
              </div>
              <button 
                onClick={() => setIsModalOpen(true)}
                className="flex items-center gap-2 bg-[#10B981] text-white px-6 py-3 rounded-2xl font-bold shadow-xl shadow-emerald-900/10 hover:brightness-95 transition-all"
              >
                <Plus size={20} />
                Add New Service
              </button>
            </div>
          </div>

          {/* Stats Quick View */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            <div className="bg-white p-6 rounded-[2rem] border border-slate-200/50 shadow-sm flex items-center gap-5">
                <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-[#10B981]">
                  <Tag size={28} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Total Services</p>
                  <p className="text-2xl font-black text-slate-800">{services.length}</p>
                </div>
            </div>
            <div className="bg-white p-6 rounded-[2rem] border border-slate-200/50 shadow-sm flex items-center gap-5">
                <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-500">
                  <DollarSign size={28} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Avg. Rate</p>
                  <p className="text-2xl font-black text-slate-800">
                      Rs. {services.length ? (services.reduce((acc, curr) => acc + curr.price, 0) / services.length).toFixed(0) : 0}
                  </p>
                </div>
            </div>
            <div className="bg-white p-6 rounded-[2rem] border border-slate-200/50 shadow-sm flex items-center gap-5">
                <div className="w-14 h-14 bg-purple-50 rounded-2xl flex items-center justify-center text-purple-500">
                  <CheckCircle2 size={28} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Status</p>
                  <p className="text-2xl font-black text-emerald-500">Active</p>
                </div>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="mb-8 relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
              <Search size={20} />
            </div>
            <input 
              type="text" 
              placeholder="Search by service name or category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-200 py-4 pl-12 pr-4 rounded-2xl text-slate-700 font-semibold focus:ring-2 focus:ring-[#10B981] outline-none transition-all shadow-sm"
            />
          </div>

          {/* Services Display */}
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : filteredServices.length > 0 ? (
            viewMode === 'grid' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredServices.map((service) => (
                  <div key={service.id} className="bg-white p-6 rounded-[2.5rem] border border-slate-200/50 shadow-sm hover:shadow-md transition-all group">
                    <div className="flex justify-between items-start mb-4">
                      <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                        service.category === 'Surgery' ? 'bg-red-50 text-red-500' :
                        service.category === 'Vaccination' ? 'bg-emerald-50 text-emerald-500' :
                        'bg-blue-50 text-blue-500'
                      }`}>
                        {service.category}
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => handleEdit(service)} className="p-2 hover:bg-slate-50 rounded-xl text-slate-400 hover:text-emerald-500 transition-colors">
                          <Edit2 size={16} />
                        </button>
                        <button onClick={() => handleDelete(service.id)} className="p-2 hover:bg-slate-50 rounded-xl text-slate-400 hover:text-red-500 transition-colors">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                    <h3 className="text-xl font-bold text-slate-800 mb-2">{service.name}</h3>
                    <div className="flex items-baseline gap-2 mt-4 pt-4 border-t border-slate-50">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Rate:</span>
                      <span className="text-2xl font-black text-[#10B981]">Rs. {service.price.toLocaleString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-[2.5rem] border border-slate-200/50 shadow-sm overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-slate-50">
                      <tr>
                          <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Service Name</th>
                          <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Category</th>
                          <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Price (Rs)</th>
                          <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredServices.map((service) => (
                          <tr key={service.id} className="hover:bg-slate-50/50 transition-colors group">
                            <td className="px-8 py-5">
                                <p className="font-bold text-slate-800">{service.name}</p>
                            </td>
                            <td className="px-8 py-5">
                                <span className="px-3 py-1 bg-slate-100 rounded-full text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                  {service.category}
                                </span>
                            </td>
                            <td className="px-8 py-5">
                                <p className="font-black text-[#10B981]">Rs. {service.price.toLocaleString()}</p>
                            </td>
                            <td className="px-8 py-5">
                                <div className="flex gap-4">
                                  <button onClick={() => handleEdit(service)} className="text-slate-400 hover:text-emerald-500 transition-colors"><Edit2 size={18} /></button>
                                  <button onClick={() => handleDelete(service.id)} className="text-slate-400 hover:text-red-500 transition-colors"><Trash2 size={18} /></button>
                                </div>
                            </td>
                          </tr>
                      ))}
                    </tbody>
                </table>
              </div>
            )
          ) : (
            <div className="bg-white p-20 rounded-[3rem] border border-dashed border-slate-200 flex flex-col items-center text-center">
              <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 mb-6">
                  <AlertCircle size={40} />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">No services found</h3>
              <p className="text-slate-500 max-w-xs mx-auto">Start by adding your first clinic service or product to the catalog.</p>
              <button 
                onClick={() => setIsModalOpen(true)}
                className="mt-8 bg-[#10B981] text-white px-8 py-3 rounded-2xl font-bold shadow-lg shadow-emerald-100"
              >
                Add First Service
              </button>
            </div>
          )}

          {/* Modal Overlay */}
          {isModalOpen && (
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-6">
              <div className="bg-white w-full max-w-md rounded-[3rem] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-300">
                <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-[#F8FAFC]/50">
                  <h3 className="text-xl font-black text-slate-800">{isEditing ? 'Edit Service' : 'Add New Service'}</h3>
                  <button onClick={resetForm} className="p-2 hover:bg-slate-200/50 rounded-xl transition-colors text-slate-400">
                    <MoreVertical size={20} />
                  </button>
                </div>
                
                <form onSubmit={handleSubmit} className="p-8 space-y-6">
                  <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Service Name</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Annual Vaccination"
                        value={currentService.name}
                        onChange={(e) => setCurrentService({...currentService, name: e.target.value})}
                        className="w-full bg-slate-100 border-none py-4 px-6 rounded-2xl text-slate-700 font-bold outline-none focus:ring-2 focus:ring-[#10B981] transition-all"
                        required
                      />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Category</label>
                        <select 
                          value={currentService.category}
                          onChange={(e) => setCurrentService({...currentService, category: e.target.value})}
                          className="w-full bg-slate-100 border-none py-4 px-6 rounded-2xl text-slate-700 font-bold outline-none focus:ring-2 focus:ring-[#10B981] transition-all appearance-none cursor-pointer"
                        >
                          {categories.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Price (Rs.)</label>
                        <input 
                          type="number" 
                          placeholder="0.00"
                          value={currentService.price}
                          onChange={(e) => setCurrentService({...currentService, price: e.target.value})}
                          className="w-full bg-slate-100 border-none py-4 px-6 rounded-2xl text-[#10B981] font-black outline-none focus:ring-2 focus:ring-[#10B981] transition-all"
                          required
                        />
                      </div>
                  </div>

                  <div className="flex gap-4 pt-4">
                      <button 
                        type="button"
                        onClick={resetForm}
                        className="flex-1 bg-slate-100 text-slate-600 font-bold py-4 rounded-2xl hover:bg-slate-200 transition-all"
                      >
                        Cancel
                      </button>
                      <button 
                        type="submit"
                        className="flex-[2] bg-[#10B981] text-white font-bold py-4 rounded-2xl shadow-lg shadow-emerald-100 hover:brightness-95 transition-all"
                      >
                        {isEditing ? 'Save Changes' : 'Create Service'}
                      </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div> {/* Close p-8 */}
      </div> {/* Close Main Content Area */}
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

export default AdminServices;
