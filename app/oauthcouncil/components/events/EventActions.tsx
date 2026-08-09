'use client';

import {
  Pencil,
  Lock,
  LockOpen,
  Users,
  Download,
  Trash2,
} from 'lucide-react';
import IconButton from '../shared/IconButton';
import type { EventItem } from '../../lib/adminTypes';

interface EventActionsProps {
  event: EventItem;
  onEdit: () => void;
  onManageSlots: () => void;
  onViewParticipants: () => void;
  onExportExcel: () => void;
  onDelete: () => void;
}

/** The 5 action buttons that sit at the bottom of every event card. Each is
 *  tone-coded so admins can scan which action does what at a glance. */
export default function EventActions({
  event,
  onEdit,
  onManageSlots,
  onViewParticipants,
  onExportExcel,
  onDelete,
}: EventActionsProps) {
  return (
    <div className="grid grid-cols-5 gap-1.5">
      <IconButton
        icon={<Pencil className="h-3.5 w-3.5" />}
        label="Edit"
        onClick={onEdit}
        tone="amber"
        ariaLabel={`Edit ${event.title}`}
      />
      <IconButton
        icon={
          event.isLocked ? (
            <Lock className="h-3.5 w-3.5" />
          ) : (
            <LockOpen className="h-3.5 w-3.5" />
          )
        }
        label="Slots"
        onClick={onManageSlots}
        tone={event.isLocked ? 'rose' : 'emerald'}
        ariaLabel="Manage time slots"
      />
      <IconButton
        icon={<Users className="h-3.5 w-3.5" />}
        label="Users"
        onClick={onViewParticipants}
        tone="sky"
        ariaLabel="View registered participants"
      />
      <IconButton
        icon={<Download className="h-3.5 w-3.5" />}
        onClick={onExportExcel}
        tone="amber"
        title="Download Excel"
        ariaLabel="Download participants Excel"
      />
      <IconButton
        icon={<Trash2 className="h-3.5 w-3.5" />}
        onClick={onDelete}
        tone="rose"
        title="Delete event"
        ariaLabel={`Delete ${event.title}`}
      />
    </div>
  );
}