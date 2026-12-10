// ==============================================================================
// POST /api/auth/logout — Cierra sesión y elimina token en Cloudflare D1
// ==============================================================================
import {
  AuthEnv,
  authCorsHeaders,
  authJsonResponse,
  buildSessionCookie,
  ensureAuthTables,
  extractSessionToken,
  isAllowedOrigin,
  sha256Hex,
} from '../../lib/enyoAuth';

export const onRequestOptions = async (context: { request: Request }) => {
  const origin = context.request.headers.get('Origin');
  return new Response(null, { status: 204, headers: authCorsHeaders(origin) });
};

export const onRequestPost = async (context: { request: Request; env: AuthEnv }) => {
  const { request, env } = context;
  const origin = request.headers.get('Origin');

  try {
    if (origin && !isAllowedOrigin(origin)) {
      return authJsonResponse({ success: false, error: 'Origen no autorizado' }, 403, origin);
    }

    if (env.DB) {
      await ensureAuthTables(env.DB);
      const rawToken = extractSessionToken(request);
      if (rawToken) {
        const tokenHash = await sha256Hex(rawToken);
        await env.DB.prepare(`DELETE FROM enyo_sessions WHERE token_hash = ?`)
          .bind(tokenHash)
          .run();
      }
    }

    const clearCookie = buildSessionCookie(request, '', 0);
    return authJsonResponse({ success: true }, 200, origin, { 'Set-Cookie': clearCookie });
  } catch (err: unknown) {
    console.error('Error en /api/auth/logout:', err);
    return authJsonResponse({ success: false, error: 'Error al cerrar sesión.' }, 500, origin);
  }
};
