'use client';

import React, { useState, useEffect } from 'react';
import { EventItem, UserSession, EventRegistrationDetail, toggleEventRegistration } from '../lib/mockDb';
import SoccerLoader from './SoccerLoader';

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
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sync form states with user session on open
  useEffect(() => {
    if (isOpen && user && event) {
      setFullName(user.fullName);
      setRollNo(user.rollNo);
      setBranch(user.branch);
      setPhoneNo(user.phoneNo || '');
      setError(null);

      // Initialize teammate fields
      if (event.type === 'duo') {
        setTeammates([{ name: '', rollNo: '' }]);
      } else if (event.type === 'team') {
        setTeammates([
          { name: '', rollNo: '' },
          { name: '', rollNo: '' }
        ]); // Default 2 extra teammates, can add more
      } else {
        setTeammates([]);
      }
    }
  }, [isOpen, user, event]);

  if (!isOpen || !event) return null;

  const handleAddTeammate = () => {
    setTeammates([...teammates, { name: '', rollNo: '' }]);
  };

  const handleRemoveTeammate = (index: number) => {
    const updated = [...teammates];
    updated.splice(index, 1);
    setTeammates(updated);
  };

  const handleTeammateChange = (index: number, field: 'name' | 'rollNo', value: string) => {
    const updated = [...teammates];
    updated[index][field] = value;
    setTeammates(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName || !rollNo || !branch || !phoneNo) {
      setError('Please fill in all primary fields.');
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
      await new Promise((resolve) => setTimeout(resolve, 1500));

      const updatedSession = toggleEventRegistration(event.id, registrationDetail);
      
      setLoading(false);
      if (updatedSession) {
        onSuccess(updatedSession);
      }
      onClose();
    } catch (err: any) {
      setLoading(false);
      setError(err.message || 'Registration failed.');
    }
  };

  return (
    <>
      {loading && <SoccerLoader message={`Registering you for ${event.title}...`} />}

      <div className="fixed inset-0 z-40 flex items-center justify-center p-4 overflow-y-auto bg-black/85 backdrop-blur-md">
        
        {/* Modal Card */}
        <div className="w-full max-w-[400px] bg-black border border-zinc-900 rounded-3xl p-6 relative flex flex-col justify-between max-h-[90vh] overflow-y-auto no-scrollbar shadow-2xl">
          
          {/* Header Close Button */}
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-[26px] font-black text-white uppercase tracking-tight">
              Register
            </h2>
            <button
              onClick={onClose}
              className="text-zinc-500 hover:text-white p-1 hover:bg-zinc-900 rounded-lg transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Event Details Card (Light Gray, Black Text wireframe style) */}
          <div className="bg-[#EAEAEA] text-black rounded-2xl p-5 mb-6 space-y-2 border border-zinc-300">
            <h3 className="text-xl font-extrabold tracking-tight">{event.title}</h3>
            <div className="text-xs space-y-1 font-semibold opacity-90">
              <p>Venue:- <span className="font-extrabold">{event.venue}</span></p>
              <p>Time :- <span className="font-extrabold">{event.time}</span></p>
              <p>Slots :- <span className="font-extrabold">{event.registeredCount}/{event.maxParticipants}</span></p>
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
            
            {/* Primary Details (Grid layout on larger screens, stacked on mobile) */}
            <div className="grid grid-cols-1 gap-5">
              <div className="relative">
                <label className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider block mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-transparent border-b border-zinc-850 focus:border-brand-gold py-1 outline-none text-white text-sm transition-colors"
                />
              </div>

              <div className="relative">
                <label className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider block mb-1">
                  Roll no.
                </label>
                <input
                  type="text"
                  value={rollNo}
                  onChange={(e) => setRollNo(e.target.value)}
                  className="w-full bg-transparent border-b border-zinc-850 focus:border-brand-gold py-1 outline-none text-white text-sm uppercase transition-colors"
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
                  className="w-full bg-transparent border-b border-zinc-850 focus:border-brand-gold py-1 outline-none text-white text-sm transition-colors"
                />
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
                  className="w-full bg-transparent border-b border-zinc-850 focus:border-brand-gold py-1 outline-none text-white text-sm transition-colors"
                />
              </div>
            </div>

            {/* Teammates Section if duo/team */}
            {event.type !== 'solo' && (
              <div className="pt-4 border-t border-zinc-900 mt-4 space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="text-sm font-semibold text-brand-gold italic tracking-wide">
                    team member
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
                  {teammates.map((tm, index) => (
                    <div key={index} className="space-y-4 p-3 bg-zinc-950/60 border border-zinc-900/60 rounded-xl relative group">
                      
                      {/* Remove member button for larger teams */}
                      {event.type === 'team' && teammates.length > 2 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveTeammate(index)}
                          className="absolute top-2 right-2 text-zinc-650 hover:text-red-400 text-xs transition-colors"
                        >
                          Remove
                        </button>
                      )}

                      <div className="grid grid-cols-2 gap-3.5">
                        <div className="relative">
                          <label className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider block mb-0.5">
                            Member Name
                          </label>
                          <input
                            type="text"
                            value={tm.name}
                            onChange={(e) => handleTeammateChange(index, 'name', e.target.value)}
                            placeholder="Teammate Name"
                            className="w-full bg-transparent border-b border-zinc-900 focus:border-brand-gold py-0.5 outline-none text-white text-xs transition-colors"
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
                            className="w-full bg-transparent border-b border-zinc-900 focus:border-brand-gold py-0.5 outline-none text-white text-xs uppercase transition-colors"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full py-3.5 bg-brand-gold hover:bg-brand-gold-dark text-black font-extrabold text-[15px] tracking-wider rounded-full shadow-[0_4px_12px_rgba(233,156,5,0.2)] transition-all duration-200 mt-8 active:scale-[0.98]"
            >
              Register
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
