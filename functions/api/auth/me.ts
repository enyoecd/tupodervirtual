// ==============================================================================
// GET /api/auth/me — Verifica la sesión activa en /enyo
// ==============================================================================
import {
  AuthEnv,
  authCorsHeaders,
  authJsonResponse,
  ensureAuthTables,
  getAuthenticatedUser,
  isAllowedOrigin,
} from '../../lib/enyoAuth';

export const onRequestOptions = async (context: { request: Request }) => {
  const origin = context.request.headers.get('Origin');
  return new Response(null, { status: 204, headers: authCorsHeaders(origin) });
};

export const onRequestGet = async (context: { request: Request; env: AuthEnv }) => {
  const { request, env } = context;
  const origin = request.headers.get('Origin');

  try {
    if (origin && !isAllowedOrigin(origin)) {
      return authJsonResponse({ success: false, error: 'Origen no autorizado' }, 403, origin);
    }

    if (!env.DB) {
      return authJsonResponse(
        { authenticated: false, user: null, d1Available: false },
        200,
        origin
      );
    }

    await ensureAuthTables(env.DB);
    const user = await getAuthenticatedUser(request, env);

    return authJsonResponse(
      {
        authenticated: Boolean(user),
        user,
        d1Available: true,
      },
      200,
      origin
    );
  } catch (err: unknown) {
    console.error('Error en /api/auth/me:', err);
    return authJsonResponse(
      { authenticated: false, user: null, error: 'Error verificando sesión.' },
      500,
      origin
    );
  }
};
