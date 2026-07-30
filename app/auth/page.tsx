'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { loginUser, registerUser, getUserSession } from '../lib/mockDb';
import SoccerLoader, { SoccerBallIcon } from '../components/SoccerLoader';

export default function AuthPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const [loading, setLoading] = useState(false);
  const [loaderMessage, setLoaderMessage] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState(''); // Serves as Roll No for mock auth login
  const [fullName, setFullName] = useState('');
  const [rollNo, setRollNo] = useState('');
  const [branch, setBranch] = useState('');

  // Redirect if already logged in
  useEffect(() => {
    const session = getUserSession();
    if (session) {
      router.push('/dashboard');
    }
  }, [router]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    try {
      setLoaderMessage('Verifying credentials...');
      setLoading(true);
      await loginUser(email, password);
      router.push('/dashboard');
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

    try {
      setLoaderMessage('Creating student profile...');
      setLoading(true);
      await registerUser(fullName, rollNo, branch, email);
      router.push('/dashboard');
    } catch (err: any) {
      setLoading(false);
      setError(err.message || 'Registration failed.');
    }
  };

  return (
    <div className="min-h-screen w-full bg-black flex items-center justify-center p-4 sm:p-6 font-sans relative overflow-hidden">
      
      {/* Decorative soccer graphics on desktop background */}
      <div className="absolute top-10 left-10 opacity-[0.03] hidden lg:block text-white">
        <SoccerBallIcon className="w-56 h-56 rotate-12" />
      </div>
      <div className="absolute bottom-10 right-10 opacity-[0.03] hidden lg:block text-white">
        <SoccerBallIcon className="w-64 h-64 -rotate-12" />
      </div>

      {loading && <SoccerLoader message={loaderMessage} />}

      {/* Main card matching wireframe layout */}
      <div className="w-full max-w-[393px] min-h-[720px] flex flex-col justify-between py-14 px-7 sm:px-8 bg-black relative z-10 select-none">
        
        {/* Top Header Row */}
        <div className="text-center">
          <h1 className="text-[36px] font-extrabold text-white tracking-tight leading-none uppercase">
            Welcome Back
          </h1>
        </div>

        {/* Dual Switcher Pill - Solid gold and white backgrounds with black text */}
        <div className="flex justify-center mt-10">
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
                  Email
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
                <span className="text-[9px] text-zinc-550 mt-1.5 block font-semibold">
                  *Hint: Use your registered Roll Number as the password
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
                  Email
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
            className="text-zinc-600 hover:text-white text-xs tracking-widest font-extrabold transition-colors uppercase"
          >
            ← Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}
