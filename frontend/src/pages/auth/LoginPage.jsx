import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowLeft, PawPrint, Loader2 } from 'lucide-react';
import { signInWithEmailAndPassword, signInWithPopup, sendPasswordResetEmail } from 'firebase/auth';
import { auth, googleProvider } from '../../config/auth';
import { db } from '../../config/firestore';
import { doc, getDoc } from 'firebase/firestore';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!email) {
      setError('Please enter your email address first.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccessMessage('');

    try {
      await sendPasswordResetEmail(auth, email);
      setSuccessMessage('Password reset link has been sent to your email! Please check your inbox.');
    } catch (err) {
      console.error("Reset Password Error:", err);
      if (err.code === 'auth/user-not-found') {
        setError('No account found with this email address.');
      } else {
        setError('Failed to send reset link. Please check the email and try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter your email and password.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // 1. Authenticate with Firebase Auth
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 2. Fetch User Role from Firestore
      const userDoc = await getDoc(doc(db, 'users', user.email));
      
      if (userDoc.exists()) {
        const userData = userDoc.data();
        localStorage.setItem('userRole', userData.role);
        localStorage.setItem('userName', userData.name || 'User');

        // 3. Route based on Role
        if (userData.role === 'admin') {
          navigate('/admin-dashboard');
        } else if (userData.role === 'vet') {
          navigate('/vet-dashboard');
        } else {
          navigate('/dashboard');
        }
      } else {
        // If auth exists but no firestore doc, default to petowner
        localStorage.setItem('userRole', 'petowner');
        localStorage.setItem('userName', user.displayName || 'Pet Owner');
        navigate('/dashboard');
      }
    } catch (err) {
      console.error("Login Error:", err);
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
        setError('Invalid email or password.');
      } else {
        setError('Login failed. Please check your credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      
      // Check if user exists in Firestore
      const userDoc = await getDoc(doc(db, 'users', user.email));
      
      if (userDoc.exists()) {
        const userData = userDoc.data();
        localStorage.setItem('userRole', userData.role);
        localStorage.setItem('userName', userData.name);
        
        if (userData.role === 'admin') navigate('/admin-dashboard');
        else if (userData.role === 'vet') navigate('/vet-dashboard');
        else navigate('/dashboard');
      } else {
        // New Google user - default to petowner
        localStorage.setItem('userRole', 'petowner');
        localStorage.setItem('userName', user.displayName || 'Pet Owner');
        navigate('/dashboard');
      }
    } catch (err) {
      setError('Google Sign-In failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-white font-sans overflow-hidden">
      {/* Left Side - Image and Branding */}
      <div className="relative hidden w-1/2 lg:block">
        <img
          src="/assets/login-bg.png"
          alt="Veterinarian with dog"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-black/30 backdrop-blur-[2px]" />
        
        <div className="absolute left-10 top-10 flex flex-col gap-4 z-20">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2 rounded-xl backdrop-blur-md border border-white/30">
              <PawPrint className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-black tracking-tight text-white">PawCare</span>
          </div>
        </div>

        <Link 
          to="/"
          className="absolute right-8 top-8 flex h-12 w-12 items-center justify-center rounded-full bg-white/20 backdrop-blur-md text-white transition-all hover:bg-white/30 z-10"
        >
          <ArrowLeft className="h-6 w-6" />
        </Link>

        <div className="absolute inset-0 flex flex-col justify-end p-16 text-white">
          <div className="mb-6 inline-block w-fit rounded-full bg-white/20 px-4 py-1 text-[10px] font-bold uppercase tracking-widest backdrop-blur-md border border-white/30">
            Professional Care
          </div>
          <h1 className="mb-6 text-7xl font-bold leading-tight">
            Compassionate care<br />for every paw.
          </h1>
          <p className="max-w-md text-lg text-white/80 leading-relaxed font-medium">
            PawCare Veterinary Clinic brings professional excellence to every pet. Join our trusted community today.
          </p>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="flex w-full flex-col items-center justify-center px-8 lg:w-1/2 bg-[#FCFDFD]">
        <div className="w-full max-w-md relative">
          {loading && (
            <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px] z-50 flex items-center justify-center">
              <Loader2 className="w-10 h-10 text-emerald-500 animate-spin" />
            </div>
          )}

          <div className="text-center mb-12">
             <h2 className="text-4xl font-black tracking-tight text-[#0F172A] mb-2">
               {isForgotPassword ? 'Reset Password' : 'Welcome Back'}
             </h2>
             <p className="text-sm font-bold text-[#64748B] uppercase tracking-widest">
               {isForgotPassword ? 'Enter your email to reset your password' : 'Login to your account'}
             </p>
          </div>

          <form className="space-y-6" onSubmit={isForgotPassword ? handleResetPassword : handleLogin}>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-[#64748B] px-1">
                Email Address
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-[#64748B] group-focus-within:text-[#10B981] transition-colors">
                  <Mail className="h-5 w-5" />
                </div>
                <input
                  type="email"
                  placeholder="jane.doe@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-2xl bg-[#F1F5F9] border-none py-4 pl-12 pr-4 text-[#0F172A] font-semibold placeholder:text-[#64748B] focus:ring-2 focus:ring-[#10B981] transition-all outline-none"
                />
              </div>
            </div>

            {!isForgotPassword && (
              <div className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-[#64748B]">
                    Password
                  </label>
                  <button 
                    type="button"
                    onClick={() => {
                      setIsForgotPassword(true);
                      setError('');
                      setSuccessMessage('');
                    }}
                    className="text-[10px] font-bold uppercase tracking-widest text-[#10B981] hover:underline transition-colors"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-[#64748B] group-focus-within:text-[#10B981] transition-colors">
                    <Lock className="h-5 w-5" />
                  </div>
                  <input
                    type="password"
                    placeholder="••••••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-2xl bg-[#F1F5F9] border-none py-4 pl-12 pr-4 text-[#0F172A] font-semibold placeholder:text-[#64748B] focus:ring-2 focus:ring-[#10B981] transition-all outline-none"
                  />
                </div>
              </div>
            )}

            {error && (
              <div className="rounded-2xl bg-red-50 border border-red-100 px-4 py-4 text-xs font-bold text-red-500 animate-in fade-in slide-in-from-top-2">
                {error}
              </div>
            )}

            {successMessage && (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-100 px-4 py-4 text-xs font-bold text-emerald-600 animate-in fade-in slide-in-from-top-2">
                {successMessage}
              </div>
            )}

            <button 
              type="submit"
              disabled={loading}
              className="w-full rounded-2xl bg-[#10B981] py-4 text-sm font-bold text-white shadow-xl shadow-emerald-900/20 hover:brightness-90 transition-all active:scale-[0.98] disabled:opacity-50"
            >
              {isForgotPassword ? 'Send Reset Link' : 'Log in with Email'}
            </button>

            {isForgotPassword ? (
              <button 
                type="button"
                onClick={() => {
                  setIsForgotPassword(false);
                  setError('');
                  setSuccessMessage('');
                }}
                className="w-full rounded-2xl bg-white border-2 border-slate-100 py-4 text-sm font-bold text-slate-700 hover:bg-[#F1F5F9] hover:border-slate-200 transition-all active:scale-[0.98] flex items-center justify-center gap-3"
              >
                Back to Login
              </button>
            ) : (
              <>
                <div className="flex items-center gap-4 my-8">
                  <div className="h-px bg-slate-100 flex-1"></div>
                  <span className="text-[9px] font-black uppercase tracking-[0.2em] text-[#64748B]">Secure Login</span>
                  <div className="h-px bg-slate-100 flex-1"></div>
                </div>

                <button 
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={loading}
                  className="w-full rounded-2xl bg-white border-2 border-slate-100 py-4 text-sm font-bold text-slate-700 hover:bg-[#F1F5F9] hover:border-slate-200 transition-all active:scale-[0.98] flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                  </svg>
                  Continue with Google
                </button>
              </>
            )}
          </form>

          <div className="mt-12 text-center">
            <p className="text-sm font-semibold text-[#64748B]">
              Don't have an account? <Link to="/register" className="text-[#10B981] font-bold hover:underline">Create Account</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
