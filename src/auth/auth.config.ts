import type { AuthenticationModuleOptions } from '@nestjs/authentication';
import type { ConfigService } from '@nestjs/config';

/** The web app's origin, trusted for sign-in and state-changing requests. */
export function getFrontendOrigin(config: ConfigService): string {
  return config.get<string>('FRONTEND_URL', 'http://localhost:3000');
}

/**
 * Session settings. The cookie is `__Host-sid`: `HttpOnly`, `Secure` and
 * `SameSite=Lax`, set by the package. Seven days absolute, two days idle.
 */
export function createAuthenticationOptions(
  config: ConfigService,
): AuthenticationModuleOptions {
  return {
    session: {
      absoluteTtl: '7d',
      idleTtl: '2d',
      trustedOrigins: [getFrontendOrigin(config)],
    },
  };
}
