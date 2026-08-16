/**
 * scripts/cloud-backup-cron.ts
 * 
 * Non-peak hours cloud backup script.
 * Performs a full batch synchronization of local VPS data into Supabase Cloud.
 * 
 * Setup in VPS crontab (e.g., to run every night at 3:00 AM):
 *   0 3 * * * cd /opt/faces2026 && npx tsx scripts/cloud-backup-cron.ts >> /var/log/faces-backup.log 2>&1
 */

import { forceSyncLocalDbToSupabase } from '../app/lib/sync/supabase-sync';

async function main() {
  const timestamp = new Date().toISOString();
  console.log(`\n==================================================`);
  console.log(`[Off-Peak Cloud Backup] Starting sync at ${timestamp}`);
  console.log(`==================================================`);

  try {
    const result = await forceSyncLocalDbToSupabase();
    console.log(`✅ [Off-Peak Cloud Backup] Completed successfully!`);
    console.log(`   • Users/Profiles Synced : ${result.usersSynced}`);
    console.log(`   • Events Synced         : ${result.eventsSynced}`);
    console.log(`   • Teams Synced          : ${result.teamsSynced}`);
    console.log(`   • Announcements Synced  : ${result.announcementsSynced}`);
    console.log(`==================================================\n`);
    process.exit(0);
  } catch (err: any) {
    console.error(`❌ [Off-Peak Cloud Backup] Backup failed:`, err.message || err);
    process.exit(1);
  }
}

main();
