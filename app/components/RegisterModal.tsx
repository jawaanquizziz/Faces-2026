'use client';

import React, { useState, useEffect } from 'react';
import { EventItem, UserSession, EventRegistrationDetail, toggleEventRegistration } from '../lib/mockDb';
import SoccerLoader from './SoccerLoader';
import { 
  XMarkIcon, 
  ShieldCheckIcon, 
  FlagIcon, 
  CrownIcon, 
  UserIcon, 
  UsersIcon, 
  PencilIcon, 
  SearchIcon, 
  PhoneIcon, 
  SendIcon, 
  PrinterIcon,
  CheckCircleIcon,
  CalendarIcon,
  ClockIcon,
  MapPinIcon,
  SparklesIcon 
} from './Icons';

interface Student {
  fullName: string;
  rollNo: string;
  branch: string;
  email: string;
  phoneNo?: string;
}

interface RegisterModalProps {
  isOpen: boolean;
  event: EventItem | null;
  user: UserSession;
  onClose: () => void;
  onSuccess: (updatedUser: UserSession) => void;
}

export default function RegisterModal({ isOpen, event, user, onClose, onSuccess }: RegisterModalProps) {
  // Primary Student Details (Auto-filled from user session, and directly editable by touching inputs)
  const [fullName, setFullName] = useState('');
  const [rollNo, setRollNo] = useState('');
  const [branch, setBranch] = useState('');
  const [phoneNo, setPhoneNo] = useState('');
  
  // Team details for Duo / Team events
  const [teamName, setTeamName] = useState('');
  const [teammates, setTeammates] = useState<{ name: string; rollNo: string; inviteStatus?: 'pending' | 'accepted' | 'declined' }[]>([]);
  
  // Registered students search list
  const [registeredStudents, setRegisteredStudents] = useState<Student[]>([]);

  // Teammate search dropdown active index state
  const [activeTeammateIndex, setActiveTeammateIndex] = useState<number | null>(null);
  const [teammateSearchQueries, setTeammateSearchQueries] = useState<string[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Bill / Receipt Modal states
  const [showBillReceipt, setShowBillReceipt] = useState(false);
  const [receiptData, setReceiptData] = useState<any>(null);

  // Fetch registered students list from database for teammate search
  useEffect(() => {
    if (isOpen) {
      fetch('/api/students')
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data)) {
            setRegisteredStudents(data);
          }
        })
        .catch((err) => console.error('Failed to load students list for search:', err));
    }
  }, [isOpen]);

  // Sync form states with logged-in user session on modal open
  useEffect(() => {
    if (isOpen && user && event) {
      // Auto-fill logged in user details into editable inputs
      setFullName(user.fullName || '');
      setRollNo(user.rollNo || '');
      setBranch(user.branch || '');
      setPhoneNo(user.phoneNo || '');
      setTeamName(`${user.fullName}'s Squad`);
      setError(null);
      setShowBillReceipt(false);
      setReceiptData(null);

      // Initialize teammates based on event type
      if (event.type === 'duo') {
        setTeammates([{ name: '', rollNo: '', inviteStatus: 'pending' }]);
        setTeammateSearchQueries(['']);
      } else if (event.type === 'team') {
        setTeammates([
          { name: '', rollNo: '', inviteStatus: 'pending' },
          { name: '', rollNo: '', inviteStatus: 'pending' }
        ]);
        setTeammateSearchQueries(['', '']);
      } else {
        // Solo event - no teammates or team leader required
        setTeammates([]);
        setTeammateSearchQueries([]);
      }
    }
  }, [isOpen, user, event]);

  if (!isOpen || !event) return null;

  const handleAddTeammate = () => {
    setTeammates([...teammates, { name: '', rollNo: '', inviteStatus: 'pending' }]);
    setTeammateSearchQueries([...teammateSearchQueries, '']);
  };

  const handleRemoveTeammate = (index: number) => {
    const updatedT = [...teammates];
    updatedT.splice(index, 1);
    setTeammates(updatedT);

    const updatedQ = [...teammateSearchQueries];
    updatedQ.splice(index, 1);
    setTeammateSearchQueries(updatedQ);

    if (activeTeammateIndex === index) {
      setActiveTeammateIndex(null);
    }
  };

  const handleTeammateChange = (index: number, field: 'name' | 'rollNo', value: string) => {
    const updated = [...teammates];
    updated[index][field] = value;
    setTeammates(updated);
  };

  const handleSelectTeammateStudent = (index: number, student: Student) => {
    const updated = [...teammates];
    updated[index] = { name: student.fullName, rollNo: student.rollNo, inviteStatus: 'pending' };
    setTeammates(updated);

    const updatedQ = [...teammateSearchQueries];
    updatedQ[index] = `${student.fullName} (${student.rollNo})`;
    setTeammateSearchQueries(updatedQ);

    setActiveTeammateIndex(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim() || !rollNo.trim() || !branch.trim() || !phoneNo.trim()) {
      setError('Please fill in all primary participant details.');
      return;
    }

    if (event.type !== 'solo') {
      if (!teamName.trim()) {
        setError('Please enter a Team Name.');
        return;
      }

      const incomplete = teammates.some((t) => !t.name.trim() || !t.rollNo.trim());
      if (incomplete) {
        setError('Please search and select all teammate names and roll numbers.');
        return;
      }
    }

    try {
      setLoading(true);
      
      const isSolo = event.type === 'solo';
      const registrationStatus: 'pending_acceptance' | 'confirmed' = isSolo ? 'confirmed' : 'pending_acceptance';

      // Construct registration details
      const registrationDetail: EventRegistrationDetail = {
        phoneNo,
        teamName: !isSolo ? teamName : undefined,
        status: registrationStatus,
        teammates: !isSolo ? teammates.map(t => ({ ...t, inviteStatus: 'pending' })) : undefined
      };

      // Simulate registration network delay with visual loader
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const updatedSession = await toggleEventRegistration(event.id, registrationDetail);
      
      setLoading(false);
      
      if (updatedSession) {
        // Show official Event Registration Bill / Receipt Modal
        const randomId = Math.floor(100000 + Math.random() * 900000);
        setReceiptData({
          receiptId: `REC-FACES26-${randomId}`,
          timestamp: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
          eventTitle: event.title,
          eventCategory: event.category,
          eventType: event.type,
          venue: event.venue,
          time: event.time,
          date: event.date,
          price: event.price || 150,
          status: registrationStatus,
          teamName: !isSolo ? teamName : undefined,
          player1: {
            fullName,
            rollNo,
            branch,
            phoneNo,
            email: user.email
          },
          teammates: !isSolo ? teammates : [],
          updatedSession
        });
        setShowBillReceipt(true);
      } else {
        onClose();
      }
    } catch (err: any) {
      setLoading(false);
      setError(err.message || 'Registration failed.');
    }
  };

  const handleFinishRegistration = () => {
    if (receiptData?.updatedSession) {
      onSuccess(receiptData.updatedSession);
    }
    setShowBillReceipt(false);
    onClose();
  };

  return (
    <>
      {loading && <SoccerLoader message={`Processing registration for ${event.title}...`} />}

      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto bg-black/85 backdrop-blur-xl animate-fadeIn selection:bg-brand-gold selection:text-black">
        
        {/* IF BILL RECEIPT IS GENERATED AFTER REGISTRATION */}
        {showBillReceipt && receiptData ? (
          <div className="w-full max-w-[450px] bg-[#090b10]/95 border-2 border-brand-gold/70 rounded-[32px] p-6 relative flex flex-col justify-between max-h-[92vh] overflow-y-auto no-scrollbar shadow-[0_0_60px_rgba(233,156,5,0.3)] animate-slideUp">
            
            {/* Ambient Background Glows */}
            <div className="absolute -top-20 -left-20 w-44 h-44 bg-brand-gold/15 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-20 -right-20 w-44 h-44 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />

            {/* Header Stamp */}
            <div className="text-center space-y-2 pb-5 border-b border-zinc-800/80 relative z-10">
              {receiptData.status === 'confirmed' ? (
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-500/15 text-emerald-400 border border-emerald-500/40 rounded-full text-[10px] font-black uppercase tracking-widest font-mono shadow-sm">
                  <ShieldCheckIcon className="w-4 h-4 text-emerald-400" />
                  <span>OFFICIAL PASS • CONFIRMED</span>
                </div>
              ) : (
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-amber-500/15 text-amber-400 border border-amber-500/40 rounded-full text-[10px] font-black uppercase tracking-widest font-mono shadow-sm">
                  <ClockIcon className="w-4 h-4 text-amber-400" />
                  <span>PENDING TEAMMATE ACCEPTANCE</span>
                </div>
              )}
              <h2 className="text-2xl font-black text-white tracking-tight uppercase font-outfit">
                FACES 2026 ENTRY PASS
              </h2>
              <p className="text-[11px] text-zinc-400 font-mono tracking-wider">
                PASS ID: <span className="text-brand-gold font-extrabold">{receiptData.receiptId}</span>
              </p>
            </div>

            {/* Important Notice Banner for Pending Acceptance */}
            {receiptData.status === 'pending_acceptance' && (
              <div className="my-3 p-3 bg-amber-950/40 border border-amber-800/60 rounded-xl text-amber-300 text-xs font-semibold space-y-1 relative z-10">
                <div className="font-extrabold uppercase text-[10px] text-amber-400 flex items-center gap-1">
                  <SendIcon className="w-3 h-3 text-amber-400" /> Action Required
                </div>
                <p className="text-[11px] leading-snug">
                  Invitations sent! Registration will be <strong>completed & confirmed</strong> once all invited teammates log in and accept their invites.
                </p>
              </div>
            )}

            {/* Event Summary Box */}
            <div className="my-3 bg-[#10131d]/90 p-4.5 border border-zinc-800 rounded-2xl space-y-3 shadow-inner relative z-10">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-black text-white font-outfit tracking-tight">{receiptData.eventTitle}</h3>
                  <p className="text-xs text-zinc-400 font-medium flex items-center gap-1 mt-0.5">
                    <MapPinIcon className="w-3 h-3 text-brand-gold" /> {receiptData.venue} • {receiptData.time}
                  </p>
                  <p className="text-[10px] text-zinc-500 font-bold uppercase mt-1 flex items-center gap-1">
                    <CalendarIcon className="w-3 h-3 text-zinc-500" /> {receiptData.date}
                  </p>
                </div>
                <span className="bg-gradient-to-r from-brand-gold to-[#f5b638] text-black text-[10px] font-black uppercase px-3 py-1 rounded-full shadow-md font-mono">
                  {receiptData.eventType} Event
                </span>
              </div>

              {receiptData.teamName && (
                <div className="pt-2.5 border-t border-zinc-900 flex justify-between items-center text-xs">
                  <span className="text-zinc-400 font-bold flex items-center gap-1.5">
                    <FlagIcon className="w-3.5 h-3.5 text-brand-gold" />
                    Team Name
                  </span>
                  <span className="text-white font-black text-xs uppercase tracking-wide">{receiptData.teamName}</span>
                </div>
              )}

              {/* Price / Fee breakdown */}
              <div className="pt-2.5 border-t border-zinc-900 flex justify-between items-center text-xs">
                <span className="text-zinc-400 font-bold">Registration Entry Fee</span>
                <span className="text-xl font-black text-brand-gold">₹{receiptData.price}</span>
              </div>
            </div>

            {/* Participant Breakdown */}
            <div className="space-y-3 bg-[#0d0f16]/90 p-4.5 border border-zinc-800/90 rounded-2xl text-xs relative z-10 shadow-inner">
              <div>
                <span className="text-[9px] text-brand-gold font-black uppercase tracking-widest flex items-center gap-1 mb-1.5 font-mono">
                  {event.type === 'solo' ? (
                    <>
                      <UserIcon className="w-3.5 h-3.5 text-brand-gold" /> Registered Participant
                    </>
                  ) : (
                    <>
                      <CrownIcon className="w-3.5 h-3.5 text-brand-gold" /> Team Leader (Captain)
                    </>
                  )}
                </span>
                <div className="flex justify-between text-white font-bold text-sm">
                  <span>{receiptData.player1.fullName}</span>
                  <span className="font-mono text-zinc-300 uppercase">{receiptData.player1.rollNo}</span>
                </div>
                <div className="text-[10px] text-zinc-400 mt-0.5">
                  Branch: {receiptData.player1.branch} • Phone: {receiptData.player1.phoneNo}
                </div>
              </div>

              {/* Teammates list with Pending Invite Status */}
              {receiptData.teammates && receiptData.teammates.length > 0 && (
                <div className="pt-3 border-t border-zinc-900/90">
                  <span className="text-[9px] text-brand-gold font-black uppercase tracking-widest flex items-center gap-1 mb-2 font-mono">
                    <UsersIcon className="w-3.5 h-3.5 text-brand-gold" />
                    Team Members & Invitations ({receiptData.teammates.length})
                  </span>
                  <div className="space-y-2">
                    {receiptData.teammates.map((tm: any, idx: number) => (
                      <div key={idx} className="flex justify-between items-center text-zinc-200 text-[11px] font-medium bg-black/60 px-3 py-2 rounded-xl border border-zinc-800/80">
                        <div>
                          <div className="font-bold text-white">{tm.name}</div>
                          <div className="text-[9px] text-zinc-400 font-mono uppercase">{tm.rollNo}</div>
                        </div>
                        <span className="text-[9px] font-bold text-amber-400 bg-amber-950/60 border border-amber-800/60 px-2.5 py-1 rounded-full flex items-center gap-1.5 shadow-xs font-mono">
                          <ClockIcon className="w-2.5 h-2.5 text-amber-400" />
                          Invite Pending
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Verification Barcode */}
            <div className="my-4 p-3.5 bg-white rounded-2xl text-center space-y-1 select-none shadow-xl relative z-10">
              <div className="h-10 w-full flex items-center justify-center gap-1 overflow-hidden opacity-95">
                {Array.from({ length: 38 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-full bg-black"
                    style={{ width: `${(i % 3 === 0 ? 3 : (i % 2 === 0 ? 2 : 1))}px` }}
                  />
                ))}
              </div>
              <p className="text-[9px] font-mono font-black text-black tracking-widest uppercase">
                {receiptData.receiptId} • OFFICIAL VERIFIED FESTIVAL PASS
              </p>
            </div>

            {/* Actions */}
            <div className="space-y-3 relative z-10">
              <div className="text-center text-[10px] text-zinc-500 font-medium">
                Issued on {receiptData.timestamp}
              </div>

              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex-1 py-3.5 bg-zinc-900 hover:bg-zinc-800 text-white font-extrabold text-xs uppercase tracking-wider rounded-2xl border border-zinc-800 transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
                >
                  <PrinterIcon className="w-4 h-4 text-zinc-400" />
                  Print / Download Pass
                </button>
                <button
                  type="button"
                  onClick={handleFinishRegistration}
                  className="flex-1 py-3.5 bg-gradient-to-r from-brand-gold to-[#f5b638] text-black font-black text-xs uppercase tracking-wider rounded-2xl shadow-[0_4px_20px_rgba(233,156,5,0.35)] transition-all active:scale-[0.98] cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>

          </div>
        ) : (
          /* REGISTRATION FORM MODAL - ULTRA-LUXURY GLASSMORPHIC DESIGN */
          <div className="w-full max-w-[440px] bg-[#090b10]/95 border border-brand-gold/30 rounded-[32px] p-6 sm:p-7 relative flex flex-col justify-between max-h-[92vh] overflow-y-auto no-scrollbar shadow-[0_0_80px_rgba(233,156,5,0.2)] animate-slideUp">
            
            {/* Ambient Background Glows */}
            <div className="absolute -top-24 -left-24 w-48 h-48 bg-brand-gold/15 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-brand-gold/10 rounded-full blur-3xl pointer-events-none" />

            {/* Header with Close Button */}
            <div className="flex justify-between items-center mb-5 relative z-10">
              <div className="space-y-0.5">
                <div className="inline-flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest text-brand-gold font-mono">
                  <SparklesIcon className="w-3 h-3 text-brand-gold animate-pulse" />
                  FACES 2026 REGISTRATION
                </div>
                <h2 className="text-2xl font-black text-white uppercase tracking-tight font-outfit">
                  Confirm Event Pass
                </h2>
              </div>
              <button
                onClick={onClose}
                className="text-zinc-400 hover:text-white p-2 hover:bg-zinc-900/80 rounded-xl transition-colors cursor-pointer border border-zinc-800/50"
                aria-label="Close"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>

            {/* Event Summary Card */}
            <div className="bg-gradient-to-b from-[#12141f]/90 to-[#0b0d14]/90 border border-zinc-800/90 rounded-2xl p-4.5 mb-5 space-y-3 shadow-inner relative z-10">
              <div className="flex justify-between items-start gap-2">
                <div>
                  <h3 className="text-lg font-black tracking-tight text-white uppercase font-outfit">{event.title}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-zinc-300 font-bold flex items-center gap-1">
                      <MapPinIcon className="w-3.5 h-3.5 text-brand-gold" /> {event.venue}
                    </span>
                    <span className="text-zinc-600">•</span>
                    <span className="text-xs text-zinc-300 font-bold flex items-center gap-1">
                      <ClockIcon className="w-3.5 h-3.5 text-brand-gold" /> {event.time}
                    </span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="bg-gradient-to-r from-brand-gold via-[#f5b638] to-brand-gold text-black text-xs font-black uppercase px-3 py-1 rounded-full shadow-md font-mono inline-block">
                    ₹{event.price || 150}
                  </span>
                </div>
              </div>
              
              <div className="pt-2 border-t border-zinc-900/80 flex justify-between items-center text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                <span className="flex items-center gap-1">
                  <CalendarIcon className="w-3 h-3 text-zinc-500" /> {event.date}
                </span>
                <span className="text-brand-gold bg-brand-gold/10 border border-brand-gold/20 px-2.5 py-0.5 rounded-full">
                  {event.type === 'solo' && 'Solo Event'}
                  {event.type === 'duo' && 'Duo Event'}
                  {event.type === 'team' && 'Team Event'}
                </span>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-4 py-2.5 px-3.5 bg-red-950/50 border border-red-900/60 rounded-xl text-red-400 text-xs text-center font-bold shadow-md relative z-10">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5 flex-1 font-sans relative z-10">
              
              {/* 1. FIRST FOR DUO / TEAM: TEAM NAME INPUT */}
              {event.type !== 'solo' && (
                <div className="bg-[#12141f]/90 border border-zinc-800 focus-within:border-brand-gold focus-within:ring-2 focus-within:ring-brand-gold/20 rounded-2xl px-4 py-3 transition-all duration-200 shadow-inner">
                  <label className="text-[10px] text-brand-gold font-black uppercase tracking-widest flex items-center gap-1.5 mb-1 select-none font-mono">
                    <FlagIcon className="w-3.5 h-3.5 text-brand-gold" />
                    1. Team Name
                  </label>
                  <input
                    type="text"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    placeholder="e.g. Thunder Strikers"
                    className="w-full bg-transparent outline-none text-white text-[15px] font-bold py-0.5 placeholder-zinc-500"
                    required
                  />
                </div>
              )}

              {/* 2. SECOND: TEAM LEADER (YOU) / PARTICIPANT DETAILS */}
              <div className="space-y-3.5">
                <div className="pb-1.5 border-b border-zinc-900 flex justify-between items-center">
                  <h4 className="text-[11px] font-black uppercase tracking-wider text-brand-gold font-outfit flex items-center gap-1.5">
                    {event.type === 'solo' ? (
                      <>
                        <UserIcon className="w-3.5 h-3.5 text-brand-gold" />
                        Participant Details
                      </>
                    ) : (
                      <>
                        <CrownIcon className="w-3.5 h-3.5 text-brand-gold" />
                        2. Team Leader Details (You)
                      </>
                    )}
                  </h4>
                  <span className="text-[9px] font-mono text-zinc-400 bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                    <PencilIcon className="w-2.5 h-2.5 text-brand-gold" />
                    Tap to edit
                  </span>
                </div>

                {/* DIRECTLY EDITABLE INPUT FIELDS PRE-FILLED WITH SESSION DATA */}
                <div className="grid grid-cols-1 gap-3 bg-[#10121b]/80 border border-zinc-800/90 p-4 rounded-2xl shadow-inner space-y-0.5">
                  
                  {/* Full Name Input */}
                  <div className="bg-[#161826] border border-zinc-800/80 focus-within:border-brand-gold focus-within:ring-2 focus-within:ring-brand-gold/20 rounded-xl px-3.5 py-2.5 transition-all">
                    <label className="text-[9px] text-zinc-400 font-black uppercase tracking-widest block mb-0.5 font-mono">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full bg-transparent outline-none text-white text-sm font-bold"
                      placeholder="Your full name"
                      required
                    />
                  </div>

                  {/* Roll No & Branch Inputs */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-[#161826] border border-zinc-800/80 focus-within:border-brand-gold focus-within:ring-2 focus-within:ring-brand-gold/20 rounded-xl px-3.5 py-2.5 transition-all">
                      <label className="text-[9px] text-zinc-400 font-black uppercase tracking-widest block mb-0.5 font-mono">
                        Roll Number
                      </label>
                      <input
                        type="text"
                        value={rollNo}
                        onChange={(e) => setRollNo(e.target.value)}
                        className="w-full bg-transparent outline-none text-white text-sm font-bold uppercase font-mono"
                        placeholder="Roll No"
                        required
                      />
                    </div>

                    <div className="bg-[#161826] border border-zinc-800/80 focus-within:border-brand-gold focus-within:ring-2 focus-within:ring-brand-gold/20 rounded-xl px-3.5 py-2.5 transition-all">
                      <label className="text-[9px] text-zinc-400 font-black uppercase tracking-widest block mb-0.5 font-mono">
                        Branch
                      </label>
                      <input
                        type="text"
                        value={branch}
                        onChange={(e) => setBranch(e.target.value)}
                        className="w-full bg-transparent outline-none text-white text-sm font-bold uppercase"
                        placeholder="Branch (e.g. CSE)"
                        required
                      />
                    </div>
                  </div>

                  {/* Phone Number Input */}
                  <div className="bg-[#161826] border border-zinc-800/80 focus-within:border-brand-gold focus-within:ring-2 focus-within:ring-brand-gold/20 rounded-xl px-3.5 py-2.5 transition-all">
                    <label className="text-[9px] text-zinc-400 font-black uppercase tracking-widest flex items-center gap-1 mb-0.5 font-mono">
                      <PhoneIcon className="w-3 h-3 text-zinc-400" /> Phone Number
                    </label>
                    <input
                      type="tel"
                      value={phoneNo}
                      onChange={(e) => setPhoneNo(e.target.value)}
                      placeholder="Contact phone number"
                      className="w-full bg-transparent outline-none text-white text-sm font-bold"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* 3. THIRD FOR DUO / TEAM: INVITE TEAM MEMBERS SECTION */}
              {event.type !== 'solo' && (
                <div className="space-y-3.5 pt-3.5 border-t border-zinc-900">
                  <div className="flex justify-between items-center">
                    <h4 className="text-[11px] font-black uppercase tracking-wider text-brand-gold font-outfit flex items-center gap-1.5">
                      <UsersIcon className="w-3.5 h-3.5 text-brand-gold" />
                      3. Invite Team Members ({teammates.length})
                    </h4>
                    {event.type === 'team' && (
                      <button
                        type="button"
                        onClick={handleAddTeammate}
                        className="text-[9px] font-black uppercase tracking-widest bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white px-3 py-1 rounded-lg transition-colors cursor-pointer"
                      >
                        + Add Member
                      </button>
                    )}
                  </div>

                  <div className="space-y-3.5">
                    {teammates.map((tm, index) => {
                      const query = teammateSearchQueries[index] || '';
                      const filteredTeammateStudents = registeredStudents.filter((s) => {
                        if (!query.trim()) return true;
                        const q = query.trim().toLowerCase();
                        return (
                          s.fullName.toLowerCase().includes(q) ||
                          s.rollNo.toLowerCase().includes(q) ||
                          s.branch.toLowerCase().includes(q)
                        );
                      });

                      return (
                        <div key={index} className="space-y-3 p-4 bg-gradient-to-b from-[#18140c]/90 to-[#0f0d08]/90 border border-amber-800/40 rounded-2xl relative group shadow-inner">
                          
                          {/* Member Header */}
                          <div className="flex justify-between items-center text-[10px] font-bold text-zinc-400 uppercase tracking-widest border-b border-zinc-900/80 pb-2 font-mono">
                            <span>Teammate {index + 1}</span>
                            {event.type === 'team' && teammates.length > 2 && (
                              <button
                                type="button"
                                onClick={() => handleRemoveTeammate(index)}
                                className="text-red-400 hover:text-red-300 text-[9px] uppercase font-black tracking-widest transition-colors cursor-pointer"
                              >
                                Remove
                              </button>
                            )}
                          </div>

                          {/* SEARCH INPUT FOR TEAMMATE */}
                          <div className="relative bg-[#251e12]/90 border border-zinc-800 focus-within:border-brand-gold focus-within:ring-2 focus-within:ring-brand-gold/20 rounded-xl px-3.5 py-2.5 transition-all">
                            <label className="text-[9px] text-zinc-300 font-black uppercase tracking-widest flex items-center gap-1 mb-0.5 select-none font-mono">
                              <SearchIcon className="w-3 h-3 text-zinc-400" /> Search Teammate by Name or Roll No
                            </label>
                            <input
                              type="text"
                              value={query}
                              onChange={(e) => {
                                const updatedQ = [...teammateSearchQueries];
                                updatedQ[index] = e.target.value;
                                setTeammateSearchQueries(updatedQ);
                                setActiveTeammateIndex(index);
                              }}
                              onFocus={() => setActiveTeammateIndex(index)}
                              placeholder="Type student name or roll no..."
                              className="w-full bg-transparent outline-none text-white text-sm font-bold placeholder-zinc-500"
                            />

                            {/* Teammate Autocomplete Search Dropdown */}
                            {activeTeammateIndex === index && (
                              <div className="absolute top-full left-0 right-0 mt-1 bg-[#11131a] border border-brand-gold/30 rounded-xl max-h-44 overflow-y-auto z-30 shadow-2xl divide-y divide-zinc-800/70">
                                {filteredTeammateStudents.length > 0 ? (
                                  filteredTeammateStudents.map((student) => (
                                    <button
                                      key={student.rollNo}
                                      type="button"
                                      onClick={() => handleSelectTeammateStudent(index, student)}
                                      className="w-full text-left p-2.5 hover:bg-zinc-900 transition-colors flex justify-between items-center text-xs cursor-pointer"
                                    >
                                      <div>
                                        <div className="font-bold text-white">{student.fullName}</div>
                                        <div className="text-[9px] text-zinc-400">{student.branch}</div>
                                      </div>
                                      <span className="text-[9px] font-mono font-bold text-brand-gold uppercase bg-black/60 px-2 py-0.5 rounded border border-zinc-800">
                                        {student.rollNo}
                                      </span>
                                    </button>
                                  ))
                                ) : (
                                  <div className="p-3 text-center text-[10px] text-zinc-500 font-medium">
                                    No registered student found with this roll no / name
                                  </div>
                                )}
                                <button
                                  type="button"
                                  onClick={() => setActiveTeammateIndex(null)}
                                  className="w-full py-1 text-[9px] text-center text-zinc-400 hover:text-white bg-black/60 font-mono"
                                >
                                  Close Dropdown
                                </button>
                              </div>
                            )}
                          </div>

                          {/* Teammate Selected Summary / Manual Fields */}
                          <div className="grid grid-cols-2 gap-3 pt-0.5">
                            <div className="bg-[#251e12]/90 border border-zinc-800 rounded-xl px-3 py-2">
                              <label className="text-[9px] text-zinc-400 font-bold uppercase block mb-0.5 font-mono">
                                Member Name
                              </label>
                              <input
                                type="text"
                                value={tm.name}
                                onChange={(e) => handleTeammateChange(index, 'name', e.target.value)}
                                placeholder="Student Name"
                                className="w-full bg-transparent outline-none text-white text-xs font-bold"
                                required
                              />
                            </div>

                            <div className="bg-[#251e12]/90 border border-zinc-800 rounded-xl px-3 py-2">
                              <label className="text-[9px] text-zinc-400 font-bold uppercase block mb-0.5 font-mono">
                                Roll Number
                              </label>
                              <input
                                type="text"
                                value={tm.rollNo}
                                onChange={(e) => handleTeammateChange(index, 'rollNo', e.target.value)}
                                placeholder="Roll No"
                                className="w-full bg-transparent outline-none text-white text-xs font-bold uppercase font-mono"
                                required
                              />
                            </div>
                          </div>

                          {/* Invite Status Tag */}
                          {tm.name && tm.rollNo && (
                            <div className="flex justify-end pt-1">
                              <span className="text-[9px] font-bold text-amber-400 bg-amber-950/60 border border-amber-800/60 px-2.5 py-0.5 rounded-full flex items-center gap-1 font-mono">
                                <SendIcon className="w-2.5 h-2.5 text-amber-400" />
                                Invite Required For Registration
                              </span>
                            </div>
                          )}

                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* High-Energy CTA Submit Button */}
              <button
                type="submit"
                className="w-full py-4 bg-gradient-to-r from-brand-gold via-[#f5b638] to-brand-gold hover:from-[#f5b638] hover:to-brand-gold text-black font-black text-xs tracking-widest uppercase rounded-2xl shadow-[0_4px_25px_rgba(233,156,5,0.4)] transition-all duration-300 active:scale-[0.98] cursor-pointer font-outfit flex items-center justify-center gap-2.5 hover:shadow-[0_4px_35px_rgba(233,156,5,0.6)]"
              >
                <CheckCircleIcon className="w-4 h-4 text-black" />
                {event.type === 'solo' ? 'Confirm Solo Registration' : `Send Invites & Reserve Team Pass (₹${event.price || 150})`}
              </button>
            </form>
          </div>
        )}

      </div>
    </>
  );
}
