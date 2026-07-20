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
  ShieldAlert,
  Activity,
  Camera,
  Sparkles
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { db } from '../../config/firestore';
import { collection, onSnapshot, query, where, orderBy, addDoc, serverTimestamp } from 'firebase/firestore';

const PetRecords = () => {
  const navigate = useNavigate();
  const currentDate = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  
  const [loading, setLoading] = useState(true);
  const [pets, setPets] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('All Pets'); // 'All Pets' or 'Medical History'
  const [medicalRecords, setMedicalRecords] = useState([]);
  const [selectedSpeciesFilter, setSelectedSpeciesFilter] = useState('All Pet');
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);
  const ownerName = localStorage.getItem('userName') || 'Pet Owner';

  const logout = () => {
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    navigate('/login');
  };

  const [newPet, setNewPet] = useState({
    name: '',
    species: 'Dog',
    breed: '',
    age: '',
    weight: '',
    gender: 'Male',
    image: null
  });
  const [imagePreview, setImagePreview] = useState(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
        setNewPet({ ...newPet, image: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddPet = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await addDoc(collection(db, 'pets'), {
        ...newPet,
        owner: ownerName,
        status: 'Active',
        createdAt: serverTimestamp()
      });
      setShowAddModal(false);
      setNewPet({ name: '', species: 'Dog', breed: '', age: '', weight: '', gender: 'Male', image: null });
      setImagePreview(null);
    } catch (error) {
      console.error("Error adding pet:", error);
      alert("Failed to add pet. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLoadDemoData = async () => {
    setLoading(true);
    try {
      // 1. Add pets
      const demoPets = [
        { name: 'Buddy', species: 'Dog', breed: 'Golden Retriever', age: '2', weight: '12.4', gender: 'Male', status: 'Active', owner: ownerName },
        { name: 'Luna', species: 'Cat', breed: 'Persian', age: '1', weight: '4.2', gender: 'Female', status: 'Active', owner: ownerName },
        { name: 'Snowy', species: 'Rabbit', breed: 'Angora', age: '3', weight: '2.8', gender: 'Female', status: 'Active', owner: ownerName }
      ];

      for (const pet of demoPets) {
        await addDoc(collection(db, 'pets'), {
          ...pet,
          createdAt: serverTimestamp()
        });
      }

      // 2. Add medical records
      const demoRecords = [
        {
          petName: 'Buddy',
          date: '2026-05-18',
          type: 'General',
          diagnosis: 'Healthy and active, weight is perfect.',
          prescription: 'Daily vitamins, regular exercise.'
        },
        {
          petName: 'Buddy',
          date: '2026-05-10',
          type: 'Vaccination',
          diagnosis: 'Annual DHPP vaccine booster administered successfully.',
          prescription: 'Monitor for minor lethargy for 24 hours.'
        },
        {
          petName: 'Luna',
          date: '2026-05-15',
          type: 'Critical',
          diagnosis: 'Mild dehydration and lethargy due to gastroenteritis.',
          prescription: 'Oral rehydration fluids, sensitive stomach diet for 5 days.'
        },
        {
          petName: 'Snowy',
          date: '2026-05-12',
          type: 'Surgery',
          diagnosis: 'Minor ear cyst removal under local anesthesia.',
          prescription: 'Pain relievers, topical antibiotic ointment.',
          surgeryDetails: {
            procedure: 'Ear Cyst Removal',
            anesthesia: 'Local Anesthesia',
            surgeon: 'Dr. Sarah (Vet)',
            postOpCare: 'Keep wound dry, apply antibiotic ointment twice daily.'
          }
        }
      ];

      for (const record of demoRecords) {
        await addDoc(collection(db, 'medical_records'), {
          ...record,
          createdAt: serverTimestamp()
        });
      }

      alert("Demo pets and medical records loaded successfully! You can now test the filters, search bar, and medical histories.");
    } catch (error) {
      console.error("Error loading demo data:", error);
      alert("Failed to load demo data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    const q = query(collection(db, 'pets'), where('owner', '==', ownerName));
    const unsubscribe = onSnapshot(q, 
      (snapshot) => {
        const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setPets(list);
        setLoading(false);
      },
      (error) => {
        console.error("PetRecords Listener Error:", error);
        setLoading(false);
      }
    );
    return () => unsubscribe();
  }, [ownerName]);

  useEffect(() => {
    if (pets.length === 0) {
      setMedicalRecords([]);
      return;
    }
    const petNames = pets.map(p => p.name);
    
    const qRecords = query(collection(db, 'medical_records'), orderBy('date', 'desc'));
    const unsubscribeRecords = onSnapshot(qRecords, (snapshot) => {
      const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const ourRecords = list.filter(rec => petNames.includes(rec.petName));
      setMedicalRecords(ourRecords);
    }, (error) => {
      console.error("Error loading medical records:", error);
    });

    return () => unsubscribeRecords();
  }, [pets]);

  const filteredPets = pets.filter(pet => {
    const matchesSearch = pet.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      (pet.breed || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      pet.species.toLowerCase().includes(searchQuery.toLowerCase());
      
    const matchesSpecies = selectedSpeciesFilter === 'All Pet' || 
      (selectedSpeciesFilter === 'Others' 
        ? !['dog', 'cat', 'bird', 'rabbit'].includes((pet.species || '').toLowerCase())
        : (pet.species || '').toLowerCase() === selectedSpeciesFilter.toLowerCase());
      
    return matchesSearch && matchesSpecies;
  });

  const filteredMedicalRecords = medicalRecords.filter(record => {
    const pet = pets.find(p => p.name.toLowerCase() === record.petName.toLowerCase());
    const petSpecies = pet ? pet.species : 'Others';
    const petBreed = pet ? pet.breed : '';
    
    const matchesSearch = record.petName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (record.diagnosis || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (record.prescription || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (record.type || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (petBreed || '').toLowerCase().includes(searchQuery.toLowerCase());
      
    const matchesSpecies = selectedSpeciesFilter === 'All Pet' || 
      (selectedSpeciesFilter === 'Others' 
        ? !['dog', 'cat', 'bird', 'rabbit'].includes((petSpecies || '').toLowerCase())
        : (petSpecies || '').toLowerCase() === selectedSpeciesFilter.toLowerCase());
      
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
            <SidebarLink icon={<ClipboardList className="w-5 h-5" />} label="Pet Records" to="/pet-records" active />
            <SidebarLink icon={<Clock className="w-5 h-5" />} label="Reminders" badge="0" badgeColor="bg-emerald-100 text-[#059669]" to="/reminders" />
          </div>

          <div className="space-y-2">
            <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-[#D1FAE5]/30 mb-2">SERVICES</p>
            <SidebarLink icon={<Calendar className="w-5 h-5" />} label="My Appointments" to="/appointments" />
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
              <span className="text-sm font-bold text-[#ecfdf5]">{ownerName.substring(0, 2).toUpperCase()}</span>
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-[#ecfdf5] truncate">{ownerName}</h3>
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
          <h2 className="text-lg font-bold text-[#0F172A]">Pet Records</h2>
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
              <h1 className="text-3xl font-extrabold text-[#0F172A] tracking-tight" style={{ fontFamily: "'Outfit', sans-serif" }}>Pet Records</h1>
              <p className="text-[#64748B] font-medium text-base">View and manage medical histories and profiles of your pets.</p>
            </div>
            <button 
              onClick={() => setShowAddModal(true)}
              className="bg-[#10B981] text-white px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2 hover:brightness-90 transition-all shadow-lg shadow-emerald-900/20 active:scale-95"
            >
              <Plus className="w-4 h-4" />
              Add New Pet
            </button>
          </div>

          {/* Filters & Search */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200/50 shadow-sm relative">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button 
                onClick={() => setActiveTab('All Pets')}
                className={`px-4 py-2 rounded-lg font-bold text-sm transition-colors ${activeTab === 'All Pets' ? 'bg-[#D1FAE5]/30 text-[#10B981]' : 'text-[#64748B] hover:bg-[#F1F5F9]'}`}
              >
                All Pets
              </button>
              <button 
                onClick={() => setActiveTab('Medical History')}
                className={`px-4 py-2 rounded-lg font-bold text-sm transition-colors ${activeTab === 'Medical History' ? 'bg-[#D1FAE5]/30 text-[#10B981]' : 'text-[#64748B] hover:bg-[#F1F5F9]'}`}
              >
                Medical History
              </button>
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto relative">
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search pets..." 
                  className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#F1F5F9] border-none text-sm font-medium focus:ring-2 focus:ring-[#0D9488] focus:bg-white transition-all outline-none"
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

          {activeTab === 'All Pets' ? (
            loading ? (
               <div className="flex-1 flex flex-col items-center justify-center p-12">
                 <Loader2 className="w-12 h-12 text-[#10B981] animate-spin mb-4" />
                 <p className="text-lg font-bold text-[#64748B]">Loading pet profiles...</p>
               </div>
            ) : filteredPets.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredPets.map(pet => (
                  <div key={pet.id} className="bg-white border border-slate-200/50 rounded-[32px] overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 group">
                    <div className="h-32 bg-emerald-600 relative overflow-hidden">
                      <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-all"></div>
                      {(pet.imageUrl || pet.image) && <img src={pet.imageUrl || pet.image} alt={pet.name} className="w-full h-full object-cover" />}
                      <div className="absolute -bottom-10 left-6 w-20 h-20 bg-white rounded-3xl border-4 border-white shadow-lg flex items-center justify-center overflow-hidden">
                         {(pet.imageUrl || pet.image) ? <img src={pet.imageUrl || pet.image} className="w-full h-full object-cover" /> : <PawPrint className="w-10 h-10 text-emerald-600" />}
                      </div>
                    </div>
                    <div className="p-8 pt-12 space-y-6">
                      <div>
                        <h4 className="text-xl font-black text-[#0F172A]">{pet.name}</h4>
                        <p className="text-[10px] font-bold text-[#64748B] uppercase tracking-widest">{pet.breed || pet.species} • {pet.gender || 'Unknown'}</p>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-slate-50 p-3 rounded-2xl">
                          <p className="text-[10px] font-bold text-[#64748B] uppercase tracking-widest mb-1">Age</p>
                          <p className="text-sm font-bold text-[#0F172A]">{pet.age || 'N/A'} Years</p>
                        </div>
                        <div className="bg-slate-50 p-3 rounded-2xl">
                          <p className="text-[10px] font-bold text-[#64748B] uppercase tracking-widest mb-1">Weight</p>
                          <p className="text-sm font-bold text-[#0F172A]">{pet.weight || 'N/A'} kg</p>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                         <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${pet.status === 'Active' ? 'bg-emerald-500' : 'bg-slate-300'}`}></div>
                            <span className={`text-xs font-bold ${pet.status === 'Active' ? 'text-emerald-600' : 'text-slate-500'}`}>{pet.status || 'Active'} Profile</span>
                         </div>
                         <button className="text-[10px] font-black text-[#10B981] hover:underline uppercase tracking-widest flex items-center gap-1 group/btn">
                            View Details <ChevronRight className="w-3 h-3 group-hover/btn:translate-x-1 transition-transform" />
                         </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              /* Empty State */
              <div className="bg-white border border-slate-200/50 rounded-[24px] p-12 flex flex-col items-center justify-center flex-1 shadow-sm min-h-[300px]">
                 <div className="w-20 h-20 bg-[#D1FAE5]/30 rounded-[2rem] flex items-center justify-center mb-6">
                    <ClipboardList className="w-10 h-10 text-[#10B981]" />
                 </div>
                 <h3 className="text-xl font-bold text-[#0F172A] mb-2">{searchQuery || selectedSpeciesFilter !== 'All Pet' ? 'No pets found' : 'No pets registered yet'}</h3>
                 <p className="text-sm font-medium text-[#64748B] text-center max-w-md mb-8">
                   {searchQuery || selectedSpeciesFilter !== 'All Pet' ? "We couldn't find any pets matching your criteria." : "You haven't added any pets to your profile. Add a pet to easily manage their medical records, appointments, and vaccinations."}
                 </p>
                 {!(searchQuery || selectedSpeciesFilter !== 'All Pet') ? (
                    <div className="flex flex-col sm:flex-row items-center gap-4">
                      <button 
                        onClick={handleLoadDemoData}
                        className="bg-slate-900 text-white px-8 py-3 rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-slate-800 transition-all shadow-lg active:scale-95 animate-in fade-in slide-in-from-bottom-2 duration-300"
                      >
                         <Sparkles className="w-4 h-4 text-emerald-400" />
                         Load Demo Pets & Records
                      </button>
                    </div>
                  ) : null}
              </div>
            )
          ) : (
            /* Medical History Tab Content */
            <div className="bg-white border border-slate-200/50 rounded-[32px] shadow-sm overflow-hidden flex-1 flex flex-col">
              {medicalRecords.length > 0 ? (
                filteredMedicalRecords.length > 0 ? (
                  <div className="overflow-x-auto animate-in fade-in duration-300">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-[#F1F5F9] border-b border-slate-200/50">
                          <th className="px-6 py-4 text-xs font-bold text-[#64748B] uppercase tracking-wider">Patient</th>
                          <th className="px-6 py-4 text-xs font-bold text-[#64748B] uppercase tracking-wider">Date</th>
                          <th className="px-6 py-4 text-xs font-bold text-[#64748B] uppercase tracking-wider">Category</th>
                          <th className="px-6 py-4 text-xs font-bold text-[#64748B] uppercase tracking-wider">Diagnosis</th>
                          <th className="px-6 py-4 text-xs font-bold text-[#64748B] uppercase tracking-wider">Prescription</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredMedicalRecords.map((record) => (
                          <tr key={record.id} className="hover:bg-[#F1F5F9]/50 transition-colors group">
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs border ${record.type === 'Critical' ? 'bg-rose-50 text-rose-500 border-rose-100' : record.type === 'Surgery' ? 'bg-indigo-50 text-indigo-500 border-indigo-100' : 'bg-[#D1FAE5]/30 text-[#10B981] border-emerald-100'}`}>
                                  {record.petName?.[0]}
                                </div>
                                <span className="text-sm font-bold text-[#0F172A]">{record.petName}</span>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <p className="text-sm font-bold text-slate-700">{record.date}</p>
                            </td>
                            <td className="px-6 py-4">
                               <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider ${
                                  record.type === 'Surgery' ? 'bg-indigo-500 text-white shadow-md shadow-indigo-100' :
                                  record.type === 'Critical' ? 'bg-rose-500 text-white shadow-md shadow-rose-100' :
                                  record.type === 'Vaccination' ? 'bg-blue-500 text-white' :
                                  'bg-emerald-500 text-white'
                               }`}>
                                  {record.type}
                               </span>
                            </td>
                            <td className="px-6 py-4">
                              <p className="text-sm font-medium text-[#64748B] max-w-xs">{record.diagnosis || record.surgeryDetails?.procedure || 'N/A'}</p>
                            </td>
                            <td className="px-6 py-4">
                              <p className="text-sm font-bold text-[#059669]">{record.prescription || 'N/A'}</p>
                              {record.surgeryDetails?.postOpCare && (
                                <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-1" title={record.surgeryDetails.postOpCare}>
                                  Post-Op: {record.surgeryDetails.postOpCare}
                                </p>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center p-12 min-h-[350px] animate-in fade-in duration-300">
                    <div className="w-20 h-20 bg-slate-50 rounded-[2rem] flex items-center justify-center mb-6 border border-slate-200/50">
                      <ClipboardList className="w-10 h-10 text-[#64748B]" />
                    </div>
                    <h3 className="text-xl font-bold text-[#0F172A] mb-2">No matching records found</h3>
                    <p className="text-sm font-medium text-[#64748B] text-center max-w-sm">No clinical records match your current search query or species filter.</p>
                  </div>
                )
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-12 min-h-[350px] animate-in fade-in duration-300">
                  <div className="w-20 h-20 bg-[#D1FAE5]/30 rounded-[2rem] flex items-center justify-center mb-6">
                    <ClipboardList className="w-10 h-10 text-[#10B981]" />
                  </div>
                  <h3 className="text-xl font-bold text-[#0F172A] mb-2">No clinical records found</h3>
                  <p className="text-sm font-medium text-[#64748B] text-center max-w-md mb-8">No medical or vaccination records have been issued by the vet for your pets yet. You can click below to load demo data.</p>
                  <button 
                    onClick={handleLoadDemoData}
                    className="bg-slate-900 text-white px-8 py-3 rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-slate-800 transition-all shadow-lg active:scale-95 animate-in fade-in slide-in-from-bottom-2 duration-300"
                  >
                    <Sparkles className="w-4 h-4 text-emerald-400" />
                    Load Demo Pets & Records
                  </button>
                </div>
              )}
            </div>
          )}

        </div>
      </div>

      {/* Add Pet Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#0F172A]/40 backdrop-blur-sm" onClick={() => !submitting && setShowAddModal(false)}></div>
          <div className="bg-white w-full max-w-lg rounded-[32px] shadow-2xl relative z-10 overflow-hidden animate-in fade-in zoom-in duration-300">
            <div className="p-8 border-b border-slate-100 flex items-center justify-between">
               <div>
                  <h3 className="text-2xl font-black text-[#0F172A]">Add New Pet</h3>
                  <p className="text-xs font-bold text-[#64748B] uppercase tracking-widest mt-1">Register a new profile</p>
               </div>
               <button onClick={() => !submitting && setShowAddModal(false)} className="p-2 rounded-xl hover:bg-slate-100 transition-colors">
                  <Plus className="w-6 h-6 text-[#64748B] rotate-45" />
               </button>
            </div>
            
            <form onSubmit={handleAddPet} className="p-8 space-y-6">
               <div className="grid grid-cols-2 gap-4">
                  {/* Image Upload Section */}
                  <div className="col-span-2 space-y-3">
                    <label className="text-[10px] font-black text-[#64748B] uppercase tracking-widest px-1">Pet Photo</label>
                    <div 
                      onClick={() => document.getElementById('pet-image-upload-modal').click()}
                      className="w-full h-40 rounded-2xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center gap-3 bg-slate-50 hover:bg-slate-100 hover:border-emerald-300 transition-all cursor-pointer group relative overflow-hidden"
                    >
                      {imagePreview ? (
                        <img src={imagePreview} alt="Pet Preview" className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                      ) : (
                        <>
                          <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                            <Camera className="w-5 h-5 text-[#64748B] group-hover:text-[#10B981]" />
                          </div>
                          <span className="text-[10px] font-bold text-[#64748B]">Click to upload pet photo</span>
                        </>
                      )}
                      <input 
                        id="pet-image-upload-modal"
                        type="file" 
                        accept="image/*"
                        className="hidden" 
                        onChange={handleImageChange}
                      />
                    </div>
                  </div>

                  <div className="col-span-2 space-y-2">
                     <label className="text-[10px] font-black text-[#64748B] uppercase tracking-widest px-1">Pet Name</label>
                     <input 
                        required
                        type="text" 
                        value={newPet.name}
                        onChange={(e) => setNewPet({...newPet, name: e.target.value})}
                        placeholder="e.g. Buddy" 
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none text-sm font-bold focus:ring-2 focus:ring-emerald-500 transition-all outline-none"
                     />
                  </div>

                  <div className="space-y-2">
                     <label className="text-[10px] font-black text-[#64748B] uppercase tracking-widest px-1">Species</label>
                     <select 
                        value={newPet.species}
                        onChange={(e) => setNewPet({...newPet, species: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none text-sm font-bold focus:ring-2 focus:ring-emerald-500 transition-all outline-none"
                     >
                        <option>Dog</option>
                        <option>Cat</option>
                        <option>Bird</option>
                        <option>Rabbit</option>
                        <option>Others</option>
                     </select>
                  </div>

                  <div className="space-y-2">
                     <label className="text-[10px] font-black text-[#64748B] uppercase tracking-widest px-1">Breed</label>
                     <input 
                        type="text" 
                        value={newPet.breed}
                        onChange={(e) => setNewPet({...newPet, breed: e.target.value})}
                        placeholder="e.g. Golden Retriever" 
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none text-sm font-bold focus:ring-2 focus:ring-emerald-500 transition-all outline-none"
                     />
                  </div>

                  <div className="space-y-2">
                     <label className="text-[10px] font-black text-[#64748B] uppercase tracking-widest px-1">Age (Years)</label>
                     <input 
                        type="number" 
                        value={newPet.age}
                        onChange={(e) => setNewPet({...newPet, age: e.target.value})}
                        placeholder="2" 
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none text-sm font-bold focus:ring-2 focus:ring-emerald-500 transition-all outline-none"
                     />
                  </div>

                  <div className="space-y-2">
                     <label className="text-[10px] font-black text-[#64748B] uppercase tracking-widest px-1">Weight (kg)</label>
                     <input 
                        type="number" 
                        step="0.1"
                        value={newPet.weight}
                        onChange={(e) => setNewPet({...newPet, weight: e.target.value})}
                        placeholder="10.5" 
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none text-sm font-bold focus:ring-2 focus:ring-emerald-500 transition-all outline-none"
                     />
                  </div>
               </div>

               <button 
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-black text-sm hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-900/20 flex items-center justify-center gap-2 disabled:opacity-50"
               >
                  {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Register Pet'}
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

export default PetRecords;
