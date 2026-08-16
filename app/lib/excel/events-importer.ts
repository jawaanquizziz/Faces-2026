/**
 * app/lib/excel/events-importer.ts
 *
 * Reusable parser for ETAMAX_EVENTS_FINAL_LIST.xlsx.
 * Extracts festival events, auto-configures team/substitute constraints, fees, and categories.
 */

import * as XLSX from 'xlsx';
import { EventItem } from '../mockDb';

export function generateId(title: string): string {
  return title
    .toLowerCase()
    .replace(/×/g, 'x')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function parseDay(festDay: any): { dayNum: number; dateStr: string } {
  const str = String(festDay || '');
  const dayMatch = str.match(/Day\s*(\d+)/i);
  const dayNum = dayMatch ? parseInt(dayMatch[1], 10) : 1;
  const dateMatch = str.match(/(\d+\s+[A-Za-z]+\s+\d{4})/);
  const dateStr = dateMatch ? dateMatch[1] : `${18 + dayNum} Aug 2026`;
  return { dayNum, dateStr };
}

export function parsePrice(feeStr: any): number {
  if (!feeStr) return 0;
  const match = String(feeStr).match(/₹?\s*(\d+)/);
  return match ? parseInt(match[1], 10) : 0;
}

export function parseTypeAndTeamSize(
  eventFormat: any,
  totalSlots: any,
  feeStr: any,
  title: string
): { type: 'solo' | 'duo' | 'team'; maxTeamSize: number; maxSubstitutes: number } {
  const fmt = String(eventFormat || '').toLowerCase();
  const tLower = String(title || '').toLowerCase();
  const slotsStr = String(totalSlots || '').toLowerCase();
  const fee = String(feeStr || '').toLowerCase();

  // Duo / Pair detections
  if (
    tLower.includes('duet') ||
    tLower.includes('mixed doubles') ||
    tLower.includes('pair') ||
    tLower.includes('duo') ||
    slotsStr.includes('pairs') ||
    slotsStr.includes('2 players') ||
    fee.includes('per pair')
  ) {
    return { type: 'duo', maxTeamSize: 2, maxSubstitutes: 0 };
  }

  // Team detections
  if (fmt.includes('team') || slotsStr.includes('teams') || fee.includes('per team')) {
    const bracketMatch = slotsStr.match(/\((\d+)\s*\+\s*(\d+)\)/);
    if (bracketMatch) {
      return {
        type: 'team',
        maxTeamSize: parseInt(bracketMatch[1], 10),
        maxSubstitutes: parseInt(bracketMatch[2], 10),
      };
    }
    if (slotsStr.includes('max 4') || slotsStr.includes('min 2, max 4')) {
      return { type: 'team', maxTeamSize: 4, maxSubstitutes: 0 };
    }
    if (tLower.includes('4×100m') || tLower.includes('4x100m') || tLower.includes('4×200m') || tLower.includes('4x200m')) {
      return { type: 'team', maxTeamSize: 4, maxSubstitutes: 1 };
    }
    if (slotsStr.includes('2 teams')) {
      return { type: 'team', maxTeamSize: 7, maxSubstitutes: 2 };
    }
    return { type: 'team', maxTeamSize: 5, maxSubstitutes: 0 };
  }

  return { type: 'solo', maxTeamSize: 1, maxSubstitutes: 0 };
}

export function parseMaxParticipants(totalSlots: any): number {
  if (!totalSlots) return 30;
  const s = String(totalSlots);
  const teamMatch = s.match(/(\d+)\s*teams?/i);
  if (teamMatch) return parseInt(teamMatch[1], 10);
  const pairMatch = s.match(/(\d+)\s*pairs?/i);
  if (pairMatch) return parseInt(pairMatch[1], 10);
  const numMatch = s.match(/^(\d+)/);
  if (numMatch) return parseInt(numMatch[1], 10);
  return 30;
}

export function parseEventsFromExcel(fileBufferOrPath: string | Buffer): EventItem[] {
  const workbook = typeof fileBufferOrPath === 'string'
    ? XLSX.readFile(fileBufferOrPath)
    : XLSX.read(fileBufferOrPath, { type: 'buffer' });

  const sheetName = workbook.SheetNames.includes('Event Master')
    ? 'Event Master'
    : workbook.SheetNames[0];

  const sheet = workbook.Sheets[sheetName];
  if (!sheet) {
    throw new Error(`Sheet '${sheetName}' not found in workbook.`);
  }

  const rawData: any[] = XLSX.utils.sheet_to_json(sheet);
  if (!rawData || rawData.length === 0) {
    throw new Error(`No data rows found in sheet '${sheetName}'.`);
  }

  const seenIds = new Set<string>();

  return rawData
    .filter((row) => row['Event Title'] && String(row['Event Title']).trim() !== '')
    .map((row) => {
      const title = String(row['Event Title'] || '').trim();
      const club = String(row['Club / Association'] || 'Student Council').trim();
      let category: 'sports' | 'cultural' = 'cultural';
      const catRaw = String(row['Category'] || '').toLowerCase();
      if (catRaw.includes('sports')) category = 'sports';

      const { dayNum, dateStr } = parseDay(row['Fest Day']);
      const { type, maxTeamSize, maxSubstitutes } = parseTypeAndTeamSize(
        row['Event Format'],
        row['Total Slots'],
        row['Fee (₹)'],
        title
      );
      const maxParticipants = parseMaxParticipants(row['Total Slots']);
      const price = parsePrice(row['Fee (₹)']);
      const venue = String(row['Venue Location'] || 'FCRIT Campus').trim();
      const time = String(row['Time Schedule'] || 'TBD').trim();
      const whatsappLink = row['WhatsApp Group Link']
        ? String(row['WhatsApp Group Link']).trim()
        : '';

      let baseId = generateId(title);
      if (seenIds.has(baseId)) {
        baseId = `${baseId}-day${dayNum}`;
      }
      seenIds.add(baseId);

      const event: EventItem = {
        id: baseId,
        title,
        category,
        day: dayNum,
        type,
        date: dateStr,
        time,
        venue,
        coordinators: [],
        maxParticipants,
        registeredCount: 0,
        description: `${title} organized by ${club}.`,
        rules: [`Standard festival rules and judging criteria apply for ${title}.`],
        price,
        isLocked: false,
        isVisible: true,
        maxTeamSize,
        maxSubstitutes,
        club,
        whatsappLink,
        timeSlots: [],
      };

      return event;
    });
}
