import fs from 'fs';
import path from 'path';

// Manual .env.local loader
try {
  const envContent = fs.readFileSync(path.resolve(process.cwd(), '.env.local'), 'utf-8');
  for (const line of envContent.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const idx = trimmed.indexOf('=');
    if (idx > 0) {
      const key = trimmed.slice(0, idx).trim();
      const val = trimmed.slice(idx + 1).trim();
      process.env[key] = val;
    }
  }
} catch (err) {}

if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = 'postgresql://postgres:postgres@localhost:5433/postgres';
}

function parseCSV(content: string): string[][] {
  const lines: string[][] = [];
  let row: string[] = [];
  let inQuotes = false;
  let currentValue = '';

  for (let i = 0; i < content.length; i++) {
    const char = content[i];
    const nextChar = content[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        currentValue += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      row.push(currentValue.trim());
      currentValue = '';
    } else if ((char === '\r' || char === '\n') && !inQuotes) {
      if (char === '\r' && nextChar === '\n') {
        i++;
      }
      row.push(currentValue.trim());
      if (row.length > 1 || (row.length === 1 && row[0] !== '')) {
        lines.push(row);
      }
      row = [];
      currentValue = '';
    } else {
      currentValue += char;
    }
  }
  if (currentValue || row.length > 0) {
    row.push(currentValue.trim());
    lines.push(row);
  }
  return lines;
}

async function main() {
  const logFile = path.resolve(process.cwd(), 'scripts/import-errors.log');
  fs.writeFileSync(logFile, '--- START IMPORT LOG ---\n', 'utf-8');

  function log(msg: string) {
    console.log(msg);
    fs.appendFileSync(logFile, msg + '\n', 'utf-8');
  }

  log('🏁 Starting Event Master CSV Import...');

  const csvPath = path.resolve(process.cwd(), 'Copy of ETAMAX_EVENTS_FINAL_LIST - Event Master.csv');
  if (!fs.existsSync(csvPath)) {
    log(`❌ CSV File not found at: ${csvPath}`);
    process.exit(1);
  }

  const fileContent = fs.readFileSync(csvPath, 'utf-8');
  const rows = parseCSV(fileContent);
  const events: any[] = [];

  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    if (r.length < 5) continue;

    const title = r[0];
    const club = r[1];
    const category = r[2].toLowerCase(); // 'sports' or 'cultural'
    const festDayStr = r[3];
    const format = r[4];
    const slots = r[5];
    const feeStr = r[6];
    const venue = r[7];
    const time = r[8];
    const waLink = r[9] || '';

    let day = 1;
    let dateStr = '19 Aug 2026';
    if (festDayStr.includes('Day 2')) {
      day = 2;
      dateStr = '20 Aug 2026';
    } else if (festDayStr.includes('Day 3')) {
      day = 3;
      dateStr = '21 Aug 2026';
    }

    let type = 'solo';
    if (format.toLowerCase().includes('team')) {
      type = 'team';
    } else if (format.toLowerCase().includes('pair') || format.toLowerCase().includes('duo') || format.toLowerCase().includes('double')) {
      type = 'duo';
    }

    if (title.toUpperCase().includes('SINGLES')) {
      type = 'solo';
    } else if (title.toUpperCase().includes('MIXED DOUBLES') || title.toUpperCase().includes('DUET') || title.toUpperCase().includes('PAIR')) {
      type = 'duo';
    }

    let maxTeamSize = 1;
    let maxSubstitutes = 0;

    if (type === 'duo') {
      maxTeamSize = 2;
      maxSubstitutes = 0;
    } else if (type === 'team') {
      maxTeamSize = 5;
      maxSubstitutes = 0;

      const matchBrackets = slots.match(/\((\d+)\+(\d+)\)/);
      if (matchBrackets) {
        maxTeamSize = parseInt(matchBrackets[1], 10);
        maxSubstitutes = parseInt(matchBrackets[2], 10);
      } else {
        const matchDigits = slots.match(/max\s*(\d+)/i);
        if (matchDigits) {
          maxTeamSize = parseInt(matchDigits[1], 10);
        }
      }
    }

    let price = 0;
    const cleanFee = feeStr.replace(/₹/g, '').trim();
    if (cleanFee.toLowerCase() !== 'not specified') {
      const matchNum = cleanFee.match(/^(\d+)/);
      if (matchNum) {
        price = parseInt(matchNum[1], 10);
      }
    }

    let maxParticipants = 30;
    const matchSlotsNum = slots.match(/^(\d+)/);
    if (matchSlotsNum) {
      maxParticipants = parseInt(matchSlotsNum[1], 10);
    }

    const sanitizedTitle = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const id = `${sanitizedTitle}-day${day}`;

    events.push({
      id,
      title,
      club: club || 'Council',
      category: category === 'sports' ? 'sports' : 'cultural',
      day,
      type,
      date: dateStr,
      time,
      venue,
      maxParticipants,
      maxTeamSize,
      maxSubstitutes,
      price,
      whatsappLink: waLink,
      description: `Join us for ${title} under ${club} category at FACES 2026. Register now to secure your spot!`,
      rules: [`Standard tournament/competition rules apply.`, `Decisions of the referees and organizers are final.`]
    });
  }

  log(`📋 Parsed ${events.length} events from CSV.`);

  // 2. Save to local PostgreSQL
  const { query, isPgConfigured } = await import('../app/lib/pg');
  if (isPgConfigured) {
    try {
      log('💾 Wiping existing local PostgreSQL events...');
      await query('DELETE FROM public.events');

      log('💾 Writing events to local PostgreSQL database...');
      for (const ev of events) {
        try {
          await query(
            `INSERT INTO public.events
               (id, title, category, day, type, date, time, venue, coordinators,
                max_participants, registered_count, description, rules, price,
                is_locked, is_visible, max_team_size, max_substitutes, whatsapp_link, time_slots, club)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::text[],$10,$11,$12,$13::text[],$14,$15,$16,$17,$18,$19,$20::jsonb,$21)`,
            [
              ev.id, ev.title, ev.category, ev.day, ev.type,
              ev.date, ev.time, ev.venue, [],
              ev.maxParticipants, 0, ev.description, ev.rules, ev.price,
              false, true, ev.maxTeamSize, ev.maxSubstitutes, ev.whatsappLink,
              JSON.stringify([]), ev.club
            ]
          );
        } catch (err: any) {
          log(`  ❌ Postgres Error inserting ${ev.title}: ${err.message}`);
        }
      }
      log('📊 Completed local PostgreSQL writes.');
    } catch (err: any) {
      log('❌ Local PostgreSQL general failure: ' + err.message);
    }
  } else {
    log('ℹ️ Local PostgreSQL is not configured.');
  }

  // 3. Save to Supabase Cloud
  const { supabaseAdmin, isSupabaseConfigured } = await import('../app/lib/supabase/admin');
  if (isSupabaseConfigured) {
    try {
      log('☁️ Wiping existing events on Supabase Cloud...');
      const { error: delErr } = await supabaseAdmin.from('events').delete().neq('id', 'none');
      if (delErr) {
        log('⚠️ Supabase Cloud wipe warning: ' + delErr.message);
      }

      log('☁️ Writing events to Supabase Cloud...');
      let errCount = 0;
      for (const ev of events) {
        const payload: any = {
          id: ev.id,
          title: ev.title,
          category: ev.category,
          day: ev.day,
          type: ev.type,
          date: ev.date,
          time: ev.time,
          venue: ev.venue,
          coordinators: [],
          max_participants: ev.maxParticipants,
          registered_count: 0,
          description: ev.description,
          rules: ev.rules,
          price: ev.price,
          is_locked: false,
          is_visible: true,
          max_team_size: ev.maxTeamSize,
          max_substitutes: ev.maxSubstitutes,
          whatsapp_link: ev.whatsappLink,
          club: ev.club,
          time_slots: []
        };

        const { error } = await supabaseAdmin.from('events').insert(payload);
        if (error) {
          log(`  ❌ Supabase Error inserting ${ev.title} (Code ${error.code}): ${error.message} - Details: ${error.details}`);
          errCount++;

          // Attempt fallback payloads
          if (error.code === '42703' || error.message.includes('column')) {
            log(`    Trying fallback payload without club/time_slots/whatsapp_link...`);
            const { club, time_slots, whatsapp_link, ...safePayload } = payload;
            const { error: retryError } = await supabaseAdmin.from('events').insert(safePayload);
            if (retryError) {
              log(`    ❌ Fallback also failed: ${retryError.message}`);
            } else {
              log(`    ✅ Fallback succeeded!`);
              errCount--;
            }
          }
        }
      }
      log(`📊 Completed Supabase Cloud writes with ${errCount} errors.`);
    } catch (err: any) {
      log('❌ Supabase Cloud general failure: ' + err.message);
    }
  } else {
    log('ℹ️ Supabase Cloud is not configured.');
  }

  // 4. Invalidate Redis Cache
  try {
    const { invalidateCache } = await import('../app/lib/redis');
    await invalidateCache('cache:events:all');
    log('✅ Cleared events Redis cache.');
  } catch (err: any) {
    log('⚠️ Redis cache invalidation warning: ' + err.message);
  }

  log('✨ Event Master Import Complete!');
  process.exit(0);
}

main().catch(err => {
  console.error('Fatal crash in import main:', err);
  process.exit(1);
});
