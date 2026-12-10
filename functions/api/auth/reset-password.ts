// ==============================================================================
// GET & POST /api/auth/reset-password — Valida token y guarda nueva clave cifrada
// ==============================================================================
import {
  AuthEnv,
  authCorsHeaders,
  authJsonResponse,
  ensureAuthTables,
  hashPassword,
  isAllowedOrigin,
  sha256Hex,
} from '../../lib/enyoAuth';

interface ResetRow {
  token_hash: string;
  user_id: string;
  username: string;
  email: string;
  expires_at: string;
  used_at: string | null;
}

export const onRequestOptions = async (context: { request: Request }) => {
  const origin = context.request.headers.get('Origin');
  return new Response(null, { status: 204, headers: authCorsHeaders(origin) });
};

// GET: Verifica que el enlace/token siga válido antes de mostrar el formulario
export const onRequestGet = async (context: { request: Request; env: AuthEnv }) => {
  const { request, env } = context;
  const origin = request.headers.get('Origin');

  try {
    if (origin && !isAllowedOrigin(origin)) {
      return authJsonResponse({ valid: false, error: 'Origen no autorizado' }, 403, origin);
    }

    if (!env.DB) {
      return authJsonResponse(
        { valid: false, error: 'Base de datos D1 (DB) no configurada.' },
        500,
        origin
      );
    }

    await ensureAuthTables(env.DB);

    const url = new URL(request.url);
    const token = (url.searchParams.get('token') || '').trim();
    if (!token) {
      return authJsonResponse({ valid: false, error: 'Token de recuperación faltante.' }, 400, origin);
    }

    const tokenHash = await sha256Hex(token);
    const row = await env.DB.prepare(
      `SELECT r.token_hash, r.user_id, r.expires_at, r.used_at, u.username, u.email
       FROM enyo_password_resets r
       JOIN enyo_users u ON u.id = r.user_id
       WHERE r.token_hash = ?
         AND r.used_at IS NULL
         AND r.expires_at > CURRENT_TIMESTAMP
         AND u.is_active = 1
       LIMIT 1`
    )
      .bind(tokenHash)
      .first<ResetRow>();

    if (!row) {
      return authJsonResponse(
        {
          valid: false,
          error: 'El enlace de recuperación es inválido o ya expiró. Solicita uno nuevo.',
        },
        400,
        origin
      );
    }

    return authJsonResponse(
      {
        valid: true,
        username: row.username,
      },
      200,
      origin
    );
  } catch (err: unknown) {
    console.error('Error en GET /api/auth/reset-password:', err);
    return authJsonResponse(
      { valid: false, error: 'No se pudo validar el enlace de recuperación.' },
      500,
      origin
    );
  }
};

// POST: Reemplaza la contraseña en D1 cifrada con PBKDF2-SHA256
export const onRequestPost = async (context: { request: Request; env: AuthEnv }) => {
  const { request, env } = context;
  const origin = request.headers.get('Origin');

  try {
    if (origin && !isAllowedOrigin(origin)) {
      return authJsonResponse({ success: false, error: 'Origen no autorizado' }, 403, origin);
    }

    if (!env.DB) {
      return authJsonResponse(
        { success: false, error: 'Base de datos D1 (DB) no configurada.' },
        500,
        origin
      );
    }

    await ensureAuthTables(env.DB);

    let body: { token?: string; newPassword?: string };
    try {
      body = (await request.json()) as { token?: string; newPassword?: string };
    } catch {
      return authJsonResponse({ success: false, error: 'Solicitud JSON inválida.' }, 400, origin);
    }

    const token = String(body.token || '').trim();
    const newPassword = String(body.newPassword || '');

    if (!token) {
      return authJsonResponse(
        { success: false, error: 'Token de recuperación inválido.' },
        400,
        origin
      );
    }

    if (newPassword.length < 6 || newPassword.length > 128) {
      return authJsonResponse(
        { success: false, error: 'La nueva contraseña debe tener entre 6 y 128 caracteres.' },
        400,
        origin
      );
    }

    const tokenHash = await sha256Hex(token);
    const row = await env.DB.prepare(
      `SELECT r.token_hash, r.user_id, r.expires_at, r.used_at, u.username, u.email
       FROM enyo_password_resets r
       JOIN enyo_users u ON u.id = r.user_id
       WHERE r.token_hash = ?
         AND r.used_at IS NULL
         AND r.expires_at > CURRENT_TIMESTAMP
         AND u.is_active = 1
       LIMIT 1`
    )
      .bind(tokenHash)
      .first<ResetRow>();

    if (!row) {
      return authJsonResponse(
        {
          success: false,
          error: 'El enlace de recuperación es inválido o ya expiró. Solicita uno nuevo.',
        },
        400,
        origin
      );
    }

    const hashedPassword = await hashPassword(newPassword);

    // Actualizar contraseña cifrada, marcar token como usado e invalidar sesiones anteriores
    await env.DB.batch([
      env.DB.prepare(
        `UPDATE enyo_users SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`
      ).bind(hashedPassword, row.user_id),
      env.DB.prepare(
        `UPDATE enyo_password_resets SET used_at = CURRENT_TIMESTAMP WHERE token_hash = ?`
      ).bind(tokenHash),
      env.DB.prepare(`DELETE FROM enyo_sessions WHERE user_id = ?`).bind(row.user_id),
    ]);

    return authJsonResponse(
      {
        success: true,
        username: row.username,
        message: 'Contraseña actualizada y cifrada correctamente. Ya puedes iniciar sesión.',
      },
      200,
      origin
    );
  } catch (err: unknown) {
    console.error('Error en POST /api/auth/reset-password:', err);
    return authJsonResponse(
      { success: false, error: 'Error interno al guardar la nueva contraseña.' },
      500,
      origin
    );
  }
};
