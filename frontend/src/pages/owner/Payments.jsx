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
  Receipt,
  Loader2,
  ChevronRight,
  Download,
  AlertCircle,
  CheckCircle2,
  FileText
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { db } from '../../config/firestore';
import { collection, onSnapshot, query, where, orderBy, doc, updateDoc } from 'firebase/firestore';

const Payments = () => {
  const navigate = useNavigate();
  const currentDate = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  
  const [loading, setLoading] = useState(true);
  const [bills, setBills] = useState([]);
  const [filter, setFilter] = useState('All');
  const [submitting, setSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [selectedServiceFilter, setSelectedServiceFilter] = useState('All');
  const ownerName = localStorage.getItem('userName') || 'Pet Owner';

  const logout = () => {
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    navigate('/login');
  };

  const handlePayment = async (billId) => {
    if (!window.confirm("Do you want to proceed with the payment?")) return;
    setSubmitting(true);
    try {
      const billRef = doc(db, 'bills', billId);
      await updateDoc(billRef, {
        status: 'Paid',
        paidAt: new Date().toISOString()
      });
      alert("Payment successful!");
    } catch (error) {
      console.error("Error making payment:", error);
      alert("Payment failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    const q = query(collection(db, 'bills'), where('owner', '==', ownerName));
    const unsubscribe = onSnapshot(q, 
      (snapshot) => {
        const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setBills(list);
        setLoading(false);
      },
      (error) => {
        console.error("Payments Listener Error:", error);
        setLoading(false);
      }
    );
    return () => unsubscribe();
  }, [ownerName]);

  const filteredBills = bills.filter(bill => {
    // 1. Status Filter (All, Paid, Pending)
    let matchesStatus = true;
    if (filter === 'Paid') matchesStatus = bill.status === 'Paid';
    else if (filter === 'Pending') matchesStatus = bill.status === 'Pending';

    // 2. Service Filter from Dropdown
    const matchesService = selectedServiceFilter === 'All' || bill.service === selectedServiceFilter;

    // 3. Search text matching invoice ID, service type or status
    const searchLower = searchQuery.toLowerCase();
    const invoiceId = `INV-${bill.id.slice(0, 5).toUpperCase()}`;
    const matchesSearch = !searchQuery || 
      (invoiceId.toLowerCase().includes(searchLower)) ||
      (bill.service && bill.service.toLowerCase().includes(searchLower)) ||
      (bill.status && bill.status.toLowerCase().includes(searchLower));

    return matchesStatus && matchesService && matchesSearch;
  });

  const totalOutstanding = bills
    .filter(b => b.status === 'Pending')
    .reduce((sum, b) => sum + parseFloat(b.amount || 0), 0);
  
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
            <SidebarLink icon={<Clock className="w-5 h-5" />} label="Reminders" badge="0" badgeColor="bg-emerald-100 text-[#059669]" to="/reminders" />
          </div>

          <div className="space-y-2">
            <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/30 mb-2">SERVICES</p>
            <SidebarLink icon={<Calendar className="w-5 h-5" />} label="My Appointments" to="/appointments" />
            <SidebarLink icon={<CreditCard className="w-5 h-5" />} label="Payments" to="/payments" active />
          </div>

          <div className="space-y-2">
            <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/30 mb-2">CONNECT</p>
            <SidebarLink icon={<MessageSquare className="w-5 h-5" />} label="Feedback" to="/feedback" />
            <SidebarLink icon={<Bell className="w-5 h-5" />} label="Notifications" badge="0" to="/notifications" />
          </div>

          <div className="space-y-2">
            <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/30 mb-2">SYSTEM</p>
            <SidebarLink icon={<Settings className="w-5 h-5" />} label="Settings" to="/settings" />
          </div>
        </nav>

        {/* Bottom Section */}
        <div className="p-6 border-t border-emerald-800/50 mt-auto space-y-4">
          <Link to="/profile" className="flex items-center gap-4 bg-[#022c22] p-4 rounded-3xl transition-all border border-emerald-800/30 group">
            <div className="w-10 h-10 rounded-full bg-[#059669]/20 flex items-center justify-center flex-shrink-0 border border-emerald-500/20">
              <span className="text-sm font-bold text-[#ecfdf5]">PO</span>
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-[#ecfdf5] truncate">Pet Owner</h3>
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
          <h2 className="text-lg font-bold text-[#0F172A]">Payments</h2>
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
          {/* Welcome Section */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 flex-shrink-0">
            <div className="space-y-1">
              <h1 className="text-3xl font-extrabold text-[#0F172A] tracking-tight" style={{ fontFamily: "'Outfit', sans-serif" }}>Payments & Billing</h1>
              <p className="text-[#64748B] font-medium text-base">Manage your invoices and view your payment history.</p>
            </div>
            {totalOutstanding > 0 && (
              <button className="bg-rose-500 text-white px-8 py-3 rounded-xl font-bold text-sm flex items-center gap-2 hover:brightness-90 transition-all shadow-lg shadow-rose-900/20 active:scale-95">
                <CreditCard className="w-4 h-4" />
                Pay Total: Rs. {totalOutstanding.toLocaleString()}
              </button>
            )}
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
             <div className="bg-white p-6 rounded-[2rem] border border-slate-200/50 shadow-sm">
                <p className="text-[10px] font-bold text-[#64748B] uppercase tracking-widest mb-1">Total Outstanding</p>
                <p className="text-2xl font-black text-rose-500">Rs. {totalOutstanding.toLocaleString()}</p>
             </div>
             <div className="bg-white p-6 rounded-[2rem] border border-slate-200/50 shadow-sm">
                <p className="text-[10px] font-bold text-[#64748B] uppercase tracking-widest mb-1">Total Paid</p>
                <p className="text-2xl font-black text-emerald-600">Rs. {bills.filter(b => b.status === 'Paid').reduce((sum, b) => sum + parseFloat(b.amount || 0), 0).toLocaleString()}</p>
             </div>
             <div className="bg-white p-6 rounded-[2rem] border border-slate-200/50 shadow-sm">
                <p className="text-[10px] font-bold text-[#64748B] uppercase tracking-widest mb-1">Total Invoices</p>
                <p className="text-2xl font-black text-[#0F172A]">{bills.length}</p>
             </div>
          </div>

          {/* Filters & Search */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200/50 shadow-sm">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              {['All', 'Pending', 'Paid'].map((f) => (
                <button 
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-4 py-2 rounded-lg font-bold text-sm transition-all ${filter === f ? 'bg-[#D1FAE5]/30 text-[#10B981]' : 'text-[#64748B] hover:bg-[#F1F5F9]'}`}
                >
                  {f}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto relative">
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search invoices..." 
                  className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#F1F5F9] border-none text-sm font-medium focus:ring-2 focus:ring-[#0D9488] focus:bg-white transition-all outline-none"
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

          {loading ? (
             <div className="flex-1 flex flex-col items-center justify-center p-12">
                <Loader2 className="w-12 h-12 text-[#10B981] animate-spin mb-4" />
                <p className="text-lg font-bold text-[#64748B]">Fetching billing history...</p>
             </div>
          ) : filteredBills.length > 0 ? (
            <div className="bg-white border border-slate-200/50 rounded-[32px] overflow-hidden shadow-sm">
               <table className="w-full text-left border-collapse">
                  <thead>
                     <tr className="bg-slate-50/50 border-b border-slate-100">
                        <th className="px-6 py-4 text-[10px] font-bold text-[#64748B] uppercase tracking-widest">Invoice</th>
                        <th className="px-6 py-4 text-[10px] font-bold text-[#64748B] uppercase tracking-widest">Date</th>
                        <th className="px-6 py-4 text-[10px] font-bold text-[#64748B] uppercase tracking-widest">Service</th>
                        <th className="px-6 py-4 text-[10px] font-bold text-[#64748B] uppercase tracking-widest">Amount</th>
                        <th className="px-6 py-4 text-[10px] font-bold text-[#64748B] uppercase tracking-widest">Status</th>
                        <th className="px-6 py-4 text-[10px] font-bold text-[#64748B] uppercase tracking-widest text-right">Actions</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                     {filteredBills.map((bill) => (
                        <tr key={bill.id} className="hover:bg-slate-50/50 transition-colors group">
                           <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                 <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 group-hover:bg-white transition-colors">
                                    <FileText className="w-4 h-4" />
                                 </div>
                                 <span className="text-sm font-bold text-[#0F172A]">INV-{bill.id.slice(0, 5).toUpperCase()}</span>
                              </div>
                           </td>
                           <td className="px-6 py-4 text-sm font-medium text-[#64748B]">{bill.date || 'N/A'}</td>
                           <td className="px-6 py-4 text-sm font-bold text-[#0F172A]">{bill.service}</td>
                           <td className="px-6 py-4 text-sm font-black text-[#0F172A]">Rs. {parseFloat(bill.amount).toLocaleString()}</td>
                           <td className="px-6 py-4">
                              <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                                 bill.status === 'Paid' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'
                              }`}>
                                 {bill.status}
                              </span>
                           </td>
                           <td className="px-6 py-4 text-right">
                              <div className="flex items-center justify-end gap-2">
                                 {bill.status === 'Pending' && (
                                   <button 
                                     onClick={() => handlePayment(bill.id)}
                                     disabled={submitting}
                                     className="px-4 py-1.5 rounded-lg bg-emerald-600 text-white text-[10px] font-bold hover:bg-emerald-700 transition-all disabled:opacity-50"
                                   >
                                     {submitting ? '...' : 'Pay Now'}
                                   </button>
                                 )}
                                 <button className="p-2 rounded-lg bg-slate-100 text-[#64748B] hover:text-[#10B981] hover:bg-emerald-50 transition-all">
                                    <Download className="w-4 h-4" />
                                 </button>
                              </div>
                           </td>
                        </tr>
                     ))}
                  </tbody>
               </table>
            </div>
          ) : (
            /* Empty State */
            <div className="bg-white border border-slate-200/50 rounded-[24px] p-12 flex flex-col items-center justify-center flex-1 shadow-sm min-h-[300px]">
               <div className="w-20 h-20 bg-[#D1FAE5]/30 rounded-[2rem] flex items-center justify-center mb-6">
                  <Receipt className="w-10 h-10 text-[#10B981]" />
               </div>
               <h3 className="text-xl font-bold text-[#0F172A] mb-2">No invoices found</h3>
               <p className="text-sm font-medium text-[#64748B] text-center max-w-md">You don't have any billing history at the moment. All your future service invoices will appear here.</p>
            </div>
          )}

        </div>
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

export default Payments;
