'use client';

import React, { useState, useEffect } from 'react';
import { EventItem } from '../lib/mockDb';

interface AdminEventModalProps {
  isOpen: boolean;
  eventToEdit: EventItem | null; // null if adding a new event
  onClose: () => void;
  onSuccess: () => void;
}

export default function AdminEventModal({
  isOpen,
  eventToEdit,
  onClose,
  onSuccess
}: AdminEventModalProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<'sports' | 'cultural'>('sports');
  const [day, setDay] = useState<number>(1);
  const [type, setType] = useState<'solo' | 'duo' | 'team'>('solo');
  const [date, setDate] = useState('Day 1 - Aug 19');
  const [time, setTime] = useState('');
  const [venue, setVenue] = useState('');
  const [coordinators, setCoordinators] = useState('');
  const [maxParticipants, setMaxParticipants] = useState<number>(30);
  const [maxTeamSize, setMaxTeamSize] = useState<number>(5);
  const [maxSubstitutes, setMaxSubstitutes] = useState<number>(0);
  const [price, setPrice] = useState<number>(150);
  const [description, setDescription] = useState('');
  const [rules, setRules] = useState('');
  const [isLocked, setIsLocked] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (eventToEdit) {
      setTitle(eventToEdit.title);
      setCategory(eventToEdit.category);
      setDay(eventToEdit.day);
      setType(eventToEdit.type);
      setDate(eventToEdit.date);
      setTime(eventToEdit.time);
      setVenue(eventToEdit.venue);
      setCoordinators(eventToEdit.coordinators.join(', '));
      setMaxParticipants(eventToEdit.maxParticipants);
      setMaxTeamSize(eventToEdit.maxTeamSize ?? (eventToEdit.type === 'duo' ? 2 : 5));
      setMaxSubstitutes(eventToEdit.maxSubstitutes ?? 0);
      setPrice(eventToEdit.price ?? 150);
      setDescription(eventToEdit.description);
      setRules(eventToEdit.rules.join('\n'));
      setIsLocked(eventToEdit.isLocked ?? false);
    } else {
      // Reset defaults for creation
      setTitle('');
      setCategory('sports');
      setDay(1);
      setType('solo');
      setDate('Day 1 - Aug 19');
      setTime('');
      setVenue('');
      setCoordinators('');
      setMaxParticipants(30);
      setMaxTeamSize(1);
      setMaxSubstitutes(0);
      setPrice(150);
      setDescription('');
      setRules('');
      setIsLocked(false);
    }
    setError(null);
  }, [eventToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title || !venue || !time) {
      setError('Title, Venue, and Time are required fields.');
      return;
    }

    try {
      setLoading(true);
      const coordArray = coordinators
        .split(',')
        .map(c => c.trim())
        .filter(Boolean);

      const rulesArray = rules
        .split('\n')
        .map(r => r.trim())
        .filter(Boolean);

      const isEdit = !!eventToEdit;
      const endpoint = '/api/admin/events';
      const method = isEdit ? 'PUT' : 'POST';

      const payload = {
        ...(isEdit ? { id: eventToEdit.id } : {}),
        title,
        category,
        day,
        type,
        date: date || `Day ${day} - Aug ${18 + Number(day)}`,
        time,
        venue,
        coordinators: [],
        maxParticipants: Number(maxParticipants),
        maxTeamSize: type === 'solo' ? 1 : type === 'duo' ? 2 : Number(maxTeamSize),
        maxSubstitutes: category === 'sports' && type !== 'solo' ? Number(maxSubstitutes) : 0,
        price: Number(price),
        description: '',
        rules: [],
        isLocked
      };

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to save event.');
      }

      setLoading(false);
      onSuccess();
      onClose();
    } catch (err: any) {
      setLoading(false);
      setError(err.message || 'An error occurred.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#121318] border border-zinc-800 rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-6 relative shadow-2xl my-8">
        
        {/* Header */}
        <div className="flex justify-between items-center border-b border-zinc-800/80 pb-4">
          <div>
            <h2 className="text-2xl font-black uppercase text-white tracking-tight">
              {eventToEdit ? 'Edit Event' : 'Add New Event'}
            </h2>
            <p className="text-sm text-zinc-400 mt-1">
              {eventToEdit ? `Modifying "${eventToEdit.title}"` : 'Create a new sports or cultural event'}
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-2.5 rounded-full bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800 transition-colors"
          >
            ✕
          </button>
        </div>

        {error && (
          <div className="p-4 bg-red-950/50 border border-red-900 rounded-xl text-red-400 text-sm font-bold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5 text-sm sm:text-base">
          
          {/* Title */}
          <div>
            <label className="text-zinc-300 font-semibold block mb-1.5 text-sm">Event Title *</label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. 7-a-side Football Championship"
              className="w-full bg-[#07080a] border border-zinc-800 rounded-xl px-4 py-3 text-base text-white focus:outline-none focus:border-brand-gold transition-colors"
              required
            />
          </div>

          {/* Row 1: Category & Day */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-zinc-300 font-semibold block mb-1.5 text-sm">Category *</label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value as 'sports' | 'cultural')}
                className="w-full bg-[#07080a] border border-zinc-800 rounded-xl px-4 py-3 text-base text-white focus:outline-none focus:border-brand-gold transition-colors"
              >
                <option value="sports">Sports</option>
                <option value="cultural">Cultural</option>
              </select>
            </div>

            <div>
              <label className="text-zinc-300 font-semibold block mb-1.5 text-sm">Fest Day *</label>
              <select
                value={day}
                onChange={e => {
                  const d = Number(e.target.value);
                  setDay(d);
                  setDate(`Day ${d} - Aug ${18 + d}`);
                }}
                className="w-full bg-[#07080a] border border-zinc-800 rounded-xl px-4 py-3 text-base text-white focus:outline-none focus:border-brand-gold transition-colors"
              >
                <option value={1}>Day 1 (Aug 19)</option>
                <option value={2}>Day 2 (Aug 20)</option>
                <option value={3}>Day 3 (Aug 21)</option>
              </select>
            </div>
          </div>

          {/* Row 2: Event Type, Total Slots, Players Per Team & Price */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-zinc-300 font-semibold block mb-1.5 text-sm">Event Type *</label>
              <select
                value={type}
                onChange={e => {
                  const newType = e.target.value as 'solo' | 'duo' | 'team';
                  setType(newType);
                  if (newType === 'duo') setMaxTeamSize(2);
                  if (newType === 'team' && maxTeamSize <= 2) setMaxTeamSize(5);
                }}
                className="w-full bg-[#07080a] border border-zinc-800 rounded-xl px-3 py-3 text-base text-white focus:outline-none focus:border-brand-gold transition-colors"
              >
                <option value="solo">Solo Event</option>
                <option value="duo">Duo Event</option>
                <option value="team">Team Event</option>
              </select>
            </div>

            <div>
              <label className="text-zinc-300 font-semibold block mb-1.5 text-sm">
                {type === 'solo' ? 'Total Slots *' : 'Total Teams Allowed *'}
              </label>
              <input
                type="number"
                value={maxParticipants}
                onChange={e => setMaxParticipants(Number(e.target.value))}
                min={1}
                className="w-full bg-[#07080a] border border-zinc-800 rounded-xl px-3 py-3 text-base text-white focus:outline-none focus:border-brand-gold transition-colors"
                required
              />
            </div>

            <div>
              <label className="text-zinc-300 font-semibold block mb-1.5 text-sm">Price (₹) *</label>
              <input
                type="number"
                value={price}
                onChange={e => setPrice(Number(e.target.value))}
                min={0}
                placeholder="150"
                className="w-full bg-[#07080a] border border-zinc-800 rounded-xl px-3 py-3 text-base text-brand-gold font-bold focus:outline-none focus:border-brand-gold transition-colors"
                required
              />
            </div>
          </div>

          {type !== 'solo' && (
            <div className="bg-[#08090d] border border-zinc-800 rounded-xl p-3.5 space-y-3">
              <div>
                <label className="text-amber-400 font-bold block text-sm">
                  {type === 'duo' ? 'Duo Members Count (Fixed at 2)' : 'Main Players Per Team (Team Size)'}
                </label>
                <input
                  type="number"
                  value={type === 'duo' ? 2 : maxTeamSize}
                  onChange={e => setMaxTeamSize(Number(e.target.value))}
                  disabled={type === 'duo'}
                  min={2}
                  max={20}
                  className="w-full bg-[#121318] border border-zinc-700 rounded-xl px-3 py-2.5 text-base text-white focus:outline-none focus:border-brand-gold transition-colors font-mono font-bold mt-1"
                />
                <p className="text-[11px] text-zinc-400 mt-1">
                  {type === 'duo'
                    ? 'Duo events automatically require exactly 2 members per entry.'
                    : `Each registered team requires ${maxTeamSize} main playing members (1 Team Leader + ${maxTeamSize - 1} Teammates).`}
                </p>
              </div>

              {category === 'sports' && (
                <div className="border-t border-zinc-800/80 pt-2.5">
                  <label className="text-emerald-400 font-bold block text-sm">
                    Substitute Players Allowed Per Team (Sports Only)
                  </label>
                  <input
                    type="number"
                    value={maxSubstitutes}
                    onChange={e => setMaxSubstitutes(Number(e.target.value))}
                    min={0}
                    max={10}
                    className="w-full bg-[#121318] border border-zinc-700 rounded-xl px-3 py-2.5 text-base text-white focus:outline-none focus:border-brand-gold transition-colors font-mono font-bold mt-1"
                  />
                  <p className="text-[11px] text-zinc-400 mt-1">
                    Number of optional bench/substitute players a team leader can add during sports team registration (0 for none).
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Row 3: Venue & Time */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-zinc-300 font-semibold block mb-1.5 text-sm">Venue *</label>
              <input
                type="text"
                value={venue}
                onChange={e => setVenue(e.target.value)}
                placeholder="e.g. AX211 / Main Ground"
                className="w-full bg-[#07080a] border border-zinc-800 rounded-xl px-4 py-3 text-base text-white focus:outline-none focus:border-brand-gold transition-colors"
                required
              />
            </div>

            <div>
              <label className="text-zinc-300 font-semibold block mb-1.5 text-sm">Time Slot *</label>
              <input
                type="text"
                value={time}
                onChange={e => setTime(e.target.value)}
                placeholder="e.g. 3:00pm to 5:00pm"
                className="w-full bg-[#07080a] border border-zinc-800 rounded-xl px-4 py-3 text-base text-white focus:outline-none focus:border-brand-gold transition-colors"
                required
              />
            </div>
          </div>

          {/* Row 4: Event Lock Control */}
          <div className="bg-[#07080a] border border-zinc-800 rounded-2xl p-4 flex items-center justify-between">
            <div>
              <label className="text-zinc-200 font-bold text-sm flex items-center gap-2 cursor-pointer">
                <span>🔒 Lock Registrations</span>
              </label>
              <p className="text-xs text-zinc-400 mt-0.5">
                When enabled, students will not be able to register for this event.
              </p>
            </div>
            
            <input
              type="checkbox"
              checked={isLocked}
              onChange={e => setIsLocked(e.target.checked)}
              className="w-5 h-5 accent-brand-gold cursor-pointer"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-4 pt-4 border-t border-zinc-800/80">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3.5 bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white font-bold rounded-xl text-sm uppercase tracking-wider transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3.5 bg-brand-gold hover:bg-brand-gold-dark text-black font-black rounded-xl text-sm uppercase tracking-wider shadow-lg transition-all active:scale-[0.98]"
            >
              {loading ? 'Saving...' : (eventToEdit ? 'Save Changes' : 'Create Event')}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
