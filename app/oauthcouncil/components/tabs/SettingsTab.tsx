'use client';

import { useEffect, useState } from 'react';

export default function SettingsTab() {
  const [offlinePassword, setOfflinePassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [enableOnlinePayment, setEnableOnlinePayment] = useState(false);
  const [preRegistrationOnly, setPreRegistrationOnly] = useState(false);

  // SMTP Settings State
  const [smtpHost, setSmtpHost] = useState('smtp.hostinger.com');
  const [smtpPort, setSmtpPort] = useState(465);
  const [smtpUser, setSmtpUser] = useState('register@facesinvictus.online');
  const [smtpPass, setSmtpPass] = useState('');
  const [emailFrom, setEmailFrom] = useState('FACES 2026 INVICTUS <register@facesinvictus.online>');
  const [testEmailTarget, setTestEmailTarget] = useState('');
  const [savingSmtp, setSavingSmtp] = useState(false);
  const [testingSmtp, setTestingSmtp] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingPayment, setSavingPayment] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const [resPwd, resPay, resSmtp] = await Promise.all([
        fetch('/api/admin/settings'),
        fetch('/api/admin/settings/payment'),
        fetch('/api/admin/settings/email')
      ]);

      const dataPwd = await resPwd.json();
      if (resPwd.ok && dataPwd.offlinePassword) {
        setOfflinePassword(dataPwd.offlinePassword);
        setNewPassword(dataPwd.offlinePassword);
      }

      const dataPay = await resPay.json();
      if (resPay.ok) {
        setEnableOnlinePayment(Boolean(dataPay.enableOnlinePayment));
        setPreRegistrationOnly(Boolean(dataPay.preRegistrationOnly));
      }

      const dataSmtp = await resSmtp.json();
      if (resSmtp.ok && dataSmtp.success) {
        if (dataSmtp.smtpHost) setSmtpHost(dataSmtp.smtpHost);
        if (dataSmtp.smtpPort) setSmtpPort(dataSmtp.smtpPort);
        if (dataSmtp.smtpUser) setSmtpUser(dataSmtp.smtpUser);
        if (dataSmtp.emailFrom) setEmailFrom(dataSmtp.emailFrom);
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

  const handlePaymentToggle = async (newOnline: boolean, newPreReg: boolean) => {
    const prevOnline = enableOnlinePayment;
    const prevPreReg = preRegistrationOnly;

    setEnableOnlinePayment(newOnline);
    setPreRegistrationOnly(newPreReg);
    setSavingPayment(true);
    setMessage(null);

    try {
      const res = await fetch('/api/admin/settings/payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          enableOnlinePayment: newOnline,
          preRegistrationOnly: newPreReg,
        }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setMessage({
          type: 'success',
          text: `Payment Mode settings auto-saved! Online Payments are ${newOnline ? 'ON' : 'OFF'} and Pre-Registration Mode is ${newPreReg ? 'ACTIVE' : 'INACTIVE'}.`,
        });
      } else {
        setEnableOnlinePayment(prevOnline);
        setPreRegistrationOnly(prevPreReg);
        setMessage({ type: 'error', text: data.error || 'Failed to update payment settings.' });
      }
    } catch (err: any) {
      setEnableOnlinePayment(prevOnline);
      setPreRegistrationOnly(prevPreReg);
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
              onClick={() => handlePaymentToggle(!enableOnlinePayment, preRegistrationOnly)}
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
              onClick={() => handlePaymentToggle(enableOnlinePayment, !preRegistrationOnly)}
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

          <div className="pt-2 flex items-center justify-between text-xs text-zinc-400 font-medium">
            <span className="flex items-center gap-1.5 select-none">
              {savingPayment ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-[#E99C05] border-t-transparent rounded-full animate-spin grow-0 shrink-0" />
                  <span>Saving payment settings...</span>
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

      {/* CARD 3: SMTP MAIL SERVER CONFIGURATION & REAL-TIME TEST */}
      <div className="rounded-2xl border border-amber-500/30 bg-[#0c0d12]/90 backdrop-blur-xl p-6 sm:p-8 space-y-6 shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.06] pb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
              SMTP Credentials Delivery Engine
            </span>
            <h3 className="text-lg font-bold text-white mt-2">
              SMTP Server Settings & Live Delivery Verification
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Configure Hostinger SMTP server credentials to ensure registration login passwords reach students via email.
            </p>
          </div>
        </div>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setSavingSmtp(true);
            setMessage(null);
            try {
              const res = await fetch('/api/admin/settings/email', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  smtpHost,
                  smtpPort,
                  smtpUser,
                  smtpPass: smtpPass || undefined,
                  emailFrom
                })
              });
              const data = await res.json();
              if (res.ok && data.success) {
                setMessage({ type: 'success', text: 'SMTP Email settings saved successfully to Database!' });
              } else {
                setMessage({ type: 'error', text: data.error || 'Failed to save SMTP settings.' });
              }
            } catch (err: any) {
              setMessage({ type: 'error', text: err.message || 'Failed to save SMTP settings.' });
            } finally {
              setSavingSmtp(false);
            }
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-300 mb-1">
                SMTP Host *
              </label>
              <input
                type="text"
                value={smtpHost}
                onChange={e => setSmtpHost(e.target.value)}
                placeholder="e.g. smtp.hostinger.com"
                required
                className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 text-white font-mono focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-300 mb-1">
                SMTP Port *
              </label>
              <input
                type="number"
                value={smtpPort}
                onChange={e => setSmtpPort(Number(e.target.value))}
                placeholder="465 (SSL) or 587 (TLS)"
                required
                className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 text-white font-mono focus:border-amber-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-300 mb-1">
                SMTP User / Email *
              </label>
              <input
                type="email"
                value={smtpUser}
                onChange={e => setSmtpUser(e.target.value)}
                placeholder="e.g. register@facesinvictus.online"
                required
                className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 text-white font-mono focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-300 mb-1">
                SMTP Password *
              </label>
              <input
                type="password"
                value={smtpPass}
                onChange={e => setSmtpPass(e.target.value)}
                placeholder="Leave blank to keep existing password"
                className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 text-white font-mono focus:border-amber-400 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-300 mb-1">
              Email From Header *
            </label>
            <input
              type="text"
              value={emailFrom}
              onChange={e => setEmailFrom(e.target.value)}
              placeholder="e.g. FACES 2026 INVICTUS <register@facesinvictus.online>"
              required
              className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 text-white font-mono focus:border-amber-400 focus:outline-none"
            />
            <span className="text-[10px] text-zinc-500 mt-1 block">
              Must match SMTP user domain (`register@facesinvictus.online`) for Hostinger mail server.
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
            <button
              type="submit"
              disabled={savingSmtp}
              className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black text-xs uppercase tracking-wider transition-all disabled:opacity-50 cursor-pointer"
            >
              {savingSmtp ? 'Saving SMTP...' : 'Save SMTP Settings'}
            </button>

            <div className="flex items-center gap-2">
              <input
                type="email"
                value={testEmailTarget}
                onChange={e => setTestEmailTarget(e.target.value)}
                placeholder="Target email for test..."
                className="bg-black/60 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white font-mono placeholder-zinc-500 focus:outline-none focus:border-amber-400"
              />
              <button
                type="button"
                disabled={testingSmtp}
                onClick={async () => {
                  const target = testEmailTarget.trim() || smtpUser;
                  setTestingSmtp(true);
                  setMessage(null);
                  try {
                    const res = await fetch('/api/admin/settings/email/test', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ to: target })
                    });
                    const data = await res.json();
                    if (res.ok && data.success) {
                      setMessage({ type: 'success', text: `Test email sent successfully to ${target}! Check your inbox.` });
                    } else {
                      setMessage({ type: 'error', text: data.error || 'Test email failed.' });
                    }
                  } catch (err: any) {
                    setMessage({ type: 'error', text: err.message || 'Failed to trigger test email.' });
                  } finally {
                    setTestingSmtp(false);
                  }
                }}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase tracking-wider rounded-xl transition-all disabled:opacity-50 cursor-pointer shrink-0"
              >
                {testingSmtp ? 'Sending Test...' : 'Send Test Email'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
