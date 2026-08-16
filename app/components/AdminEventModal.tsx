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
  const [club, setClub] = useState('Council');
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
  const [posterUrl, setPosterUrl] = useState('');
  const [rules, setRules] = useState('');
  const [isLocked, setIsLocked] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [whatsappLink, setWhatsappLink] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (eventToEdit) {
      setTitle(eventToEdit.title);
      setCategory(eventToEdit.category);
      setClub(eventToEdit.club || 'Council');
      setDay(eventToEdit.day);
      setType(eventToEdit.type);
      setDate(eventToEdit.date);
      setTime(eventToEdit.time);
      setVenue(eventToEdit.venue);
      setCoordinators(eventToEdit.coordinators?.join(', ') || '');
      setMaxParticipants(eventToEdit.maxParticipants);
      setMaxTeamSize(eventToEdit.maxTeamSize ?? (eventToEdit.type === 'duo' ? 2 : 5));
      setMaxSubstitutes(eventToEdit.maxSubstitutes ?? 0);
      setPrice(eventToEdit.price ?? 150);
      setWhatsappLink(eventToEdit.whatsappLink || '');
      
      // Parse description and optional posterUrl
      let rawDesc = eventToEdit.description || '';
      let extractedPoster = '';
      if (rawDesc.startsWith('[POSTER_URL:')) {
        const endIdx = rawDesc.indexOf(']');
        if (endIdx !== -1) {
          extractedPoster = rawDesc.substring(12, endIdx);
          rawDesc = rawDesc.substring(endIdx + 1).trim();
        }
      }
      setPosterUrl(extractedPoster);
      setDescription(rawDesc);
      
      setRules(eventToEdit.rules?.join('\n') || '');
      setIsLocked(eventToEdit.isLocked ?? false);
      setIsVisible(eventToEdit.isVisible ?? true);
    } else {
      // Reset defaults for creation
      setTitle('');
      setCategory('sports');
      setClub('Council');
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
      setPosterUrl('');
      setRules('');
      setWhatsappLink('');
      setIsLocked(false);
      setIsVisible(true);
    }
    setError(null);
  }, [eventToEdit, isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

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
      const isEdit = !!eventToEdit;
      const endpoint = '/api/admin/events';
      const method = isEdit ? 'PUT' : 'POST';

      const serializedDescription = posterUrl.trim() 
        ? `[POSTER_URL:${posterUrl.trim()}] ${description.trim()}` 
        : description.trim();

      const payload = {
        ...(isEdit ? { id: eventToEdit.id } : {}),
        title,
        category,
        club,
        day,
        type,
        date: date || `Day ${day} - Aug ${18 + Number(day)}`,
        time,
        venue,
        coordinators: coordinators.split(',').map(c => c.trim()).filter(Boolean),
        maxParticipants: Number(maxParticipants),
        maxTeamSize: type === 'solo' ? 1 : type === 'duo' ? 2 : Number(maxTeamSize),
        maxSubstitutes: category === 'sports' && type !== 'solo' ? Number(maxSubstitutes) : 0,
        price: Number(price),
        description: serializedDescription,
        rules: rules.split('\n').map(r => r.trim()).filter(Boolean),
        isLocked,
        isVisible,
        whatsappLink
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
    <div 
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-event-modal-title"
    >
      <div className="bg-[#101218] border border-zinc-700/80 rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-6 relative shadow-2xl my-8">
        
        {/* Header */}
        <div className="flex justify-between items-center border-b border-zinc-800/80 pb-4">
          <div>
            <h2 id="admin-event-modal-title" className="text-xl sm:text-2xl font-black uppercase text-white tracking-tight font-outfit">
              {eventToEdit ? 'Edit Fest Event' : 'Add New Fest Event'}
            </h2>
            <p className="text-xs text-zinc-400 mt-1">
              {eventToEdit ? `Modifying settings for "${eventToEdit.title}"` : 'Configure event parameters, slots, venue, and pricing'}
            </p>
          </div>

          <button
            onClick={onClose}
            aria-label="Close modal"
            className="p-2.5 rounded-full bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800 transition-all hover:scale-105 admin-focus"
          >
            ✕
          </button>
        </div>

        {error && (
          <div className="p-4 bg-rose-950/70 border border-rose-800/80 rounded-2xl text-rose-300 text-xs font-bold flex items-center gap-2" role="alert">
            <span className="text-base">⚠️</span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5 text-xs sm:text-sm">
          
          {/* Title */}
          <div>
            <label htmlFor="event-title-input" className="text-zinc-200 font-bold block mb-1.5 text-xs uppercase tracking-wider">Event Title *</label>
            <input
              id="event-title-input"
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. 7-a-side Football Championship"
              className="w-full bg-[#08090d] border border-zinc-700/80 rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-500 admin-focus"
              required
            />
          </div>

          {/* Club / Association Dropdown selector */}
          <div>
            <label htmlFor="event-club-select" className="text-zinc-200 font-bold block mb-1.5 text-xs uppercase tracking-wider">Club / Association *</label>
            <select
              id="event-club-select"
              value={club}
              onChange={e => setClub(e.target.value)}
              className="w-full bg-[#08090d] border border-zinc-700/80 rounded-xl px-4 py-3 text-sm text-white font-bold admin-focus"
            >
              <option value="Council">Council</option>
              <option value="Marathi Mandal">Marathi Mandal</option>
              <option value="Manthan">Manthan</option>
              <option value="Nrityanation">Nrityanation</option>
              <option value="Debate Club">Debate Club</option>
              <option value="Green Club">Green Club</option>
              <option value="Rhythm Club">Rhythm Club</option>
              <option value="Drama Club">Drama Club</option>
            </select>
          </div>

          {/* Row 1: Category & Day */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="event-category-select" className="text-zinc-200 font-bold block mb-1.5 text-xs uppercase tracking-wider">Category *</label>
              <select
                id="event-category-select"
                value={category}
                onChange={e => setCategory(e.target.value as 'sports' | 'cultural')}
                className="w-full bg-[#08090d] border border-zinc-700/80 rounded-xl px-4 py-3 text-sm text-white font-bold admin-focus"
              >
                <option value="sports">Sports Domain</option>
                <option value="cultural">Cultural Domain</option>
              </select>
            </div>

            <div>
              <label htmlFor="event-day-select" className="text-zinc-200 font-bold block mb-1.5 text-xs uppercase tracking-wider">Fest Day *</label>
              <select
                id="event-day-select"
                value={day}
                onChange={e => {
                  const d = Number(e.target.value);
                  setDay(d);
                  setDate(`Day ${d} - Aug ${18 + d}`);
                }}
                className="w-full bg-[#08090d] border border-zinc-700/80 rounded-xl px-4 py-3 text-sm text-white font-bold admin-focus"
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
              <label htmlFor="event-type-select" className="text-zinc-200 font-bold block mb-1.5 text-xs uppercase tracking-wider">Event Format *</label>
              <select
                id="event-type-select"
                value={type}
                onChange={e => {
                  const newType = e.target.value as 'solo' | 'duo' | 'team';
                  setType(newType);
                  if (newType === 'duo') setMaxTeamSize(2);
                  if (newType === 'team' && maxTeamSize <= 2) setMaxTeamSize(5);
                }}
                className="w-full bg-[#08090d] border border-zinc-700/80 rounded-xl px-3 py-3 text-sm text-white font-bold admin-focus"
              >
                <option value="solo">Solo Event</option>
                <option value="duo">Duo Event</option>
                <option value="team">Team Event</option>
              </select>
            </div>

            <div>
              <label htmlFor="event-max-participants-input" className="text-zinc-200 font-bold block mb-1.5 text-xs uppercase tracking-wider">
                {type === 'solo' ? 'Total Slots *' : 'Max Teams *'}
              </label>
              <input
                id="event-max-participants-input"
                type="number"
                value={maxParticipants}
                onChange={e => setMaxParticipants(Number(e.target.value))}
                min={1}
                className="w-full bg-[#08090d] border border-zinc-700/80 rounded-xl px-3 py-3 text-sm text-white font-mono font-bold admin-focus"
                required
              />
            </div>

            <div>
              <label htmlFor="event-price-input" className="text-zinc-200 font-bold block mb-1.5 text-xs uppercase tracking-wider">Fee (₹) *</label>
              <input
                id="event-price-input"
                type="number"
                value={price}
                onChange={e => setPrice(Number(e.target.value))}
                min={0}
                placeholder="150"
                className="w-full bg-[#08090d] border border-brand-gold/50 rounded-xl px-3 py-3 text-sm text-brand-gold font-mono font-black admin-focus"
                required
              />
            </div>
          </div>

          {type !== 'solo' && (
            <div className="bg-[#08090d] border border-zinc-800 rounded-2xl p-4 space-y-3">
              <div>
                <label htmlFor="event-team-size-input" className="text-amber-400 font-bold block text-xs uppercase tracking-wider">
                  {type === 'duo' ? 'Duo Members (Fixed 2)' : 'Main Players Per Team'}
                </label>
                <input
                  id="event-team-size-input"
                  type="number"
                  value={type === 'duo' ? 2 : maxTeamSize}
                  onChange={e => setMaxTeamSize(Number(e.target.value))}
                  disabled={type === 'duo'}
                  min={2}
                  max={20}
                  className="w-full bg-[#121318] border border-zinc-700 rounded-xl px-3 py-2.5 text-sm text-white admin-focus font-mono font-bold mt-1"
                />
                <p className="text-[11px] text-zinc-400 mt-1">
                  {type === 'duo'
                    ? 'Duo entries require exactly 2 students.'
                    : `Each team requires ${maxTeamSize} main roster players (1 Captain + ${maxTeamSize - 1} Teammates).`}
                </p>
              </div>

              {category === 'sports' && (
                <div className="border-t border-zinc-800/80 pt-3">
                  <label htmlFor="event-substitutes-input" className="text-emerald-400 font-bold block text-xs uppercase tracking-wider">
                    Substitute Bench Players
                  </label>
                  <input
                    id="event-substitutes-input"
                    type="number"
                    value={maxSubstitutes}
                    onChange={e => setMaxSubstitutes(Number(e.target.value))}
                    min={0}
                    max={10}
                    className="w-full bg-[#121318] border border-zinc-700 rounded-xl px-3 py-2.5 text-sm text-white admin-focus font-mono font-bold mt-1"
                  />
                  <p className="text-[11px] text-zinc-400 mt-1">
                    Number of optional substitute bench players allowed per team/duo entry.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Row 3: Venue & Time */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="event-venue-input" className="text-zinc-200 font-bold block mb-1.5 text-xs uppercase tracking-wider">Venue Location *</label>
              <input
                id="event-venue-input"
                type="text"
                value={venue}
                onChange={e => setVenue(e.target.value)}
                placeholder="e.g. AX211 / Main Ground"
                className="w-full bg-[#08090d] border border-zinc-700/80 rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-500 admin-focus"
                required
              />
            </div>

            <div>
              <label htmlFor="event-time-input" className="text-zinc-200 font-bold block mb-1.5 text-xs uppercase tracking-wider">Time Schedule *</label>
              <input
                id="event-time-input"
                type="text"
                value={time}
                onChange={e => setTime(e.target.value)}
                placeholder="e.g. 3:00pm - 5:00pm"
                className="w-full bg-[#08090d] border border-zinc-700/80 rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-500 admin-focus"
                required
              />
            </div>
          </div>

          {/* WhatsApp Group Link */}
          <div>
            <label htmlFor="event-whatsapp-input" className="text-zinc-200 font-bold block mb-1.5 text-xs uppercase tracking-wider">
              WhatsApp Group Link (Optional)
            </label>
            <input
              id="event-whatsapp-input"
              type="url"
              value={whatsappLink}
              onChange={e => setWhatsappLink(e.target.value)}
              placeholder="e.g. https://chat.whatsapp.com/..."
              className="w-full bg-[#08090d] border border-zinc-700/80 rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-500 admin-focus"
            />
            <p className="text-[11px] text-zinc-400 mt-1">
              Used to join the event group. Only visible to students once they have successfully paid.
            </p>
          </div>

          {/* Row 4: Event Lock & Visibility Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-[#08090d] border border-zinc-800 rounded-2xl p-4 flex items-center justify-between">
              <div>
                <label htmlFor="event-lock-checkbox" className="text-zinc-200 font-bold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer">
                  <span>🔒 Lock Registrations</span>
                </label>
                <p className="text-[11px] text-zinc-400 mt-0.5">
                  Stop new registrations preserving current ones.
                </p>
              </div>
              
              <input
                id="event-lock-checkbox"
                type="checkbox"
                checked={isLocked}
                onChange={e => setIsLocked(e.target.checked)}
                className="w-5 h-5 accent-brand-gold cursor-pointer rounded admin-focus"
              />
            </div>

            <div className="bg-[#08090d] border border-zinc-800 rounded-2xl p-4 flex items-center justify-between">
              <div>
                <label htmlFor="event-visibility-checkbox" className="text-zinc-200 font-bold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer">
                  <span>👁️ Visible to Students</span>
                </label>
                <p className="text-[11px] text-zinc-400 mt-0.5">
                  Make event visible on registration dashboard.
                </p>
              </div>
              
              <input
                id="event-visibility-checkbox"
                type="checkbox"
                checked={isVisible}
                onChange={e => setIsVisible(e.target.checked)}
                className="w-5 h-5 accent-brand-gold cursor-pointer rounded admin-focus"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-zinc-800/80">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3.5 bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white font-bold rounded-xl text-xs uppercase tracking-wider transition-all admin-focus"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3.5 bg-gradient-to-r from-brand-gold to-amber-500 hover:from-amber-400 hover:to-amber-500 text-black font-black rounded-xl text-xs uppercase tracking-wider shadow-lg transition-all active:scale-[0.98] admin-focus"
            >
              {loading ? 'Saving...' : (eventToEdit ? 'Save Changes' : 'Create Event')}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
