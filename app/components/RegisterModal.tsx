'use client';

import React, { useState, useEffect } from 'react';
import { EventItem, UserSession, EventRegistrationDetail } from '../lib/mockDb';
import SoccerLoader from './SoccerLoader';
import { 
  XMarkIcon, 
  ShieldCheckIcon, 
  FlagIcon, 
  CrownIcon, 
  UserIcon, 
  UsersIcon, 
  PencilIcon, 
  PhoneIcon, 
  PrinterIcon,
  CheckCircleIcon,
  CalendarIcon,
  ClockIcon,
  MapPinIcon,
  SparklesIcon,
  KeyIcon,
  CopyIcon,
  ShareIcon,
  CreditCardIcon,
  WhatsAppIcon,
  RocketIcon
} from './Icons';

interface RegisterModalProps {
  isOpen: boolean;
  event: EventItem | null;
  user: UserSession;
  onClose: () => void;
  onSuccess: (updatedUser: UserSession) => void;
}

export default function RegisterModal({ isOpen, event, user, onClose, onSuccess }: RegisterModalProps) {
  // Primary Student Details (Pre-filled from session, fully editable)
  const [fullName, setFullName] = useState('');
  const [rollNo, setRollNo] = useState('');
  const [branch, setBranch] = useState('');
  const [phoneNo, setPhoneNo] = useState('');
  
  // Team details for Duo / Team events
  const [teamName, setTeamName] = useState('');
  const [substitutes, setSubstitutes] = useState<{ name: string; rollNo: string }[]>([]);

  // Team registration modes: 'create_team' vs 'join_team'
  const [registrationMode, setRegistrationMode] = useState<'create_team' | 'join_team'>('create_team');
  const [teamCodeToJoin, setTeamCodeToJoin] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Bill / Receipt Modal states
  const [showBillReceipt, setShowBillReceipt] = useState(false);
  const [receiptData, setReceiptData] = useState<any>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // Sync form states with logged-in user session on modal open
  useEffect(() => {
    if (isOpen && user && event) {
      setFullName(user.fullName || '');
      setRollNo(user.rollNo || '');
      setBranch(user.branch || '');
      setPhoneNo(user.phoneNo || '');
      setTeamName(`${user.fullName}'s Squad`);
      setRegistrationMode('create_team');
      setTeamCodeToJoin('');
      setError(null);
      setShowBillReceipt(false);
      setReceiptData(null);
      setCopiedCode(false);

      // Initialize substitutes if sports event with substitutes
      if (event.category === 'sports' && event.type !== 'solo' && (event.maxSubstitutes || 0) > 0) {
        const subCount = event.maxSubstitutes || 0;
        setSubstitutes(Array.from({ length: subCount }, () => ({ name: '', rollNo: '' })));
      } else {
        setSubstitutes([]);
      }
    }
  }, [isOpen, user, event]);

  if (!isOpen || !event) return null;

  const handleSubstituteChange = (index: number, field: 'name' | 'rollNo', value: string) => {
    const updated = [...substitutes];
    updated[index][field] = value;
    setSubstitutes(updated);
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 3000);
  };

  const handleShareWhatsApp = (code: string, team: string, eventTitle: string) => {
    const text = `Hey Team! 🏆\nJoin our team *"${team}"* for *${eventTitle}* at FACES 2026!\n\n🔑 Use our 5-Digit Team Code: *${code}*\n\nGo to the website, select *Join a Team*, and enter code: *${code}*! 🚀`;
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim() || !rollNo.trim() || !branch.trim() || !phoneNo.trim()) {
      setError('Please fill in all participant details (Name, Roll No, Branch, Phone).');
      return;
    }

    if (event.type !== 'solo') {
      if (registrationMode === 'join_team') {
        if (!teamCodeToJoin.trim() || teamCodeToJoin.trim().length !== 5) {
          setError('Please enter a valid 5-digit Team Code.');
          return;
        }
      } else {
        if (!teamName.trim()) {
          setError('Please enter a Team Name.');
          return;
        }
      }
    }

    try {
      setLoading(true);
      
      const isSolo = event.type === 'solo';
      const validSubstitutes = substitutes.filter(s => s.name.trim() && s.rollNo.trim());

      const registrationDetail: EventRegistrationDetail = {
        phoneNo,
        teamName: !isSolo ? teamName : undefined,
        status: 'confirmed',
        substitutes: !isSolo && registrationMode === 'create_team' ? validSubstitutes : undefined
      };

      const res = await fetch('/api/events/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId: event.id,
          email: user.email,
          detail: registrationDetail,
          mode: isSolo ? 'solo' : registrationMode,
          teamCodeToJoin: registrationMode === 'join_team' ? teamCodeToJoin.trim() : undefined
        })
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Registration failed.');
      }

      const updatedSession: UserSession = await res.json();
      const savedDetail = updatedSession.registrationDetails?.[event.id];

      setLoading(false);
      
      if (updatedSession) {
        onSuccess(updatedSession);
        
        if (registrationMode === 'create_team' && savedDetail?.teamCode) {
          alert(`🎉 TEAM CREATED SUCCESSFULLY!\n\n🔑 YOUR 5-DIGIT TEAM CODE: ${savedDetail.teamCode}\n\nShare code "${savedDetail.teamCode}" with your team members so they can select "Join a Team". Once all members join, you can complete online payment on your Account Page!`);
        } else if (registrationMode === 'join_team') {
          alert(`✅ TEAM JOINED SUCCESSFULLY!\n\nYour Team Leader has been notified. Once all team members join, your Team Leader will complete the online payment.`);
        } else {
          alert(`✅ SOLO REGISTRATION COMPLETE!\n\nStatus: PAID`);
        }
      }
      onClose();
    } catch (err: any) {
      setLoading(false);
      setError(err.message || 'Registration failed.');
    }
  };

  return (
    <>
      {loading && <SoccerLoader message={`Processing registration for ${event.title}...`} />}

      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto bg-black/90 backdrop-blur-2xl animate-fadeIn selection:bg-brand-gold selection:text-black">
        
        {/* REGISTRATION FORM MODAL */}
        <div className="w-full max-w-[520px] bg-[#0c0e17] border-2 border-brand-gold/50 rounded-[36px] p-6 sm:p-8 relative flex flex-col justify-between max-h-[94vh] overflow-y-auto no-scrollbar shadow-[0_0_90px_rgba(233,156,5,0.25)] animate-slideUp">
          
          {/* Header */}
            <div className="flex justify-between items-center mb-5 relative z-10">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-widest text-brand-gold font-mono">
                  <SparklesIcon className="w-4 h-4 text-brand-gold animate-pulse" />
                  FACES 2026 REGISTRATION
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tight font-outfit">
                  Confirm Event Pass
                </h2>
              </div>
              <button
                onClick={onClose}
                className="text-zinc-400 hover:text-white p-2.5 hover:bg-zinc-900 rounded-2xl transition-colors cursor-pointer border border-zinc-800"
                aria-label="Close"
              >
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>

            {/* Event Summary Card */}
            <div className="bg-gradient-to-br from-[#151828] to-[#0e101b] border-2 border-zinc-800 rounded-2xl p-5 mb-5 space-y-3 shadow-xl relative z-10">
              <div className="flex justify-between items-start gap-2">
                <div>
                  <h3 className="text-xl sm:text-2xl font-black text-white uppercase font-outfit tracking-tight">{event.title}</h3>
                  <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs font-extrabold text-zinc-300">
                    <span className="flex items-center gap-1"><MapPinIcon className="w-4 h-4 text-brand-gold" /> {event.venue}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1"><ClockIcon className="w-4 h-4 text-brand-gold" /> {event.time}</span>
                  </div>
                </div>
                <span className="bg-gradient-to-r from-brand-gold to-amber-400 text-black text-sm font-black uppercase px-3.5 py-1.5 rounded-full shadow-lg font-mono">
                  ₹{event.price || 150}
                </span>
              </div>
              
              <div className="pt-3 border-t border-zinc-800 flex justify-between items-center text-xs font-bold text-zinc-400 uppercase tracking-wider">
                <span className="flex items-center gap-1">
                  <CalendarIcon className="w-4 h-4 text-zinc-400" /> {event.date}
                </span>
                <span className="text-brand-gold bg-amber-500/10 border border-brand-gold/30 px-3 py-1 rounded-full font-black">
                  {event.type === 'solo' && 'Solo Event'}
                  {event.type === 'duo' && 'Duo Event (2 Players)'}
                  {event.type === 'team' && `Team Event (${event.maxTeamSize || 5} Players)`}
                </span>
              </div>
            </div>

            {/* TAB SWITCHER FOR DUO AND TEAM EVENTS */}
            {event.type !== 'solo' && (
              <div className="flex bg-[#06070a] border-2 border-zinc-800 p-1.5 rounded-2xl mb-5 text-sm font-black relative z-10">
                <button
                  type="button"
                  onClick={() => setRegistrationMode('create_team')}
                  className={`flex-1 py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 ${
                    registrationMode === 'create_team'
                      ? 'bg-gradient-to-r from-brand-gold via-amber-400 to-amber-500 text-black shadow-lg scale-[1.02]'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <SparklesIcon className="w-4 h-4" />
                  <span>Create a Team</span>
                </button>

                <button
                  type="button"
                  onClick={() => setRegistrationMode('join_team')}
                  className={`flex-1 py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 ${
                    registrationMode === 'join_team'
                      ? 'bg-gradient-to-r from-brand-gold via-amber-400 to-amber-500 text-black shadow-lg scale-[1.02]'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <ShieldCheckIcon className="w-4 h-4" />
                  <span>Join a Team</span>
                </button>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="mb-5 p-4 bg-red-950/80 border-2 border-red-800 rounded-2xl text-red-300 text-xs sm:text-sm font-extrabold text-center shadow-lg relative z-10">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5 flex-1 relative z-10">
              
              {/* IF JOINING A TEAM: SHOW 5-DIGIT TEAM CODE INPUT */}
              {event.type !== 'solo' && registrationMode === 'join_team' && (
                <div className="bg-[#141724] border-2 border-brand-gold rounded-2xl p-5 space-y-3 text-center shadow-2xl">
                  <label className="text-xs sm:text-sm text-brand-gold font-black uppercase tracking-widest flex items-center justify-center gap-2 font-mono">
                    <KeyIcon className="w-4 h-4 text-brand-gold" />
                    <span>Enter 5-Digit Team Code</span>
                  </label>
                  <input
                    type="text"
                    maxLength={5}
                    value={teamCodeToJoin}
                    onChange={(e) => setTeamCodeToJoin(e.target.value.replace(/\D/g, ''))}
                    placeholder="e.g. 58392"
                    className="w-full bg-[#090b12] border-2 border-zinc-700 focus:border-brand-gold rounded-2xl py-4 text-center text-3xl font-black text-brand-gold font-mono tracking-[0.3em] outline-none placeholder-zinc-600 shadow-inner"
                    required
                  />
                  <p className="text-xs text-zinc-300 font-medium leading-relaxed">
                    Ask your Team Leader for the 5-digit code generated when they created the team!
                  </p>
                </div>
              )}

              {/* IF CREATING A TEAM: SHOW TEAM NAME INPUT */}
              {event.type !== 'solo' && registrationMode === 'create_team' && (
                <div className="bg-[#141724] border-2 border-zinc-800 focus-within:border-brand-gold rounded-2xl p-4 transition-all shadow-md">
                  <label className="text-xs text-brand-gold font-black uppercase tracking-widest flex items-center gap-2 mb-1.5 font-mono">
                    <FlagIcon className="w-4 h-4 text-brand-gold" />
                    Team Name *
                  </label>
                  <input
                    type="text"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    placeholder="e.g. Thunder Strikers"
                    className="w-full bg-transparent outline-none text-white text-base sm:text-lg font-bold placeholder-zinc-500"
                    required
                  />
                </div>
              )}

              {/* PARTICIPANT DETAILS */}
              <div className="space-y-3.5">
                <div className="pb-1 border-b border-zinc-800 flex justify-between items-center">
                  <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-brand-gold font-outfit flex items-center gap-2">
                    {event.type === 'solo' ? (
                      <>
                        <UserIcon className="w-4 h-4 text-brand-gold" />
                        Participant Information
                      </>
                    ) : registrationMode === 'create_team' ? (
                      <>
                        <CrownIcon className="w-4 h-4 text-brand-gold" />
                        Team Leader Details (You)
                      </>
                    ) : (
                      <>
                        <UserIcon className="w-4 h-4 text-brand-gold" />
                        Your Teammate Information
                      </>
                    )}
                  </h4>
                  <span className="text-[10px] font-mono text-zinc-400 bg-zinc-900 border border-zinc-800 px-2.5 py-1 rounded-full font-bold flex items-center gap-1">
                    <PencilIcon className="w-3 h-3 text-brand-gold" />
                    Editable
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 bg-[#141724] border-2 border-zinc-800 p-4 rounded-2xl space-y-1">
                  
                  {/* Full Name */}
                  <div className="bg-[#191c2b] border border-zinc-700/80 focus-within:border-brand-gold rounded-xl px-4 py-3 transition-all">
                    <label className="text-[10px] text-zinc-400 font-black uppercase tracking-widest block mb-0.5 font-mono">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full bg-transparent outline-none text-white text-base font-extrabold"
                      placeholder="Your full name"
                      required
                    />
                  </div>

                  {/* Roll No & Branch */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-[#191c2b] border border-zinc-700/80 focus-within:border-brand-gold rounded-xl px-4 py-3 transition-all">
                      <label className="text-[10px] text-zinc-400 font-black uppercase tracking-widest block mb-0.5 font-mono">
                        Roll Number *
                      </label>
                      <input
                        type="text"
                        value={rollNo}
                        onChange={(e) => setRollNo(e.target.value)}
                        className="w-full bg-transparent outline-none text-white text-base font-black uppercase font-mono"
                        placeholder="Roll No"
                        required
                      />
                    </div>

                    <div className="bg-[#191c2b] border border-zinc-700/80 focus-within:border-brand-gold rounded-xl px-4 py-3 transition-all">
                      <label className="text-[10px] text-zinc-400 font-black uppercase tracking-widest block mb-0.5 font-mono">
                        Branch *
                      </label>
                      <input
                        type="text"
                        value={branch}
                        onChange={(e) => setBranch(e.target.value)}
                        className="w-full bg-transparent outline-none text-white text-base font-extrabold uppercase"
                        placeholder="Branch (e.g. CSE)"
                        required
                      />
                    </div>
                  </div>

                  {/* Phone Number */}
                  <div className="bg-[#191c2b] border border-zinc-700/80 focus-within:border-brand-gold rounded-xl px-4 py-3 transition-all">
                    <label className="text-[10px] text-zinc-400 font-black uppercase tracking-widest flex items-center gap-1 mb-0.5 font-mono">
                      <PhoneIcon className="w-3.5 h-3.5 text-zinc-400" /> Phone Number *
                    </label>
                    <input
                      type="tel"
                      value={phoneNo}
                      onChange={(e) => setPhoneNo(e.target.value)}
                      placeholder="Contact phone number"
                      className="w-full bg-transparent outline-none text-white text-base font-extrabold font-mono"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* SUBSTITUTES FOR SPORTS EVENTS */}
              {event.category === 'sports' && event.type !== 'solo' && registrationMode === 'create_team' && (event.maxSubstitutes || 0) > 0 && (
                <div className="space-y-3 pt-3 border-t border-zinc-800">
                  <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-emerald-400 font-outfit flex items-center gap-2">
                    <UsersIcon className="w-4 h-4 text-emerald-400" />
                    Substitute Players (Optional - Max {event.maxSubstitutes})
                  </h4>

                  <div className="space-y-2.5">
                    {substitutes.map((sub, idx) => (
                      <div key={idx} className="bg-[#111c17] border border-emerald-800/60 p-3.5 rounded-2xl space-y-2">
                        <span className="text-[10px] text-emerald-400 font-black uppercase font-mono tracking-wider block">
                          Substitute Player {idx + 1}
                        </span>
                        <div className="grid grid-cols-2 gap-2.5">
                          <input
                            type="text"
                            value={sub.name}
                            onChange={(e) => handleSubstituteChange(idx, 'name', e.target.value)}
                            placeholder="Substitute Name"
                            className="bg-[#0a120e] border border-zinc-700 rounded-xl px-3 py-2.5 text-sm font-extrabold text-white outline-none focus:border-emerald-400"
                          />
                          <input
                            type="text"
                            value={sub.rollNo}
                            onChange={(e) => handleSubstituteChange(idx, 'rollNo', e.target.value)}
                            placeholder="Substitute Roll No"
                            className="bg-[#0a120e] border border-zinc-700 rounded-xl px-3 py-2.5 text-sm font-black text-white uppercase font-mono outline-none focus:border-emerald-400"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Submit CTA Button */}
              <button
                type="submit"
                className="w-full py-4.5 bg-gradient-to-r from-brand-gold via-amber-400 to-amber-500 hover:from-amber-400 hover:to-brand-gold text-black font-black text-sm sm:text-base tracking-wider uppercase rounded-2xl shadow-[0_4px_30px_rgba(233,156,5,0.45)] transition-all duration-300 active:scale-[0.98] cursor-pointer font-outfit text-center hover:shadow-[0_4px_40px_rgba(233,156,5,0.6)]"
              >
                {event.type === 'solo' 
                  ? 'CONFIRM SOLO REGISTRATION' 
                  : registrationMode === 'join_team' 
                    ? 'JOIN TEAM WITH CODE' 
                    : 'CREATE TEAM & GENERATE 5-DIGIT CODE'}
              </button>
            </form>
          </div>

      </div>
    </>
  );
}
