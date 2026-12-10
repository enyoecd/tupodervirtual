// ==============================================================================
// POST /api/auth/login — Inicia sesión en /enyo usando Cloudflare D1
// ==============================================================================
import {
  AuthEnv,
  EnyoUserRow,
  SESSION_TTL_SECONDS,
  authCorsHeaders,
  authJsonResponse,
  buildSessionCookie,
  createSession,
  ensureAuthTables,
  hashPassword,
  isAllowedOrigin,
  verifyPassword,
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

    if (!env.DB) {
      return authJsonResponse(
        { success: false, error: 'Base de datos D1 (DB) no configurada en Cloudflare Pages.' },
        500,
        origin
      );
    }

    await ensureAuthTables(env.DB);

    let body: { identifier?: string; username?: string; password?: string };
    try {
      body = (await request.json()) as { identifier?: string; username?: string; password?: string };
    } catch {
      return authJsonResponse({ success: false, error: 'Solicitud JSON inválida.' }, 400, origin);
    }

    const identifier = String(body.identifier || body.username || '').trim();
    const password = String(body.password || '');

    if (!identifier || !password) {
      return authJsonResponse(
        { success: false, error: 'Ingresa tu usuario (o correo) y contraseña.' },
        400,
        origin
      );
    }

    const user = await env.DB.prepare(
      `SELECT id, username, email, password_hash, role, is_active, created_at, updated_at
       FROM enyo_users
       WHERE (LOWER(username) = LOWER(?) OR LOWER(email) = LOWER(?))
         AND is_active = 1
       LIMIT 1`
    )
      .bind(identifier, identifier)
      .first<EnyoUserRow>();

    if (!user) {
      return authJsonResponse(
        { success: false, error: 'Usuario o contraseña incorrectos.' },
        401,
        origin
      );
    }

    const check = await verifyPassword(password, user.password_hash);
    if (!check.valid) {
      return authJsonResponse(
        { success: false, error: 'Usuario o contraseña incorrectos.' },
        401,
        origin
      );
    }

    // Si la contraseña estaba en texto plano en D1, la ciframos automáticamente con PBKDF2-SHA256
    if (check.needsUpgrade) {
      const upgradedHash = await hashPassword(password);
      await env.DB.prepare(
        `UPDATE enyo_users SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`
      )
        .bind(upgradedHash, user.id)
        .run();
    }

    const sessionToken = await createSession(env.DB, user.id);
    const setCookie = buildSessionCookie(request, sessionToken, SESSION_TTL_SECONDS);

    return authJsonResponse(
      {
        success: true,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role === 'admin' ? 'admin' : 'editor',
        },
      },
      200,
      origin,
      { 'Set-Cookie': setCookie }
    );
  } catch (err: unknown) {
    console.error('Error en /api/auth/login:', err);
    return authJsonResponse(
      { success: false, error: 'Error interno al iniciar sesión.' },
      500,
      origin
    );
  }
};
