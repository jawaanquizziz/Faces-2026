/**
 * scripts/gen-admin-hash.ts
 * 
 * One-time utility to generate a scrypt password hash for the admin password.
 * 
 * Usage:
 *   npx tsx scripts/gen-admin-hash.ts YOUR_STRONG_PASSWORD
 * 
 * Copy the output hash and set it as ADMIN_PASSWORD_HASH in .env.local
 */

import crypto from 'crypto';

const password = process.argv[2];

if (!password) {
  console.error('Usage: npx tsx scripts/gen-admin-hash.ts <your-admin-password>');
  process.exit(1);
}

if (password.length < 8) {
  console.error('Error: Admin password must be at least 8 characters long.');
  process.exit(1);
}

const salt       = crypto.randomBytes(16).toString('hex');
const derivedKey = crypto.scryptSync(password, salt, 64);
const hash       = `${salt}:${derivedKey.toString('hex')}`;

console.log('\n✅ Admin password hash generated successfully.\n');
console.log('Add the following to your .env.local file:\n');
console.log(`ADMIN_PASSWORD_HASH=${hash}`);
console.log('\n⚠️  Keep this hash secret. Do not commit it to version control.');
