import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Check, 
  ChevronRight, 
  ArrowLeft, 
  Camera, 
  ChevronDown, 
  Info,
  ShieldCheck,
  Calendar,
  Trash2,
  PawPrint,
  Loader2,
  Mail,
  Lock,
  User,
  Phone,
  MapPin
} from 'lucide-react';
import { auth } from '../../config/auth';
import { db } from '../../config/firestore';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, addDoc, collection } from 'firebase/firestore';

const RegisterPage = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Step 1: Personal Info State
  const [userData, setUserData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    password: '',
    confirmPassword: ''
  });

  // Step 2: Pet Info State
  const [petData, setPetData] = useState({
    name: '',
    species: 'Dog',
    breed: '',
    age: '',
    gender: 'Male',
    image: null
  });
  const [imagePreview, setImagePreview] = useState(null);

  const validateStep1 = () => {
    if (
      !userData.firstName.trim() ||
      !userData.lastName.trim() ||
      !userData.email.trim() ||
      !userData.phone.trim() ||
      !userData.address.trim() ||
      !userData.password.trim() ||
      !userData.confirmPassword.trim()
    ) {
      setError('Please fill in all personal information fields.');
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(userData.email)) {
      setError('Please enter a valid email address.');
      return false;
    }

    if (userData.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return false;
    }

    if (userData.password !== userData.confirmPassword) {
      setError('Passwords do not match!');
      return false;
    }

    setError('');
    return true;
  };

  const handleRegister = async () => {
    if (!validateStep1()) {
      setStep(1);
      return;
    }

    setLoading(true);
    setError('');

    try {
      // 1. Create User in Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, userData.email, userData.password);
      const user = userCredential.user;

      // 2. Save User Profile to Firestore
      await setDoc(doc(db, 'users', user.email), {
        name: `${userData.firstName} ${userData.lastName}`,
        email: userData.email,
        phone: userData.phone,
        address: userData.address,
        role: 'petowner',
        createdAt: new Date().toISOString()
      });

      // 3. Save Pet Data to Firestore
      if (petData.name) {
        await addDoc(collection(db, 'pets'), {
          ...petData,
          owner: user.email,
          ownerName: `${userData.firstName} ${userData.lastName}`,
          status: 'Active',
          createdAt: new Date().toISOString()
        });
      }

      // Success - Move to Step 3
      setStep(3);
    } catch (err) {
      console.error("Registration Error:", err);
      setError(err.message || "Registration failed. Please try again.");
      setStep(1);
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
        setPetData({ ...petData, image: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const Stepper = () => (
    <div className="flex items-center justify-center w-full max-w-lg mb-12 relative">
      <div className="absolute top-5 left-0 w-full h-[2px] bg-slate-100 -z-10" />
      <div className="flex justify-between w-full">
        <StepItem currentStep={step} stepNumber={1} label="Personal Info" />
        <StepItem currentStep={step} stepNumber={2} label="Add Pet" />
        <StepItem currentStep={step} stepNumber={3} label="Done" />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#fcfdfc] font-sans flex flex-col items-center py-12 px-6">
      <div className="text-center mb-12">
        <div className="bg-[#10B981] p-3 rounded-2xl inline-block mb-4 shadow-lg shadow-emerald-100">
          <PawPrint className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-3xl font-black tracking-tight text-[#0F172A]">PawCare</h1>
        <p className="text-sm font-bold uppercase tracking-widest text-[#64748B] mt-1">Veterinary Clinic</p>
      </div>

      <Stepper />

      <div className="w-full max-w-2xl bg-white rounded-[40px] shadow-sm border border-slate-200/50 p-10 md:p-12 mb-8 relative overflow-hidden">
        {loading && (
          <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center">
            <Loader2 className="w-12 h-12 text-emerald-500 animate-spin mb-4" />
            <p className="text-lg font-bold text-emerald-900">Creating your account...</p>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-[#D1FAE5]/30 border border-emerald-100 p-4 rounded-2xl flex gap-3">
              <Info className="w-5 h-5 text-[#10B981] flex-shrink-0 mt-0.5" />
              <p className="text-sm font-medium text-emerald-800 leading-relaxed">
                Only Pet Owners can self-register. Vet and Admin accounts are created by the Clinic Admin.
              </p>
            </div>

            {error && <div className="bg-red-50 text-red-500 p-4 rounded-2xl text-sm font-bold border border-red-100">{error}</div>}

            <div className="grid md:grid-cols-2 gap-6">
              <Input icon={<User />} label="First name" placeholder="Jane" value={userData.firstName} onChange={(val) => setUserData({...userData, firstName: val})} />
              <Input icon={<User />} label="Last name" placeholder="Doe" value={userData.lastName} onChange={(val) => setUserData({...userData, lastName: val})} />
            </div>
            
            <Input icon={<Mail />} label="Email address" placeholder="jane.doe@example.com" type="email" value={userData.email} onChange={(val) => setUserData({...userData, email: val})} />
            <Input icon={<Phone />} label="Phone number" placeholder="+1 (555) 000-0000" value={userData.phone} onChange={(val) => setUserData({...userData, phone: val})} />
            <Input icon={<MapPin />} label="Home address" placeholder="123 Bark Street, Paws City" value={userData.address} onChange={(val) => setUserData({...userData, address: val})} />
            
            <div className="grid md:grid-cols-2 gap-6">
              <Input icon={<Lock />} label="Password" placeholder="••••••••" type="password" value={userData.password} onChange={(val) => setUserData({...userData, password: val})} />
              <Input icon={<Lock />} label="Confirm password" placeholder="••••••••" type="password" value={userData.confirmPassword} onChange={(val) => setUserData({...userData, confirmPassword: val})} />
            </div>

            <button 
              onClick={() => {
                if (validateStep1()) setStep(2);
              }}
              className="w-full bg-[#10B981] hover:bg-[#059669] text-white font-bold py-5 rounded-3xl flex items-center justify-center gap-2 transition-all shadow-xl shadow-emerald-100 active:scale-[0.98]"
            >
              Next — Add your pet
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="space-y-2">
              <h2 className="text-3xl font-bold text-[#0F172A]">Tell us about your pet</h2>
              <p className="text-[#64748B] font-medium">We'll use this information to customize your clinic experience.</p>
            </div>

            <div className="grid md:grid-cols-[160px_1fr] gap-10">
              <div className="space-y-3">
                <label className="text-[10px] font-bold uppercase tracking-widest text-[#64748B]">Pet Photo</label>
                <div 
                  onClick={() => document.getElementById('pet-image-upload').click()}
                  className="aspect-square rounded-3xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center gap-3 bg-[#F1F5F9] hover:bg-slate-100 hover:border-emerald-300 transition-all cursor-pointer group relative overflow-hidden"
                >
                  {imagePreview ? (
                    <img src={imagePreview} alt="Pet Preview" className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                  ) : (
                    <>
                      <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                        <Camera className="w-6 h-6 text-[#64748B] group-hover:text-[#10B981]" />
                      </div>
                      <span className="text-[10px] font-bold text-[#64748B]">Upload image</span>
                    </>
                  )}
                  <input 
                    id="pet-image-upload"
                    type="file" 
                    accept="image/*"
                    className="hidden" 
                    onChange={handleImageChange}
                  />
                  {imagePreview && (
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                       <Camera className="w-8 h-8 text-white" />
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-6">
                <Input label="Pet Name" placeholder="e.g. Luna" value={petData.name} onChange={(val) => setPetData({...petData, name: val})} />
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-[#64748B]">Species</label>
                    <div className="relative">
                      <select 
                        value={petData.species}
                        onChange={(e) => setPetData({...petData, species: e.target.value})}
                        className="w-full appearance-none bg-slate-100 border-none py-4 px-4 rounded-2xl text-sm font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-[#0D9488] cursor-pointer"
                      >
                        <option>Dog</option>
                        <option>Cat</option>
                        <option>Rabbit</option>
                        <option>Bird</option>
                        <option>Others</option>
                      </select>
                      <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B] pointer-events-none" />
                    </div>
                  </div>
                  <Input label="Breed" placeholder="e.g. Golden Retriever" value={petData.breed} onChange={(val) => setPetData({...petData, breed: val})} />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Input label="Age" placeholder="e.g. 2 years" value={petData.age} onChange={(val) => setPetData({...petData, age: val})} />
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-[#64748B]">Gender</label>
                    <div className="flex bg-slate-100 p-1 rounded-2xl">
                      <button 
                        onClick={() => setPetData({...petData, gender: 'Male'})}
                        className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${petData.gender === 'Male' ? 'bg-white text-[#10B981] shadow-sm' : 'text-[#64748B]'}`}
                      >Male</button>
                      <button 
                        onClick={() => setPetData({...petData, gender: 'Female'})}
                        className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${petData.gender === 'Female' ? 'bg-white text-[#10B981] shadow-sm' : 'text-[#64748B]'}`}
                      >Female</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-4">
              <button 
                onClick={() => setStep(1)}
                className="flex-1 border-2 border-slate-200 text-slate-700 font-bold py-5 rounded-3xl flex items-center justify-center gap-2 hover:bg-[#F1F5F9] transition-all active:scale-[0.98]"
              >
                <ArrowLeft className="w-5 h-5" />
                Back
              </button>
              <button 
                onClick={handleRegister}
                className="flex-[1.5] bg-[#10B981] hover:bg-[#059669] text-white font-bold py-5 rounded-3xl transition-all shadow-xl shadow-emerald-100 active:scale-[0.98]"
              >
                Create account
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="text-center space-y-10 py-8 animate-in zoom-in-95 duration-500">
            <div className="relative inline-block">
              <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center animate-bounce duration-[2000ms]">
                <div className="w-16 h-16 bg-[#10B981] rounded-full flex items-center justify-center shadow-lg shadow-emerald-200">
                  <Check className="w-8 h-8 text-white" />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="text-4xl font-black text-[#0F172A]">Account created!</h2>
              <p className="text-[#64748B] font-medium max-w-sm mx-auto leading-relaxed">
                Welcome to PawCare. Your account is ready. You can now book appointments and manage your pet's health records.
              </p>
            </div>

            <button 
              onClick={() => {
                localStorage.setItem('userRole', 'petowner');
                localStorage.setItem('userName', `${userData.firstName} ${userData.lastName}`);
                navigate('/dashboard');
              }}
              className="w-full bg-[#10B981] hover:bg-[#059669] text-white font-bold py-5 rounded-3xl flex items-center justify-center gap-2 transition-all shadow-xl shadow-emerald-100 active:scale-[0.98]"
            >
              Go to dashboard
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>

      <p className="text-sm font-semibold text-[#64748B]">
        {step < 3 ? (
          <>Already have an account? <Link to="/login" className="text-[#10B981] font-bold hover:underline">Log in</Link></>
        ) : (
          <>Need help? <a href="#" className="text-[#10B981] font-bold hover:underline">Contact support</a></>
        )}
      </p>
    </div>
  );
};

const StepItem = ({ currentStep, stepNumber, label }) => {
  const isActive = currentStep === stepNumber;
  const isCompleted = currentStep > stepNumber;

  return (
    <div className="flex flex-col items-center gap-3 relative">
      <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
        isCompleted ? 'bg-[#10B981] border-emerald-600' : 
        isActive ? 'bg-[#10B981] border-emerald-600 shadow-lg shadow-emerald-100' : 'bg-white border-slate-200'
      }`}>
        {isCompleted ? <Check className="w-5 h-5 text-white" /> : <span className={`text-sm font-bold ${isActive ? 'text-white' : 'text-[#64748B]'}`}>{stepNumber}</span>}
      </div>
      <span className={`text-[10px] font-bold uppercase tracking-widest ${isActive ? 'text-[#10B981]' : 'text-[#64748B]'}`}>{label}</span>
    </div>
  );
};

const Input = ({ label, placeholder, type = "text", value, onChange, icon }) => (
  <div className="space-y-2 group">
    <label className="text-[10px] font-bold uppercase tracking-widest text-[#64748B] group-focus-within:text-[#10B981] transition-colors">{label}</label>
    <div className="relative">
      {icon && <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-500 transition-colors">{React.cloneElement(icon, { size: 18 })}</div>}
      <input 
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full bg-slate-100 border-none py-4 ${icon ? 'pl-12' : 'px-6'} pr-6 rounded-2xl text-sm font-semibold text-slate-700 placeholder:text-[#64748B] outline-none focus:ring-2 focus:ring-[#0D9488] transition-all`}
      />
    </div>
  </div>
);

export default RegisterPage;
