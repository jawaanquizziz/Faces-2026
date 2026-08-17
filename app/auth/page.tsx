'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { loginUser, registerUser, getUserSession } from '../lib/mockDb';
import SoccerLoader, { SoccerBallIcon } from '../components/SoccerLoader';
import { ArrowRightIcon } from '../components/Icons';
import InvictusAnimatedTitle from '../components/InvictusAnimatedTitle';

export default function AuthPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const [loading, setLoading] = useState(false);
  const [loaderMessage, setLoaderMessage] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [rollNo, setRollNo] = useState('');
  const [branch, setBranch] = useState('');
  const [phoneNo, setPhoneNo] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginIdentifier, setLoginIdentifier] = useState('');

  // Confirmation Card state
  const [showConfirmCard, setShowConfirmCard] = useState(false);
  const [generatedPassword, setGeneratedPassword] = useState('');

  // Copy state
  const [copied, setCopied] = useState(false);

  const handleCopyPassword = () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(generatedPassword);
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = generatedPassword;
        textArea.style.position = "fixed";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.warn('Failed to copy: ', err);
    }
  };

  // Redirect if already logged in
  useEffect(() => {
    const session = getUserSession();
    if (session) {
      router.push('/');
    }
  }, [router]);

  // Live registration uniqueness checks with debounce
  useEffect(() => {
    if (activeTab !== 'register') return;

    let active = true;

    const checkUnique = async () => {
      // Check roll number first if it is exactly 7 digits
      if (rollNo.length === 7) {
        try {
          const res = await fetch(`/api/auth/check-duplicate?rollNo=${encodeURIComponent(rollNo)}`);
          if (!active) return;
          if (res.ok) {
            const data = await res.json();
            if (data.registered) {
              setError('A student with this Roll Number is already registered!');
              return;
            } else if (error === 'A student with this Roll Number is already registered!') {
              setError(null);
            }
          }
        } catch {}
      }

      // Check email uniqueness if email is format-wise valid
      if (email.includes('@') && email.endsWith('.com')) {
        try {
          const res = await fetch(`/api/auth/check-duplicate?email=${encodeURIComponent(email)}`);
          if (!active) return;
          if (res.ok) {
            const data = await res.json();
            if (data.registered) {
              setError('A student with this Email is already registered!');
              return;
            } else if (error === 'A student with this Email is already registered!') {
              setError(null);
            }
          }
        } catch {}
      }
    };

    const handler = setTimeout(() => {
      void checkUnique();
    }, 400);

    return () => {
      active = false;
      clearTimeout(handler);
    };
  }, [rollNo, email, activeTab, error]);

  const isEmailValid = (emailStr: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailStr.trim());
  };

  const generatePassword = (name?: string, roll?: string, br?: string) => {
    const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    const digits = '23456789';
    const specials = '!@#$%&*';
    
    const randL = Array.from({ length: 3 }, () => letters[Math.floor(Math.random() * letters.length)]).join('');
    const randD = Array.from({ length: 3 }, () => digits[Math.floor(Math.random() * digits.length)]).join('');
    const randS = specials[Math.floor(Math.random() * specials.length)];
    
    return `F${randL}${randD}${randS}`;
  };

  const validatePassword = (pwd: string) => {
    if (pwd.length < 5) return false;
    const hasUppercase = /[A-Z]/.test(pwd);
    const hasNumber = /[0-9]/.test(pwd);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(pwd);
    return hasUppercase && hasNumber && hasSpecial;
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const identifier = loginIdentifier.trim();
    if (!identifier || !password) {
      setError('Please fill in all fields.');
      return;
    }

    const isEmail = identifier.includes('@');

    try {
      setLoaderMessage('Verifying credentials...');
      setLoading(true);

      if (isEmail) {
        // Admin Login flow
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: identifier, password }),
        });
        const text = await res.text();
        let data: any = {};
        try {
          data = text ? JSON.parse(text) : {};
        } catch {
          data = { error: 'Server returned an invalid response. Please try again.' };
        }
        if (res.ok && data.success) {
          if (data.role === 'fairs') {
            sessionStorage.setItem('faces_fairs', 'true');
            if (data.token) {
              sessionStorage.setItem('faces_fairs_token', data.token);
            }
            await new Promise((resolve) => setTimeout(resolve, 2500));
            router.push('/fairs');
          } else {
            sessionStorage.setItem('faces_admin', 'true');
            if (data.token) {
              sessionStorage.setItem('faces_admin_token', data.token);
            }
            await new Promise((resolve) => setTimeout(resolve, 2500));
            router.push('/oauthcouncil');
          }
        } else {
          throw new Error(data.error || 'Login failed. Please check your credentials.');
        }

      } else {
        // Student Login flow
        if (identifier.length !== 7 || /\D/.test(identifier)) {
          throw new Error('Roll number must be exactly 7 digits (no letters or special characters allowed).');
        }
        await Promise.all([
          loginUser(identifier, password),
          new Promise((resolve) => setTimeout(resolve, 2500)),
        ]);
        router.push('/');
      }
    } catch (err: any) {
      setLoading(false);
      setError(err.message || 'Login failed.');
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName || !rollNo || !branch || !email || !phoneNo) {
      setError('All fields are required.');
      return;
    }

    if (/\d/.test(fullName)) {
      setError('Name cannot contain numbers.');
      return;
    }

    if (rollNo.length !== 7) {
      setError('Roll number must be exactly 7 digits (no letters or special characters allowed).');
      return;
    }

    if (phoneNo.length !== 10) {
      setError('Phone number must be exactly 10 digits.');
      return;
    }

    if (!isEmailValid(email)) {
      setError('Please enter a valid email address (e.g. gmail, outlook, yahoo).');
      return;
    }

    try {
      setLoaderMessage('Checking registration status...');
      setLoading(true);
      const checkRes = await fetch(`/api/auth/check-duplicate?rollNo=${encodeURIComponent(rollNo)}&email=${encodeURIComponent(email)}`);
      if (checkRes.ok) {
        const checkData = await checkRes.json();
        if (checkData.registered) {
          setError('A student with this Email or Roll Number is already registered!');
          setLoading(false);
          return;
        }
      }
    } catch (err) {
      console.warn('Duplicate check failed:', err);
    } finally {
      setLoading(false);
    }

    const pwd = generatePassword(fullName, rollNo, branch);
    setGeneratedPassword(pwd);
    setShowConfirmCard(true);
  };

  const handleFinalConfirm = async () => {
    setError(null);
    try {
      setLoaderMessage('Creating student profile...');
      setLoading(true);
      await Promise.all([
        registerUser(fullName, rollNo, branch, email, generatedPassword, `+91${phoneNo}`),
        new Promise((resolve) => setTimeout(resolve, 2500)),
      ]);
      router.push('/'); // redirect to the index page as requested
    } catch (err: any) {
      setLoading(false);
      setError(err.message || 'Registration failed.');
      setShowConfirmCard(false);
    }
  };

  if (showConfirmCard) {
    const handleFinalConfirmSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      void handleFinalConfirm();
    };

    return (
      <form onSubmit={handleFinalConfirmSubmit} className="min-h-screen w-full bg-[#050608] flex items-center justify-center py-8 px-4 sm:px-6 font-inter relative overflow-y-auto">
        <input 
          type="text" 
          name="username" 
          autoComplete="username" 
          value={rollNo} 
          readOnly 
          style={{ position: 'absolute', opacity: 0.01, left: '-999px', top: '-999px', width: '10px', height: '10px' }} 
          tabIndex={-1}
        />
        <input 
          type="password" 
          name="password" 
          autoComplete="new-password" 
          value={generatedPassword} 
          readOnly 
          style={{ position: 'absolute', opacity: 0.01, left: '-999px', top: '-999px', width: '10px', height: '10px' }} 
          tabIndex={-1}
        />

        {/* Universal Ambient Gold Glow background - Reduced glow */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[450px] h-[450px] pointer-events-none z-0 opacity-15 rounded-full blur-[120px]"
          style={{
            background: 'radial-gradient(circle, rgba(233, 156, 5, 0.3) 0%, transparent 70%)'
          }}
        />

        {loading && <SoccerLoader message={loaderMessage} />}

        {/* Main card - Responsive flex-container without fixed height constraints */}
        <div className="w-full max-w-[400px] flex flex-col justify-between py-8 px-6 sm:px-8 bg-[#0a0b0f]/90 border border-zinc-900/80 rounded-3xl backdrop-blur-xl relative z-10 shadow-[0_10px_40px_rgba(0,0,0,0.8)] animate-slideUp">

          <div className="text-center space-y-3">
            <h1 className="text-2xl font-black text-white tracking-widest uppercase font-inter bg-gradient-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent">
              CONFIRM PROFILE
            </h1>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-zinc-900/60 border border-zinc-800 rounded-full text-zinc-400 text-[10px] uppercase font-bold tracking-widest">
              <span className="w-1.5 h-1.5 rounded-full bg-[#E99C05] animate-ping" />
              <span>Step 2 of 2: Verification</span>
            </div>
          </div>

          <div className="my-6 p-5 bg-[#111217]/50 border border-zinc-900/80 rounded-3xl space-y-5 shadow-2xl relative overflow-hidden backdrop-blur-md">

            {/* Warning Banner - Emojis/Cameras removed, shadow-glow reduced */}
            <div className="py-3 px-4 bg-gradient-to-r from-red-600 via-rose-500 to-red-600 rounded-2xl text-white border border-red-500/20 text-center transform select-none relative overflow-hidden shadow-md">
              <div className="relative z-10 flex items-center justify-center">
                <span className="text-xs sm:text-sm font-black tracking-widest uppercase">
                  TAKE A SCREENSHOT NOW!
                </span>
              </div>
            </div>

            <div className="space-y-3.5 text-xs">
              <div className="flex justify-between items-center py-1.5 border-b border-zinc-900/60">
                <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Full Name</span>
                <span className="text-sm font-extrabold text-white">{fullName}</span>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-zinc-900/60">
                <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Roll No.</span>
                <span className="text-sm font-extrabold text-white uppercase">{rollNo}</span>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-zinc-900/60">
                <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Branch</span>
                <span className="text-sm font-extrabold text-white uppercase">{branch}</span>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-zinc-900/60">
                <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Email</span>
                <span className="text-sm font-extrabold text-white">{email}</span>
              </div>

              <div className="pt-3.5 mt-2">
                <span className="text-[10px] text-[#E99C05] font-bold uppercase tracking-widest block mb-2 text-center">Your Generated Password</span>
                <button
                  type="button"
                  onClick={handleCopyPassword}
                  className="w-full flex items-center justify-between p-3.5 bg-zinc-950/80 hover:bg-zinc-950 border border-[#E99C05]/20 hover:border-[#E99C05]/40 rounded-2xl relative overflow-hidden shadow-[inset_0_2px_8px_rgba(0,0,0,0.8)] transition-all cursor-pointer group active:scale-[0.99] select-none text-left"
                  title="Click to copy password"
                >
                  <div className="absolute inset-0 bg-[#E99C05]/[0.01] group-hover:bg-[#E99C05]/[0.03] transition-colors pointer-events-none" />
                  <span className="text-lg font-black text-[#E99C05] tracking-wider select-all">
                    {generatedPassword}
                  </span>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#E99C05]/80 group-hover:text-[#E99C05] transition-colors z-20">
                    {copied ? (
                      <>
                        <svg className="w-4 h-4 text-[#E99C05]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                        </svg>
                        <span className="text-[10px] uppercase tracking-wider font-extrabold">Copied</span>
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4 text-[#E99C05]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                        </svg>
                        <span className="text-[10px] uppercase tracking-wider font-extrabold">Copy</span>
                      </>
                    )}
                  </div>
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <button
              type="submit"
              className="w-full py-4 bg-[#E99C05] hover:bg-[#D0A703] text-black font-black text-[13px] tracking-widest uppercase rounded-full shadow-[0_5px_20px_rgba(233,156,5,0.2)] transition-all active:scale-[0.98]"
            >
              Confirm & Register
            </button>

            <button
              type="button"
              onClick={() => setShowConfirmCard(false)}
              className="w-full py-3.5 bg-zinc-950 border border-zinc-900 text-zinc-400 hover:text-white font-extrabold text-[12px] tracking-widest uppercase rounded-full transition-all flex items-center justify-center gap-2 group"
            >
              <ArrowRightIcon className="w-3.5 h-3.5 rotate-180 transition-transform group-hover:-translate-x-1" />
              <span>Edit Details</span>
            </button>
          </div>

        </div>
      </form>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#050608] flex items-start justify-center p-3 pt-16 sm:pt-6 sm:p-6 sm:items-center font-inter relative overflow-hidden">

      {/* Universal Ambient Gold Glow background */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] pointer-events-none z-0 opacity-40 rounded-full blur-[150px]"
        style={{
          background: 'radial-gradient(circle, rgba(233, 156, 5, 0.35) 0%, transparent 70%)'
        }}
      />

      {/* Decorative soccer graphics on desktop background */}
      <div className="absolute top-10 left-10 opacity-[0.03] hidden lg:block text-white">
        <SoccerBallIcon className="w-56 h-56 rotate-12" />
      </div>
      <div className="absolute bottom-10 right-10 opacity-[0.03] hidden lg:block text-white">
        <SoccerBallIcon className="w-64 h-64 -rotate-12" />
      </div>

      {loading && <SoccerLoader message={loaderMessage} />}

      {/* Main card with smooth entrance slide-up transition */}
      <div className="w-full max-w-[400px] flex flex-col justify-start py-8 px-6 sm:px-8 bg-[#0a0b0f]/90 border border-zinc-900/80 rounded-3xl backdrop-blur-xl relative z-10 shadow-[0_10px_40px_rgba(0,0,0,0.8)] animate-slideUp">

        {/* Continuous Animated Brand Title */}
        <InvictusAnimatedTitle />

        {/* Dual Switcher Pill - Solid gold and white backgrounds with black text */}
        <div className="flex justify-center mt-6">
          <div className="flex w-full gap-0 bg-transparent rounded-full p-0 overflow-hidden select-none">
            {activeTab === 'login' ? (
              <>
                {/* Login Tab is GOLD, Register Tab is WHITE */}
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('login');
                    setError(null);
                  }}
                  className="flex-1 py-3 text-sm font-extrabold bg-[#E99C05] text-black rounded-l-full rounded-r-none transition-all"
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('register');
                    setError(null);
                  }}
                  className="flex-1 py-3 text-sm font-extrabold bg-white text-black rounded-r-full rounded-l-none transition-all"
                >
                  Register
                </button>
              </>
            ) : (
              <>
                {/* Login Tab is WHITE, Register Tab is GOLD */}
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('login');
                    setError(null);
                  }}
                  className="flex-1 py-3 text-sm font-extrabold bg-white text-black rounded-l-full rounded-r-none transition-all"
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('register');
                    setError(null);
                  }}
                  className="flex-1 py-3 text-sm font-extrabold bg-[#E99C05] text-black rounded-r-full rounded-l-none transition-all"
                >
                  Register
                </button>
              </>
            )}
          </div>
        </div>

        {/* Display Errors if any */}
        {error && (
          <div className="mt-6 px-4 py-2 bg-red-950/40 border border-red-900/50 rounded-xl text-red-400 text-xs text-center font-bold tracking-wide">
            {error}
          </div>
        )}

        {/* Forms with premium styled bounding box fields and placeholders */}
        <div className="mt-6 font-inter">
          {activeTab === 'login' ? (
            /* Login Form */
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="bg-zinc-950/60 border border-zinc-900 focus-within:border-[#E99C05] focus-within:ring-1 focus-within:ring-[#E99C05]/20 rounded-2xl px-4 py-2.5 transition-all duration-200">
                <label className="text-[10px] text-zinc-300 font-black uppercase tracking-widest block mb-0.5 select-none">
                  Roll Number *
                </label>
                <input
                  type="text"
                  name="username"
                  autoComplete="username"
                  value={loginIdentifier}
                  onChange={(e) => setLoginIdentifier(e.target.value)}
                  className="w-full bg-transparent outline-none text-white text-[16px] font-bold py-0.5 placeholder-zinc-500 font-mono tracking-wider"
                  required
                />
                {!loginIdentifier.includes('@') && loginIdentifier.length > 0 && loginIdentifier.length !== 7 && (
                  <span className="text-[10px] text-amber-400 font-bold block mt-1 font-mono">
                    ⚠️ Roll number must be exactly 7 digits ({loginIdentifier.length}/7)
                  </span>
                )}
              </div>

              <div className="bg-zinc-950/60 border border-zinc-900 focus-within:border-[#E99C05] focus-within:ring-1 focus-within:ring-[#E99C05]/20 rounded-2xl px-4 py-2.5 transition-all duration-200 relative">
                <label className="text-[10px] text-zinc-300 font-black uppercase tracking-widest block mb-0.5 select-none">
                  Password *
                </label>
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-transparent outline-none text-white text-[16px] font-bold py-0.5 placeholder-zinc-500 pr-10"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 bottom-3 text-zinc-400 hover:text-white transition-colors cursor-pointer select-none outline-none flex items-center justify-center"
                  style={{ userSelect: 'none' }}
                >
                  {showPassword ? (
                    <svg className="w-5 h-5 text-zinc-400 hover:text-white transition-colors" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.863 7.863L21 21m-2.228-2.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5 text-zinc-400 hover:text-white transition-colors" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  )}
                </button>
              </div>

              <button
                type="submit"
                className="w-full py-4 bg-[#E99C05] hover:bg-[#D0A703] text-black font-black text-[13px] tracking-widest uppercase rounded-full shadow-[0_5px_15px_rgba(233,156,5,0.2)] transition-all active:scale-[0.98] cursor-pointer"
              >
                Login
              </button>
            </form>
          ) : (
            /* Register Form */
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div className="bg-zinc-950/60 border border-zinc-900 focus-within:border-[#E99C05] focus-within:ring-1 focus-within:ring-[#E99C05]/20 rounded-2xl px-4 py-2.5 transition-all duration-200">
                <label className="text-[10px] text-zinc-300 font-black uppercase tracking-widest block mb-0.5 select-none">
                  Full Name <span className="text-red-500 font-bold ml-0.5">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value.replace(/[0-9]/g, ''))}
                  className="w-full bg-transparent outline-none text-white text-[16px] font-bold py-0.5 placeholder-zinc-500"
                  placeholder="Your Full Name"
                  required
                />
              </div>

              <div className="bg-zinc-950/60 border border-zinc-900 focus-within:border-[#E99C05] focus-within:ring-1 focus-within:ring-[#E99C05]/20 rounded-2xl px-4 py-2.5 transition-all duration-200">
                <label className="text-[10px] text-zinc-300 font-black uppercase tracking-widest block mb-0.5 select-none">
                  Roll number (7 Digits) <span className="text-red-500 font-bold ml-0.5">*</span>
                </label>
                <input
                  type="text"
                  name="username"
                  autoComplete="username"
                  maxLength={7}
                  value={rollNo}
                  onChange={(e) => setRollNo(e.target.value.replace(/\D/g, ''))}
                  className="w-full bg-transparent outline-none text-white text-[16px] font-bold py-0.5 placeholder-zinc-500 uppercase font-mono tracking-wider"
                  required
                />
                {rollNo.length > 0 && rollNo.length !== 7 && (
                  <span className="text-[10px] text-amber-400 font-bold block mt-1 font-mono">
                    ⚠️ Roll number must be exactly 7 digits ({rollNo.length}/7)
                  </span>
                )}
              </div>

              <div className="bg-zinc-950/60 border border-zinc-900 focus-within:border-[#E99C05] focus-within:ring-1 focus-within:ring-[#E99C05]/20 rounded-2xl px-4 py-2.5 transition-all duration-200">
                <label className="text-[10px] text-zinc-300 font-black uppercase tracking-widest block mb-0.5 select-none">
                  Phone Number (10 Digits) <span className="text-red-500 font-bold ml-0.5">*</span>
                </label>
                <div className="flex items-center gap-2 pt-0.5">
                  <span className="bg-zinc-900 text-[#E99C05] border border-zinc-800 text-xs font-mono font-black px-2.5 py-1 rounded-xl select-none shrink-0">
                    +91
                  </span>
                  <input
                    type="tel"
                    maxLength={10}
                    value={phoneNo}
                    onChange={(e) => {
                      let val = e.target.value.replace(/\D/g, '');
                      if (val.length === 12 && val.startsWith('91')) val = val.slice(2);
                      else if (val.length > 10) val = val.slice(-10);
                      setPhoneNo(val.slice(0, 10));
                    }}
                    className="w-full bg-transparent outline-none text-white text-[16px] font-bold py-0.5 placeholder-zinc-500 font-mono tracking-wider"
                    placeholder="XXXXXXXXXX"
                    required
                  />
                </div>
                {phoneNo.length > 0 && phoneNo.length !== 10 && (
                  <span className="text-[10px] text-amber-400 font-bold block mt-1 font-mono">
                    ⚠️ Phone number must be 10 digits ({phoneNo.length}/10)
                  </span>
                )}
              </div>

              <div className="bg-zinc-950/60 border border-zinc-900 focus-within:border-[#E99C05] focus-within:ring-1 focus-within:ring-[#E99C05]/20 rounded-2xl px-4 py-2 transition-all duration-200 cursor-pointer">
                <label className="text-[10px] text-zinc-300 font-black uppercase tracking-widest block mb-0.5 select-none">
                  Branch <span className="text-red-500 font-bold ml-0.5">*</span>
                </label>
                <div className="relative flex items-center">
                  <select
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    className="w-full bg-transparent outline-none text-white text-[16px] font-bold py-0.5 cursor-pointer appearance-none pr-8"
                    required
                  >
                    <option value="" disabled className="bg-zinc-950 text-zinc-500">Select Branch</option>
                    <option value="CSE/IT" className="bg-zinc-950 text-white">CSE/IT</option>
                    <option value="COMPS" className="bg-zinc-950 text-white">COMPS</option>
                    <option value="EXTC" className="bg-zinc-950 text-white">EXTC</option>
                    <option value="ELEC" className="bg-zinc-950 text-white">ELEC</option>
                    <option value="MECH" className="bg-zinc-950 text-white">MECH</option>
                  </select>
                  <div className="pointer-events-none text-[#E99C05] absolute right-0 top-1/2 -translate-y-1/2 flex items-center pr-1">
                    <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="bg-zinc-950/60 border border-zinc-900 focus-within:border-[#E99C05] focus-within:ring-1 focus-within:ring-[#E99C05]/20 rounded-2xl px-4 py-2.5 transition-all duration-200">
                <label className="text-[10px] text-zinc-300 font-black uppercase tracking-widest block mb-0.5 select-none">
                  Email <span className="text-red-500 font-bold ml-0.5">* (Don't Enter College Email)</span>
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-transparent outline-none text-white text-[16px] font-bold py-0.5 placeholder-zinc-500"
                  placeholder="Personal Email (Don't Enter College Email)"
                  required
                />
              </div>

              <input
                type="password"
                name="password"
                autoComplete="new-password"
                value={generatedPassword}
                readOnly
                style={{ position: 'absolute', opacity: 0.01, left: '-999px', top: '-999px', width: '10px', height: '10px' }}
                tabIndex={-1}
              />

              <button
                type="submit"
                className="w-full py-3.5 bg-[#E99C05] hover:bg-[#D0A703] text-black font-black text-[13px] tracking-widest uppercase rounded-full shadow-[0_5px_15px_rgba(233,156,5,0.2)] transition-all active:scale-[0.98] mt-3 cursor-pointer"
              >
                Register
              </button>
            </form>
          )}
        </div>


      </div>
    </div>
  );
}
