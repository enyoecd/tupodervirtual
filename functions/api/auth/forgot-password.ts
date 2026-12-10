// ==============================================================================
// POST /api/auth/forgot-password — Genera token seguro y envía correo vía Resend
// ==============================================================================
import {
  AuthEnv,
  EnyoUserRow,
  RESET_TOKEN_TTL_MS,
  SITE_URL,
  authCorsHeaders,
  authJsonResponse,
  ensureAuthTables,
  escapeHtml,
  generateRandomToken,
  isAllowedOrigin,
  sha256Hex,
} from '../../lib/enyoAuth';

const DEFAULT_FROM_EMAIL = 'Tu Poder Virtual <contacto@podervirtual.com>';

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
        { success: false, error: 'Base de datos D1 (DB) no configurada.' },
        500,
        origin
      );
    }

    await ensureAuthTables(env.DB);

    let body: { identifier?: string; email?: string };
    try {
      body = (await request.json()) as { identifier?: string; email?: string };
    } catch {
      return authJsonResponse({ success: false, error: 'Solicitud JSON inválida.' }, 400, origin);
    }

    const identifier = String(body.identifier || body.email || '').trim();
    if (!identifier) {
      return authJsonResponse(
        { success: false, error: 'Ingresa tu usuario o correo electrónico.' },
        400,
        origin
      );
    }

    const resendKey = env.RESEND_API_KEY?.trim();
    if (!resendKey) {
      return authJsonResponse(
        {
          success: false,
          error: 'El servicio de correo (RESEND_API_KEY) no está configurado en Cloudflare Pages.',
        },
        500,
        origin
      );
    }

    const genericSuccess = {
      success: true,
      message:
        'Si existe una cuenta asociada a ese usuario o correo, recibirás un enlace de recuperación válido por 30 minutos.',
    };

    const user = await env.DB.prepare(
      `SELECT id, username, email, role, is_active
       FROM enyo_users
       WHERE (LOWER(username) = LOWER(?) OR LOWER(email) = LOWER(?))
         AND is_active = 1
       LIMIT 1`
    )
      .bind(identifier, identifier)
      .first<Pick<EnyoUserRow, 'id' | 'username' | 'email' | 'role' | 'is_active'>>();

    // No revelar si el usuario existe o no
    if (!user || !user.email) {
      return authJsonResponse(genericSuccess, 200, origin);
    }

    // Invalidar tokens previos de este usuario y limpiar vencidos
    await env.DB.prepare(
      `DELETE FROM enyo_password_resets WHERE user_id = ? OR expires_at <= CURRENT_TIMESTAMP`
    )
      .bind(user.id)
      .run();

    const rawToken = generateRandomToken(32);
    const tokenHash = await sha256Hex(rawToken);
    const expiresAtIso = new Date(Date.now() + RESET_TOKEN_TTL_MS)
      .toISOString()
      .replace('T', ' ')
      .slice(0, 19);

    await env.DB.prepare(
      `INSERT INTO enyo_password_resets (token_hash, user_id, expires_at)
       VALUES (?, ?, ?)`
    )
      .bind(tokenHash, user.id, expiresAtIso)
      .run();

    const reqOrigin = origin && isAllowedOrigin(origin) ? origin : SITE_URL;
    const resetUrl = `${reqOrigin}/enyo?reset_token=${encodeURIComponent(rawToken)}`;
    const fromEmail = (env.FROM_EMAIL || DEFAULT_FROM_EMAIL).trim();
    const safeUsername = escapeHtml(user.username);
    const safeResetUrl = escapeHtml(resetUrl);

    const html = `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0b0f19; color: #e2e8f0; margin: 0; padding: 24px; }
    .card { max-width: 560px; margin: 0 auto; background: #111827; border: 1px solid #1f2937; border-radius: 16px; overflow: hidden; }
    .header { background: linear-gradient(135deg, #059669, #0891b2); padding: 24px; text-align: center; color: #ffffff; }
    .header h1 { margin: 0; font-size: 20px; font-weight: 800; }
    .header p { margin: 6px 0 0 0; font-size: 12px; opacity: 0.9; }
    .content { padding: 28px 24px; font-size: 14px; line-height: 1.6; color: #cbd5e1; }
    .btn-wrap { text-align: center; margin: 28px 0; }
    .btn { display: inline-block; padding: 13px 24px; border-radius: 10px; background: #10b981; color: #022c22 !important; font-weight: 800; text-decoration: none; font-size: 14px; }
    .note { background: #0f172a; border-left: 3px solid #10b981; padding: 12px 14px; border-radius: 6px; font-size: 12px; color: #94a3b8; word-break: break-all; }
    .footer { text-align: center; font-size: 11px; color: #64748b; padding: 16px; border-top: 1px solid #1f2937; }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <h1>Recuperación de Contraseña</h1>
      <p>Acceso Privado · Poder Virtual</p>
    </div>
    <div class="content">
      <p>Hola <strong>${safeUsername}</strong>,</p>
      <p>Recibimos una solicitud para crear una nueva contraseña para tu cuenta en el panel privado de <strong>Poder Virtual</strong>.</p>
      <div class="btn-wrap">
        <a class="btn" href="${safeResetUrl}">Crear nueva contraseña</a>
      </div>
      <p>Este enlace es de un solo uso y expirará en <strong>30 minutos</strong>. Al guardar tu nueva contraseña, se almacenará cifrada de forma segura en la base de datos.</p>
      <div class="note">
        Si el botón no abre, copia y pega este enlace en tu navegador:<br>
        ${safeResetUrl}
      </div>
      <p style="margin-top: 18px; font-size: 12px; color: #94a3b8;">Si no solicitaste este cambio, puedes ignorar este correo de forma segura.</p>
    </div>
    <div class="footer">
      Poder Virtual · podervirtual.com
    </div>
  </div>
</body>
</html>
    `;

    const resEmail = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [user.email],
        subject: 'Recuperación de contraseña – Acceso Privado Poder Virtual',
        html,
      }),
    });

    if (!resEmail.ok) {
      const errText = await resEmail.text();
      console.error('Error enviando correo de recuperación vía Resend:', resEmail.status, errText);
      return authJsonResponse(
        {
          success: false,
          error: 'No se pudo enviar el correo de recuperación. Revisa la configuración de Resend.',
        },
        502,
        origin
      );
    }

    return authJsonResponse(genericSuccess, 200, origin);
  } catch (err: unknown) {
    console.error('Error en /api/auth/forgot-password:', err);
    return authJsonResponse(
      { success: false, error: 'Error interno al procesar la recuperación.' },
      500,
      origin
    );
  }
};
