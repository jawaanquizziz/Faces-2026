'use client';

import { useEffect, useState } from 'react';

export default function SettingsTab() {
  const [offlinePassword, setOfflinePassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fairsPassword, setFairsPassword] = useState('');
  const [newFairsPassword, setNewFairsPassword] = useState('');
  const [showFairsPassword, setShowFairsPassword] = useState(false);
  const [enableOnlinePayment, setEnableOnlinePayment] = useState(false);
  const [preRegistrationOnly, setPreRegistrationOnly] = useState(false);
  const [enforceSameDepartment, setEnforceSameDepartment] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingFairs, setSavingFairs] = useState(false);
  const [savingPayment, setSavingPayment] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const [resPwd, resPay] = await Promise.all([
        fetch('/api/admin/settings'),
        fetch('/api/admin/settings/payment'),
      ]);

      const dataPwd = await resPwd.json();
      if (resPwd.ok) {
        if (dataPwd.offlinePassword) {
          setOfflinePassword(dataPwd.offlinePassword);
          setNewPassword(dataPwd.offlinePassword);
        }
        if (dataPwd.fairsPassword) {
          setFairsPassword(dataPwd.fairsPassword);
          setNewFairsPassword(dataPwd.fairsPassword);
        }
      }


      const dataPay = await resPay.json();
      if (resPay.ok) {
        setEnableOnlinePayment(Boolean(dataPay.enableOnlinePayment));
        setPreRegistrationOnly(Boolean(dataPay.preRegistrationOnly));
        setEnforceSameDepartment(Boolean(dataPay.enforceSameDepartment));
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Error connecting to server.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchSettings();
  }, []);

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword.trim()) {
      setMessage({ type: 'error', text: 'Password cannot be empty.' });
      return;
    }

    setSaving(true);
    setMessage(null);

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ offlinePassword: newPassword.trim() }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setOfflinePassword(data.offlinePassword);
        setMessage({ type: 'success', text: 'Offline Desk password updated successfully!' });
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to update password.' });
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Error updating password.' });
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateFairsPassword = async (e: React.FormEvent) => {

    e.preventDefault();
    if (!newFairsPassword.trim()) {
      setMessage({ type: 'error', text: 'Fairs password cannot be empty.' });
      return;
    }

    setSavingFairs(true);
    setMessage(null);

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fairsPassword: newFairsPassword.trim() }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setFairsPassword(data.fairsPassword);
        setMessage({ type: 'success', text: 'Fairs Desk password updated successfully!' });
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to update Fairs password.' });
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Error updating password.' });
    } finally {
      setSavingFairs(false);
    }
  };

  const handlePaymentToggle = async (newOnline: boolean, newPreReg: boolean, newEnforceDept: boolean) => {

    const prevOnline = enableOnlinePayment;
    const prevPreReg = preRegistrationOnly;
    const prevEnforceDept = enforceSameDepartment;

    setEnableOnlinePayment(newOnline);
    setPreRegistrationOnly(newPreReg);
    setEnforceSameDepartment(newEnforceDept);
    setSavingPayment(true);
    setMessage(null);

    try {
      const res = await fetch('/api/admin/settings/payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          enableOnlinePayment: newOnline,
          preRegistrationOnly: newPreReg,
          enforceSameDepartment: newEnforceDept,
        }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setMessage({
          type: 'success',
          text: `Settings auto-saved! Online Payments are ${newOnline ? 'ON' : 'OFF'}, Pre-Registration is ${newPreReg ? 'ACTIVE' : 'INACTIVE'}, and Same-Department Enforcement is ${newEnforceDept ? 'ENABLED' : 'DISABLED'}.`,
        });
      } else {
        setEnableOnlinePayment(prevOnline);
        setPreRegistrationOnly(prevPreReg);
        setEnforceSameDepartment(prevEnforceDept);
        setMessage({ type: 'error', text: data.error || 'Failed to update payment settings.' });
      }
    } catch (err: any) {
      setEnableOnlinePayment(prevOnline);
      setPreRegistrationOnly(prevPreReg);
      setEnforceSameDepartment(prevEnforceDept);
      setMessage({ type: 'error', text: err.message || 'Error saving payment settings.' });
    } finally {
      setSavingPayment(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
          <span className="p-2 rounded-lg bg-[#E99C05]/10 text-[#E99C05]">
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </span>
          Admin Security & Portal Settings
        </h2>
        <p className="text-sm text-zinc-400 mt-1">
          Manage system configurations, online payment activation, and portal access keys.
        </p>
      </div>

      {/* Global Alert Message */}
      {message && (
        <div
          className={`p-4 rounded-xl border flex items-center gap-3 text-xs sm:text-sm animate-fadeIn ${
            message.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
          }`}
        >
          {message.type === 'success' ? (
            <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <path d="M22 4L12 14.01l-3-3" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* CARD 1: ONLINE PAYMENT & REGISTRATION MODE */}
      <div className="rounded-2xl border border-amber-500/30 bg-[#0c0d12]/90 backdrop-blur-xl p-6 sm:p-8 space-y-6 shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.06] pb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
              <span className={`h-2 w-2 rounded-full ${enableOnlinePayment ? 'bg-emerald-400 animate-ping' : 'bg-zinc-500'}`} />
              {enableOnlinePayment 
                ? (preRegistrationOnly ? 'ONLINE PAYMENTS ON + PRE-REGISTRATION ACTIVE' : 'ONLINE PAYMENTS ENABLED (ON)') 
                : 'ONLINE PAYMENTS DISABLED (OFF - DEFAULT)'}
            </span>
            <h3 className="text-lg font-bold text-white mt-2">
              Online Payment & Registration Mode
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Configure online payment activation and registration rules.
            </p>
          </div>
        </div>

        <div className="space-y-6">
          {/* Toggle Switch: Payments */}
          <div className="flex items-center justify-between p-4 rounded-xl border border-white/10 bg-black/40">
            <div>
              <span className="text-sm font-bold text-white block">
                Enable Online Payments Mode
              </span>
              <span className="text-xs text-zinc-400 font-medium">
                {enableOnlinePayment
                  ? 'Online payment options (Razorpay) will be active for students.'
                  : 'Registrations happen directly without opening online payment modals.'}
              </span>
            </div>

            <button
              type="button"
              disabled={savingPayment}
              onClick={() => handlePaymentToggle(!enableOnlinePayment, preRegistrationOnly, enforceSameDepartment)}
              className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-205 ease-in-out focus:outline-none disabled:opacity-50 ${
                enableOnlinePayment ? 'bg-emerald-500' : 'bg-zinc-700'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                  enableOnlinePayment ? 'translate-x-7' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Toggle Switch: Pre-Registration */}
          <div className="flex items-center justify-between p-4 rounded-xl border border-white/10 bg-black/40">
            <div>
              <span className="text-sm font-bold text-white block">
                Enable Pre-Registration Only Mode (Pay Later)
              </span>
              <span className="text-xs text-zinc-400 font-medium">
                {preRegistrationOnly
                  ? 'Students register now for free. Payments are postponed to a later date.'
                  : 'Students pay immediately during or after registration (standard flow).'}
              </span>
            </div>

            <button
              type="button"
              disabled={savingPayment}
              onClick={() => handlePaymentToggle(enableOnlinePayment, !preRegistrationOnly, enforceSameDepartment)}
              className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-205 ease-in-out focus:outline-none disabled:opacity-50 ${
                preRegistrationOnly ? 'bg-emerald-500' : 'bg-zinc-700'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                  preRegistrationOnly ? 'translate-x-7' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Toggle Switch: Department Enforcement */}
          <div className="flex items-center justify-between p-4 rounded-xl border border-white/10 bg-black/40">
            <div>
              <span className="text-sm font-bold text-white block">
                Enforce Same Department for Sports Teams
              </span>
              <span className="text-xs text-zinc-400 font-medium">
                {enforceSameDepartment
                  ? 'Active: Sports team members MUST belong to the captain\'s department.'
                  : 'Disabled (Default): Students from DIFFERENT departments can freely join and play together in any team event.'}
              </span>
            </div>

            <button
              type="button"
              disabled={savingPayment}
              onClick={() => handlePaymentToggle(enableOnlinePayment, preRegistrationOnly, !enforceSameDepartment)}
              className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-205 ease-in-out focus:outline-none disabled:opacity-50 ${
                enforceSameDepartment ? 'bg-emerald-500' : 'bg-zinc-700'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                  enforceSameDepartment ? 'translate-x-7' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="pt-2 flex items-center justify-between text-xs text-zinc-400 font-medium">
            <span className="flex items-center gap-1.5 select-none">
              {savingPayment ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-[#E99C05] border-t-transparent rounded-full animate-spin grow-0 shrink-0" />
                  <span>Saving settings...</span>
                </>
              ) : (
                <>
                  <span className="text-emerald-400 font-extrabold">✓</span>
                  <span>Changes auto-saved instantly</span>
                </>
              )}
            </span>
          </div>
        </div>
      </div>

      {/* CARD 2: OFFLINE DESK PASSCODE CONFIGURATION */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#0c0d12]/80 backdrop-blur-xl p-6 sm:p-8 space-y-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.06] pb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#E99C05]/10 text-[#E99C05] border border-[#E99C05]/20">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E99C05] animate-pulse" />
              Offline Registration Desk
            </span>
            <h3 className="text-lg font-semibold text-white mt-2">
              Desk Passcode Configuration
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              This passcode protects the physical registration portal at <code className="text-[#E99C05] font-mono bg-white/[0.05] px-1.5 py-0.5 rounded">/offline</code>.
            </p>
          </div>

          <a
            href="/offline"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-zinc-300 bg-white/[0.05] hover:bg-white/[0.1] hover:text-white rounded-xl border border-white/[0.08] transition-all"
          >
            <span>Open Offline Desk</span>
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3" />
            </svg>
          </a>
        </div>

        {loading ? (
          <div className="py-8 flex items-center justify-center gap-3 text-zinc-400">
            <svg className="animate-spin h-5 w-5 text-[#E99C05]" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            <span className="text-xs font-medium">Loading current settings...</span>
          </div>
        ) : (
          <form onSubmit={handleUpdatePassword} className="space-y-6">
            <div className="space-y-2">
              <label htmlFor="offline-password-input" className="block text-xs font-semibold uppercase tracking-wider text-zinc-300">
                Offline Desk Access Passcode
              </label>

              <div className="relative">
                <input
                  id="offline-password-input"
                  type={showPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter offline desk passcode"
                  className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white placeholder-zinc-500 font-mono focus:border-[#E99C05] focus:outline-none focus:ring-1 focus:ring-[#E99C05] transition-all pr-12"
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white p-1 transition-colors"
                  title={showPassword ? 'Hide passcode' : 'Show passcode'}
                >
                  {showPassword ? (
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between text-[11px] text-zinc-400 pt-1">
                <span>Current active passcode: <strong className="font-mono text-zinc-200">{offlinePassword || 'Not Set (Default: OFFLINE2026)'}</strong></span>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={saving || !newPassword.trim()}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider text-black bg-[#E99C05] hover:bg-[#d48d04] disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-[#E99C05]/20 cursor-pointer"
              >
                {saving ? 'Updating Passcode…' : 'Update Passcode'}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* CARD 3: FAIRS (RUSH MANIA) PORTAL PASSCODE CONFIGURATION */}
      <div className="rounded-2xl border border-[#E99C05]/20 bg-[#0c0d12]/80 backdrop-blur-xl p-6 sm:p-8 space-y-6 shadow-xl">

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.06] pb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#E99C05]/10 text-[#E99C05] border border-[#E99C05]/20">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E99C05] animate-pulse" />
              Fairs (Rush Mania) Portal
            </span>
            <h3 className="text-lg font-semibold text-white mt-2">
              Rush Mania Passcode & Credentials (<code className="text-[#E99C05]">rushmania@faces</code>)
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              This passcode protects the gaming desk portal at <code className="text-[#E99C05] font-mono bg-white/[0.05] px-1.5 py-0.5 rounded">/fairs</code> for login <code className="text-amber-300 font-mono">rushmania@faces</code>.
            </p>
          </div>

          <a
            href="/fairs"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-zinc-300 bg-white/[0.05] hover:bg-white/[0.1] hover:text-white rounded-xl border border-white/[0.08] transition-all"
          >
            <span>Open Fairs Portal</span>
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3" />
            </svg>
          </a>
        </div>

        {loading ? (
          <div className="py-8 flex items-center justify-center gap-3 text-zinc-400">
            <svg className="animate-spin h-5 w-5 text-[#E99C05]" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            <span className="text-xs font-medium">Loading current settings...</span>
          </div>
        ) : (
          <form onSubmit={handleUpdateFairsPassword} className="space-y-6">
            <div className="space-y-2">
              <label htmlFor="fairs-password-input" className="block text-xs font-semibold uppercase tracking-wider text-zinc-300">
                Fairs Desk Password (for rushmania@faces)
              </label>

              <div className="relative">
                <input
                  id="fairs-password-input"
                  type={showFairsPassword ? 'text' : 'password'}
                  value={newFairsPassword}
                  onChange={(e) => setNewFairsPassword(e.target.value)}
                  placeholder="Enter fairs desk passcode"
                  className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white placeholder-zinc-500 font-mono focus:border-[#E99C05] focus:outline-none focus:ring-1 focus:ring-[#E99C05] transition-all pr-12"
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowFairsPassword(!showFairsPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white p-1 transition-colors"
                  title={showFairsPassword ? 'Hide passcode' : 'Show passcode'}
                >
                  {showFairsPassword ? (
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between text-[11px] text-zinc-400 pt-1">
                <span>Current active passcode: <strong className="font-mono text-zinc-200">{fairsPassword || 'Not Set (Default: RUSHMANIA2026)'}</strong></span>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={savingFairs || !newFairsPassword.trim()}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider text-black bg-[#E99C05] hover:bg-[#d48d04] disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-[#E99C05]/20 cursor-pointer"
              >
                {savingFairs ? 'Updating Passcode…' : 'Update Passcode'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

