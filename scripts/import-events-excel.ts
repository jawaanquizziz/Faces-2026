/**
 * scripts/import-events-excel.ts
 *
 * CLI tool to parse ETAMAX_EVENTS_FINAL_LIST.xlsx and import all events into PostgreSQL.
 *
 * Usage:
 *   npx tsx scripts/import-events-excel.ts [path-to-excel] [--wipe] [--dry-run]
 *
 * Examples:
 *   npx tsx scripts/import-events-excel.ts
 *   npx tsx scripts/import-events-excel.ts ETAMAX_EVENTS_FINAL_LIST.xlsx --wipe
 *   npx tsx scripts/import-events-excel.ts --dry-run
 */

import * as fs from 'fs';
import * as path from 'path';
import { query, withTransaction } from '../app/lib/pg';
import { saveEventToDb, ensureEventsColumns } from '../app/lib/db/events';
import { invalidateCache } from '../app/lib/redis';
import { parseEventsFromExcel } from '../app/lib/excel/events-importer';

// Load .env manually if running outside Next.js
function loadEnv() {
  const envPaths = [
    path.resolve(process.cwd(), '.env'),
    path.resolve(process.cwd(), '.env.local'),
  ];
  for (const envPath of envPaths) {
    if (fs.existsSync(envPath)) {
      const content = fs.readFileSync(envPath, 'utf8');
      content.split('\n').forEach((line) => {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith('#')) {
          const eqIdx = trimmed.indexOf('=');
          if (eqIdx > 0) {
            const key = trimmed.substring(0, eqIdx).trim();
            let val = trimmed.substring(eqIdx + 1).trim();
            if (
              (val.startsWith('"') && val.endsWith('"')) ||
              (val.startsWith("'") && val.endsWith("'"))
            ) {
              val = val.slice(1, -1);
            }
            if (!process.env[key]) {
              process.env[key] = val;
            }
          }
        }
      });
    }
  }
}

loadEnv();

async function main() {
  const args = process.argv.slice(2);
  const isDryRun = args.includes('--dry-run');
  const isWipe = args.includes('--wipe') || args.includes('--clear');
  const fileArg = args.find((a) => !a.startsWith('--')) || 'ETAMAX_EVENTS_FINAL_LIST.xlsx';

  const fullPath = path.isAbsolute(fileArg) ? fileArg : path.resolve(process.cwd(), fileArg);

  console.log(`\n======================================================`);
  console.log(`  🎉 FACES 2026 / ETAMAX — Excel Event Importer`);
  console.log(`======================================================`);
  console.log(`📁 File Source : ${fullPath}`);
  console.log(`⚙️  Wipe Mode   : ${isWipe ? 'YES (All existing events will be replaced)' : 'NO (Upsert mode)'}`);
  console.log(`🔍 Dry Run     : ${isDryRun ? 'YES (No database changes will be saved)' : 'NO'}`);
  console.log(`------------------------------------------------------\n`);

  if (!fs.existsSync(fullPath)) {
    console.error(`❌ Error: File not found at "${fullPath}"`);
    process.exit(1);
  }

  const events = parseEventsFromExcel(fullPath);
  console.log(`✅ Successfully parsed ${events.length} events from Excel sheet.\n`);

  // Print Summary Table
  console.log(`------------------------------------------------------------------------------------------------------------------------`);
  console.log(
    `#  | ID                             | Title                                    | Day | Type | Size | Price | Venue`
  );
  console.log(`------------------------------------------------------------------------------------------------------------------------`);

  events.forEach((ev, idx) => {
    const idPad = ev.id.padEnd(30, ' ').substring(0, 30);
    const titlePad = ev.title.padEnd(40, ' ').substring(0, 40);
    const typePad = ev.type.padEnd(5, ' ');
    const sizePad = `${ev.maxTeamSize}+${ev.maxSubstitutes}`.padEnd(4, ' ');
    const pricePad = `₹${ev.price}`.padEnd(6, ' ');
    const venuePad = ev.venue.substring(0, 25);
    console.log(
      `${String(idx + 1).padStart(2, ' ')} | ${idPad} | ${titlePad} |  ${ev.day}  | ${typePad} | ${sizePad} | ${pricePad} | ${venuePad}`
    );
  });
  console.log(`------------------------------------------------------------------------------------------------------------------------\n`);

  if (isDryRun) {
    console.log(`ℹ️ [Dry Run] No changes written to database. Validation complete!`);
    process.exit(0);
  }

  try {
    await ensureEventsColumns();

    if (isWipe) {
      console.log(`⚠️  Wiping existing events from database...`);
      await withTransaction(async (client) => {
        await client.query('DELETE FROM public.event_registrations');
        await client.query('DELETE FROM public.teams');
        await client.query('DELETE FROM public.events');
      });
      console.log(`   Cleaned existing event tables.`);
    }

    console.log(`💾 Inserting / Updating ${events.length} events into PostgreSQL...`);
    let successCount = 0;
    for (const ev of events) {
      await saveEventToDb(ev);
      successCount++;
    }

    await invalidateCache('cache:events:all');
    console.log(`\n🎉 SUCCESS: ${successCount} events imported into database successfully!`);
    console.log(`   Redis cache cleared: 'cache:events:all'`);
    console.log(`   Ready to view on Admin Panel (/oauthcouncil) and Live Website (/)\n`);
    process.exit(0);
  } catch (err: any) {
    console.error(`\n❌ Database insertion failed:`, err.message || err);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}
