// ==============================================================================
// CLOUDFLARE PAGES FUNCTIONS: /api/contact
// Endpoint para recepción de formularios web en Cloudflare (podervirtual.com).
// Envía:
//   1. Notificación al Correo Corporativo del Administrador (contacto@podervirtual.com)
//   2. Correo de confirmación/copia al Cliente con todos sus datos (si ingresó email)
//   3. Notificación instantánea a Telegram Bot (si se configuran token y chat ID)
// ==============================================================================

interface Env {
  ADMIN_EMAIL?: string;        // Por defecto: 'contacto@podervirtual.com'
  FROM_EMAIL?: string;         // Por defecto: 'Tu Poder Virtual <contacto@podervirtual.com>'
  RESEND_API_KEY?: string;     // Clave de API de Resend (configurar en Cloudflare Pages -> Secrets)
  TELEGRAM_BOT_TOKEN?: string; // Token de bot de Telegram (opcional)
  TELEGRAM_CHAT_ID?: string;   // Chat ID de Telegram (opcional)
}

interface ContactRequestBody {
  name?: string;
  phone?: string;
  email?: string;
  service?: string;
  modality?: string;
  source?: string;
  message?: string;
  ticketId?: string;
  language?: string;
  website?: string; // Honeypot anti-spam
}

const DEFAULT_ADMIN_EMAIL = 'contacto@podervirtual.com';
const DEFAULT_FROM_EMAIL = 'Tu Poder Virtual <contacto@podervirtual.com>';
const SITE_URL = 'https://podervirtual.com';

const ALLOWED_ORIGINS = new Set([
  'https://podervirtual.com',
  'https://www.podervirtual.com',
  'http://localhost:3000',
  'http://localhost:5173',
]);

const isAllowedOrigin = (origin: string | null): boolean => {
  if (!origin) return true;
  if (ALLOWED_ORIGINS.has(origin)) return true;
  try {
    const parsed = new URL(origin);
    return parsed.hostname.endsWith('.pages.dev') && parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

const corsHeaders = (origin: string | null): Record<string, string> => {
  const headers: Record<string, string> = {
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    Vary: 'Origin',
  };
  if (origin && isAllowedOrigin(origin)) {
    headers['Access-Control-Allow-Origin'] = origin;
  }
  return headers;
};

const jsonResponse = (data: unknown, status = 200, origin: string | null = null) => {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...corsHeaders(origin),
    },
  });
};

const escapeHtml = (input: string): string =>
  input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const sanitizeSingleLine = (input: string, maxLength: number): string =>
  input.replace(/[\r\n]+/g, ' ').trim().slice(0, maxLength);

const sanitizeMultiline = (input: string, maxLength: number): string =>
  input.replace(/\r\n/g, '\n').trim().slice(0, maxLength);

const escapeTelegramMarkdown = (input: string): string =>
  input.replace(/([_*`[\]])/g, '\\$1');

const EMAIL_REGEX = /^[^\s@<>()[\]\\,;:\s@"]+@[^\s@<>()[\]\\,;:\s@"]+\.[a-zA-Z]{2,}$/;

const SERVICE_LABELS: Record<string, string> = {
  // Formulario Principal
  'soporte-tecnico': 'Soporte técnico (PC, notebooks)',
  'soporte-tecnico-presencial': 'Soporte técnico presencial (PC, notebooks)',
  'soporte-remoto': 'Soporte remoto',
  'tickets-empresas': 'Tickets atenciones para empresa en Antofagasta',
  'redes-cableado': 'Redes, cableado',
  'starlink-antenas': 'Instalación de antenas Starlink, AP y enlaces punto a punto',
  'camaras-cctv': 'Cámaras de seguridad (CCTV)',
  'sistema-alarma': 'Sistema de alarma',
  'citofono-web': 'Sistema citófono web para residencias',
  'creacion-web': 'Creación página web para empresas',
  'menu-qr': 'Menú QRs para restaurantes',
  // Formulario Soporte Técnico
  'reparacion-software': 'Reparación de Software y Respaldo Seguro',
  'ticket-empresas': 'Ticket Presencial Empresas: Informática & Sistemas',
  'totems-rollout': 'Tótems de Autoservicio, Equipos & Roll Out',
  'mantenimiento-empresas': 'Mantenimiento Preventivo / Correctivo Empresarial',
  'perifericos-nuevos': 'Instalación de Equipos Nuevos & Periféricos',
  'cctv-alarmas': 'Cámaras de Seguridad, CCTV & Sistemas de Alarma',
  // Formulario Desarrollo Web
  qr: 'Menú Digital QR para Restaurante o Gastronomía',
  informativa: 'Página Web Informativa / Catálogo / Portafolio',
  corporativa: 'Sitio Web Corporativo / Empresa / Pyme',
  otro: 'Desarrollo a Medida / Integración de Sistemas',
  // Compatibilidad anterior
  'redes-totems': 'Redes, cableado',
  'pagina-web': 'Creación página web para empresas',
  'menu-digital': 'Menú QRs para restaurantes',
};

const MODALITY_LABELS: Record<string, string> = {
  remoto: 'Soporte Remoto Online (Cualquier ubicación)',
  antofagasta: 'Presencial en Laboratorio (Ecuador 1438, Antofagasta)',
  'terreno-empresas': 'Ticket en Terreno para Empresas (Antofagasta)',
};

export const onRequestOptions = async (context: { request: Request }) => {
  const origin = context.request.headers.get('Origin');
  return new Response(null, {
    status: 204,
    headers: corsHeaders(origin),
  });
};

export const onRequestPost = async (context: { request: Request; env: Env }) => {
  const origin = context.request.headers.get('Origin');

  try {
    const { request, env } = context;

    if (origin && !isAllowedOrigin(origin)) {
      return jsonResponse({ success: false, error: 'Origen no autorizado' }, 403, origin);
    }

    let body: ContactRequestBody;
    try {
      body = (await request.json()) as ContactRequestBody;
    } catch {
      return jsonResponse({ success: false, error: 'Cuerpo de solicitud JSON no válido' }, 400, origin);
    }

    // Honeypot silencioso contra bots
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      return jsonResponse({ success: true, message: 'Solicitud procesada con éxito' }, 200, origin);
    }

    const name = sanitizeSingleLine(String(body.name || ''), 120);
    const phone = sanitizeSingleLine(String(body.phone || ''), 30);
    const email = sanitizeSingleLine(String(body.email || ''), 160).toLowerCase();
    const rawService = sanitizeSingleLine(String(body.service || ''), 120);
    const serviceName = SERVICE_LABELS[rawService] || rawService || 'Consulta General de Servicios';
    const rawModality = sanitizeSingleLine(String(body.modality || ''), 120);
    const modalityName = rawModality ? MODALITY_LABELS[rawModality] || rawModality : '';
    const source = sanitizeSingleLine(String(body.source || ''), 120) || 'Formulario Web podervirtual.com';
    const message = sanitizeMultiline(String(body.message || ''), 3000);
    const rawTicket = sanitizeSingleLine(String(body.ticketId || ''), 24).toUpperCase();
    const ticketId = /^[A-Z0-9-]{4,24}$/.test(rawTicket)
      ? rawTicket
      : `TPV-${Math.floor(100000 + Math.random() * 900000)}`;

    if (!phone && !email) {
      return jsonResponse(
        { success: false, error: 'Debes proporcionar al menos un teléfono o correo electrónico' },
        400,
        origin
      );
    }

    if (email && !EMAIL_REGEX.test(email)) {
      return jsonResponse(
        { success: false, error: 'El correo electrónico ingresado no tiene un formato válido' },
        400,
        origin
      );
    }

    const finalMessage = message || 'Sin detalle adicional proporcionado.';

    const adminEmail = sanitizeSingleLine(env.ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL, 160);
    const fromEmail = sanitizeSingleLine(env.FROM_EMAIL || DEFAULT_FROM_EMAIL, 180);
    const resendKey = env.RESEND_API_KEY?.trim();
    const telegramToken = env.TELEGRAM_BOT_TOKEN?.trim();
    const telegramChatId = env.TELEGRAM_CHAT_ID?.trim();

    let emailAdminSent = false;
    let emailClientSent = false;
    let telegramSent = false;

    const nowFormatted = new Date().toLocaleString('es-CL', {
      timeZone: 'America/Santiago',
      dateStyle: 'full',
      timeStyle: 'medium',
    });

    // Valores escapados para plantillas HTML seguras
    const safeTicketId = escapeHtml(ticketId);
    const safeNow = escapeHtml(nowFormatted);
    const safeName = escapeHtml(name || 'No especificado');
    const safePhone = escapeHtml(phone || 'No especificado');
    const safeEmail = escapeHtml(email || 'No especificado');
    const safeService = escapeHtml(serviceName);
    const safeModality = escapeHtml(modalityName);
    const safeSource = escapeHtml(source);
    const safeMessage = escapeHtml(finalMessage);
    const phoneDigits = phone.replace(/\D/g, '');

    // =========================================================================
    // 1. ENVÍO DE CORREOS VÍA RESEND (SI ESTÁ CONFIGURADO RESEND_API_KEY)
    // =========================================================================
    if (resendKey) {
      // 1.1 Correo hacia el Administrador (contacto@podervirtual.com)
      try {
        const waReplyUrl = phoneDigits
          ? `https://wa.me/${phoneDigits}?text=${encodeURIComponent(
              `Hola ${name || 'estimado(a)'}, me comunico de Tu Poder Virtual respecto a tu solicitud ${ticketId}.`
            )}`
          : '';
        const mailReplyUrl = email
          ? `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(
              `Respuesta a tu solicitud ${ticketId} - Tu Poder Virtual`
            )}`
          : '';

        const adminHtml = `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0b0f19; color: #e2e8f0; margin: 0; padding: 24px; }
    .card { max-width: 600px; margin: 0 auto; background: #131b2e; border: 1px solid #1e293b; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.5); }
    .header { background: linear-gradient(135deg, #ec4899, #f43f5e, #f59e0b); padding: 24px; text-align: center; color: white; }
    .header h1 { margin: 0; font-size: 22px; font-weight: 800; letter-spacing: -0.5px; }
    .header p { margin: 6px 0 0 0; font-size: 13px; opacity: 0.92; }
    .content { padding: 24px; }
    .badge { display: inline-block; background: #059669; color: white; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 700; margin-bottom: 16px; }
    .row { border-bottom: 1px solid #1e293b; padding: 10px 0; font-size: 14px; }
    .label { display: inline-block; width: 150px; font-weight: 600; color: #94a3b8; vertical-align: top; }
    .value { display: inline-block; color: #f8fafc; font-weight: 500; max-width: 390px; }
    .msg-box { background: #090d16; border-left: 4px solid #ec4899; padding: 16px; border-radius: 8px; margin: 20px 0; color: #f1f5f9; line-height: 1.6; white-space: pre-wrap; font-size: 14px; }
    .actions { margin-top: 24px; }
    .btn { display: inline-block; padding: 12px 18px; border-radius: 8px; font-size: 13px; font-weight: 700; text-decoration: none; text-align: center; margin-right: 10px; margin-bottom: 8px; }
    .btn-wa { background: #10b981; color: #ffffff; }
    .btn-mail { background: #3b82f6; color: #ffffff; }
    .footer { text-align: center; font-size: 11px; color: #64748b; padding: 16px; border-top: 1px solid #1e293b; }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <h1>Tu Poder Virtual</h1>
      <p>Nueva Solicitud Web · podervirtual.com</p>
    </div>
    <div class="content">
      <div class="badge">Ticket: ${safeTicketId}</div>
      <div class="row"><span class="label">Origen:</span><span class="value">${safeSource}</span></div>
      <div class="row"><span class="label">Fecha / Hora:</span><span class="value">${safeNow}</span></div>
      <div class="row"><span class="label">Nombre:</span><span class="value">${safeName}</span></div>
      <div class="row"><span class="label">Teléfono / WhatsApp:</span><span class="value">${safePhone}</span></div>
      <div class="row"><span class="label">Correo:</span><span class="value">${safeEmail}</span></div>
      <div class="row"><span class="label">Servicio:</span><span class="value">${safeService}</span></div>
      ${safeModality ? `<div class="row"><span class="label">Modalidad:</span><span class="value">${safeModality}</span></div>` : ''}

      <div style="margin-top: 18px; font-weight: 700; font-size: 13px; color: #94a3b8; text-transform: uppercase;">Detalle del requerimiento:</div>
      <div class="msg-box">${safeMessage}</div>

      <div class="actions">
        ${waReplyUrl ? `<a class="btn btn-wa" href="${escapeHtml(waReplyUrl)}">Contactar por WhatsApp</a>` : ''}
        ${mailReplyUrl ? `<a class="btn btn-mail" href="${escapeHtml(mailReplyUrl)}">Responder por Correo</a>` : ''}
      </div>
    </div>
    <div class="footer">
      Sistema de notificaciones automatizado · <a href="${SITE_URL}" style="color: #94a3b8; text-decoration: none;">podervirtual.com</a> · ${escapeHtml(adminEmail)}
    </div>
  </div>
</body>
</html>
        `;

        const resAdmin = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: fromEmail,
            to: [adminEmail],
            reply_to: email || undefined,
            subject: `[Tu Poder Virtual] Nueva Solicitud: ${name || 'Cliente'} - Ticket ${ticketId}`,
            html: adminHtml,
          }),
        });

        if (resAdmin.ok) {
          emailAdminSent = true;
        } else {
          const errText = await resAdmin.text();
          console.error('Error Resend Admin:', resAdmin.status, errText);
        }
      } catch (errAdmin) {
        console.error('Excepción Resend Admin:', errAdmin);
      }

      // 1.2 Correo de Copia y Confirmación al Cliente (si ingresó correo válido)
      if (email) {
        try {
          const waClientUrl = `https://wa.me/56987676879?text=${encodeURIComponent(
            `Hola, tengo una consulta respecto a mi solicitud ${ticketId}.`
          )}`;

          const clientHtml = `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; color: #1e293b; margin: 0; padding: 24px; }
    .card { max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
    .header { background: linear-gradient(135deg, #ec4899, #f43f5e, #f59e0b); padding: 28px 24px; text-align: center; color: white; }
    .header h1 { margin: 0; font-size: 24px; font-weight: 800; }
    .header p { margin: 6px 0 0 0; font-size: 13px; opacity: 0.95; }
    .content { padding: 28px 24px; }
    .badge { display: inline-block; background: #059669; color: white; padding: 5px 12px; border-radius: 999px; font-size: 12px; font-weight: 700; margin-bottom: 16px; }
    .greeting { font-size: 16px; font-weight: 700; color: #0f172a; margin-bottom: 12px; }
    .text { font-size: 14px; line-height: 1.6; color: #475569; margin-bottom: 16px; }
    .summary-box { background: #f1f5f9; border-radius: 12px; padding: 18px; margin: 20px 0; font-size: 13px; }
    .summary-row { margin-bottom: 8px; }
    .summary-label { font-weight: 700; color: #64748b; }
    .summary-value { color: #0f172a; }
    .user-msg { background: #ffffff; border-left: 3px solid #f43f5e; padding: 12px; margin-top: 10px; border-radius: 4px; color: #334155; white-space: pre-wrap; }
    .contact-card { background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 12px; padding: 16px; margin: 24px 0; text-align: center; }
    .contact-title { font-weight: 700; color: #065f46; font-size: 14px; margin-bottom: 4px; }
    .contact-sub { font-size: 12px; color: #047857; margin-bottom: 12px; }
    .btn-wa { display: inline-block; background: #10b981; color: #ffffff; padding: 10px 20px; border-radius: 8px; font-weight: 700; font-size: 13px; text-decoration: none; }
    .footer { text-align: center; font-size: 11px; color: #64748b; padding: 18px; border-top: 1px solid #e2e8f0; background: #f8fafc; }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <h1>Tu Poder Virtual</h1>
      <p>Confirmación y Copia de tu Solicitud</p>
    </div>
    <div class="content">
      <div class="badge">Ticket de Seguimiento: ${safeTicketId}</div>

      <div class="greeting">Hola ${name ? safeName : 'estimado(a) cliente'},</div>
      <p class="text">
        Hemos recibido tu mensaje correctamente. Te enviamos esta copia con los datos registrados para tu respaldo. Nuestro equipo se pondrá en contacto contigo a la brevedad.
      </p>

      <div class="summary-box">
        <div style="font-weight: 700; font-size: 13px; color: #334155; margin-bottom: 10px; text-transform: uppercase;">
          Copia de los datos enviados:
        </div>
        <div class="summary-row"><span class="summary-label">Formulario:</span> <span class="summary-value">${safeSource}</span></div>
        ${name ? `<div class="summary-row"><span class="summary-label">Nombre:</span> <span class="summary-value">${safeName}</span></div>` : ''}
        <div class="summary-row"><span class="summary-label">Servicio:</span> <span class="summary-value">${safeService}</span></div>
        ${safeModality ? `<div class="summary-row"><span class="summary-label">Modalidad:</span> <span class="summary-value">${safeModality}</span></div>` : ''}
        ${phone ? `<div class="summary-row"><span class="summary-label">Teléfono / WhatsApp:</span> <span class="summary-value">${safePhone}</span></div>` : ''}
        <div class="summary-row"><span class="summary-label">Correo registrado:</span> <span class="summary-value">${safeEmail}</span></div>
        <div class="summary-row"><span class="summary-label">Fecha de envío:</span> <span class="summary-value">${safeNow}</span></div>
        <div style="margin-top: 12px; font-weight: 600; color: #64748b;">Tu mensaje:</div>
        <div class="user-msg">${safeMessage}</div>
      </div>

      <div class="contact-card">
        <div class="contact-title">¿Necesitas atención inmediata?</div>
        <div class="contact-sub">Puedes comunicarte directamente con nosotros por WhatsApp o responder a este correo:</div>
        <a class="btn-wa" href="${escapeHtml(waClientUrl)}">
          Abrir chat en WhatsApp (+56 9 8767 6879)
        </a>
      </div>
    </div>
    <div class="footer">
      <strong>Tu Poder Virtual</strong> · Soporte Técnico &amp; Desarrollo Web<br>
      Ecuador 1438, Antofagasta, Chile · Tel: +56 9 8767 6879 · ${escapeHtml(adminEmail)} · podervirtual.com
    </div>
  </div>
</body>
</html>
          `;

          const resClient = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${resendKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              from: fromEmail,
              to: [email],
              reply_to: adminEmail,
              subject: `Copia de tu solicitud [Ticket: ${ticketId}] - Tu Poder Virtual`,
              html: clientHtml,
            }),
          });

          if (resClient.ok) {
            emailClientSent = true;
          } else {
            const errClientText = await resClient.text();
            console.error('Error Resend Cliente:', resClient.status, errClientText);
          }
        } catch (errClient) {
          console.error('Excepción Resend Cliente:', errClient);
        }
      }
    }

    // =========================================================================
    // 2. ENVÍO DE NOTIFICACIÓN A TELEGRAM (SI ESTÁ CONFIGURADO BOT_TOKEN & CHAT_ID)
    // =========================================================================
    if (telegramToken && telegramChatId) {
      try {
        const tgLines = [
          '🔔 *NUEVA SOLICITUD WEB - TU PODER VIRTUAL*',
          '━━━━━━━━━━━━━━━━━━━━',
          `🎫 *Ticket:* \`${escapeTelegramMarkdown(ticketId)}\``,
          `📍 *Origen:* ${escapeTelegramMarkdown(source)}`,
          `📅 *Fecha:* ${escapeTelegramMarkdown(nowFormatted)}`,
          `👤 *Nombre:* ${escapeTelegramMarkdown(name || 'No especificado')}`,
          `📱 *Teléfono:* ${escapeTelegramMarkdown(phone || 'No especificado')}`,
          `📧 *Correo:* ${escapeTelegramMarkdown(email || 'No especificado')}`,
          `🛠️ *Servicio:* ${escapeTelegramMarkdown(serviceName)}`,
          ...(modalityName ? [`🧭 *Modalidad:* ${escapeTelegramMarkdown(modalityName)}`] : []),
          '━━━━━━━━━━━━━━━━━━━━',
          '📝 *Requerimiento:*',
          escapeTelegramMarkdown(finalMessage),
          '━━━━━━━━━━━━━━━━━━━━',
          ...(phoneDigits ? [`👉 https://wa.me/${phoneDigits}`] : []),
        ];

        const tgUrl = `https://api.telegram.org/bot${telegramToken}/sendMessage`;
        const resTg = await fetch(tgUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: telegramChatId,
            text: tgLines.join('\n'),
            parse_mode: 'Markdown',
            disable_web_page_preview: true,
          }),
        });

        if (resTg.ok) {
          telegramSent = true;
        } else {
          const errTg = await resTg.text();
          console.error('Error Telegram:', resTg.status, errTg);
        }
      } catch (errTg) {
        console.error('Excepción Telegram:', errTg);
      }
    }

    return jsonResponse(
      {
        success: true,
        message: 'Solicitud procesada con éxito',
        ticketId,
        emailAdminSent,
        emailClientSent,
        telegramSent,
        configuredProviders: {
          resend: Boolean(resendKey),
          telegram: Boolean(telegramToken && telegramChatId),
        },
        note:
          !resendKey && !telegramToken
            ? 'Configura RESEND_API_KEY en Cloudflare Pages para activar el despacho automático de correos.'
            : undefined,
      },
      200,
      origin
    );
  } catch (err: unknown) {
    console.error('Error general en /api/contact:', err);
    return jsonResponse(
      { success: false, error: 'No se pudo procesar la solicitud en este momento.' },
      500,
      origin
    );
  }
};
