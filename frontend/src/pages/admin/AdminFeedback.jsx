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
  Search,
  Filter,
  Star,
  MessageCircle,
  User,
  PawPrint,
  LogOut,
  MoreVertical,
  CheckCircle2,
  Heart,
  Clock,
  Plus,
  BarChart3,
  ShieldCheck,
  Loader2
} from 'lucide-react';
import { db } from '../../config/firestore';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';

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

const AdminFeedback = () => {
  const [activeTab, setActiveTab] = React.useState('All Reviews');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [feedbackList, setFeedbackList] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [selectedStarFilter, setSelectedStarFilter] = React.useState('All');
  const [showFilterDropdown, setShowFilterDropdown] = React.useState(false);
  const navigate = useNavigate();
  const currentDate = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  
  const userName = localStorage.getItem('userName') || 'Awanthi';
  const initials = userName.split(' ').map(n => n[0]).join('').toUpperCase();

  const logout = () => {
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    navigate('/login');
  };

  const parseDate = (val) => {
    if (!val) return null;
    if (val instanceof Date) return val;
    if (typeof val.toDate === 'function') return val.toDate();
    if (val.seconds) return new Date(val.seconds * 1000);
    const parsed = new Date(val);
    return isNaN(parsed.getTime()) ? null : parsed;
  };

  const formatDate = (val) => {
    const d = parseDate(val);
    if (!d) return 'N/A';
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  React.useEffect(() => {
    setLoading(true);
    const feedbackRef = collection(db, 'feedback');
    const q = query(feedbackRef);
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      // Sort newest first onParsed Date
      list.sort((a, b) => {
        const dA = parseDate(a.date) || parseDate(a.timestamp) || new Date(0);
        const dB = parseDate(b.date) || parseDate(b.timestamp) || new Date(0);
        return dB - dA;
      });

      setFeedbackList(list);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching feedback:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const filteredFeedback = feedbackList.filter(fb => {
    // 1. Tab Filter
    const matchesTab = 
      activeTab === 'All Reviews' || 
      (activeTab === 'High Rated' && fb.rating >= 4) ||
      (activeTab === 'Critical' && fb.rating <= 2);
    
    // 2. Star Filter
    let matchesStar = true;
    if (selectedStarFilter !== 'All') {
      const starNum = parseInt(selectedStarFilter);
      matchesStar = fb.rating === starNum;
    }
    
    // 3. Search Filter
    const ownerName = fb.owner || '';
    const commentText = fb.comment || '';
    const matchesSearch = 
      ownerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      commentText.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesTab && matchesStar && matchesSearch;
  });

  const avgRating = filteredFeedback.length > 0 
    ? filteredFeedback.reduce((sum, fb) => sum + fb.rating, 0) / filteredFeedback.length 
    : 0;
  
  const positiveFeedbackPercent = filteredFeedback.length > 0
    ? (filteredFeedback.filter(fb => fb.rating >= 4).length / filteredFeedback.length) * 100
    : 0;

  const stats = {
    avgRating,
    totalReviews: filteredFeedback.length,
    positiveFeedback: positiveFeedbackPercent.toFixed(0)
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
            <SidebarLink icon={<ShieldCheck className="w-5 h-5" />} label="Doctors / Staff" to="/admin/staff" />
          </div>

          {/* INSIGHTS Section */}
          <div className="space-y-2">
            <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/30 mb-2">INSIGHTS</p>
            <SidebarLink icon={<BarChart3 className="w-5 h-5" />} label="Reports" to="/admin/reports" />
            <SidebarLink icon={<MessageSquare className="w-5 h-5" />} label="Feedback" active to="/admin/feedback" />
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
          <h2 className="text-lg font-bold text-[#0F172A]">Patient Feedback</h2>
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
              <h1 className="text-3xl font-extrabold text-black tracking-tight">Feedback & Reviews</h1>
              <p className="text-[#64748B] font-medium text-base">Monitor patient satisfaction and clinical service reviews.</p>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 flex-shrink-0">
            <div className="bg-white border border-slate-200/50 rounded-[24px] p-6 shadow-sm flex items-center gap-5">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-500">
                <Star className="w-6 h-6 fill-current" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#64748B] mb-0.5">Average Rating</p>
                <h4 className={`text-2xl font-black ${stats.avgRating === 0 ? 'text-[#94A3B8]' : 'text-[#059669]'}`}>{stats.avgRating.toFixed(1)}</h4>
              </div>
            </div>
            <div className="bg-white border border-slate-200/50 rounded-[24px] p-6 shadow-sm flex items-center gap-5">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-500">
                <MessageCircle className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#64748B] mb-0.5">Total Reviews</p>
                <h4 className={`text-2xl font-black ${stats.totalReviews === 0 ? 'text-[#94A3B8]' : 'text-[#059669]'}`}>{stats.totalReviews}</h4>
              </div>
            </div>
            <div className="bg-white border border-slate-200/50 rounded-[24px] p-6 shadow-sm flex items-center gap-5">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 flex items-center justify-center text-rose-500">
                <Heart className="w-6 h-6 fill-current" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#64748B] mb-0.5">Positive Feedback</p>
                <h4 className={`text-2xl font-black ${stats.positiveFeedback === 0 ? 'text-[#94A3B8]' : 'text-[#059669]'}`}>{stats.positiveFeedback}%</h4>
              </div>
            </div>
          </div>

          {/* Filters & Search */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200/50 shadow-sm flex-shrink-0">
            <div className="flex items-center gap-2 w-full sm:w-auto p-1 bg-slate-50 rounded-xl">
              {['All Reviews', 'High Rated', 'Critical'].map((tab) => (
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
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
                <input 
                  type="text" 
                  placeholder={`Search in ${activeTab.toLowerCase()}...`} 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#F1F5F9] border-none text-sm font-medium focus:ring-2 focus:ring-[#059669] focus:bg-white transition-all outline-none"
                />
              </div>
              <div className="relative">
                <button 
                  onClick={() => setShowFilterDropdown(!showFilterDropdown)}
                  className={`p-2 rounded-xl transition-all ${
                    showFilterDropdown 
                      ? 'bg-[#D1FAE5]/50 text-[#059669]' 
                      : 'bg-[#F1F5F9] text-[#64748B] hover:text-[#10B981] hover:bg-[#D1FAE5]/10'
                  }`}
                >
                  <Filter className="w-5 h-5" />
                </button>

                {showFilterDropdown && (
                  <>
                    <div className="fixed inset-0 z-30 cursor-default" onClick={() => setShowFilterDropdown(false)} />
                    <div className="absolute right-0 mt-2 w-48 bg-white/95 backdrop-blur-md border border-slate-200/80 rounded-2xl shadow-xl py-2 z-40 animate-in fade-in slide-in-from-top-2 duration-200">
                      <p className="px-4 py-1.5 text-[9px] font-black text-[#64748B] uppercase tracking-wider border-b border-slate-100">Filter by Rating</p>
                      {['All', '5 Stars', '4 Stars', '3 Stars', '2 Stars', '1 Star'].map((option) => (
                        <button
                          key={option}
                          onClick={() => {
                            setSelectedStarFilter(option);
                            setShowFilterDropdown(false);
                          }}
                          className={`w-full text-left px-4 py-2.5 text-xs font-bold transition-all flex items-center justify-between ${
                            selectedStarFilter === option 
                              ? 'text-[#059669] bg-[#D1FAE5]/20' 
                              : 'text-[#64748B] hover:text-[#059669] hover:bg-[#D1FAE5]/10'
                          }`}
                        >
                          <span>{option === 'All' ? 'All Stars' : option}</span>
                          {selectedStarFilter === option && <div className="w-1.5 h-1.5 rounded-full bg-[#059669]" />}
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
                <Loader2 className="w-12 h-12 text-[#059669] animate-spin mb-4" />
                <p className="text-lg font-bold text-[#64748B]">Loading feedback reviews...</p>
              </div>
            ) : (
              <>
                {filteredFeedback.length > 0 && (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-[#F8FAFC] border-b border-slate-100">
                          <th className="px-6 py-4 text-xs font-bold text-[#94A3B8] uppercase tracking-wider">Date</th>
                          <th className="px-6 py-4 text-xs font-bold text-[#94A3B8] uppercase tracking-wider">Pet Owner</th>
                          <th className="px-6 py-4 text-xs font-bold text-[#94A3B8] uppercase tracking-wider">Rating</th>
                          <th className="px-6 py-4 text-xs font-bold text-[#94A3B8] uppercase tracking-wider">Comment</th>
                          <th className="px-6 py-4 text-xs font-bold text-[#94A3B8] uppercase tracking-wider text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {filteredFeedback.map((fb) => (
                          <tr key={fb.id} className="hover:bg-[#F1F5F9]/50 transition-colors">
                            <td className="px-6 py-4">
                              <span className="text-sm font-bold text-[#64748B]">
                                {formatDate(fb.date || fb.timestamp)}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-emerald-50 text-[#059669] font-bold flex items-center justify-center text-sm border border-emerald-100 shadow-sm">
                                  {(fb.owner || 'Pet Owner').charAt(0)}
                                </div>
                                <span className="text-sm font-bold text-[#0F172A]">{fb.owner || 'Pet Owner'}</span>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-1">
                                {[...Array(5)].map((_, i) => (
                                  <Star key={i} className={`w-4 h-4 ${i < fb.rating ? 'text-amber-400 fill-current' : 'text-slate-200'}`} />
                                ))}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <p className="text-sm text-[#475569] font-medium max-w-md line-clamp-1 italic">"{fb.comment || 'No comment provided'}"</p>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <div className="flex items-center justify-end gap-1">
                                <button className="p-2 hover:bg-emerald-50 rounded-xl text-[#64748B] hover:text-[#059669] transition-all">
                                  <CheckCircle2 className="w-4.5 h-4.5" />
                                </button>
                                <button className="p-2 hover:bg-slate-100 rounded-xl text-[#64748B] transition-all">
                                  <MoreVertical className="w-4.5 h-4.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {filteredFeedback.length === 0 && (
                  <div className="flex-1 flex flex-col items-center justify-center p-12 bg-slate-50/30">
                    <div className="w-24 h-24 bg-white rounded-[2.5rem] flex items-center justify-center mb-6 shadow-sm border border-slate-100">
                      <MessageCircle className="w-10 h-10 text-slate-300" />
                    </div>
                    <h3 className="text-2xl font-black text-[#0F172A] mb-2 tracking-tight">No {activeTab.toLowerCase()} found</h3>
                    <p className="text-sm font-medium text-[#64748B] text-center max-w-md">Feedback and reviews matching this category will be displayed here once received.</p>
                    <button 
                      onClick={() => {
                        setActiveTab('All Reviews');
                        setSelectedStarFilter('All');
                        setSearchQuery('');
                      }}
                      className="mt-8 bg-white text-[#059669] border-2 border-[#059669] px-8 py-3 rounded-2xl font-bold text-sm hover:bg-[#059669] hover:text-white transition-all active:scale-95 shadow-sm"
                    >
                      Reset All Filters
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};



export default AdminFeedback;
