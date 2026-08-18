/**
 * env-guard.ts
 * Validates that all required environment variables are set at server runtime.
 * Prevents crashing during Next.js 'phase-production-build' step while strictly
 * enforcing presence in production runtime.
 */

const REQUIRED_SECRETS = ['JWT_SECRET', 'ADMIN_SECRET', 'OFFLINE_SECRET', 'FAIRS_SECRET'] as const;

function validateSecrets(): void {
  if (process.env.NEXT_PHASE === 'phase-production-build') {
    return;
  }

  const missing: string[] = [];
  for (const key of REQUIRED_SECRETS) {
    if (!process.env[key] || process.env[key] === '') {
      missing.push(key);
    }
  }

  if (missing.length > 0) {
    const errorMsg = `[env-guard] CRITICAL CONFIG SECURITY ERROR: Missing environment variables: ${missing.join(', ')}.`;
    if (process.env.NODE_ENV === 'production') {
      throw new Error(`${errorMsg} You MUST define secure custom keys in Vercel/Docker environment variables to run in production! Default fallbacks are rejected to prevent attacker token forgery.`);
    }
    console.warn(`${errorMsg} Using fallback secrets for development.`);
  }
}

// Run at module load
validateSecrets();

/**
 * Safely reads an env var, using a fallback if missing.
 */
export function requireEnv(key: string, devFallback?: string): string {
  const value = process.env[key];
  if (value && value !== '') return value;

  // STRICT SECURITY BOUNDARY: Prevent default fallback keys in production
  if (process.env.NODE_ENV === 'production' && process.env.NEXT_PHASE !== 'phase-production-build') {
    throw new Error(`CRITICAL SECURITY FAILURE: env variable '${key}' must be set in production! Default fallbacks are strictly rejected.`);
  }

  return devFallback || `fallback_${key.toLowerCase()}_secret_key_2026`;
}
