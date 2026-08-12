'use client';

import { useState, useEffect, useRef, type FormEvent, type KeyboardEvent } from 'react';
import { Search, User, Phone, BookOpen, X, ChevronRight, Hash, QrCode, CreditCard, Sparkles } from 'lucide-react';

export interface OfflineStudentInfo {
  fullName: string;
  rollNo: string;
  branch: string;
  email: string;
  phoneNo: string;
}

export interface OfflineEventInfo {
  id: string;
  title: string;
  category: string;
  day: number;
  date: string;
  time: string;
  venue: string;
  type: 'solo' | 'duo' | 'team';
  price: number;
  paymentStatus: string;
  teamName: string | null;
  teamCode: string | null;
  teamLeader?: {
    fullName: string;
    rollNo: string;
    email?: string;
    phoneNo?: string;
  } | null;
  teammates: { name: string; rollNo: string; isLeader?: boolean }[];
}

export interface StudentSuggestion {
  fullName: string;
  rollNo: string;
  branch: string;
  email: string;
  phoneNo: string;
  registeredEventsCount: number;
}

interface StudentLookupProps {
  onResult: (student: OfflineStudentInfo, events: OfflineEventInfo[]) => void;
  onClear: () => void;
  hasResult: boolean;
}

export default function StudentLookup({ onResult, onClear, hasResult }: StudentLookupProps) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<StudentSuggestion[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus input automatically on mount & listen for `/` shortcut
  useEffect(() => {
    inputRef.current?.focus();

    const handleGlobalKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === '/' && document.activeElement !== inputRef.current) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  // Debounced live search
  useEffect(() => {
    if (!query.trim() || query.trim().length < 2) {
      setSuggestions([]);
      setSelectedIndex(-1);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/offline/student?query=${encodeURIComponent(query.trim())}`);
        const data = await res.json();
        if (res.ok) {
          if (data.user && data.events) {
            // Single exact match
            setSuggestions([]);
            onResult(data.user, data.events);
            setError(null);
          } else if (data.suggestions) {
            setSuggestions(data.suggestions);
            setSelectedIndex(-1);
            setError(null);
          }
        } else {
          setSuggestions([]);
        }
      } catch {
        // silently handle error during typing
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [query, onResult]);

  const selectStudentByRollNo = async (rollNoToFetch: string) => {
    setLoading(true);
    setError(null);
    setSuggestions([]);
    try {
      const res = await fetch(`/api/offline/student?rollNo=${encodeURIComponent(rollNoToFetch)}`);
      const data = await res.json();
      if (res.ok && data.user && data.events) {
        onResult(data.user, data.events);
        setQuery(data.user.rollNo);
      } else {
        setError(data.error || 'Failed to load student details.');
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (selectedIndex >= 0 && suggestions[selectedIndex]) {
      void selectStudentByRollNo(suggestions[selectedIndex].rollNo);
    } else if (query.trim()) {
      void selectStudentByRollNo(query.trim());
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
    } else if (e.key === 'Escape') {
      setSuggestions([]);
    }
  };

  const handleClear = () => {
    setQuery('');
    setError(null);
    setSuggestions([]);
    setSelectedIndex(-1);
    onClear();
    inputRef.current?.focus();
  };

  return (
    <div className="relative w-full space-y-2">
      <form onSubmit={handleFormSubmit} className="flex gap-2">
        <div className="relative flex-1">
          <div className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-2 text-amber-500">
            <QrCode className="h-5 w-5 animate-pulse" />
          </div>

          <input
            ref={inputRef}
            id="student-search-input"
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (error) setError(null);
            }}
            onKeyDown={handleKeyDown}
            placeholder="SCAN ID OR TYPE ROLL NO / NAME / PHONE... (Press [/] to focus)"
            autoComplete="off"
            spellCheck={false}
            className="w-full rounded-2xl border-2 border-amber-500/30 bg-[#08090f] py-4 pl-12 pr-12 font-mono text-sm uppercase text-white placeholder-zinc-500 transition-all focus:border-[#E99C05] focus:bg-black focus:outline-none focus:ring-4 focus:ring-[#E99C05]/20 shadow-[0_0_25px_rgba(233,156,5,0.15)]"
          />

          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
            {query ? (
              <button
                type="button"
                onClick={handleClear}
                className="rounded-full p-1 text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
                title="Clear input"
              >
                <X className="h-4 w-4" />
              </button>
            ) : (
              <span className="hidden sm:inline-block font-mono text-[10px] bg-white/10 text-zinc-400 px-2 py-0.5 rounded border border-white/10">
                [/] SEARCH
              </span>
            )}
          </div>
        </div>

        {hasResult && (
          <button
            type="button"
            onClick={handleClear}
            className="flex items-center gap-1.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-4 text-xs font-bold text-rose-300 transition-all hover:bg-rose-500/20 shadow-md"
          >
            <X className="h-4 w-4" />
            <span className="hidden sm:inline">Clear Scanner</span>
          </button>
        )}

        <button
          type="submit"
          disabled={loading || !query.trim()}
          className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#E99C05] via-amber-500 to-amber-600 px-7 py-4 text-xs font-black uppercase tracking-widest text-black shadow-[0_6px_25px_-6px_rgba(233,156,5,0.6)] transition-all hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 shrink-0"
        >
          {loading ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-black/30 border-t-black" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
          <span>{loading ? 'LOOKING UP…' : 'POS SEARCH'}</span>
        </button>
      </form>

      {/* Live Suggestions Dropdown formatted like ID Passes */}
      {suggestions.length > 0 && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-amber-500/30 bg-[#0c0d14] shadow-2xl backdrop-blur-2xl animate-fadeIn max-h-84 overflow-y-auto divide-y divide-white/[0.06]">
          <div className="px-4 py-2.5 text-[10px] font-black uppercase tracking-widest text-amber-400 bg-amber-500/10 flex items-center justify-between">
            <span>POS MULTI-MATCH PASSCARDS ({suggestions.length})</span>
            <span className="text-zinc-500 font-normal">Use ↑ ↓ arrows to navigate, Enter to load</span>
          </div>
          {suggestions.map((s, idx) => (
            <div
              key={s.rollNo + idx}
              onClick={() => void selectStudentByRollNo(s.rollNo)}
              className={`flex items-center justify-between p-4 text-xs cursor-pointer transition-all ${
                selectedIndex === idx
                  ? 'bg-gradient-to-r from-amber-500/20 to-transparent text-white border-l-4 border-[#E99C05] pl-5'
                  : 'hover:bg-white/[0.06] text-zinc-300'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-[#E99C05] border border-amber-500/30 font-bold shrink-0 shadow-md">
                  <CreditCard className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-extrabold text-white text-sm flex items-center gap-2">
                    <span>{s.fullName}</span>
                    <span className="font-mono text-xs bg-amber-500/20 px-2 py-0.5 rounded text-amber-300 border border-amber-500/30 font-bold">
                      {s.rollNo}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-zinc-400 mt-1 font-mono">
                    <span className="text-zinc-300 font-sans">{s.branch}</span>
                    {s.phoneNo && <span>· {s.phoneNo}</span>}
                    <span className="text-amber-400 font-bold">· {s.registeredEventsCount} Registered Event(s)</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 text-[#E99C05] font-bold text-xs">
                <span>LOAD POS</span>
                <ChevronRight className="h-4 w-4 shrink-0" />
              </div>
            </div>
          ))}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-2 flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-3 text-sm text-rose-300 font-medium"
        >
          <span className="mt-0.5 text-rose-400 font-bold">✕</span>
          {error}
        </div>
      )}
    </div>
  );
}
