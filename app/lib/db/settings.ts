/**
 * app/lib/db/settings.ts
 *
 * Domain Database Layer — System Settings & Gateway Configurations
 * Handles offline desk passcode, payment portal mode, Razorpay keys, and SMTP server settings.
 */

import { query } from '../pg';
import { getCache, setCache, invalidateCache } from '../redis';

export async function getSetting(key: string): Promise<string | null> {
  try {
    const { rows } = await query<any>(
      'SELECT value FROM public.settings WHERE key=$1 LIMIT 1',
      [key]
    );
    return rows.length > 0 ? rows[0].value : null;
  } catch (pgErr: any) {
    console.warn(`[db/settings] PostgreSQL query for key "${key}" failed, attempting Supabase fallback:`, pgErr.message);
    const { isSupabaseConfigured, supabaseAdmin } = await import('../supabase/admin');
    if (isSupabaseConfigured) {
      const { data, error } = await supabaseAdmin
        .from('settings')
        .select('value')
        .eq('key', key)
        .maybeSingle();

      if (!error && data) {
        return data.value;
      }
    }
    return null;
  }
}

export async function upsertSetting(key: string, value: string): Promise<void> {
  try {
    await query(
      `INSERT INTO public.settings (key, value, updated_at) VALUES ($1,$2,$3)
       ON CONFLICT (key) DO UPDATE SET value=$2, updated_at=$3`,
      [key, value, new Date().toISOString()]
    );
  } catch (pgErr: any) {
    console.warn(`[db/settings] PostgreSQL upsert for key "${key}" failed, attempting Supabase fallback:`, pgErr.message);
    const { isSupabaseConfigured, supabaseAdmin } = await import('../supabase/admin');
    if (isSupabaseConfigured) {
      await supabaseAdmin.from('settings').upsert({
        key,
        value,
        updated_at: new Date().toISOString(),
      });
    } else {
      throw pgErr;
    }
  }
}

export async function getOfflineDeskPasswordFromDb(): Promise<string> {
  const cacheKey = 'cache:settings:offline_password';
  const cached = await getCache<string>(cacheKey);
  if (cached && typeof cached === 'string') return cached;

  const value = await getSetting('offline_password');
  const password = value || process.env.OFFLINE_DESK_PASSWORD || 'OFFLINE2026';
  await setCache(cacheKey, password);
  return password;
}

export async function setOfflineDeskPasswordInDb(newPassword: string): Promise<void> {
  await upsertSetting('offline_password', newPassword);
  await setCache('cache:settings:offline_password', newPassword);
}

export async function getFairsPasswordFromDb(): Promise<string> {
  const cacheKey = 'cache:settings:fairs_password';
  const cached = await getCache<string>(cacheKey);
  if (cached && typeof cached === 'string') return cached;

  const value = await getSetting('fairs_password');
  const password = value || process.env.FAIRS_DESK_PASSWORD || 'RUSHMANIA2026';
  await setCache(cacheKey, password);
  return password;
}

export async function setFairsPasswordInDb(newPassword: string): Promise<void> {
  await upsertSetting('fairs_password', newPassword);
  await setCache('cache:settings:fairs_password', newPassword);
}


export async function getPaymentSettingsFromDb(): Promise<{
  enableOnlinePayment: boolean;
  preRegistrationOnly: boolean;
  enforceSameDepartment: boolean;
  razorpayKeyId: string;
  razorpayKeySecret: string;
}> {
  const cacheKey = 'cache:settings:payment_settings';
  const cached = await getCache<any>(cacheKey);
  if (cached) return cached;

  try {
    const { rows } = await query<any>('SELECT key, value FROM public.settings');
    const settingsMap = Object.fromEntries(rows.map((r: any) => [r.key, r.value]));

    const settings = {
      enableOnlinePayment: settingsMap['enable_online_payment'] === 'true',
      preRegistrationOnly: settingsMap['pre_registration_only'] === 'true',
      enforceSameDepartment: settingsMap['enforce_same_department'] === 'true',
      razorpayKeyId: settingsMap['razorpay_key_id'] || process.env.RAZORPAY_KEY_ID || '',
      razorpayKeySecret: settingsMap['razorpay_key_secret'] || process.env.RAZORPAY_KEY_SECRET || '',
    };

    await setCache(cacheKey, settings);
    return settings;
  } catch (pgErr: any) {
    console.warn('[db/settings] PostgreSQL query for payment settings failed, attempting Supabase fallback:', pgErr.message);
    const { isSupabaseConfigured, supabaseAdmin } = await import('../supabase/admin');
    if (isSupabaseConfigured) {
      const { data, error } = await supabaseAdmin.from('settings').select('key, value');
      if (!error && data) {
        const settingsMap = Object.fromEntries(data.map((r: any) => [r.key, r.value]));
        return {
          enableOnlinePayment: settingsMap['enable_online_payment'] === 'true',
          preRegistrationOnly: settingsMap['pre_registration_only'] === 'true',
          enforceSameDepartment: settingsMap['enforce_same_department'] === 'true',
          razorpayKeyId: settingsMap['razorpay_key_id'] || process.env.RAZORPAY_KEY_ID || '',
          razorpayKeySecret: settingsMap['razorpay_key_secret'] || process.env.RAZORPAY_KEY_SECRET || '',
        };
      }
    }
    return {
      enableOnlinePayment: false,
      preRegistrationOnly: false,
      enforceSameDepartment: false,
      razorpayKeyId: process.env.RAZORPAY_KEY_ID || '',
      razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET || '',
    };
  }
}

export async function savePaymentSettingsToDb(newSettings: {
  enableOnlinePayment: boolean;
  preRegistrationOnly?: boolean;
  enforceSameDepartment?: boolean;
  razorpayKeyId?: string;
  razorpayKeySecret?: string;
}): Promise<void> {
  await upsertSetting('enable_online_payment', String(newSettings.enableOnlinePayment));
  if (newSettings.preRegistrationOnly !== undefined) {
    await upsertSetting('pre_registration_only', String(newSettings.preRegistrationOnly));
  }
  if (newSettings.enforceSameDepartment !== undefined) {
    await upsertSetting('enforce_same_department', String(newSettings.enforceSameDepartment));
  }
  if (newSettings.razorpayKeyId !== undefined) {
    await upsertSetting('razorpay_key_id', newSettings.razorpayKeyId);
  }
  if (newSettings.razorpayKeySecret !== undefined) {
    await upsertSetting('razorpay_key_secret', newSettings.razorpayKeySecret);
  }
  await invalidateCache('cache:settings:payment_settings');
}

export async function getSmtpSettingsFromDb(): Promise<{
  smtpHost: string;
  smtpPort: number;
  smtpUser: string;
  smtpPass: string;
  emailFrom: string;
}> {
  const rawHost = (await getSetting('smtp_host') || '').trim();
  const rawPort = (await getSetting('smtp_port') || '').trim();
  const rawUser = (await getSetting('smtp_user') || '').trim();
  const rawPass = (await getSetting('smtp_pass') || '').trim();
  const rawFrom = (await getSetting('email_from') || '').trim();

  const smtpHost = rawHost || (process.env.SMTP_HOST || '').trim();
  const smtpPort = Number(rawPort || process.env.SMTP_PORT || 587);
  const smtpUser = rawUser || (process.env.SMTP_USER || '').trim();
  const smtpPass = rawPass || (process.env.SMTP_PASS || '').trim();

  const defaultFrom = smtpUser ? `FACES 2026 INVICTUS <${smtpUser}>` : 'FACES 2026 INVICTUS <register@facesinvictus.online>';
  const configuredFrom = rawFrom || (process.env.EMAIL_FROM || '').trim();

  return {
    smtpHost,
    smtpPort,
    smtpUser,
    smtpPass,
    emailFrom: configuredFrom || defaultFrom,
  };
}

export async function saveSmtpSettingsToDb(newSettings: {
  smtpHost?: string;
  smtpPort?: number;
  smtpUser?: string;
  smtpPass?: string;
  emailFrom?: string;
}): Promise<void> {
  if (newSettings.smtpHost !== undefined) await upsertSetting('smtp_host', newSettings.smtpHost);
  if (newSettings.smtpPort !== undefined) await upsertSetting('smtp_port', String(newSettings.smtpPort));
  if (newSettings.smtpUser !== undefined) await upsertSetting('smtp_user', newSettings.smtpUser);
  if (newSettings.smtpPass !== undefined) await upsertSetting('smtp_pass', newSettings.smtpPass);
  if (newSettings.emailFrom !== undefined) await upsertSetting('email_from', newSettings.emailFrom);
}
