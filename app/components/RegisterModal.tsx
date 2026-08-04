'use client';

import React, { useState, useEffect } from 'react';
import { EventItem, UserSession, EventRegistrationDetail, toggleEventRegistration } from '../lib/mockDb';
import SoccerLoader from './SoccerLoader';
import { XMarkIcon, ShieldCheckIcon } from './Icons';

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
  const [fullName, setFullName] = useState('');
  const [rollNo, setRollNo] = useState('');
  const [branch, setBranch] = useState('');
  const [phoneNo, setPhoneNo] = useState('');
  
  // Teammates state for Team/Duo events
  const [teammates, setTeammates] = useState<{ name: string; rollNo: string }[]>([]);
  
  // Registered students search state
  const [registeredStudents, setRegisteredStudents] = useState<Student[]>([]);
  
  // Player 1 Search Box state
  const [player1Search, setPlayer1Search] = useState('');
  const [showPlayer1Dropdown, setShowPlayer1Dropdown] = useState(false);

  // Teammate search dropdown active index state
  const [activeTeammateIndex, setActiveTeammateIndex] = useState<number | null>(null);
  const [teammateSearchQueries, setTeammateSearchQueries] = useState<string[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Bill / Receipt Modal states
  const [showBillReceipt, setShowBillReceipt] = useState(false);
  const [receiptData, setReceiptData] = useState<any>(null);

  // Fetch registered students list from database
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

  // Sync form states with user session on open
  useEffect(() => {
    if (isOpen && user && event) {
      setFullName(user.fullName);
      setRollNo(user.rollNo);
      setBranch(user.branch);
      setPhoneNo(user.phoneNo || '');
      setPlayer1Search(user.fullName ? `${user.fullName} (${user.rollNo})` : '');
      setError(null);
      setShowBillReceipt(false);
      setReceiptData(null);

      // Initialize teammate fields
      if (event.type === 'duo') {
        setTeammates([{ name: '', rollNo: '' }]);
        setTeammateSearchQueries(['']);
      } else if (event.type === 'team') {
        setTeammates([
          { name: '', rollNo: '' },
          { name: '', rollNo: '' }
        ]); // Default 2 extra teammates
        setTeammateSearchQueries(['', '']);
      } else {
        setTeammates([]);
        setTeammateSearchQueries([]);
      }
    }
  }, [isOpen, user, event]);

  if (!isOpen || !event) return null;

  const handleAddTeammate = () => {
    setTeammates([...teammates, { name: '', rollNo: '' }]);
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

  const handleSelectPlayer1Student = (student: Student) => {
    setFullName(student.fullName);
    setRollNo(student.rollNo);
    setBranch(student.branch);
    if (student.phoneNo) setPhoneNo(student.phoneNo);
    setPlayer1Search(`${student.fullName} (${student.rollNo})`);
    setShowPlayer1Dropdown(false);
  };

  const handleSelectTeammateStudent = (index: number, student: Student) => {
    const updated = [...teammates];
    updated[index] = { name: student.fullName, rollNo: student.rollNo };
    setTeammates(updated);

    const updatedQ = [...teammateSearchQueries];
    updatedQ[index] = `${student.fullName} (${student.rollNo})`;
    setTeammateSearchQueries(updatedQ);

    setActiveTeammateIndex(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName || !rollNo || !branch || !phoneNo) {
      setError('Please fill in all primary fields for Player 1.');
      return;
    }

    // Validate teammates if applicable
    if (event.type !== 'solo') {
      const incomplete = teammates.some((t) => !t.name || !t.rollNo);
      if (incomplete) {
        setError('Please fill in all teammate names and roll numbers.');
        return;
      }
    }

    try {
      setLoading(true);
      
      // Construct registration details
      const registrationDetail: EventRegistrationDetail = {
        phoneNo,
        teammates: event.type !== 'solo' ? teammates : undefined
      };

      // Simulate network request and trigger the soccer loader
      await new Promise((resolve) => setTimeout(resolve, 1200));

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
          player1: {
            fullName,
            rollNo,
            branch,
            phoneNo,
            email: user.email
          },
          teammates: event.type !== 'solo' ? teammates : [],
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

  // Filter registered students for Player 1 search dropdown (matches Name, Roll No, Branch, Email)
  const filteredPlayer1Students = registeredStudents.filter((s) => {
    if (!player1Search.trim()) return true;
    const q = player1Search.trim().toLowerCase();
    return (
      s.fullName.toLowerCase().includes(q) ||
      s.rollNo.toLowerCase().includes(q) ||
      s.branch.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q)
    );
  });

  return (
    <>
      {loading && <SoccerLoader message={`Registering team for ${event.title}...`} />}

      <div className="fixed inset-0 z-40 flex items-center justify-center p-4 overflow-y-auto bg-black/85 backdrop-blur-md">
        
        {/* IF BILL RECEIPT IS GENERATED AFTER REGISTRATION */}
        {showBillReceipt && receiptData ? (
          <div className="w-full max-w-[440px] bg-[#0c0d12] border-2 border-brand-gold/60 rounded-3xl p-6 relative flex flex-col justify-between max-h-[92vh] overflow-y-auto no-scrollbar shadow-[0_0_50px_rgba(233,156,5,0.25)] animate-slideUp">
            
            {/* Header Stamp */}
            <div className="text-center space-y-2 pb-4 border-b border-zinc-800">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 rounded-full text-[10px] font-black uppercase tracking-widest">
                <ShieldCheckIcon className="w-4 h-4" />
                <span>REGISTRATION CONFIRMED & PAID</span>
              </div>
              <h2 className="text-2xl font-black text-white tracking-tight uppercase">
                OFFICIAL EVENT RECEIPT
              </h2>
              <p className="text-[10px] text-zinc-400 font-mono tracking-wider">
                PASS ID: <span className="text-brand-gold font-bold">{receiptData.receiptId}</span>
              </p>
            </div>

            {/* Event Summary Box */}
            <div className="my-4 bg-zinc-950 p-4 border border-zinc-800/80 rounded-2xl space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-extrabold text-white">{receiptData.eventTitle}</h3>
                  <p className="text-xs text-zinc-400 font-medium">
                    {receiptData.venue} • {receiptData.time}
                  </p>
                  <p className="text-[10px] text-zinc-500 font-bold uppercase mt-0.5">
                    {receiptData.date}
                  </p>
                </div>
                <span className="bg-brand-gold text-black text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-md">
                  {receiptData.eventType} Event
                </span>
              </div>

              {/* Price / Fee breakdown */}
              <div className="pt-2 border-t border-zinc-900 flex justify-between items-center text-xs">
                <span className="text-zinc-400 font-bold">Registration Entry Fee</span>
                <span className="text-lg font-black text-brand-gold">₹{receiptData.price}</span>
              </div>
            </div>

            {/* Participant Breakdown */}
            <div className="space-y-3 bg-zinc-950/60 p-4 border border-zinc-900 rounded-2xl text-xs">
              <div>
                <span className="text-[9px] text-brand-gold font-black uppercase tracking-wider block mb-1">
                  ⚽ Player 1 (Team Leader)
                </span>
                <div className="flex justify-between text-white font-bold">
                  <span>{receiptData.player1.fullName}</span>
                  <span className="font-mono text-zinc-300 uppercase">{receiptData.player1.rollNo}</span>
                </div>
                <div className="text-[10px] text-zinc-400">
                  Branch: {receiptData.player1.branch} • Phone: {receiptData.player1.phoneNo}
                </div>
              </div>

              {/* Teammates list */}
              {receiptData.teammates && receiptData.teammates.length > 0 && (
                <div className="pt-2.5 border-t border-zinc-900/80">
                  <span className="text-[9px] text-brand-gold font-black uppercase tracking-wider block mb-1.5">
                    👥 Team Members ({receiptData.teammates.length})
                  </span>
                  <div className="space-y-1.5">
                    {receiptData.teammates.map((tm: any, idx: number) => (
                      <div key={idx} className="flex justify-between text-zinc-200 text-[11px] font-medium bg-black/40 px-2.5 py-1 rounded-lg border border-zinc-900">
                        <span>Player {idx + 2}: <strong className="text-white">{tm.name}</strong></span>
                        <span className="font-mono text-zinc-400 uppercase">{tm.rollNo}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Verification Barcode Mock */}
            <div className="my-4 p-3 bg-white rounded-xl text-center space-y-1 select-none shadow-inner">
              <div className="h-10 w-full flex items-center justify-center gap-1 overflow-hidden opacity-90">
                {/* Barcode lines graphic */}
                {Array.from({ length: 38 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-full bg-black"
                    style={{ width: `${(i % 3 === 0 ? 3 : (i % 2 === 0 ? 2 : 1))}px` }}
                  />
                ))}
              </div>
              <p className="text-[9px] font-mono font-bold text-black tracking-widest uppercase">
                {receiptData.receiptId} • VERIFIED FESTIVAL PASS
              </p>
            </div>

            {/* Footer timestamp & Actions */}
            <div className="space-y-3">
              <div className="text-center text-[10px] text-zinc-500 font-medium">
                Issued on {receiptData.timestamp}
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex-1 py-3 bg-zinc-900 hover:bg-zinc-800 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl border border-zinc-800 transition-colors"
                >
                  🖨️ Print / Download
                </button>
                <button
                  type="button"
                  onClick={handleFinishRegistration}
                  className="flex-1 py-3 bg-brand-gold hover:bg-brand-gold-dark text-black font-black text-xs uppercase tracking-wider rounded-xl shadow-md transition-all active:scale-[0.98]"
                >
                  Done
                </button>
              </div>
            </div>

          </div>
        ) : (
          /* REGISTRATION FORM MODAL */
          <div className="w-full max-w-[420px] bg-black border border-zinc-900 rounded-3xl p-6 relative flex flex-col justify-between max-h-[90vh] overflow-y-auto no-scrollbar shadow-2xl">
            
            {/* Header Close Button */}
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-[26px] font-black text-white uppercase tracking-tight">
                Register
              </h2>
              <button
                onClick={onClose}
                className="text-zinc-500 hover:text-white p-1 hover:bg-zinc-900 rounded-lg transition-colors"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>

            {/* Event Details Card */}
            <div className="bg-[#EAEAEA] text-black rounded-2xl p-5 mb-6 space-y-2 border border-zinc-300">
              <h3 className="text-xl font-extrabold tracking-tight">{event.title}</h3>
              <div className="text-xs space-y-1 font-semibold opacity-90">
                <p>Venue:- <span className="font-extrabold">{event.venue}</span></p>
                <p>Time :- <span className="font-extrabold">{event.time}</span></p>
                <p>Slots :- <span className="font-extrabold">{event.registeredCount}/{event.maxParticipants}</span></p>
                <p>Entry Fee :- <span className="font-black text-amber-900">₹{event.price || 150}</span></p>
              </div>
              
              {/* Event Size Badge */}
              <div className="pt-2">
                <span className="bg-brand-gold text-black text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-md">
                  {event.type === 'solo' && 'Solo Event'}
                  {event.type === 'duo' && 'Duo Event'}
                  {event.type === 'team' && 'Team Event'}
                </span>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-4 py-2 px-3 bg-red-950/40 border border-red-900/50 rounded-xl text-red-400 text-xs text-center font-semibold">
                {error}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-6 flex-1">
              
              {/* Section Header for Player 1 */}
              <div className="pb-2 border-b border-zinc-900 flex justify-between items-center">
                <h4 className="text-xs font-black uppercase tracking-wider text-brand-gold flex items-center gap-1.5">
                  <span>⚽ Player 1 (Team Leader / Captain)</span>
                </h4>
              </div>

              {/* SEARCH BOX FOR PLAYER 1 (Matches Roll No, Name, Branch) */}
              <div className="relative z-20">
                <label className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider block mb-1">
                  🔍 Search Registered Roll No / Name for Player 1
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={player1Search}
                    onChange={(e) => {
                      setPlayer1Search(e.target.value);
                      setShowPlayer1Dropdown(true);
                    }}
                    onFocus={() => setShowPlayer1Dropdown(true)}
                    placeholder="Enter registered roll no (e.g. CS202612) or name..."
                    className="w-full bg-[#121318] border border-zinc-800 focus:border-brand-gold rounded-xl px-3 py-2 outline-none text-white text-xs transition-all pr-8"
                  />
                  {player1Search && (
                    <button
                      type="button"
                      onClick={() => {
                        setPlayer1Search('');
                        setShowPlayer1Dropdown(true);
                      }}
                      className="absolute right-2.5 top-2 text-zinc-500 hover:text-white text-xs"
                    >
                      ✕
                    </button>
                  )}
                </div>

                {/* Player 1 Dropdown List */}
                {showPlayer1Dropdown && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-[#121318] border border-zinc-800 rounded-xl max-h-48 overflow-y-auto z-30 shadow-2xl divide-y divide-zinc-800/60">
                    {filteredPlayer1Students.length > 0 ? (
                      filteredPlayer1Students.map((student) => (
                        <button
                          key={student.rollNo}
                          type="button"
                          onClick={() => handleSelectPlayer1Student(student)}
                          className="w-full text-left p-2.5 hover:bg-zinc-900 transition-colors flex justify-between items-center"
                        >
                          <div>
                            <div className="text-xs font-bold text-white">{student.fullName}</div>
                            <div className="text-[10px] text-zinc-400">{student.branch} • {student.email}</div>
                          </div>
                          <span className="text-[10px] font-mono font-bold text-brand-gold uppercase bg-black/40 px-2 py-0.5 rounded border border-zinc-800">
                            {student.rollNo}
                          </span>
                        </button>
                      ))
                    ) : (
                      <div className="p-3 text-center text-xs text-zinc-500">
                        No registered student found with this roll no / name
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => setShowPlayer1Dropdown(false)}
                      className="w-full py-1 text-[10px] text-center text-zinc-500 hover:text-white bg-black/50"
                    >
                      Close Dropdown
                    </button>
                  </div>
                )}
              </div>

              {/* Primary Details Inputs for Player 1 */}
              <div className="grid grid-cols-1 gap-4 bg-zinc-950/60 p-3.5 border border-zinc-900/80 rounded-2xl">
                <div className="relative">
                  <label className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider block mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-transparent border-b border-zinc-800 focus:border-brand-gold py-1 outline-none text-white text-sm transition-colors"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="relative">
                    <label className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider block mb-1">
                      Roll no.
                    </label>
                    <input
                      type="text"
                      value={rollNo}
                      onChange={(e) => setRollNo(e.target.value)}
                      className="w-full bg-transparent border-b border-zinc-800 focus:border-brand-gold py-1 outline-none text-white text-sm uppercase transition-colors"
                    />
                  </div>

                  <div className="relative">
                    <label className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider block mb-1">
                      Branch
                    </label>
                    <input
                      type="text"
                      value={branch}
                      onChange={(e) => setBranch(e.target.value)}
                      className="w-full bg-transparent border-b border-zinc-800 focus:border-brand-gold py-1 outline-none text-white text-sm transition-colors"
                    />
                  </div>
                </div>

                <div className="relative">
                  <label className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider block mb-1">
                    Phone no.
                  </label>
                  <input
                    type="tel"
                    value={phoneNo}
                    onChange={(e) => setPhoneNo(e.target.value)}
                    placeholder="e.g. +91 9876543210"
                    className="w-full bg-transparent border-b border-zinc-800 focus:border-brand-gold py-1 outline-none text-white text-sm transition-colors"
                  />
                </div>
              </div>

              {/* Teammates Section if duo/team */}
              {event.type !== 'solo' && (
                <div className="pt-4 border-t border-zinc-900 mt-4 space-y-4">
                  <div className="flex justify-between items-center">
                    <h4 className="text-xs font-black uppercase tracking-wider text-brand-gold">
                      👥 Team Members ({teammates.length})
                    </h4>
                    {event.type === 'team' && (
                      <button
                        type="button"
                        onClick={handleAddTeammate}
                        className="text-[10px] font-extrabold uppercase bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white px-2.5 py-1 rounded-md transition-colors"
                      >
                        + Add Member
                      </button>
                    )}
                  </div>

                  <div className="space-y-5">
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
                        <div key={index} className="space-y-3 p-3 bg-zinc-950/80 border border-zinc-900 rounded-2xl relative group">
                          
                          {/* Member Title Header */}
                          <div className="flex justify-between items-center text-[11px] font-bold text-zinc-400 border-b border-zinc-900/60 pb-1.5">
                            <span>Player {index + 2} (Teammate)</span>
                            {event.type === 'team' && teammates.length > 2 && (
                              <button
                                type="button"
                                onClick={() => handleRemoveTeammate(index)}
                                className="text-red-400 hover:text-red-300 text-[10px] uppercase font-extrabold transition-colors"
                              >
                                Remove
                              </button>
                            )}
                          </div>

                          {/* SEARCH BOX FOR TEAMMATE (Matches Roll No, Name) */}
                          <div className="relative z-10">
                            <label className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider block mb-1">
                              🔍 Search Registered Roll No / Name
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
                              placeholder="Enter roll no or teammate name..."
                              className="w-full bg-[#121318] border border-zinc-800 focus:border-brand-gold rounded-xl px-3 py-1.5 outline-none text-white text-xs transition-all"
                            />

                            {/* Teammate Search Dropdown */}
                            {activeTeammateIndex === index && (
                              <div className="absolute top-full left-0 right-0 mt-1 bg-[#121318] border border-zinc-800 rounded-xl max-h-40 overflow-y-auto z-30 shadow-2xl divide-y divide-zinc-800/60">
                                {filteredTeammateStudents.length > 0 ? (
                                  filteredTeammateStudents.map((student) => (
                                    <button
                                      key={student.rollNo}
                                      type="button"
                                      onClick={() => handleSelectTeammateStudent(index, student)}
                                      className="w-full text-left p-2 hover:bg-zinc-900 transition-colors flex justify-between items-center text-xs"
                                    >
                                      <div>
                                        <div className="font-bold text-white">{student.fullName}</div>
                                        <div className="text-[9px] text-zinc-400">{student.branch}</div>
                                      </div>
                                      <span className="text-[9px] font-mono font-bold text-brand-gold uppercase bg-black/40 px-1.5 py-0.5 rounded border border-zinc-800">
                                        {student.rollNo}
                                      </span>
                                    </button>
                                  ))
                                ) : (
                                  <div className="p-2 text-center text-[10px] text-zinc-500">
                                    No registered student found
                                  </div>
                                )}
                                <button
                                  type="button"
                                  onClick={() => setActiveTeammateIndex(null)}
                                  className="w-full py-1 text-[9px] text-center text-zinc-500 hover:text-white bg-black/50"
                                >
                                  Close Dropdown
                                </button>
                              </div>
                            )}
                          </div>

                          {/* Teammate Name & Roll No Inputs */}
                          <div className="grid grid-cols-2 gap-3 pt-1">
                            <div className="relative">
                              <label className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider block mb-0.5">
                                Member Name
                              </label>
                              <input
                                type="text"
                                value={tm.name}
                                onChange={(e) => handleTeammateChange(index, 'name', e.target.value)}
                                placeholder="Teammate Name"
                                className="w-full bg-transparent border-b border-zinc-800 focus:border-brand-gold py-0.5 outline-none text-white text-xs transition-colors"
                              />
                            </div>

                            <div className="relative">
                              <label className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider block mb-0.5">
                                Roll no.
                              </label>
                              <input
                                type="text"
                                value={tm.rollNo}
                                onChange={(e) => handleTeammateChange(index, 'rollNo', e.target.value)}
                                placeholder="Roll No"
                                className="w-full bg-transparent border-b border-zinc-800 focus:border-brand-gold py-0.5 outline-none text-white text-xs uppercase transition-colors"
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full py-3.5 bg-brand-gold hover:bg-brand-gold-dark text-black font-extrabold text-[15px] tracking-wider rounded-full shadow-[0_4px_12px_rgba(233,156,5,0.2)] transition-all duration-200 mt-8 active:scale-[0.98]"
              >
                Register & Generate Bill (₹{event.price || 150})
              </button>
            </form>
          </div>
        )}

      </div>
    </>
  );
}
