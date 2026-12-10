// ==============================================================================
// GET, POST, DELETE /api/auth/users — Gestión de usuarios (Solo Administrador)
// ==============================================================================
import {
  AuthEnv,
  EnyoUserRow,
  authCorsHeaders,
  authJsonResponse,
  ensureAuthTables,
  getAuthenticatedUser,
  hashPassword,
  isAllowedOrigin,
} from '../../lib/enyoAuth';

const USERNAME_REGEX = /^[a-zA-Z0-9._-]{3,32}$/;
const EMAIL_REGEX = /^[^\s@<>()[\]\\,;:\s@"]+@[^\s@<>()[\]\\,;:\s@"]+\.[a-zA-Z]{2,}$/;

export const onRequestOptions = async (context: { request: Request }) => {
  const origin = context.request.headers.get('Origin');
  return new Response(null, { status: 204, headers: authCorsHeaders(origin) });
};

// GET: Listar usuarios registrados (solo admin)
export const onRequestGet = async (context: { request: Request; env: AuthEnv }) => {
  const { request, env } = context;
  const origin = request.headers.get('Origin');

  try {
    if (origin && !isAllowedOrigin(origin)) {
      return authJsonResponse({ success: false, error: 'Origen no autorizado' }, 403, origin);
    }
    if (!env.DB) {
      return authJsonResponse({ success: false, error: 'D1 no configurado.' }, 500, origin);
    }

    await ensureAuthTables(env.DB);
    const currentUser = await getAuthenticatedUser(request, env);
    if (!currentUser || currentUser.role !== 'admin') {
      return authJsonResponse(
        { success: false, error: 'Solo el administrador puede gestionar usuarios.' },
        403,
        origin
      );
    }

    const res = await env.DB.prepare(
      `SELECT id, username, email, role, is_active, created_at
       FROM enyo_users
       ORDER BY CASE WHEN role = 'admin' THEN 0 ELSE 1 END, created_at ASC`
    ).all<Pick<EnyoUserRow, 'id' | 'username' | 'email' | 'role' | 'is_active' | 'created_at'>>();

    const users = (res.results || []).map((u) => ({
      id: u.id,
      username: u.username,
      email: u.email,
      role: u.role === 'admin' ? 'admin' : 'editor',
      createdAt: u.created_at,
    }));

    return authJsonResponse({ success: true, users }, 200, origin);
  } catch (err: unknown) {
    console.error('Error en GET /api/auth/users:', err);
    return authJsonResponse({ success: false, error: 'Error cargando usuarios.' }, 500, origin);
  }
};

// POST: Crear nuevo usuario (solo admin)
export const onRequestPost = async (context: { request: Request; env: AuthEnv }) => {
  const { request, env } = context;
  const origin = request.headers.get('Origin');

  try {
    if (origin && !isAllowedOrigin(origin)) {
      return authJsonResponse({ success: false, error: 'Origen no autorizado' }, 403, origin);
    }
    if (!env.DB) {
      return authJsonResponse({ success: false, error: 'D1 no configurado.' }, 500, origin);
    }

    await ensureAuthTables(env.DB);
    const currentUser = await getAuthenticatedUser(request, env);
    if (!currentUser || currentUser.role !== 'admin') {
      return authJsonResponse(
        { success: false, error: 'Solo el administrador puede añadir usuarios.' },
        403,
        origin
      );
    }

    let body: { username?: string; email?: string; password?: string; role?: string };
    try {
      body = (await request.json()) as {
        username?: string;
        email?: string;
        password?: string;
        role?: string;
      };
    } catch {
      return authJsonResponse({ success: false, error: 'Solicitud JSON inválida.' }, 400, origin);
    }

    const username = String(body.username || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const role: 'admin' | 'editor' = body.role === 'admin' ? 'admin' : 'editor';

    if (!USERNAME_REGEX.test(username)) {
      return authJsonResponse(
        {
          success: false,
          error: 'El usuario debe tener entre 3 y 32 caracteres (letras, números, punto, guion o guion bajo).',
        },
        400,
        origin
      );
    }

    if (!EMAIL_REGEX.test(email)) {
      return authJsonResponse(
        { success: false, error: 'Ingresa un correo electrónico válido.' },
        400,
        origin
      );
    }

    if (password.length < 6 || password.length > 128) {
      return authJsonResponse(
        { success: false, error: 'La contraseña debe tener al menos 6 caracteres.' },
        400,
        origin
      );
    }

    const existing = await env.DB.prepare(
      `SELECT id FROM enyo_users WHERE LOWER(username) = LOWER(?) OR LOWER(email) = LOWER(?) LIMIT 1`
    )
      .bind(username, email)
      .first<{ id: string }>();

    if (existing) {
      return authJsonResponse(
        { success: false, error: 'Ya existe un usuario con ese nombre o correo electrónico.' },
        409,
        origin
      );
    }

    const id = `usr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const passwordHash = await hashPassword(password);

    await env.DB.prepare(
      `INSERT INTO enyo_users (id, username, email, password_hash, role, is_active)
       VALUES (?, ?, ?, ?, ?, 1)`
    )
      .bind(id, username, email, passwordHash, role)
      .run();

    return authJsonResponse(
      {
        success: true,
        user: { id, username, email, role },
        message: `Usuario "${username}" creado correctamente.`,
      },
      201,
      origin
    );
  } catch (err: unknown) {
    console.error('Error en POST /api/auth/users:', err);
    return authJsonResponse({ success: false, error: 'Error al crear el usuario.' }, 500, origin);
  }
};

// DELETE: Eliminar usuario (solo admin, no permite eliminarse a sí mismo)
export const onRequestDelete = async (context: { request: Request; env: AuthEnv }) => {
  const { request, env } = context;
  const origin = request.headers.get('Origin');

  try {
    if (origin && !isAllowedOrigin(origin)) {
      return authJsonResponse({ success: false, error: 'Origen no autorizado' }, 403, origin);
    }
    if (!env.DB) {
      return authJsonResponse({ success: false, error: 'D1 no configurado.' }, 500, origin);
    }

    await ensureAuthTables(env.DB);
    const currentUser = await getAuthenticatedUser(request, env);
    if (!currentUser || currentUser.role !== 'admin') {
      return authJsonResponse(
        { success: false, error: 'Solo el administrador puede eliminar usuarios.' },
        403,
        origin
      );
    }

    const url = new URL(request.url);
    const targetId = (url.searchParams.get('id') || '').trim();
    if (!targetId) {
      return authJsonResponse({ success: false, error: 'Falta el ID del usuario.' }, 400, origin);
    }

    if (targetId === currentUser.id) {
      return authJsonResponse(
        { success: false, error: 'No puedes eliminar tu propia cuenta de administrador.' },
        400,
        origin
      );
    }

    await env.DB.batch([
      env.DB.prepare(`DELETE FROM enyo_sessions WHERE user_id = ?`).bind(targetId),
      env.DB.prepare(`DELETE FROM enyo_password_resets WHERE user_id = ?`).bind(targetId),
      env.DB.prepare(`DELETE FROM enyo_users WHERE id = ?`).bind(targetId),
    ]);

    return authJsonResponse({ success: true, message: 'Usuario eliminado correctamente.' }, 200, origin);
  } catch (err: unknown) {
    console.error('Error en DELETE /api/auth/users:', err);
    return authJsonResponse({ success: false, error: 'Error eliminando usuario.' }, 500, origin);
  }
};
