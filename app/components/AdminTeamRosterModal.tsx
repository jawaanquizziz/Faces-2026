'use client';

import React, { useState, useEffect } from 'react';
import { UserSession, Teammate, EventItem } from '../lib/mockDb';

interface AdminTeamRosterModalProps {
  isOpen: boolean;
  onClose: () => void;
  event: EventItem;
  leaderUser: UserSession;
  onSuccess: () => void;
}

export default function AdminTeamRosterModal({
  isOpen,
  onClose,
  event,
  leaderUser,
  onSuccess,
}: AdminTeamRosterModalProps) {
  const detail = leaderUser.registrationDetails?.[event.id];
  const teamCode = detail?.teamCode || '';
  const teamName = event.category === 'sports' ? (leaderUser.branch || detail?.teamName || '—') : (detail?.teamName || '—');

  const mainMembers: Teammate[] = detail?.teammates || [];
  const subs: Teammate[] = detail?.substitutes || [];

  const [newName, setNewName] = useState('');
  const [newRollNo, setNewRollNo] = useState('');
  const [newBranch, setNewBranch] = useState(event.category === 'sports' ? (leaderUser.branch || '') : '');
  const [newEmail, setNewEmail] = useState('');
  const [isSubstitute, setIsSubstitute] = useState(false);

  const [studentSuggestions, setStudentSuggestions] = useState<Array<{ fullName: string; rollNo: string; branch: string; email: string }>>([]);
  const [searchTarget, setSearchTarget] = useState<'name' | 'roll' | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [enforceSameDepartment, setEnforceSameDepartment] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetch('/api/settings/payment')
        .then((res) => res.json())
        .then((data) => {
          if (data.success) {
            setEnforceSameDepartment(Boolean(data.enforceSameDepartment));
          }
        })
        .catch(() => {});
    }
  }, [isOpen]);

  const fetchStudentSuggestions = async (query: string, target: 'name' | 'roll') => {
    if (!query || query.trim().length < 2) {
      setStudentSuggestions([]);
      setSearchTarget(null);
      return;
    }
    try {
      const branchParam = (enforceSameDepartment && event.category === 'sports' && event.type !== 'duo' && leaderUser.branch) ? `&branch=${encodeURIComponent(leaderUser.branch.trim())}` : '';
      const res = await fetch(`/api/students?q=${encodeURIComponent(query.trim())}${branchParam}`);
      if (res.ok) {
        const data = await res.json();
        setStudentSuggestions(data.slice(0, 5));
        setSearchTarget(target);
      }
    } catch (e) {
      setStudentSuggestions([]);
      setSearchTarget(null);
    }
  };

  const selectStudentSuggestion = (student: { fullName: string; rollNo: string; branch: string; email: string }) => {
    setNewName(student.fullName);
    setNewRollNo(student.rollNo);
    setNewBranch(student.branch);
    setNewEmail(student.email);
    setStudentSuggestions([]);
    setSearchTarget(null);
  };

  if (!isOpen) return null;

  const handleAddPlayer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newRollNo) {
      setError('Player Name and Roll Number are required.');
      return;
    }

    if (enforceSameDepartment && event.category === 'sports' && event.type !== 'duo' && leaderUser.branch) {
      if (newBranch.trim().toUpperCase() !== leaderUser.branch.trim().toUpperCase()) {
        setError(`Department Security Restriction: This sports team belongs to ${leaderUser.branch}. Cannot add player from ${newBranch}.`);
        return;
      }
    }

    try {
      setLoading(true);
      setError(null);
      const res = await fetch('/api/admin/teams', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teamCode: teamCode || `TEAM-${leaderUser.rollNo}`,
          player: {
            name: newName.trim(),
            rollNo: newRollNo.trim().toUpperCase(),
            branch: newBranch.trim().toUpperCase(),
            email: newEmail.trim()
          },
          isSubstitute
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to add player.');
      }

      setNewName('');
      setNewRollNo('');
      setNewEmail('');
      onSuccess();
    } catch (err: any) {
      setError(err.message || 'An error occurred while adding player.');
    } finally {
      setLoading(false);
    }
  };

  const handleRemovePlayer = async (rollNo: string) => {
    if (!window.confirm(`Remove player with roll number ${rollNo} from team roster?`)) return;

    try {
      setLoading(true);
      setError(null);
      const res = await fetch('/api/admin/teams', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teamCode: teamCode || `TEAM-${leaderUser.rollNo}`,
          player: { rollNo },
          action: 'remove'
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to remove player.');
      }

      onSuccess();
    } catch (err: any) {
      setError(err.message || 'An error occurred removing player.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-2xl bg-[#0e1017] border border-zinc-700/80 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 text-white overflow-y-auto max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-start justify-between border-b border-zinc-800 pb-4">
          <div>
            <span className="text-[10px] font-black uppercase tracking-widest text-amber-400 block">
              Admin Roster Control • {event.category.toUpperCase()}
            </span>
            <h2 className="text-xl sm:text-2xl font-black uppercase text-white font-outfit">
              {teamName} {teamCode ? <span className="font-mono text-sm text-zinc-400">({teamCode})</span> : ''}
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Leader: <strong className="text-white">{leaderUser.fullName}</strong> ({leaderUser.rollNo}) • Dept: <strong className="text-amber-300">{leaderUser.branch}</strong>
            </p>
          </div>

          <button
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-xl bg-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-700 transition-colors"
          >
            ✕
          </button>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs font-bold text-rose-300">
            {error}
          </div>
        )}

        {/* Existing Roster List */}
        <div className="space-y-4">
          <h3 className="text-xs font-black uppercase tracking-wider text-zinc-300">Current Team Roster</h3>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs bg-zinc-900/60 p-3 rounded-xl border border-zinc-800">
              <div>
                <span className="badge-gold text-[10px] uppercase font-black px-2 py-0.5 rounded-md mr-2">Captain / Leader</span>
                <span className="font-bold text-white">{leaderUser.fullName}</span>
                <span className="text-zinc-400 ml-2 font-mono">({leaderUser.rollNo})</span>
              </div>
              <span className="text-xs font-bold uppercase text-amber-400">{leaderUser.branch}</span>
            </div>

            {mainMembers.map((m, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs bg-zinc-900/30 p-3 rounded-xl border border-zinc-800/60 hover:border-zinc-700">
                <div>
                  <span className="badge-emerald text-[10px] uppercase font-black px-2 py-0.5 rounded-md mr-2">Main Player</span>
                  <span className="font-bold text-white">{m.name}</span>
                  <span className="text-zinc-400 ml-2 font-mono">({m.rollNo})</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemovePlayer(m.rollNo)}
                  className="text-xs font-bold text-rose-400 hover:text-rose-300 bg-rose-500/10 border border-rose-500/20 px-2 py-1 rounded-lg transition-colors"
                >
                  Remove
                </button>
              </div>
            ))}

            {subs.map((s, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs bg-emerald-950/20 p-3 rounded-xl border border-emerald-500/30">
                <div>
                  <span className="bg-emerald-500/20 text-emerald-300 text-[10px] uppercase font-black px-2 py-0.5 rounded-md mr-2">Bench Substitute</span>
                  <span className="font-bold text-white">{s.name}</span>
                  <span className="text-zinc-400 ml-2 font-mono">({s.rollNo})</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemovePlayer(s.rollNo)}
                  className="text-xs font-bold text-rose-400 hover:text-rose-300 bg-rose-500/10 border border-rose-500/20 px-2 py-1 rounded-lg transition-colors"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Add Player Form */}
        <form onSubmit={handleAddPlayer} className="space-y-4 border-t border-zinc-800 pt-5">
          <h3 className="text-xs font-black uppercase tracking-wider text-amber-400">+ Add New Player to Team</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="relative">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-300 mb-1">
                Player Full Name *
              </label>
              <input
                type="text"
                value={newName}
                onChange={e => {
                  setNewName(e.target.value);
                  fetchStudentSuggestions(e.target.value, 'name');
                }}
                placeholder="e.g. Rahul Sharma"
                required
                className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-white focus:border-amber-400 focus:outline-none"
              />
              {searchTarget === 'name' && studentSuggestions.length > 0 && (
                <div className="absolute left-0 right-0 z-30 mt-1 bg-[#161922] border border-amber-500/40 rounded-xl p-2 shadow-2xl space-y-1">
                  <span className="text-[9px] font-black uppercase text-amber-400 font-mono px-2 block">
                    Database Match (Click to Auto-fill):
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

            <div className="relative">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-300 mb-1">
                Roll Number *
              </label>
              <input
                type="text"
                value={newRollNo}
                onChange={e => {
                  const val = e.target.value.toUpperCase();
                  setNewRollNo(val);
                  fetchStudentSuggestions(val, 'roll');
                }}
                placeholder="e.g. 21CSE045"
                required
                className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 font-mono font-bold text-amber-300 focus:border-amber-400 focus:outline-none"
              />
              {searchTarget === 'roll' && studentSuggestions.length > 0 && (
                <div className="absolute left-0 right-0 z-30 mt-1 bg-[#161922] border border-amber-500/40 rounded-xl p-2 shadow-2xl space-y-1">
                  <span className="text-[9px] font-black uppercase text-amber-400 font-mono px-2 block">
                    Database Match (Click to Auto-fill):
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
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-300 mb-1">
                Department / Branch
              </label>
              <input
                type="text"
                value={newBranch}
                onChange={e => setNewBranch(e.target.value.toUpperCase())}
                disabled={event.category === 'sports' && event.type !== 'duo'}
                className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 font-bold uppercase text-white focus:border-amber-400 focus:outline-none disabled:opacity-75"
              />
              {event.category === 'sports' && event.type !== 'duo' && (
                <span className="text-[10px] text-amber-400 mt-1 block">
                  Locked to department ({leaderUser.branch}) for sports event.
                </span>
              )}
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-300 mb-1">
                Player Role
              </label>
              <select
                value={isSubstitute ? 'sub' : 'main'}
                onChange={e => setIsSubstitute(e.target.value === 'sub')}
                className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-white font-bold focus:border-amber-400 focus:outline-none"
              >
                <option value="main">Main Roster Player</option>
                <option value="sub">Bench Substitute</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-zinc-700 bg-zinc-800 text-xs font-bold uppercase tracking-wider text-zinc-300 hover:text-white hover:bg-zinc-700 transition-colors"
            >
              Close
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 text-black text-xs font-black uppercase tracking-wider hover:from-amber-400 hover:to-amber-300 transition-colors disabled:opacity-50"
            >
              {loading ? 'Adding…' : '+ Add Player to Roster'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
