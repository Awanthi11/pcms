import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Calendar, 
  ClipboardList, 
  Syringe, 
  CreditCard, 
  Bell, 
  MessageSquare, 
  Users, 
  LayoutDashboard,
  PawPrint,
  ArrowRight,
  Mail,
  Phone,
  Clock,
  ChevronRight,
  ShieldCheck,
  Heart,
  Star
} from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();

  const modules = [
    { title: 'Appointments', icon: <Calendar className="w-6 h-6 text-[#10B981]" />, desc: 'Streamlined scheduling with automated reminders for pet owners.' },
    { title: 'Medical records', icon: <ClipboardList className="w-6 h-6 text-[#10B981]" />, desc: 'Comprehensive history and treatment logs in a digital record.' },
    { title: 'Vaccinations', icon: <Syringe className="w-6 h-6 text-[#10B981]" />, desc: 'Track immunizations and future schedules with ease.' },
    { title: 'Billing & payments', icon: <CreditCard className="w-6 h-6 text-[#10B981]" />, desc: 'Integrated invoicing and secure payment processing.' },
    { title: 'Notifications', icon: <Bell className="w-6 h-6 text-[#10B981]" />, desc: 'Keep everyone updated with real-time push alerts.' },
    { title: 'Feedback', icon: <MessageSquare className="w-6 h-6 text-[#10B981]" />, desc: 'Collect insights and improve your clinic services.' },
    { title: 'User management', icon: <Users className="w-6 h-6 text-[#10B981]" />, desc: 'Role-based access for vets, nurses, and admin staff.' },
    { title: 'System overview', icon: <LayoutDashboard className="w-6 h-6 text-[#10B981]" />, desc: 'Monitor your entire clinic operations from a single dashboard.', primary: true },
  ];

  return (
    <div className="min-h-screen bg-white font-sans text-[#0F172A] overflow-x-hidden">
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 bg-white/90 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-[#10B981] p-2 rounded-xl shadow-lg shadow-emerald-100">
              <PawPrint className="w-6 h-6 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-black tracking-tight text-[#064E3B]">PawCare</span>
              <span className="text-[10px] font-black uppercase tracking-widest text-[#64748B]">Veterinary Clinic</span>
            </div>
          </div>
          
          <div className="hidden lg:flex items-center gap-10">
            <a href="#features" className="text-sm font-bold text-[#64748B] hover:text-[#10B981] transition-colors">Features</a>
            <a href="#about" className="text-sm font-bold text-[#64748B] hover:text-[#10B981] transition-colors">Our Story</a>
            <a href="#support" className="text-sm font-bold text-[#64748B] hover:text-[#10B981] transition-colors">Support</a>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigate('/login')}
              className="hidden sm:block px-6 py-2.5 text-sm font-bold text-[#064E3B] hover:text-[#10B981] transition-colors"
            >
              Log in
            </button>
            <button 
              onClick={() => navigate('/register')}
              className="px-6 py-2.5 rounded-2xl bg-[#10B981] text-white text-sm font-bold hover:brightness-90 transition-all shadow-lg shadow-emerald-900/20 active:scale-95"
            >
              Join PawCare
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-24 px-6">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-8 animate-in fade-in slide-in-from-left-8 duration-700">
            <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-100 px-4 py-2 rounded-full">
              <Star className="w-4 h-4 text-emerald-600 fill-emerald-600" />
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-700">Leading Pet Care in the Region</span>
            </div>
            <h1 className="text-6xl md:text-8xl font-black text-[#064E3B] leading-[0.95] tracking-tight">
              Smarter Care <br /> for Every <span className="text-[#10B981]">Paw.</span>
            </h1>
            <p className="text-xl text-[#64748B] leading-relaxed max-w-lg font-medium">
              Elevate your pet's health with the next generation of clinical excellence. Tech-enabled, compassionate care for your best friends.
            </p>
            <div className="flex flex-col sm:flex-row items-center gap-4 pt-4">
              <button 
                onClick={() => navigate('/register')}
                className="w-full sm:w-auto bg-[#064E3B] text-white px-10 py-5 rounded-[2rem] font-bold text-lg hover:brightness-110 transition-all shadow-2xl shadow-emerald-900/40 flex items-center justify-center gap-3"
              >
                Get Started Now
                <ChevronRight className="w-5 h-5" />
              </button>
              <button 
                onClick={() => navigate('/login')}
                className="w-full sm:w-auto bg-white border-2 border-slate-100 text-[#064E3B] px-10 py-5 rounded-[2rem] font-bold text-lg hover:bg-slate-50 transition-all flex items-center justify-center gap-3"
              >
                Book Appointment
              </button>
            </div>
            
            <div className="flex items-center gap-8 pt-8 border-t border-slate-100">
               <div>
                  <p className="text-2xl font-black text-[#064E3B]">0</p>
                  <p className="text-xs font-bold text-[#64748B] uppercase tracking-widest">Happy Pets</p>
               </div>
               <div className="w-px h-10 bg-slate-100"></div>
               <div>
                  <p className="text-2xl font-black text-[#064E3B]">0</p>
                  <p className="text-xs font-bold text-[#64748B] uppercase tracking-widest">Expert Vets</p>
               </div>
               <div className="w-px h-10 bg-slate-100"></div>
               <div>
                  <p className="text-2xl font-black text-[#064E3B]">24/7</p>
                  <p className="text-xs font-bold text-[#64748B] uppercase tracking-widest">Emergency</p>
               </div>
            </div>
          </div>

          <div className="relative animate-in fade-in zoom-in duration-1000 delay-200">
             <div className="relative z-10 rounded-[4rem] overflow-hidden shadow-2xl rotate-2 hover:rotate-0 transition-transform duration-500">
                <img 
                  src="/assets/hero.png" 
                  alt="Pet Care" 
                  className="w-full h-full object-cover aspect-[4/5]"
                />
             </div>
             {/* Decorative Elements */}
             <div className="absolute -top-10 -right-10 w-40 h-40 bg-emerald-100 rounded-full blur-3xl -z-10 animate-pulse"></div>
             <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-emerald-50 rounded-full blur-3xl -z-10"></div>
             
             <div className="absolute top-1/2 -right-12 z-20 bg-white p-6 rounded-3xl shadow-xl border border-slate-50 animate-bounce duration-[3000ms] hidden md:block">
                <div className="flex items-center gap-4">
                   <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center">
                      <Heart className="w-6 h-6 text-emerald-500 fill-emerald-500" />
                   </div>
                   <div>
                      <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Pet Health</p>
                      <p className="text-lg font-black text-slate-800">100% Secure</p>
                   </div>
                </div>
             </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-32 px-6 bg-[#064E3B] relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none">
           <div className="absolute top-20 left-20 w-96 h-96 border-4 border-white rounded-full"></div>
           <div className="absolute bottom-20 right-20 w-64 h-64 border-4 border-white rounded-full"></div>
        </div>
        
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center space-y-6 mb-20">
            <h2 className="text-5xl font-black text-white tracking-tight">Clinical Excellence.</h2>
            <p className="text-[#D1FAE5]/60 max-w-2xl mx-auto font-medium text-lg">
              Our advanced platform integrates every aspect of veterinary medicine into a seamless, digital-first experience.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {modules.map((m, i) => (
              <div 
                key={i} 
                className={`p-10 rounded-[2.5rem] border transition-all duration-500 group cursor-default ${
                  m.primary 
                  ? 'bg-[#10B981] text-white border-emerald-400 shadow-2xl shadow-emerald-900/50 scale-105' 
                  : 'bg-white/5 text-white border-white/10 hover:bg-white/10 hover:border-white/20'
                }`}
              >
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-8 transition-transform group-hover:scale-110 ${m.primary ? 'bg-white' : 'bg-white/10'}`}>
                  {m.icon}
                </div>
                <h3 className="text-2xl font-black mb-4">{m.title}</h3>
                <p className={`text-sm leading-relaxed font-medium ${m.primary ? 'text-white/80' : 'text-[#D1FAE5]/50'}`}>
                  {m.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-32 px-6">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-24 items-center">
          <div className="relative">
             <div className="rounded-[4rem] overflow-hidden shadow-2xl relative z-10">
               <img src="/assets/vet.png" alt="Our Clinic" className="w-full h-full object-cover" />
             </div>
             <div className="absolute -bottom-10 -right-10 bg-[#10B981] p-10 rounded-[3rem] text-white shadow-2xl z-20 hidden md:block">
                <p className="text-3xl font-black mb-1 leading-tight">Modern<br />Digital Care</p>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80">24/7 Clinical Support</p>
             </div>
          </div>
          <div className="space-y-10">
            <div className="space-y-4">
               <p className="text-[#10B981] font-black uppercase tracking-[0.3em] text-xs">Our Heritage</p>
               <h2 className="text-5xl md:text-6xl font-black text-[#064E3B] leading-tight">Driven by Science,<br /> Guided by Care.</h2>
            </div>
            <div className="space-y-6 text-slate-500 font-medium text-lg leading-relaxed">
              <p>
                PawCare has stood at the intersection of veterinary science and compassionate care. Our facility is not just a clinic; it is a sanctuary where your pet's well-being is our singular focus.
              </p>
              <p>
                At The PawCare Veterinary Clinic, our mission is to redefine pet care through a fusion of elite medical expertise and advanced technology. We maintain a standard of clinical excellence that prioritizes the health and comfort of your beloved companions.
              </p>
            </div>
            <div className="flex items-center gap-6">
               {/* Avatars hidden as no users joined yet */}
               <p className="text-sm font-bold text-[#10B981]">Welcome to our new digital pet care sanctuary</p>
            </div>
          </div>
        </div>
      </section>

      {/* Support Section */}
      <section id="support" className="py-32 px-6 bg-slate-50 border-t border-slate-100">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl mx-auto text-center space-y-8 mb-20">
            <h2 className="text-5xl font-black text-[#064E3B]">Here to Support You.</h2>
            <p className="text-lg text-slate-500 font-medium">Our medical concierge team is available around the clock to assist with scheduling, medical records, or emergency guidance.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <ContactCard 
              icon={<Mail className="w-6 h-6 text-[#10B981]" />} 
              title="Medical Support" 
              value="care@pawcare.vet" 
            />
            <ContactCard 
              icon={<Phone className="w-6 h-6 text-[#10B981]" />} 
              title="24/7 Helpline" 
              value="+94 37 222 5678" 
            />
            <ContactCard 
              icon={<Clock className="w-6 h-6 text-[#10B981]" />} 
              title="Visit Us" 
              value="Mon–Sat, 8AM – 10PM" 
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0F172A] pt-24 pb-12 px-6 text-white">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-start gap-16 mb-20">
            <div className="space-y-8">
              <div className="flex items-center gap-3">
                <div className="bg-[#10B981] p-2 rounded-xl">
                  <PawPrint className="w-6 h-6 text-white" />
                </div>
                <span className="text-2xl font-black tracking-tighter">PawCare</span>
              </div>
              <p className="text-[#64748B] max-w-sm font-medium leading-relaxed">
                Setting the gold standard in modern veterinary care. Precision medicine, digital innovation, and heart.
              </p>
              <div className="flex items-center gap-4">
                 <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-[#10B981] transition-colors cursor-pointer">
                    <ShieldCheck className="w-5 h-5" />
                 </div>
                 <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-[#10B981] transition-colors cursor-pointer">
                    <Mail className="w-5 h-5" />
                 </div>
              </div>
            </div>
            
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-20 gap-y-12 w-full md:w-auto">
              <FooterGroup title="Platform" links={['Features', 'Dashboard', 'Security', 'Auth']} />
              <FooterGroup title="Clinic" links={['Our Vets', 'Services', 'Pricing', 'Emergency']} />
              <FooterGroup title="Legal" links={['Privacy', 'Terms', 'Cookies', 'Licenses']} />
            </div>
          </div>
          
          <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
             <p className="text-xs font-bold text-[#64748B] uppercase tracking-widest">
               © 2026 PAWCARE VETERINARY CLINIC / ALL RIGHTS RESERVED
             </p>
             <div className="flex items-center gap-8">
                <span className="text-[10px] font-black text-[#64748B] uppercase tracking-[0.3em]">Excellence Always</span>
                <div className="flex gap-2">
                   <div className="w-2 h-2 rounded-full bg-[#10B981]"></div>
                   <div className="w-2 h-2 rounded-full bg-white/10"></div>
                </div>
             </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

const ContactCard = ({ icon, title, value }) => (
  <div className="p-10 rounded-[3rem] bg-white border border-slate-100 flex flex-col items-center text-center space-y-6 hover:shadow-2xl hover:shadow-slate-200 transition-all duration-500 hover:-translate-y-2">
    <div className="w-16 h-16 rounded-[1.5rem] bg-emerald-50 flex items-center justify-center">
      {icon}
    </div>
    <div className="space-y-2">
      <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">{title}</h3>
      <p className="text-xl font-black text-[#064E3B]">{value}</p>
    </div>
  </div>
);

const FooterGroup = ({ title, links }) => (
  <div className="space-y-6">
    <h4 className="text-xs font-black uppercase tracking-[0.2em] text-white">{title}</h4>
    <ul className="space-y-4">
      {links.map((link, idx) => (
        <li key={idx}>
          <a href="#" className="text-sm font-bold text-[#64748B] hover:text-[#10B981] transition-colors">{link}</a>
        </li>
      ))}
    </ul>
  </div>
);

export default LandingPage;