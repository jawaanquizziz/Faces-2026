'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { EventItem, UserSession, EventRegistrationDetail } from '../lib/mockDb';
import SoccerLoader from './SoccerLoader';
import RazorpayModal from '../offline/components/RazorpayModal';
import { 
  XMarkIcon, 
  ShieldCheckIcon, 
  ShieldAlertIcon,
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

const sanitizePhone = (val: string): string => {
  if (!val) return '';
  let cleaned = val.replace(/\D/g, '');
  if (cleaned.length === 12 && cleaned.startsWith('91')) {
    cleaned = cleaned.slice(2);
  } else if (cleaned.length > 10) {
    cleaned = cleaned.slice(-10);
  }
  return cleaned.slice(0, 10);
};

export default function RegisterModal({ isOpen, event, user, onClose, onSuccess }: RegisterModalProps) {
  const router = useRouter();
  const isSolo = event?.type === 'solo';
  // Primary Student Details (Pre-filled from session, fully editable)
  const [fullName, setFullName] = useState('');
  const [rollNo, setRollNo] = useState('');
  const [branch, setBranch] = useState('');
  const [phoneNo, setPhoneNo] = useState('');
  
  // Payment option choice for solo events ('online' | 'offline')
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<'online' | 'offline'>('online');
  const [razorpayOpen, setRazorpayOpen] = useState(false);
  
  // Team details for Duo / Team events
  const [teamName, setTeamName] = useState('');
  const [mainTeammates, setMainTeammates] = useState<{ name: string; rollNo: string; branch?: string; email?: string }[]>([]);
  const [substitutes, setSubstitutes] = useState<{ name: string; rollNo: string; branch?: string; email?: string }[]>([]);

  // Team registration modes: 'create_team' vs 'join_team'
  const [registrationMode, setRegistrationMode] = useState<'create_team' | 'join_team'>('create_team');
  const [teamCodeToJoin, setTeamCodeToJoin] = useState('');
  const [joinTeamInfo, setJoinTeamInfo] = useState<{ teamName: string; membersCount: number; maxSize: number; isFull: boolean } | null>(null);
  const [teamCodeLookupAttempted, setTeamCodeLookupAttempted] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [enableOnlinePayment, setEnableOnlinePayment] = useState(false);
  const [preRegistrationOnly, setPreRegistrationOnly] = useState(false);
  const [enforceSameDepartment, setEnforceSameDepartment] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetch('/api/settings/payment')
        .then((res) => res.json())
        .then((data) => {
          if (data.success) {
            setEnableOnlinePayment(Boolean(data.enableOnlinePayment));
            setPreRegistrationOnly(Boolean(data.preRegistrationOnly));
            setEnforceSameDepartment(Boolean(data.enforceSameDepartment));
          }
        })
        .catch(() => {});
    }
  }, [isOpen]);

  // Live Student Search & Autocomplete state
  const [studentSuggestions, setStudentSuggestions] = useState<Array<{ fullName: string; rollNo: string; branch: string; email: string }>>([]);
  const [searchTarget, setSearchTarget] = useState<{ type: 'main' | 'sub'; index: number } | null>(null);

  const fetchStudentSuggestions = async (query: string, type: 'main' | 'sub', index: number) => {
    if (!query || query.trim().length < 2) {
      setStudentSuggestions([]);
      setSearchTarget(null);
      return;
    }
    try {
      const branchParam = (enforceSameDepartment && event && event.category === 'sports' && event.type !== 'duo' && user?.branch) ? `&branch=${encodeURIComponent(user.branch.trim())}` : '';
      const res = await fetch(`/api/students?q=${encodeURIComponent(query.trim())}${branchParam}`);
      if (res.ok) {
        const data = await res.json();
        setStudentSuggestions(data.slice(0, 5));
        setSearchTarget({ type, index });
      }
    } catch (e) {
      setStudentSuggestions([]);
      setSearchTarget(null);
    }
  };

  const selectStudentSuggestion = (student: { fullName: string; rollNo: string; branch: string; email: string }) => {
    if (!searchTarget) return;

    if (enforceSameDepartment && event?.category === 'sports' && event.type !== 'duo' && user?.branch) {
      if (student.branch.trim().toUpperCase() !== user.branch.trim().toUpperCase()) {
        setError(`Department Restriction: ${student.fullName} belongs to ${student.branch}. For sports events, only ${user.branch} department players can be added.`);
        setStudentSuggestions([]);
        setSearchTarget(null);
        return;
      }
    }

    if (searchTarget.type === 'main') {
      const updated = [...mainTeammates];
      updated[searchTarget.index] = { 
        name: student.fullName, 
        rollNo: student.rollNo,
        branch: student.branch,
        email: student.email
      };
      setMainTeammates(updated);
    } else {
      const updated = [...substitutes];
      updated[searchTarget.index] = { 
        name: student.fullName, 
        rollNo: student.rollNo,
        branch: student.branch,
        email: student.email
      };
      setSubstitutes(updated);
    }

    setStudentSuggestions([]);
    setSearchTarget(null);
  };

  // Bill / Receipt Modal states
  const [showBillReceipt, setShowBillReceipt] = useState(false);
  const [receiptData, setReceiptData] = useState<any>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [registrationSuccess, setRegistrationSuccess] = useState(false);
  const [createdTeamCode, setCreatedTeamCode] = useState<string | null>(null);
  const [hasInitialized, setHasInitialized] = useState(false);

  // Sync form states with logged-in user session on modal open
  useEffect(() => {
    if (isOpen) {
      if (!hasInitialized && user && event) {
        setFullName(user.fullName || '');
        setRollNo(user.rollNo || '');
        setBranch(user.branch || '');
        setPhoneNo(sanitizePhone(user.phoneNo || ''));
        setTeamName(event.category === 'sports' ? (user.branch || '') : '');
        const isEventFull = event.registeredCount >= (event.maxParticipants || 30);
        setRegistrationMode(isEventFull && event.type !== 'solo' ? 'join_team' : 'create_team');
        setTeamCodeToJoin('');
        setJoinTeamInfo(null);
        setTeamCodeLookupAttempted(false);
        setError(null);
        setShowBillReceipt(false);
        setReceiptData(null);
        setCopiedCode(false);
        setRegistrationSuccess(false);
        setCreatedTeamCode(null);

        // Initialize main teammates and substitutes
        if (event.type !== 'solo') {
          const mainCount = event.type === 'duo' ? 1 : Math.max(1, (event.maxTeamSize || 5) - 1);
          setMainTeammates(Array.from({ length: mainCount }, () => ({ name: '', rollNo: '' })));

          const subCount = event.maxSubstitutes !== undefined ? event.maxSubstitutes : (event.category === 'sports' ? 3 : 0);
          setSubstitutes(Array.from({ length: subCount }, () => ({ name: '', rollNo: '' })));
        } else {
          setMainTeammates([]);
          setSubstitutes([]);
        }
        setHasInitialized(true);
      }
    } else {
      setHasInitialized(false);
    }
  }, [isOpen, user, event, hasInitialized]);

  // Look up team info when a 5-digit code is entered in join mode
  useEffect(() => {
    if (!isOpen || !event || registrationMode !== 'join_team') {
      setJoinTeamInfo(null);
      setTeamCodeLookupAttempted(false);
      return;
    }
    const code = teamCodeToJoin.trim();
    if (code.length !== 5) {
      setJoinTeamInfo(null);
      setTeamCodeLookupAttempted(false);
      return;
    }
    let cancelled = false;
    setTeamCodeLookupAttempted(false);
    (async () => {
      try {
        const res = await fetch(`/api/teams/lookup?code=${encodeURIComponent(code)}&eventId=${encodeURIComponent(event.id)}`);
        if (!res.ok) {
          if (!cancelled) {
            setJoinTeamInfo(null);
            setTeamCodeLookupAttempted(true);
          }
          return;
        }
        const data = await res.json();
        if (!cancelled) {
          setJoinTeamInfo(data);
          setTeamCodeLookupAttempted(true);
        }
      } catch (err) {
        if (!cancelled) {
          setJoinTeamInfo(null);
          setTeamCodeLookupAttempted(true);
        }
      }
    })();
    return () => { cancelled = true; };
  }, [teamCodeToJoin, registrationMode, event, isOpen]);

  if (!isOpen || !event) return null;

  const handleMainTeammateChange = (index: number, field: 'name' | 'rollNo', value: string) => {
    const updated = [...mainTeammates];
    updated[index][field] = value;
    setMainTeammates(updated);
  };

  const handleSubstituteChange = (index: number, field: 'name' | 'rollNo', value: string) => {
    const updated = [...substitutes];
    updated[index][field] = value;
    setSubstitutes(updated);
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleShareWhatsApp = (code: string, team: string, eventTitle: string) => {
    const text = `Hey Team!\nJoin our team *"${team}"* for *${eventTitle}* at FACES 2026!\n\nUse our 5-Digit Team Code: *${code}*\n\nGo to the website, select *Join a Team*, and enter code: *${code}*!`;
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  const handleRegistrationSubmit = async (chosenMethod: 'online' | 'offline' = 'online') => {
    setError(null);
    setSelectedPaymentMethod(chosenMethod);

    if (!fullName || !rollNo || !branch || !phoneNo) {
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
        const effectiveTeamName = event.category === 'sports' ? (branch.trim() || teamName.trim()) : teamName.trim();
        if (!effectiveTeamName) {
          setError(event.category === 'sports' ? 'Please enter your Branch.' : 'Please enter a Team Name.');
          return;
        }
      }
    }

    try {
      setLoading(true);
      
      const isSolo = event.type === 'solo';
      const effectiveTeamName = event.category === 'sports' ? (branch.trim() || teamName.trim()) : teamName.trim();
      const validMainTeammates = mainTeammates.filter(s => s.name.trim() && s.rollNo.trim());
      const validSubstitutes = substitutes.filter(s => s.name.trim() && s.rollNo.trim());

      const registrationDetail: EventRegistrationDetail = {
        phoneNo,
        teamName: !isSolo ? effectiveTeamName : undefined,
        status: 'confirmed',
        paymentMethod: chosenMethod,
        paymentStatus: chosenMethod === 'offline' ? 'pending_members' : 'ready_for_payment',
        teammates: !isSolo && registrationMode === 'create_team' ? validMainTeammates : undefined,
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

      const text = await res.text();
      let data: any = {};
      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        data = { error: 'Server returned an invalid response.' };
      }

      if (!res.ok) {
        throw new Error(data.error || 'Registration failed.');
      }

      const updatedSession: UserSession = data;
      const savedDetail = updatedSession.registrationDetails?.[event.id];

      setLoading(false);
      
      if (updatedSession) {
        onSuccess(updatedSession);
        
        if (registrationMode === 'create_team' && savedDetail?.teamCode) {
          setCreatedTeamCode(savedDetail.teamCode);
        }
        setRegistrationSuccess(true);

        if (!preRegistrationOnly && chosenMethod === 'online' && (event.price ?? 0) > 0) {
          setRazorpayOpen(true);
        }
      }
    } catch (err: any) {
      setLoading(false);
      setError(err.message || 'Registration failed.');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void handleRegistrationSubmit(selectedPaymentMethod);
  };

  return (
    <>
      {loading && <SoccerLoader message={`Processing registration for ${event.title}...`} />}

      {isOpen && event && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto bg-black/90 backdrop-blur-2xl animate-fadeIn selection:bg-brand-gold selection:text-black">
          {user && user.registeredEvents?.includes(event.id) && !registrationSuccess ? (
            <div className="w-full max-w-[500px] bg-[#0a0b0f]/95 border-2 border-amber-500/40 rounded-3xl p-6 sm:p-10 text-center relative flex flex-col justify-between max-h-[94vh] overflow-y-auto no-scrollbar backdrop-blur-xl shadow-[0_0_50px_rgba(233,156,5,0.2),0_10px_50px_rgba(0,0,0,0.85)] animate-scaleUp space-y-6">
              <div className="space-y-3">
                <div className="w-16 h-16 bg-amber-500/10 border border-amber-500/30 rounded-full flex items-center justify-center mx-auto text-amber-400 shadow-[0_0_20px_rgba(233,156,5,0.2)]">
                  <ShieldAlertIcon className="w-8 h-8 text-amber-400" />
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-white uppercase tracking-tight font-outfit">
                  You Are Already Registered!
                </h2>
                <p className="text-xs sm:text-sm text-zinc-300 font-medium leading-relaxed">
                  You have already registered for <strong className="text-amber-300 uppercase font-black">{event.title}</strong>.
                </p>
                <div className="p-4 bg-zinc-950/80 border border-zinc-800 rounded-2xl text-left space-y-2 font-mono text-xs text-zinc-300 shadow-inner">
                  <div className="flex justify-between border-b border-zinc-900 pb-1.5">
                    <span className="text-zinc-500 uppercase text-[10px]">Event Name</span>
                    <span className="text-white font-black uppercase text-xs">{event.title}</span>
                  </div>
                  <div className="flex justify-between border-b border-zinc-900 pb-1.5">
                    <span className="text-zinc-500 uppercase text-[10px]">Entry Fee</span>
                    <span className="text-amber-300 font-bold text-xs">₹{event.price}</span>
                  </div>
                  <div className="flex justify-between pt-0.5">
                    <span className="text-zinc-500 uppercase text-[10px]">Student Name</span>
                    <span className="text-white font-bold text-xs">{user.fullName} ({user.rollNo})</span>
                  </div>
                </div>
                <p className="text-xs text-zinc-400 font-medium pt-1 leading-relaxed">
                  Please visit your <strong className="text-white underline">Account Page</strong> to check your registered events, view payment status, and download your official entry pass receipt.
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    router.push('/profile');
                  }}
                  className="w-full py-4 bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-black font-black text-xs uppercase tracking-widest rounded-2xl shadow-[0_0_25px_rgba(233,156,5,0.4)] transition-all cursor-pointer font-outfit text-center flex items-center justify-center gap-2 active:scale-95"
                >
                  <span>GO TO ACCOUNT PAGE TO CHECK REGISTERED EVENTS</span>
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-3 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 font-bold text-xs uppercase tracking-wider rounded-2xl border border-zinc-800 transition-colors cursor-pointer text-center"
                >
                  Close & Browse Other Events
                </button>
              </div>
            </div>
          ) : registrationSuccess ? (
            <div className={`w-full max-w-[500px] bg-[#0a0b0f]/95 border ${isSolo ? 'border-emerald-500/30 shadow-[0_0_50px_rgba(16,185,129,0.1),0_10px_50px_rgba(0,0,0,0.85)]' : 'border-zinc-900/80 shadow-[0_0_50px_rgba(233,156,5,0.15),0_10px_50px_rgba(0,0,0,0.85)]'} rounded-3xl p-5 sm:p-10 text-center relative flex flex-col justify-between max-h-[94vh] overflow-y-auto no-scrollbar backdrop-blur-xl space-y-6 animate-scaleUp`}>
              <div className="space-y-2">
                <div className={`w-16 h-16 ${isSolo ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.15)]' : 'bg-brand-gold/10 border border-brand-gold/20 text-brand-gold shadow-[0_0_20px_rgba(233,156,5,0.15)]'} rounded-full flex items-center justify-center mx-auto`}>
                  {isSolo ? (
                    <CheckCircleIcon className="w-8 h-8 text-emerald-400 animate-pulse" />
                  ) : (
                    <SparklesIcon className="w-8 h-8 text-brand-gold animate-bounce" />
                  )}
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-white uppercase tracking-tight font-outfit mt-4">
                  {isSolo ? 'Registration Confirmed!' : registrationMode === 'create_team' ? 'Team Created!' : registrationMode === 'join_team' ? 'Joined Team!' : 'Registration Submitted!'}
                </h2>
                <p className="text-xs sm:text-sm text-zinc-400 font-medium">
                  {isSolo ? (
                    <span>You have successfully registered for the solo event <strong className="text-white">{event.title}</strong>.</span>
                  ) : (
                    <span>You have successfully registered for <strong className="text-white">{event.title}</strong>.</span>
                  )}
                </p>
              </div>

              {/* PAYMENT & ACCOUNT GUIDANCE ALERT */}
              {preRegistrationOnly ? (
                <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl text-left space-y-2">
                  <div className="flex items-center gap-2 text-brand-gold font-bold text-xs uppercase font-mono tracking-wider">
                    <span>Pre-Registration Confirmed</span>
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed font-semibold">
                    Pre-registration is active! Your slot has been secured. No payment is collected at this time. You can check your registration status on your <strong className="text-white underline">Account Page</strong>.
                  </p>
                </div>
              ) : selectedPaymentMethod === 'offline' ? (
                <div className="p-5 bg-amber-500/15 border-2 border-amber-500/40 rounded-2xl text-left space-y-2 shadow-lg">
                  <div className="flex items-center gap-2 text-amber-300 font-bold text-xs uppercase font-mono tracking-wider">
                    <span>Proceed to Offline Registration Desk</span>
                  </div>
                  <p className="text-xs text-amber-200/90 leading-relaxed font-medium">
                    Please visit the <strong className="text-white underline">Offline Registration Desk (Degree Foyer, Ground Floor)</strong> to pay <strong className="text-amber-300">₹{event.price}</strong> in cash. Give your Roll Number: <strong className="font-mono text-white bg-black/40 px-2 py-0.5 rounded">{rollNo}</strong> at the counter.
                  </p>
                </div>
              ) : (
                <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl text-left space-y-2">
                  <div className="flex items-center gap-2 text-amber-300 font-bold text-xs uppercase font-mono tracking-wider">
                    <span>Next Step: Complete Online Payment</span>
                  </div>
                  <p className="text-xs text-amber-200/90 leading-relaxed font-medium">
                    Complete your payment online or visit your <strong className="text-white underline">Account / Profile page</strong> to view and download your official pass.
                  </p>
                </div>
              )}

              {isSolo ? (
                /* Redesigned Success UI for Solo Participants */
                <div className="bg-zinc-950/40 border border-zinc-900 rounded-3xl p-6 space-y-3.5 shadow-[inset_0_1px_4px_rgba(0,0,0,0.6)] text-center relative overflow-hidden">
                  <div className="absolute -inset-10 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />
                  
                  <span className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider block font-mono relative z-10">
                    Individual Registration Pass Status
                  </span>
                  <span className="text-sm font-bold text-emerald-400 uppercase tracking-wider block relative z-10">
                    Solo Registration Complete
                  </span>
                  
                  <div className="border-t border-zinc-900/50 my-2 pt-2 text-left space-y-2 relative z-10">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-zinc-500 uppercase font-mono text-[9px]">Participant</span>
                      <span className="text-white font-bold">{fullName}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-zinc-500 uppercase font-mono text-[9px]">Roll Number</span>
                      <span className="text-white font-mono font-bold">{rollNo}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-zinc-500 uppercase font-mono text-[9px]">Department</span>
                      <span className="text-white font-bold">{branch}</span>
                    </div>
                  </div>
                  
                  <p className="text-xs text-zinc-400 font-medium leading-relaxed pt-2 border-t border-zinc-900/50 mt-1 relative z-10">
                    {preRegistrationOnly
                      ? 'Go to your Account Page to view your pass and details!'
                      : 'Go to your Account Page to pay online/offline and generate your individual entry ticket!'}
                  </p>
                </div>
              ) : registrationMode === 'create_team' && createdTeamCode ? (
                <div className="bg-zinc-950/40 border border-zinc-900 rounded-3xl p-6 space-y-3.5 shadow-[inset_0_1px_4px_rgba(0,0,0,0.6)] text-center">
                  <span className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider block font-mono">
                    Your 5-Digit Team Code
                  </span>
                  <div className="flex items-center justify-center gap-3">
                    <span className="text-3xl sm:text-4xl font-black text-brand-gold font-mono tracking-widest pl-3 select-all">
                      {createdTeamCode}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyCode(createdTeamCode)}
                      className="p-2.5 text-zinc-400 hover:text-brand-gold hover:bg-zinc-900 border border-zinc-800 rounded-xl transition-all cursor-pointer flex items-center justify-center shrink-0 min-w-[40px] min-h-[40px]"
                      title="Copy Code"
                    >
                      {copiedCode ? (
                        <svg className="w-5 h-5 text-brand-gold animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                        </svg>
                      ) : (
                        <CopyIcon className="w-5 h-5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleShareWhatsApp(createdTeamCode, teamName, event.title)}
                      className="p-2.5 text-zinc-400 hover:text-green-400 hover:bg-zinc-900 border border-zinc-800 rounded-xl transition-all cursor-pointer flex items-center justify-center shrink-0 min-w-[40px] min-h-[40px]"
                      title="Share to WhatsApp"
                    >
                      <WhatsAppIcon className="w-5 h-5" />
                    </button>
                  </div>
                  <p className="text-xs text-zinc-400 font-medium leading-relaxed pt-2 border-t border-zinc-900/50 mt-1">
                    {preRegistrationOnly
                      ? 'Share this code with your teammates so they can select "Join a Team". Once everyone has joined, you can view your team on your Account Page.'
                      : 'Share this code with your teammates so they can select "Join a Team". Once everyone has joined, you can complete payment on your Account Page.'}
                  </p>
                </div>
              ) : registrationMode === 'join_team' ? (
                <div className="bg-zinc-950/40 border border-zinc-900 rounded-3xl p-6 space-y-2.5 shadow-[inset_0_1px_4px_rgba(0,0,0,0.6)]">
                  <span className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider block font-mono">
                    Registration Status
                  </span>
                  <span className="text-sm font-bold text-emerald-400 uppercase tracking-wider block">
                    Joined Team Successfully
                  </span>
                  <p className="text-xs text-zinc-400 font-medium leading-relaxed pt-1">
                    Go to your Account Page to view team progress and passes.
                  </p>
                </div>
              ) : (
                <div className="bg-zinc-950/40 border border-zinc-900 rounded-3xl p-6 space-y-2.5 shadow-[inset_0_1px_4px_rgba(0,0,0,0.6)]">
                  <span className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider block font-mono">
                    Pass Status
                  </span>
                  <span className="text-sm font-bold text-emerald-400 uppercase tracking-wider block">
                    Solo Registration Complete
                  </span>
                  <p className="text-xs text-zinc-400 font-medium leading-relaxed pt-1">
                    {preRegistrationOnly
                      ? 'Go to your Account Page to view your pass and details!'
                      : 'Go to your Account Page to pay online/offline and generate your entry ticket!'}
                  </p>
                </div>
              )}

              <div className="space-y-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    router.push('/profile');
                  }}
                  className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-black font-black text-xs tracking-wider uppercase rounded-2xl shadow-[0_0_20px_rgba(233,156,5,0.3)] hover:shadow-[0_0_30px_rgba(233,156,5,0.5)] transition-all duration-300 active:scale-[0.99] cursor-pointer font-outfit text-center flex items-center justify-center gap-2"
                >
                  {preRegistrationOnly ? (
                    <UserIcon className="w-4 h-4 text-black" />
                  ) : (
                    <CreditCardIcon className="w-4 h-4 text-black" />
                  )}
                  <span>{preRegistrationOnly ? 'GO TO ACCOUNT PAGE' : 'GO TO ACCOUNT PAGE TO PAY'}</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-3 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 font-bold text-xs tracking-wider uppercase rounded-2xl border border-zinc-800 transition-colors cursor-pointer text-center"
                >
                  Browse More Events
                </button>
              </div>
            </div>
          ) : (
            <div className="w-full max-w-[520px] bg-[#0a0b0f]/95 border border-zinc-900/80 rounded-3xl p-5 sm:p-10 relative flex flex-col justify-between max-h-[94vh] overflow-y-auto no-scrollbar backdrop-blur-xl shadow-[0_0_50px_rgba(233,156,5,0.15),0_10px_50px_rgba(0,0,0,0.85)] animate-slideUp">
              
              <div className="flex justify-between items-center mb-6 relative z-10">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-brand-gold font-mono animate-pulse">
                    FACES 2026 REGISTRATION
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold text-white uppercase tracking-tight font-outfit">
                    Confirm Event Pass
                  </h2>
                  <div className="text-xs sm:text-sm font-semibold text-brand-gold uppercase tracking-wider mt-1">
                    {event.title} • ₹{event.price || 150} ({event.type === 'solo' ? 'Solo' : event.type === 'duo' ? 'Duo' : 'Team'})
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="text-zinc-400 hover:text-white p-2 hover:bg-zinc-900 rounded-xl transition-colors cursor-pointer border border-zinc-800"
                  aria-label="Close"
                >
                  <XMarkIcon className="w-5 h-5" />
                </button>
              </div>

              {/* TAB SWITCHER FOR DUO AND TEAM EVENTS */}
              {event.type !== 'solo' && (
                <div className="flex bg-zinc-950/60 border border-zinc-900 p-1 rounded-2xl mb-6 text-sm font-semibold relative z-10">
                  <button
                    type="button"
                    disabled={event.registeredCount >= (event.maxParticipants || 30)}
                    onClick={() => setRegistrationMode('create_team')}
                    className={`flex-1 py-2.5 rounded-xl transition-all flex items-center justify-center gap-2 ${
                      registrationMode === 'create_team'
                        ? 'bg-brand-gold text-black shadow-[0_0_15px_rgba(233,156,5,0.25)] scale-[1.01] font-bold'
                        : event.registeredCount >= (event.maxParticipants || 30)
                        ? 'text-zinc-600 cursor-not-allowed opacity-50'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <SparklesIcon className="w-4 h-4" />
                    <span>{event.registeredCount >= (event.maxParticipants || 30) ? '🔒 Create Team (Full)' : 'Create a Team'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRegistrationMode('join_team')}
                    className={`flex-1 py-2.5 rounded-xl transition-all flex items-center justify-center gap-2 ${
                      registrationMode === 'join_team'
                        ? 'bg-brand-gold text-black shadow-[0_0_15px_rgba(233,156,5,0.25)] scale-[1.01] font-bold'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <ShieldCheckIcon className="w-4 h-4" />
                    <span>Join a Team</span>
                  </button>
                </div>
              )}

              {/* Error Message */}
              {error && (
                <div className="mb-6 p-4 bg-red-950/90 border-2 border-red-800 rounded-2xl text-red-200 text-xs sm:text-sm font-semibold text-center shadow-lg relative z-10 space-y-3">
                  <div>{error}</div>
                  {(error.includes('Unauthorized') || error.includes('log in')) && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        router.push('/auth');
                      }}
                      className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-black font-black text-xs uppercase tracking-wider rounded-xl shadow-[0_0_15px_rgba(233,156,5,0.4)] transition-all cursor-pointer inline-flex items-center justify-center gap-2 active:scale-95 font-outfit"
                    >
                      <span>🔑 Log In Again</span>
                    </button>
                  )}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6 flex-1 relative z-10">


                
                {/* IF JOINING A TEAM: SHOW 5-DIGIT TEAM CODE INPUT */}
                {event.type !== 'solo' && registrationMode === 'join_team' && (
                  <div className="mb-6 space-y-3">
                    <div className="bg-zinc-950/60 border border-zinc-900 focus-within:border-[#E99C05] focus-within:ring-2 focus-within:ring-[#E99C05]/15 rounded-xl px-4.5 py-3 transition-all duration-200 shadow-[0_0_15px_rgba(233,156,5,0.02)] animate-scaleUp">
                      <label className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider flex items-center gap-1.5 mb-1.5 select-none font-mono">
                        <KeyIcon className="w-3.5 h-3.5 text-zinc-400" />
                        <span>Enter 5-Digit Team Code <span className="text-red-500 font-bold ml-0.5">*</span></span>
                      </label>
                      <input
                        type="text"
                        maxLength={5}
                        value={teamCodeToJoin}
                        onChange={(e) => setTeamCodeToJoin(e.target.value.replace(/\D/g, ''))}
                        placeholder="e.g. 58392"
                        className="w-full bg-transparent outline-none text-white text-[15px] font-medium py-0.5 placeholder-zinc-550 font-mono tracking-wider"
                        required
                      />
                      {teamCodeToJoin.length > 0 && teamCodeToJoin.length < 5 && (
                        <span className="text-[10px] text-amber-500/90 font-medium block mt-1.5 font-sans">
                          Code must be exactly 5 digits. Currently: {teamCodeToJoin.length}/5
                        </span>
                      )}
                      {enforceSameDepartment && event.category === 'sports' && event.type !== 'duo' && (
                        <span className="text-[10px] text-amber-400 font-semibold block mt-1 font-sans">
                          Department Security Rule: You can only join a sports team belonging to your department ({user.branch}).
                        </span>
                      )}
                    </div>

                    {teamCodeToJoin.length === 5 && joinTeamInfo && (
                      <div className="bg-[#0f1a14] border border-emerald-700/40 rounded-2xl p-4 space-y-2 animate-fadeIn">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 font-mono">
                            Team Found
                          </span>
                          <span className={`text-[10px] font-black uppercase font-mono px-2 py-0.5 rounded-md ${
                            joinTeamInfo.isFull
                              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                              : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          }`}>
                            {joinTeamInfo.isFull ? 'Full — Joining will close roster' : `${joinTeamInfo.membersCount} / ${joinTeamInfo.maxSize} joined`}
                          </span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-zinc-400 font-bold uppercase text-[10px] font-mono">Team Name</span>
                          <span className="text-white font-black uppercase">{joinTeamInfo.teamName}</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-zinc-400 font-bold uppercase text-[10px] font-mono">Event</span>
                          <span className="text-white font-semibold">{event.title}</span>
                        </div>
                        {joinTeamInfo.isFull && (
                          <p className="text-[11px] text-amber-300/90 font-medium leading-relaxed pt-1">
                            This team is full. Once everyone has joined, the team leader will complete the payment on their profile page.
                          </p>
                        )}
                      </div>
                    )}

                    {teamCodeToJoin.length === 5 && joinTeamInfo === null && teamCodeLookupAttempted && (
                      <div className="bg-red-950/40 border border-red-900/60 rounded-2xl p-3 text-xs text-red-300 font-semibold text-center">
                        No active team found with this 5-digit code for {event.title}. Please verify with your team leader.
                      </div>
                    )}
                  </div>
                )}

                {/* IF CREATING A TEAM: SHOW TEAM NAME INPUT */}
                {event.type !== 'solo' && registrationMode === 'create_team' && (
                  <div className="bg-zinc-950/60 border border-zinc-900 focus-within:border-[#E99C05] focus-within:ring-2 focus-within:ring-[#E99C05]/15 rounded-xl px-4.5 py-3 mb-6 transition-all duration-200 shadow-[0_0_15px_rgba(233,156,5,0.02)]">
                    <label className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider flex items-center gap-2 mb-0.5 select-none font-mono">
                      <FlagIcon className="w-4 h-4 text-brand-gold" />
                      {event.category === 'sports' ? (
                        <>Sports Branch (Team Name) <span className="text-red-500 font-bold ml-0.5">*</span></>
                      ) : (
                        <>Team Name <span className="text-red-500 font-bold ml-0.5">*</span></>
                      )}
                    </label>
                    <input
                      type="text"
                      value={event.category === 'sports' ? (branch || teamName) : teamName}
                      onChange={(e) => {
                        setTeamName(e.target.value);
                        if (event.category === 'sports') setBranch(e.target.value);
                      }}
                      placeholder={event.category === 'sports' ? "e.g. CSE / ECE / MECH" : "e.g. Thunder Strikers"}
                      className="w-full bg-transparent outline-none text-white text-[15px] font-medium py-0.5 placeholder-zinc-500"
                      required
                    />
                    {event.category === 'sports' && (
                      <p className="text-[10px] text-emerald-400 font-medium mt-1">
                        Note: For sports events, your team represents your Branch.
                      </p>
                    )}
                  </div>
                )}

                {/* PARTICIPANT DETAILS */}
                <div className="space-y-4 mb-6">
                  <div className="pb-1 border-b border-zinc-900/80 flex justify-between items-center">
                    <h4 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-brand-gold font-outfit flex items-center gap-2">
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
                  </div>

                  <div className="grid grid-cols-1 gap-4 bg-zinc-950/30 border border-zinc-900/60 rounded-3xl p-6 shadow-[inset_0_1px_4px_rgba(0,0,0,0.6)]">
                    
                    {/* Full Name */}
                    <div className="bg-zinc-950/60 border border-zinc-900 focus-within:border-[#E99C05] focus-within:ring-2 focus-within:ring-[#E99C05]/15 rounded-xl px-4.5 py-3 transition-all duration-200 shadow-[0_0_15px_rgba(233,156,5,0.02)]">
                      <label className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider block mb-0.5 select-none font-mono">
                        Full Name <span className="text-red-500 font-bold ml-0.5">*</span>
                      </label>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full bg-transparent outline-none text-white text-[15px] font-medium py-0.5 placeholder-zinc-500"
                        placeholder="Your full name"
                        required
                      />
                    </div>

                    {/* Roll No & Branch */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-zinc-950/60 border border-zinc-900 focus-within:border-[#E99C05] focus-within:ring-2 focus-within:ring-[#E99C05]/15 rounded-xl px-4.5 py-3 transition-all duration-200 shadow-[0_0_15px_rgba(233,156,5,0.02)]">
                        <label className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider block mb-0.5 select-none font-mono">
                          Roll Number (7 Digits) <span className="text-red-500 font-bold ml-0.5">*</span>
                        </label>
                        <input
                          type="text"
                          maxLength={7}
                          value={rollNo}
                          onChange={(e) => setRollNo(e.target.value.replace(/\D/g, ''))}
                          className="w-full bg-transparent outline-none text-white text-[15px] font-medium py-0.5 placeholder-zinc-500 uppercase font-mono tracking-wider"
                          placeholder="5024134"
                          required
                        />
                        {rollNo.length > 0 && rollNo.length !== 7 && (
                          <span className="text-[10px] text-amber-400 font-bold block mt-1 font-mono">
                            ⚠️ 7 digits required ({rollNo.length}/7)
                          </span>
                        )}
                      </div>

                      <div className="bg-zinc-950/60 border border-zinc-900 focus-within:border-[#E99C05] focus-within:ring-2 focus-within:ring-[#E99C05]/15 rounded-xl px-4.5 py-3 transition-all duration-200 shadow-[0_0_15px_rgba(233,156,5,0.02)] cursor-pointer">
                        <label className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider block mb-0.5 select-none font-mono">
                          Branch <span className="text-red-500 font-bold ml-0.5">*</span>
                        </label>
                        <div className="relative flex items-center">
                          <select
                            value={branch}
                            onChange={(e) => setBranch(e.target.value)}
                            className="w-full bg-transparent outline-none text-white text-[15px] font-medium py-0.5 cursor-pointer appearance-none uppercase pr-7"
                            required
                          >
                            <option value="" disabled className="bg-zinc-950 text-zinc-500">Select Branch</option>
                            <option value="CSE/IT" className="bg-zinc-950 text-white">CSE/IT</option>
                            <option value="COMPS" className="bg-zinc-950 text-white">COMPS</option>
                            <option value="EXTC" className="bg-zinc-950 text-white">EXTC</option>
                            <option value="ELEC" className="bg-zinc-950 text-white">ELEC</option>
                            <option value="MECH" className="bg-zinc-950 text-white">MECH</option>
                          </select>
                          <div className="pointer-events-none text-amber-400 absolute right-0 top-1/2 -translate-y-1/2 flex items-center pr-1">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
                            </svg>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Phone Number */}
                    <div className="bg-zinc-950/60 border border-zinc-900 focus-within:border-[#E99C05] focus-within:ring-2 focus-within:ring-[#E99C05]/15 rounded-xl px-4.5 py-3 transition-all duration-200 shadow-[0_0_15px_rgba(233,156,5,0.02)]">
                      <label className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider flex items-center gap-1 mb-0.5 select-none font-mono">
                        <PhoneIcon className="w-3.5 h-3.5 text-zinc-400" /> Phone Number (10 Digits) <span className="text-red-500 font-bold ml-0.5">*</span>
                      </label>
                      <div className="flex items-center gap-2 pt-0.5">
                        <span className="bg-zinc-900 text-[#E99C05] border border-zinc-800 text-xs font-mono font-black px-2.5 py-1 rounded-xl select-none shrink-0">
                          +91
                        </span>
                        <input
                          type="tel"
                          maxLength={10}
                          value={phoneNo}
                          onChange={(e) => setPhoneNo(sanitizePhone(e.target.value))}
                          placeholder="XXXXXXXXXX"
                          className="w-full bg-transparent outline-none text-white text-[15px] font-medium py-0.5 placeholder-zinc-500 font-mono tracking-wider"
                          required
                        />
                      </div>
                      {phoneNo.length > 0 && phoneNo.length !== 10 && (
                        <span className="text-[10px] text-amber-400 font-bold block mt-1 font-mono">
                          ⚠️ 10 digits required ({phoneNo.length}/10)
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* 1. MAIN PLAYING TEAMMATES (Playing Squad) */}
                {event.type !== 'solo' && registrationMode === 'create_team' && mainTeammates.length > 0 && (
                  <div className="space-y-4 pt-4 border-t border-zinc-900">
                    <div className="flex justify-between items-center">
                      <h4 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-brand-gold font-outfit flex items-center gap-2">
                        <UsersIcon className="w-4 h-4 text-brand-gold" />
                        Main Playing Squad (Enter Details for {mainTeammates.length} {mainTeammates.length === 1 ? 'Teammate' : 'Teammates'})
                      </h4>
                      <span className="text-[10px] font-mono text-zinc-300 bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 rounded-lg font-bold">
                        Total Squad: {mainTeammates.length + 1} Players
                      </span>
                    </div>

                    <div className="space-y-3">
                      {mainTeammates.map((tm, idx) => (
                        <div key={idx} className="bg-zinc-950/60 border border-zinc-900 p-4 rounded-2xl space-y-2.5 relative">
                          <span className="text-[10px] text-amber-400 font-bold uppercase font-mono tracking-wider block">
                            Main Playing Player {idx + 2} (Teammate {idx + 1})
                          </span>
                          <div className="grid grid-cols-2 gap-3">
                            <input
                              type="text"
                              value={tm.name}
                              onChange={(e) => {
                                handleMainTeammateChange(idx, 'name', e.target.value);
                                fetchStudentSuggestions(e.target.value, 'main', idx);
                              }}
                              placeholder="Teammate Full Name"
                              className="bg-black/50 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-amber-400 font-medium"
                            />
                            <input
                              type="text"
                              value={tm.rollNo}
                              onChange={(e) => {
                                handleMainTeammateChange(idx, 'rollNo', e.target.value);
                                fetchStudentSuggestions(e.target.value, 'main', idx);
                              }}
                              placeholder="Roll Number"
                              className="bg-black/50 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white uppercase font-mono outline-none focus:border-amber-400"
                            />
                          </div>

                          {/* Autocomplete Suggestions */}
                          {searchTarget?.type === 'main' && searchTarget?.index === idx && studentSuggestions.length > 0 && (
                            <div className="absolute left-4 right-4 z-20 mt-1 bg-zinc-900 border border-amber-500/40 rounded-xl p-2 shadow-2xl space-y-1">
                              <span className="text-[9px] font-black uppercase text-amber-400 font-mono px-2 block">
                                Registered Student Database Match (Click to Auto-fill):
                              </span>
                              {studentSuggestions.map((s, sIdx) => (
                                <button
                                  type="button"
                                  key={sIdx}
                                  onClick={() => selectStudentSuggestion(s)}
                                  className="w-full text-left p-2 hover:bg-zinc-800 rounded-lg text-xs flex justify-between items-center transition-colors"
                                >
                                  <span className="font-bold text-white">{s.fullName}</span>
                                  <span className="font-mono text-amber-300 text-[11px]">{s.rollNo} ({s.branch})</span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 2. BENCH SUBSTITUTES (Reserve Substitutes Squad) */}
                {event.type !== 'solo' && registrationMode === 'create_team' && substitutes.length > 0 && (
                  <div className="space-y-4 pt-4 border-t border-zinc-900">
                    <div className="flex justify-between items-center">
                      <h4 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-emerald-400 font-outfit flex items-center gap-2">
                        <UsersIcon className="w-4 h-4 text-emerald-400" />
                        Bench Substitutes (Enter Details for {substitutes.length} {substitutes.length === 1 ? 'Reserve Player' : 'Reserve Players'})
                      </h4>
                      <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-lg font-bold">
                        {substitutes.length} Reserve {substitutes.length === 1 ? 'Player' : 'Players'}
                      </span>
                    </div>

                    <div className="space-y-3">
                      {substitutes.map((sub, idx) => (
                        <div key={idx} className="bg-[#0b1410]/80 border border-emerald-950 p-4 rounded-2xl space-y-2.5 relative">
                          <span className="text-[10px] text-emerald-400 font-bold uppercase font-mono tracking-wider block">
                            Bench Substitute {idx + 1}
                          </span>
                          <div className="grid grid-cols-2 gap-3">
                            <input
                              type="text"
                              value={sub.name}
                              onChange={(e) => {
                                handleSubstituteChange(idx, 'name', e.target.value);
                                fetchStudentSuggestions(e.target.value, 'sub', idx);
                              }}
                              placeholder="Substitute Name"
                              className="bg-[#050a07] border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-emerald-400 font-medium"
                            />
                            <input
                              type="text"
                              value={sub.rollNo}
                              onChange={(e) => {
                                handleSubstituteChange(idx, 'rollNo', e.target.value);
                                fetchStudentSuggestions(e.target.value, 'sub', idx);
                              }}
                              placeholder="Substitute Roll No"
                              className="bg-[#050a07] border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white uppercase font-mono outline-none focus:border-emerald-400"
                            />
                          </div>

                          {/* Autocomplete Suggestions */}
                          {searchTarget?.type === 'sub' && searchTarget?.index === idx && studentSuggestions.length > 0 && (
                            <div className="absolute left-4 right-4 z-20 mt-1 bg-zinc-900 border border-emerald-500/40 rounded-xl p-2 shadow-2xl space-y-1">
                              <span className="text-[9px] font-black uppercase text-emerald-400 font-mono px-2 block">
                                Registered Student Database Match (Click to Auto-fill):
                              </span>
                              {studentSuggestions.map((s, sIdx) => (
                                <button
                                  type="button"
                                  key={sIdx}
                                  onClick={() => selectStudentSuggestion(s)}
                                  className="w-full text-left p-2 hover:bg-zinc-800 rounded-lg text-xs flex justify-between items-center transition-colors"
                                >
                                  <span className="font-bold text-white">{s.fullName}</span>
                                  <span className="font-mono text-emerald-300 text-[11px]">{s.rollNo} ({s.branch})</span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Submit CTA Button */}
                <button
                  type="submit"
                  disabled={loading || (registrationMode === 'join_team' && teamCodeToJoin.length === 5 && joinTeamInfo === null && teamCodeLookupAttempted)}
                  className="w-full py-4 bg-brand-gold hover:bg-[#D0A703] text-black font-bold text-sm tracking-widest uppercase rounded-2xl shadow-[0_0_20px_rgba(233,156,5,0.3)] hover:shadow-[0_0_30px_rgba(233,156,5,0.5)] transition-all duration-300 active:scale-[0.99] cursor-pointer font-outfit text-center mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                      PROCESSING...
                    </span>
                  ) : event.type === 'solo'
                    ? 'CONFIRM REGISTRATION'
                    : registrationMode === 'join_team'
                      ? (joinTeamInfo?.isFull ? 'JOIN & CLOSE TEAM' : 'JOIN TEAM')
                      : 'CREATE TEAM'}
                </button>
              </form>
            </div>
          )}
        </div>
      )}
    </>
  );
}