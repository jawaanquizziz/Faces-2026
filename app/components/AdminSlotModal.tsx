'use client';

import React, { useState, useEffect } from 'react';
import { EventItem, TimeSlot } from '../lib/mockDb';
import { ClockIcon, PlusIcon, TrashIcon, LockClosedIcon, LockOpenIcon } from './Icons';

interface AdminSlotModalProps {
  isOpen: boolean;
  event: EventItem | null;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AdminSlotModal({
  isOpen,
  event,
  onClose,
  onSuccess
}: AdminSlotModalProps) {
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [isLocked, setIsLocked] = useState<boolean>(false);
  const [newSlotName, setNewSlotName] = useState('Day 1');
  const [newSlotTime, setNewSlotTime] = useState('');
  const [newSlotCapacity, setNewSlotCapacity] = useState<number>(15);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (event) {
      setSlots(event.timeSlots || [
        {
          id: 'slot-default-1',
          slotName: 'Batch 1 (Default)',
          time: event.time || '10:00 AM - 12:00 PM',
          maxCapacity: Math.ceil(event.maxParticipants / 2) || 15,
          bookedCount: Math.min(event.registeredCount, 5)
        }
      ]);
      setIsLocked(event.isLocked ?? false);
      setError(null);
    }
  }, [event, isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !event) return null;

  const handleAddSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSlotName.trim() || !newSlotTime.trim()) {
      setError('Slot name and time range are required.');
      return;
    }

    const createdSlot: TimeSlot = {
      id: `slot-${Date.now()}`,
      slotName: newSlotName.trim(),
      time: newSlotTime.trim(),
      maxCapacity: Number(newSlotCapacity) || 15,
      bookedCount: 0
    };

    setSlots(prev => [...prev, createdSlot]);
    setNewSlotName('Day 1');
    setNewSlotTime('');
    setNewSlotCapacity(15);
    setError(null);
  };

  const handleDeleteSlot = (slotId: string) => {
    setSlots(prev => prev.filter(s => s.id !== slotId));
  };

  const handleSaveChanges = async () => {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch('/api/admin/events', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: event.id,
          timeSlots: slots,
          isLocked
        })
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to save time slots.');
      }

      setLoading(false);
      onSuccess();
      onClose();
    } catch (err: any) {
      setLoading(false);
      setError(err.message || 'An error occurred saving time slots.');
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-slot-modal-title"
    >
      <div className="bg-[#101218] border border-zinc-700/80 rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-6 relative shadow-2xl my-8">
        
        {/* Header */}
        <div className="flex justify-between items-center border-b border-zinc-800 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 id="admin-slot-modal-title" className="text-xl sm:text-2xl font-black uppercase text-white tracking-tight font-outfit">
                Manage Time Slots
              </h2>
              <span className={`px-2.5 py-0.5 rounded text-[10px] font-black uppercase ${
                event.category === 'sports' ? 'badge-emerald' : 'badge-gold'
              }`}>
                {event.category}
              </span>
            </div>
            <p className="text-xs text-zinc-300 font-medium mt-1">
              Event: <span className="text-white font-bold">{event.title}</span> ({event.date})
            </p>
          </div>

          <button
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-full bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800 transition-all hover:scale-105 admin-focus"
          >
            ✕
          </button>
        </div>

        {error && (
          <div className="p-3.5 bg-rose-950/80 border border-rose-800/80 rounded-xl text-rose-300 text-xs font-bold flex items-center gap-2" role="alert">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {/* Lock Toggle Banner */}
        <div className="bg-[#08090d] border border-zinc-800 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-zinc-200 font-bold flex items-center gap-2">
              {isLocked ? <LockClosedIcon className="w-4 h-4 text-rose-400" /> : <LockOpenIcon className="w-4 h-4 text-emerald-400" />}
              <span>Registration Status</span>
            </span>
            <p className="text-[11px] text-zinc-400 mt-0.5">
              {isLocked ? 'Registrations currently locked for this event' : 'Registrations open for students'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsLocked(!isLocked)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase transition-all admin-focus ${
              isLocked
                ? 'bg-rose-950/80 border border-rose-800 text-rose-300'
                : 'bg-emerald-950/80 border border-emerald-800 text-emerald-400'
            }`}
          >
            {isLocked ? 'Locked' : 'Open'}
          </button>
        </div>

        {/* Current Time Slots List */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase text-zinc-400 tracking-wider flex items-center justify-between">
            <span>Configured Event Time Slots ({slots.length})</span>
            <span className="text-[10px] text-zinc-500 font-normal">Max Capacity per Slot</span>
          </h3>

          {slots.length === 0 ? (
            <div className="bg-[#08090d] border border-dashed border-zinc-800 rounded-2xl p-6 text-center text-xs text-zinc-500">
              No time slots added yet. Use the form below to add a time slot.
            </div>
          ) : (
            <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
              {slots.map(slot => (
                <div 
                  key={slot.id} 
                  className="bg-[#08090d] border border-zinc-800 hover:border-zinc-700 rounded-xl p-3 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-0.5 min-w-0">
                    <span className="font-bold text-white block truncate">{slot.slotName}</span>
                    <span className="text-zinc-400 font-mono text-[11px] flex items-center gap-1">
                      <ClockIcon className="w-3 h-3 text-amber-400 shrink-0" />
                      <span>{slot.time}</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="bg-zinc-900 border border-zinc-800 text-zinc-300 px-2 py-1 rounded-md text-[11px] font-mono font-bold">
                      {slot.bookedCount || 0} / {slot.maxCapacity} Seats
                    </span>

                    <button
                      type="button"
                      onClick={() => handleDeleteSlot(slot.id)}
                      className="p-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900 border border-rose-900 text-rose-400 hover:text-white transition-all admin-focus"
                      title="Delete Slot"
                    >
                      <TrashIcon className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Add New Time Slot Form */}
        <form onSubmit={handleAddSlot} className="bg-[#08090d] border border-zinc-800 rounded-2xl p-4 space-y-3">
          <span className="text-xs font-bold uppercase text-amber-400 block tracking-wider">
            + Add New Time Slot / Batch
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
            <div>
              <label className="text-zinc-400 font-bold block mb-1">Day *</label>
              <select
                value={newSlotName}
                onChange={e => setNewSlotName(e.target.value)}
                className="w-full bg-[#121318] border border-zinc-700/80 rounded-xl px-3 py-2 text-white admin-focus font-bold"
                style={{ colorScheme: 'dark' }}
              >
                <option value="Day 1">Day 1</option>
                <option value="Day 2">Day 2</option>
                <option value="Day 3">Day 3</option>
              </select>
            </div>

            <div>
              <label className="text-zinc-400 font-bold block mb-1">Time Range *</label>
              <input
                type="text"
                value={newSlotTime}
                onChange={e => setNewSlotTime(e.target.value)}
                placeholder="e.g. 09:00 AM - 10:30 AM"
                className="w-full bg-[#121318] border border-zinc-700/80 rounded-xl px-3 py-2 text-white placeholder-zinc-500 admin-focus"
              />
            </div>

            <div>
              <label className="text-zinc-400 font-bold block mb-1">Max Capacity *</label>
              <input
                type="number"
                value={newSlotCapacity}
                onChange={e => setNewSlotCapacity(Number(e.target.value))}
                min={1}
                className="w-full bg-[#121318] border border-zinc-700/80 rounded-xl px-3 py-2 text-white font-mono font-bold admin-focus"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2 bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all border border-zinc-700 admin-focus flex items-center justify-center gap-1.5"
          >
            <PlusIcon className="w-3.5 h-3.5" />
            <span>Add Slot to List</span>
          </button>
        </form>

        {/* Modal Actions */}
        <div className="flex gap-3 pt-2 border-t border-zinc-800">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3 bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white font-bold rounded-xl text-xs uppercase tracking-wider admin-focus"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSaveChanges}
            disabled={loading}
            className="flex-1 py-3 bg-gradient-to-r from-brand-gold to-amber-500 text-black font-black rounded-xl text-xs uppercase tracking-wider shadow-lg transition-all active:scale-95 admin-focus"
          >
            {loading ? 'Saving...' : 'Save Time Slots'}
          </button>
        </div>

      </div>
    </div>
  );
}
