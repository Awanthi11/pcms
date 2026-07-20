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
  Loader2,
  ChevronRight,
  MapPin,
  CheckCircle2,
  Clock3,
  X
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { db } from '../../config/firestore';
import { collection, onSnapshot, query, where, orderBy, addDoc, serverTimestamp, doc, updateDoc, deleteDoc } from 'firebase/firestore';

const MyAppointments = () => {
  const navigate = useNavigate();
  const currentDate = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  
  const [loading, setLoading] = useState(true);
  const [appointments, setAppointments] = useState([]);
  const [pets, setPets] = useState([]);
  const [filter, setFilter] = useState('Upcoming');
  const [showBookModal, setShowBookModal] = useState(false);
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [selectedApp, setSelectedApp] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [selectedServiceFilter, setSelectedServiceFilter] = useState('All');
  const ownerName = localStorage.getItem('userName') || 'Pet Owner';

  const [booking, setBooking] = useState({
    pet: '',
    service: 'Checkup',
    date: '',
    time: '10:00 AM',
    notes: ''
  });

  const [rescheduleData, setRescheduleData] = useState({
    date: '',
    time: '10:00 AM'
  });

  const logout = () => {
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    navigate('/login');
  };

  const handleBookAppointment = async (e) => {
    e.preventDefault();
    if (!booking.pet) {
      alert("Please select a pet");
      return;
    }
    setSubmitting(true);
    try {
      await addDoc(collection(db, 'appointments'), {
        ...booking,
        owner: ownerName,
        status: 'Pending',
        createdAt: serverTimestamp()
      });
      setShowBookModal(false);
      setBooking({ pet: '', service: 'Checkup', date: '', time: '10:00 AM', notes: '' });
    } catch (error) {
      console.error("Error booking appointment:", error);
      alert("Failed to book appointment. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReschedule = async (e) => {
    e.preventDefault();
    if (!selectedApp) return;
    setSubmitting(true);
    try {
      await updateDoc(doc(db, 'appointments', selectedApp.id), {
        date: rescheduleData.date,
        time: rescheduleData.time,
        status: 'Pending'
      });
      setShowRescheduleModal(false);
      setSelectedApp(null);
    } catch (error) {
      console.error("Error rescheduling appointment:", error);
      alert("Failed to reschedule. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelAppointment = async (id) => {
    if (window.confirm("Are you sure you want to cancel this appointment?")) {
      try {
        await updateDoc(doc(db, 'appointments', id), {
          status: 'Cancelled'
        });
      } catch (error) {
        console.error("Error cancelling appointment:", error);
      }
    }
  };

  useEffect(() => {
    setLoading(true);
    
    // Appointments Listener
    const qApp = query(collection(db, 'appointments'), where('owner', '==', ownerName));
    const unsubscribeApp = onSnapshot(qApp, 
      (snapshot) => {
        const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setAppointments(list);
        setLoading(false);
      },
      (error) => {
        console.error("Appointments Listener Error:", error);
        setLoading(false);
      }
    );

    // Pets Listener (for dropdown)
    const qPets = query(collection(db, 'pets'), where('owner', '==', ownerName));
    const unsubscribePets = onSnapshot(qPets, (snapshot) => {
       const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
       setPets(list);
       if (list.length > 0 && !booking.pet) {
         setBooking(prev => ({ ...prev, pet: list[0].name }));
       }
    });

    return () => {
      unsubscribeApp();
      unsubscribePets();
    };
  }, [ownerName]);

  const filteredAppointments = appointments.filter(app => {
    // 1. Status tab filter
    let matchesStatus = true;
    if (filter === 'Upcoming') matchesStatus = app.status === 'Pending' || app.status === 'Confirmed';
    else if (filter === 'Past') matchesStatus = app.status === 'Completed';
    else if (filter === 'Cancelled') matchesStatus = app.status === 'Cancelled';
    
    // 2. Service type dropdown filter
    const matchesService = selectedServiceFilter === 'All' || app.service === selectedServiceFilter;
    
    // 3. Text search filter
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch = !searchQuery || 
      (app.pet && app.pet.toLowerCase().includes(searchLower)) ||
      (app.service && app.service.toLowerCase().includes(searchLower)) ||
      (app.notes && app.notes.toLowerCase().includes(searchLower));
      
    return matchesStatus && matchesService && matchesSearch;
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
            <SidebarLink icon={<Calendar className="w-5 h-5" />} label="My Appointments" to="/appointments" active />
            <SidebarLink icon={<CreditCard className="w-5 h-5" />} label="Payments" to="/payments" />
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
          <h2 className="text-lg font-bold text-[#0F172A]">My Appointments</h2>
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
              <h1 className="text-3xl font-extrabold text-[#0F172A] tracking-tight" style={{ fontFamily: "'Outfit', sans-serif" }}>My Appointments</h1>
              <p className="text-[#64748B] font-medium text-base">Keep track of your pet's upcoming visits and past consultations.</p>
            </div>
            <button 
              onClick={() => setShowBookModal(true)}
              className="bg-[#10B981] text-white px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2 hover:brightness-90 transition-all shadow-lg shadow-emerald-900/20 active:scale-95"
            >
              <Plus className="w-4 h-4" />
              Book Appointment
            </button>
          </div>

          {/* Filters & Search */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200/50 shadow-sm">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button 
                onClick={() => setFilter('Upcoming')}
                className={`px-4 py-2 rounded-lg font-bold text-sm transition-all ${filter === 'Upcoming' ? 'bg-[#D1FAE5]/30 text-[#10B981]' : 'text-[#64748B] hover:bg-[#F1F5F9]'}`}
              >
                Upcoming
              </button>
              <button 
                onClick={() => setFilter('Past')}
                className={`px-4 py-2 rounded-lg font-bold text-sm transition-all ${filter === 'Past' ? 'bg-[#D1FAE5]/30 text-[#10B981]' : 'text-[#64748B] hover:bg-[#F1F5F9]'}`}
              >
                Past
              </button>
              <button 
                onClick={() => setFilter('Cancelled')}
                className={`px-4 py-2 rounded-lg font-bold text-sm transition-all ${filter === 'Cancelled' ? 'bg-[#D1FAE5]/30 text-[#10B981]' : 'text-[#64748B] hover:bg-[#F1F5F9]'}`}
              >
                Cancelled
              </button>
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto relative">
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search appointments..." 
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
                <p className="text-lg font-bold text-[#64748B]">Syncing appointments...</p>
             </div>
          ) : filteredAppointments.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredAppointments.map(app => (
                <div key={app.id} className="bg-white border border-slate-200/50 rounded-[32px] p-8 shadow-sm hover:shadow-xl transition-all duration-300 group flex flex-col relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-full -mr-16 -mt-16 transition-all group-hover:bg-emerald-100"></div>
                  
                  <div className="flex items-start justify-between mb-6 relative z-10">
                    <div className="flex items-center gap-4">
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner ${
                        app.status === 'Confirmed' ? 'bg-emerald-100 text-emerald-600' : 
                        app.status === 'Completed' ? 'bg-blue-100 text-blue-600' :
                        'bg-amber-100 text-amber-600'
                      }`}>
                        <Calendar className="w-7 h-7" />
                      </div>
                      <div>
                        <h4 className="text-xl font-black text-[#0F172A]">{app.pet}</h4>
                        <p className="text-[10px] font-bold text-[#64748B] uppercase tracking-widest">{app.service}</p>
                      </div>
                    </div>
                    <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                      app.status === 'Confirmed' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-200' : 
                      app.status === 'Completed' ? 'bg-blue-500 text-white shadow-lg shadow-blue-200' : 
                      app.status === 'Cancelled' ? 'bg-rose-500 text-white shadow-lg shadow-rose-200' : 
                      'bg-amber-500 text-white shadow-lg shadow-amber-200'
                    }`}>
                      {app.status}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6 mb-8 relative z-10">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-[#64748B]">
                        <Clock3 className="w-4 h-4" />
                        <span className="text-[10px] font-bold uppercase tracking-widest px-1">Date & Time</span>
                      </div>
                      <p className="text-sm font-black text-[#0F172A] ml-1">{app.date} • {app.time}</p>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-[#64748B]">
                        <MapPin className="w-4 h-4" />
                        <span className="text-[10px] font-bold uppercase tracking-widest px-1">Location</span>
                      </div>
                      <p className="text-sm font-black text-[#0F172A] ml-1">Main Clinic, Kandy</p>
                    </div>
                  </div>

                  {app.status !== 'Cancelled' && app.status !== 'Completed' && (
                    <div className="mt-auto pt-6 border-t border-slate-100 flex items-center justify-between relative z-10">
                       <button 
                         onClick={() => {
                           setSelectedApp(app);
                           setRescheduleData({ date: app.date, time: app.time });
                           setShowRescheduleModal(true);
                         }}
                         className="px-6 py-2 rounded-xl text-sm font-bold text-[#64748B] hover:bg-slate-50 transition-all"
                       >
                         Reschedule
                       </button>
                       <button 
                         onClick={() => handleCancelAppointment(app.id)}
                         className="px-6 py-2 rounded-xl text-sm font-bold text-rose-500 hover:bg-rose-50 transition-all"
                       >
                         Cancel
                       </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            /* Empty State */
            <div className="bg-white border border-slate-200/50 rounded-[24px] p-12 flex flex-col items-center justify-center flex-1 shadow-sm min-h-[400px]">
               <div className="w-20 h-20 bg-[#D1FAE5]/30 rounded-[2rem] flex items-center justify-center mb-6">
                  <Calendar className="w-10 h-10 text-[#10B981]" />
               </div>
               <h3 className="text-xl font-bold text-[#0F172A] mb-2">No appointments found</h3>
               <p className="text-sm font-medium text-[#64748B] text-center max-w-md mb-8">
                  {filter === 'Upcoming' ? "You don't have any upcoming appointments. Schedule a visit for your pet today!" : "No appointments found in this category."}
               </p>
               {filter === 'Upcoming' && (
                 <button 
                   onClick={() => setShowBookModal(true)}
                   className="bg-[#10B981] text-white px-8 py-3 rounded-xl font-bold text-sm flex items-center gap-2 hover:brightness-90 transition-all shadow-lg shadow-emerald-900/20 active:scale-95"
                 >
                    <Plus className="w-4 h-4" />
                    Book Now
                 </button>
               )}
            </div>
          )}

        </div>
      </div>

      {/* Booking Modal */}
      {showBookModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#0F172A]/40 backdrop-blur-sm" onClick={() => !submitting && setShowBookModal(false)}></div>
          <div className="bg-white w-full max-w-lg rounded-[32px] shadow-2xl relative z-10 overflow-hidden animate-in fade-in zoom-in duration-300">
            <div className="p-8 border-b border-slate-100 flex items-center justify-between">
               <div>
                  <h3 className="text-2xl font-black text-[#0F172A]">Book Appointment</h3>
                  <p className="text-xs font-bold text-[#64748B] uppercase tracking-widest mt-1">Schedule a new visit</p>
               </div>
               <button onClick={() => !submitting && setShowBookModal(false)} className="p-2 rounded-xl hover:bg-slate-100 transition-colors">
                  <X className="w-6 h-6 text-[#64748B]" />
               </button>
            </div>
            
            <form onSubmit={handleBookAppointment} className="p-8 space-y-6">
               <div className="grid grid-cols-2 gap-4 text-slate-800">
                  <div className="col-span-2 space-y-2">
                     <label className="text-[10px] font-black text-[#64748B] uppercase tracking-widest px-1">Select Pet</label>
                     <select 
                        required
                        value={booking.pet}
                        onChange={(e) => setBooking({...booking, pet: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none text-sm font-bold focus:ring-2 focus:ring-emerald-500 transition-all outline-none"
                     >
                        <option value="">Select a pet</option>
                        {pets.map(p => <option key={p.id} value={p.name}>{p.name} ({p.species})</option>)}
                     </select>
                  </div>
                  <div className="col-span-2 space-y-2">
                     <label className="text-[10px] font-black text-[#64748B] uppercase tracking-widest px-1">Service Type</label>
                     <select 
                        value={booking.service}
                        onChange={(e) => setBooking({...booking, service: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none text-sm font-bold focus:ring-2 focus:ring-emerald-500 transition-all outline-none"
                     >
                        <option>Checkup</option>
                        <option>Vaccination</option>
                        <option>Surgery</option>
                        <option>Grooming</option>
                        <option>Consultation</option>
                     </select>
                  </div>
                  <div className="space-y-2">
                     <label className="text-[10px] font-black text-[#64748B] uppercase tracking-widest px-1">Date</label>
                     <input 
                        required
                        type="date" 
                        value={booking.date}
                        onChange={(e) => setBooking({...booking, date: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none text-sm font-bold focus:ring-2 focus:ring-emerald-500 transition-all outline-none"
                     />
                  </div>
                  <div className="space-y-2">
                     <label className="text-[10px] font-black text-[#64748B] uppercase tracking-widest px-1">Time</label>
                     <select 
                        value={booking.time}
                        onChange={(e) => setBooking({...booking, time: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none text-sm font-bold focus:ring-2 focus:ring-emerald-500 transition-all outline-none"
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
                  <div className="col-span-2 space-y-2">
                     <label className="text-[10px] font-black text-[#64748B] uppercase tracking-widest px-1">Notes (Optional)</label>
                     <textarea 
                        value={booking.notes}
                        onChange={(e) => setBooking({...booking, notes: e.target.value})}
                        placeholder="e.g. Any specific symptoms, medical history or grooming preferences..." 
                        rows="3"
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none text-sm font-bold focus:ring-2 focus:ring-emerald-500 transition-all outline-none resize-none"
                     />
                  </div>
               </div>

               <button 
                  type="submit"
                  disabled={submitting || pets.length === 0}
                  className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-black text-sm hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-900/20 flex items-center justify-center gap-2 disabled:opacity-50"
               >
                  {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Confirm Booking'}
               </button>
               {pets.length === 0 && (
                 <p className="text-center text-xs font-bold text-rose-500">Please add a pet first to book an appointment.</p>
               )}
            </form>
          </div>
        </div>
      )}

      {/* Reschedule Modal */}
      {showRescheduleModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#0F172A]/40 backdrop-blur-sm" onClick={() => !submitting && setShowRescheduleModal(false)}></div>
          <div className="bg-white w-full max-w-md rounded-[32px] shadow-2xl relative z-10 overflow-hidden animate-in fade-in zoom-in duration-300">
            <div className="p-8 border-b border-slate-100 flex items-center justify-between">
               <div>
                  <h3 className="text-2xl font-black text-[#0F172A]">Reschedule Visit</h3>
                  <p className="text-xs font-bold text-[#64748B] uppercase tracking-widest mt-1">Select a new date and time</p>
               </div>
               <button onClick={() => !submitting && setShowRescheduleModal(false)} className="p-2 rounded-xl hover:bg-slate-100 transition-colors">
                  <X className="w-6 h-6 text-[#64748B]" />
               </button>
            </div>
            
            <form onSubmit={handleReschedule} className="p-8 space-y-6">
               <div className="grid grid-cols-1 gap-4 text-slate-800">
                  <div className="space-y-2">
                     <label className="text-[10px] font-black text-[#64748B] uppercase tracking-widest px-1">New Date</label>
                     <input 
                        required
                        type="date" 
                        value={rescheduleData.date}
                        onChange={(e) => setRescheduleData({...rescheduleData, date: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none text-sm font-bold focus:ring-2 focus:ring-emerald-500 transition-all outline-none"
                     />
                  </div>
                  <div className="space-y-2">
                     <label className="text-[10px] font-black text-[#64748B] uppercase tracking-widest px-1">New Time</label>
                     <select 
                        value={rescheduleData.time}
                        onChange={(e) => setRescheduleData({...rescheduleData, time: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none text-sm font-bold focus:ring-2 focus:ring-emerald-500 transition-all outline-none"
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

               <button 
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-black text-sm hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-900/20 flex items-center justify-center gap-2 disabled:opacity-50"
               >
                  {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Confirm Reschedule'}
               </button>
            </form>
          </div>
        </div>
      )}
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

export default MyAppointments;
