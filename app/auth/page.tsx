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

  // Confirmation Card state
  const [showConfirmCard, setShowConfirmCard] = useState(false);
  const [generatedPassword, setGeneratedPassword] = useState('');

  // Redirect if already logged in
  useEffect(() => {
    const session = getUserSession();
    if (session) {
      router.push('/');
    }
  }, [router]);

  const isGoogleEmail = (emailStr: string) => {
    return emailStr.toLowerCase().endsWith('@gmail.com');
  };

  const generatePassword = (name: string, roll: string, br: string) => {
    const namePart = name.replace(/\s+/g, '').slice(0, 3).toUpperCase();
    const rollPart = roll.slice(-4).toUpperCase();
    const branchPart = br.replace(/\s+/g, '').toUpperCase();
    return `${namePart}${rollPart}${branchPart}`;
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    if (!isGoogleEmail(email)) {
      setError('Please use a valid Google Email address (@gmail.com).');
      return;
    }

    try {
      setLoaderMessage('Verifying credentials...');
      setLoading(true);
      await loginUser(email, password);
      router.push('/');
    } catch (err: any) {
      setLoading(false);
      setError(err.message || 'Login failed.');
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName || !rollNo || !branch || !email) {
      setError('All fields are required.');
      return;
    }

    if (!isGoogleEmail(email)) {
      setError('Please use a valid Google Email address (@gmail.com).');
      return;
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
      await registerUser(fullName, rollNo, branch, email, generatedPassword);
      router.push('/'); // redirect to the index page as requested
    } catch (err: any) {
      setLoading(false);
      setError(err.message || 'Registration failed.');
      setShowConfirmCard(false);
    }
  };

  if (showConfirmCard) {
    return (
      <div className="min-h-screen w-full bg-black flex items-center justify-center p-4 sm:p-6 font-sans relative overflow-hidden">
        {loading && <SoccerLoader message={loaderMessage} />}
        
        {/* Main card matching layout */}
        <div className="w-full max-w-[393px] min-h-[720px] flex flex-col justify-between py-14 px-7 sm:px-8 bg-black relative z-10">
          
          <div className="text-center space-y-3">
            <h1 className="text-[28px] font-black text-white tracking-tight leading-none uppercase">
              CONFIRM DETAILS
            </h1>
            <p className="text-zinc-500 text-[10px] uppercase font-extrabold tracking-widest leading-relaxed">
              Step 2 of 2: Profile Summary
            </p>
          </div>

          <div className="my-6 p-5 bg-[#111217] border border-zinc-900 rounded-3xl space-y-5 shadow-xl">
            
            {/* High-Visibility Red Screenshot Warning Banner */}
            <div className="py-3.5 px-4 bg-gradient-to-r from-red-600 via-red-500 to-red-600 rounded-2xl text-white shadow-[0_0_25px_rgba(239,68,68,0.5)] border border-red-400/60 text-center transform select-none">
              <div className="flex items-center justify-center gap-2.5">
                <svg className="w-5 h-5 sm:w-6 sm:h-6 shrink-0 text-white animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span className="text-sm sm:text-base md:text-lg font-black tracking-wider uppercase drop-shadow-sm">
                  TAKE A SCREENSHOT NOW!
                </span>
                <svg className="w-5 h-5 sm:w-6 sm:h-6 shrink-0 text-white animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
            </div>

            <div className="space-y-3.5 text-xs">
              <div>
                <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest block">Full Name</span>
                <span className="text-sm font-extrabold text-white block mt-0.5">{fullName}</span>
              </div>
              <div>
                <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest block">Roll No.</span>
                <span className="text-sm font-extrabold text-white uppercase block mt-0.5">{rollNo}</span>
              </div>
              <div>
                <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest block">Branch</span>
                <span className="text-sm font-extrabold text-white uppercase block mt-0.5">{branch}</span>
              </div>
              <div>
                <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest block">Google Email</span>
                <span className="text-sm font-extrabold text-white block mt-0.5">{email}</span>
              </div>
              <div className="pt-2.5 border-t border-zinc-900/60">
                <span className="text-[9px] text-[#E99C05] font-bold uppercase tracking-widest block">Your Generated Password</span>
                <span className="text-lg font-black text-[#E99C05] glow-text-gold block mt-0.5 select-all">
                  {generatedPassword}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <button
              onClick={handleFinalConfirm}
              className="w-full py-4 bg-[#E99C05] hover:bg-[#D0A703] text-black font-black text-[13px] tracking-widest uppercase rounded-full shadow-[0_5px_20px_rgba(233,156,5,0.2)] transition-all active:scale-[0.98]"
            >
              Confirm & Register
            </button>

            <button
              onClick={() => setShowConfirmCard(false)}
              className="w-full py-3.5 bg-zinc-950 border border-zinc-900 text-zinc-400 hover:text-white font-extrabold text-[12px] tracking-widest uppercase rounded-full transition-all flex items-center justify-center gap-2 group"
            >
              <ArrowRightIcon className="w-3.5 h-3.5 rotate-180 transition-transform group-hover:-translate-x-1" />
              <span>Edit Details</span>
            </button>
          </div>

        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#050608] flex items-center justify-center p-3 sm:p-6 font-sans relative overflow-hidden">
      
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
      <div className="w-full max-w-[400px] min-h-[720px] flex flex-col justify-between py-10 px-6 sm:px-8 bg-[#0a0b0f]/90 border border-zinc-900/80 rounded-3xl backdrop-blur-xl relative z-10 shadow-[0_10px_40px_rgba(0,0,0,0.8)] animate-slideUp">
        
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

        {/* Forms with transparent background, solid white bottom border, no placeholders */}
        <div className="flex-1 flex flex-col justify-center mt-8">
          {activeTab === 'login' ? (
            /* Login Form */
            <form onSubmit={handleLoginSubmit} className="space-y-8">
              <div className="relative">
                <label className="text-sm text-white font-extrabold tracking-wide block mb-1">
                  Google Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-transparent border-b border-white focus:border-brand-gold py-2 outline-none text-white text-[15px] transition-colors"
                />
              </div>

              <div className="relative">
                <label className="text-sm text-white font-extrabold tracking-wide block mb-1">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-transparent border-b border-white focus:border-brand-gold py-2 outline-none text-white text-[15px] transition-colors"
                />
                <span className="text-[9px] text-zinc-500 mt-1.5 block font-semibold">
                  *Hint: Use your generated registration password
                </span>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-[#E99C05] hover:bg-[#D0A703] text-white font-extrabold text-[16px] tracking-widest uppercase rounded-full shadow-[0_4px_12px_rgba(233,156,5,0.15)] transition-all active:scale-[0.98]"
              >
                Login
              </button>
            </form>
          ) : (
            /* Register Form */
            <form onSubmit={handleRegisterSubmit} className="space-y-6">
              <div className="relative">
                <label className="text-sm text-white font-extrabold tracking-wide block mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-transparent border-b border-white focus:border-brand-gold py-1.5 outline-none text-white text-[15px] transition-colors"
                />
              </div>

              <div className="relative">
                <label className="text-sm text-white font-extrabold tracking-wide block mb-1">
                  Roll no.
                </label>
                <input
                  type="text"
                  value={rollNo}
                  onChange={(e) => setRollNo(e.target.value)}
                  className="w-full bg-transparent border-b border-white focus:border-brand-gold py-1.5 outline-none text-white text-[15px] uppercase transition-colors"
                />
              </div>

              <div className="relative">
                <label className="text-sm text-white font-extrabold tracking-wide block mb-1">
                  Branch
                </label>
                <input
                  type="text"
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                  className="w-full bg-transparent border-b border-white focus:border-brand-gold py-1.5 outline-none text-white text-[15px] transition-colors"
                />
              </div>

              <div className="relative">
                <label className="text-sm text-white font-extrabold tracking-wide block mb-1">
                  Google Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-transparent border-b border-white focus:border-brand-gold py-1.5 outline-none text-white text-[15px] transition-colors"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-[#E99C05] hover:bg-[#D0A703] text-white font-extrabold text-[16px] tracking-widest uppercase rounded-full shadow-[0_4px_12px_rgba(233,156,5,0.15)] transition-all active:scale-[0.98]"
              >
                Register
              </button>
            </form>
          )}
        </div>

        {/* Back Link */}
        <div className="text-center mt-8">
          <button
            onClick={() => router.push('/')}
            className="text-zinc-600 hover:text-white text-xs tracking-widest font-extrabold transition-colors uppercase inline-flex items-center gap-1.5 group"
          >
            <ArrowRightIcon className="w-3.5 h-3.5 rotate-180 transition-transform group-hover:-translate-x-1" />
            <span>Back to Home</span>
          </button>
        </div>
      </div>
    </div>
  );
}
