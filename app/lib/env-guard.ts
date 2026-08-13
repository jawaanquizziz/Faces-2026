/**
 * env-guard.ts
 * Validates that all required environment variables are set at server runtime.
 * Prevents crashing during Next.js 'phase-production-build' step while strictly
 * enforcing presence in production runtime.
 */

const REQUIRED_SECRETS = ['JWT_SECRET', 'ADMIN_SECRET', 'OFFLINE_SECRET'] as const;

function validateSecrets(): void {
  // During 'next build', routes are collected statically; skip hard failure
  if (process.env.NEXT_PHASE === 'phase-production-build') {
    return;
  }

  if (process.env.NODE_ENV !== 'production') {
    // Dev: warn but don't crash
    for (const key of REQUIRED_SECRETS) {
      if (!process.env[key]) {
        console.warn(
          `[env-guard] WARNING: ${key} is not set. ` +
          `Using a dev fallback is insecure — set it in .env.local.`
        );
      }
    }
    return;
  }

  const missing: string[] = [];
  for (const key of REQUIRED_SECRETS) {
    if (!process.env[key]) missing.push(key);
  }

  if (missing.length > 0) {
    throw new Error(
      `[env-guard] FATAL: Missing required environment variables: ${missing.join(', ')}. ` +
      `The server cannot start securely without them.`
    );
  }
}

// Run at module load
validateSecrets();

/**
 * Safely reads an env var, throwing a descriptive error in production runtime if absent.
 */
export function requireEnv(key: string, devFallback?: string): string {
  const value = process.env[key];
  if (value) return value;

  // Allow build-time stub or dev fallback
  if (process.env.NEXT_PHASE === 'phase-production-build' || (process.env.NODE_ENV !== 'production' && devFallback)) {
    return devFallback || 'build_placeholder_secret_token';
  }

  throw new Error(
    `[env-guard] Missing required environment variable: "${key}". ` +
    `Set it in .env.local (dev) or your deployment environment (prod).`
  );
}
