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
  const [price, setPrice] = useState<number>(150);
  const [description, setDescription] = useState('');
  const [rules, setRules] = useState('');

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
      setPrice(eventToEdit.price ?? 150);
      setDescription(eventToEdit.description);
      setRules(eventToEdit.rules.join('\n'));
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
      setPrice(150);
      setDescription('');
      setRules('');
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
        coordinators: coordArray,
        maxParticipants: Number(maxParticipants),
        price: Number(price),
        description,
        rules: rulesArray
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
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#121318] border border-zinc-800 rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-6 relative shadow-2xl my-8">
        
        {/* Header */}
        <div className="flex justify-between items-center border-b border-zinc-800/80 pb-4">
          <div>
            <h2 className="text-xl font-black uppercase text-white tracking-tight">
              {eventToEdit ? 'Edit Event' : 'Add New Event'}
            </h2>
            <p className="text-xs text-zinc-400">
              {eventToEdit ? `Modifying "${eventToEdit.title}"` : 'Create a new sports or cultural event'}
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800"
          >
            ✕
          </button>
        </div>

        {error && (
          <div className="p-3 bg-red-950/50 border border-red-900 rounded-xl text-red-400 text-xs font-bold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          
          {/* Title */}
          <div>
            <label className="text-zinc-400 font-bold block mb-1">Event Title *</label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. 7-a-side Football Championship"
              className="w-full bg-[#07080a] border border-zinc-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-brand-gold"
              required
            />
          </div>

          {/* Row 1: Category & Day */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-zinc-400 font-bold block mb-1">Category *</label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value as 'sports' | 'cultural')}
                className="w-full bg-[#07080a] border border-zinc-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-brand-gold"
              >
                <option value="sports">Sports</option>
                <option value="cultural">Cultural</option>
              </select>
            </div>

            <div>
              <label className="text-zinc-400 font-bold block mb-1">Fest Day *</label>
              <select
                value={day}
                onChange={e => {
                  const d = Number(e.target.value);
                  setDay(d);
                  setDate(`Day ${d} - Aug ${18 + d}`);
                }}
                className="w-full bg-[#07080a] border border-zinc-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-brand-gold"
              >
                <option value={1}>Day 1 (Aug 19)</option>
                <option value={2}>Day 2 (Aug 20)</option>
                <option value={3}>Day 3 (Aug 21)</option>
              </select>
            </div>
          </div>

          {/* Row 2: Event Type, Max Participants & Price */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-zinc-400 font-bold block mb-1">Event Type *</label>
              <select
                value={type}
                onChange={e => setType(e.target.value as 'solo' | 'duo' | 'team')}
                className="w-full bg-[#07080a] border border-zinc-800 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-brand-gold"
              >
                <option value="solo">Solo Event</option>
                <option value="duo">Duo Event</option>
                <option value="team">Team Event</option>
              </select>
            </div>

            <div>
              <label className="text-zinc-400 font-bold block mb-1">Max Capacity</label>
              <input
                type="number"
                value={maxParticipants}
                onChange={e => setMaxParticipants(Number(e.target.value))}
                min={1}
                className="w-full bg-[#07080a] border border-zinc-800 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-brand-gold"
              />
            </div>

            <div>
              <label className="text-zinc-400 font-bold block mb-1">Price (₹) *</label>
              <input
                type="number"
                value={price}
                onChange={e => setPrice(Number(e.target.value))}
                min={0}
                placeholder="150"
                className="w-full bg-[#07080a] border border-zinc-800 rounded-xl px-3 py-2.5 text-brand-gold font-bold focus:outline-none focus:border-brand-gold"
                required
              />
            </div>
          </div>

          {/* Row 3: Venue & Time */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-zinc-400 font-bold block mb-1">Venue *</label>
              <input
                type="text"
                value={venue}
                onChange={e => setVenue(e.target.value)}
                placeholder="e.g. AX211 / Main Ground"
                className="w-full bg-[#07080a] border border-zinc-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-brand-gold"
                required
              />
            </div>

            <div>
              <label className="text-zinc-400 font-bold block mb-1">Time Slot *</label>
              <input
                type="text"
                value={time}
                onChange={e => setTime(e.target.value)}
                placeholder="e.g. 3:00pm to 5:00pm"
                className="w-full bg-[#07080a] border border-zinc-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-brand-gold"
                required
              />
            </div>
          </div>

          {/* Coordinators */}
          <div>
            <label className="text-zinc-400 font-bold block mb-1">Coordinators (Comma Separated)</label>
            <input
              type="text"
              value={coordinators}
              onChange={e => setCoordinators(e.target.value)}
              placeholder="e.g. Rahul Sharma (CSE), Ananya Sen (ECE)"
              className="w-full bg-[#07080a] border border-zinc-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-brand-gold"
            />
          </div>

          {/* Description */}
          <div>
            <label className="text-zinc-400 font-bold block mb-1">Description</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={2}
              placeholder="Brief summary of the event..."
              className="w-full bg-[#07080a] border border-zinc-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-brand-gold resize-none"
            />
          </div>

          {/* Rules */}
          <div>
            <label className="text-zinc-400 font-bold block mb-1">Rules (One per line)</label>
            <textarea
              value={rules}
              onChange={e => setRules(e.target.value)}
              rows={3}
              placeholder="Rule 1&#10;Rule 2&#10;Rule 3"
              className="w-full bg-[#07080a] border border-zinc-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-brand-gold resize-none"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-zinc-800/80">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white font-bold rounded-xl uppercase tracking-wider"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 bg-brand-gold hover:bg-brand-gold-dark text-black font-black rounded-xl uppercase tracking-wider shadow-lg transition-all active:scale-[0.98]"
            >
              {loading ? 'Saving...' : (eventToEdit ? 'Save Changes' : 'Create Event')}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
