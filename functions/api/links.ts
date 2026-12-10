// ==============================================================================
// CLOUDFLARE PAGES FUNCTIONS: /api/links
// Base de datos: Cloudflare D1 (Binding: DB)
// Escrituras protegidas por sesión en /api/auth/*
// ==============================================================================
import {
  AuthEnv,
  D1Database,
  SafeEnyoUser,
  ensureAuthTables,
  getAuthenticatedUser,
  isAllowedOrigin,
} from '../lib/enyoAuth';

interface Env extends AuthEnv {
  DB?: D1Database;
}

interface LinkRow {
  id: string;
  section: string;
  title: string;
  url: string;
  description: string | null;
  tag: string | null;
  provider: string | null;
  badge_color: string | null;
  order_index: number;
}

const corsHeadersFor = (origin: string | null): Record<string, string> => {
  const headers: Record<string, string> = {
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Credentials': 'true',
    'Cache-Control': 'no-store',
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
      ...corsHeadersFor(origin),
    },
  });
};

const requireAuthIfUsersExist = async (
  request: Request,
  env: Env,
  requireAdmin = false
): Promise<{ authorized: boolean; user?: SafeEnyoUser | null; errorResponse?: Response }> => {
  const origin = request.headers.get('Origin');
  if (!env.DB) {
    return {
      authorized: false,
      errorResponse: jsonResponse({ error: 'Cloudflare D1 binding (DB) no configurado' }, 500, origin),
    };
  }
  await ensureAuthTables(env.DB);
  const countRow = await env.DB.prepare(`SELECT COUNT(*) AS total FROM enyo_users WHERE is_active = 1`).first<{
    total: number;
  }>();
  const hasUsers = Number(countRow?.total || 0) > 0;
  if (!hasUsers) {
    return { authorized: true, user: null };
  }
  const user = await getAuthenticatedUser(request, env);
  if (!user) {
    return {
      authorized: false,
      errorResponse: jsonResponse(
        { success: false, error: 'Debes iniciar sesión para realizar esta acción.' },
        401,
        origin
      ),
    };
  }
  if (requireAdmin && user.role !== 'admin') {
    return {
      authorized: false,
      errorResponse: jsonResponse(
        { success: false, error: 'Solo el administrador puede editar, reordenar o eliminar enlaces.' },
        403,
        origin
      ),
    };
  }
  return { authorized: true, user };
};

/**
 * Asegura de manera automática que la tabla 'links' y su índice existan en D1.
 * De esta forma, el usuario no sufrirá nunca el error 'no such table: links'.
 */
async function ensureTable(db: D1Database): Promise<void> {
  try {
    await db
      .prepare(
        `CREATE TABLE IF NOT EXISTS links (
          id TEXT PRIMARY KEY,
          section TEXT NOT NULL,
          title TEXT NOT NULL,
          url TEXT NOT NULL,
          description TEXT,
          tag TEXT,
          provider TEXT,
          badge_color TEXT,
          order_index INTEGER NOT NULL DEFAULT 0,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`
      )
      .run();

    await db
      .prepare(`CREATE INDEX IF NOT EXISTS idx_links_section_order ON links(section, order_index)`)
      .run();
  } catch (err) {
    console.error('Error in ensureTable:', err);
  }
}

export const onRequestOptions = async (context: { request: Request }) => {
  const origin = context.request.headers.get('Origin');
  return new Response(null, {
    status: 204,
    headers: corsHeadersFor(origin),
  });
};

// 1. OBTENER ENLACES (GET)
export const onRequestGet = async (context: { request: Request; env: Env }) => {
  const origin = context.request.headers.get('Origin');
  try {
    const { env } = context;
    if (!env.DB) {
      return jsonResponse(
        { error: 'Cloudflare D1 binding (DB) no configurado en Settings > Functions' },
        500,
        origin
      );
    }

    // Auto-inicialización segura de la tabla
    await ensureTable(env.DB);

    const query = `
      SELECT id, section, title, url, description, tag, provider, badge_color, order_index
      FROM links
      ORDER BY section ASC, order_index ASC
    `;
    const result = await env.DB.prepare(query).all<LinkRow>();

    // Mapear snake_case de SQLite a camelCase para el frontend React
    const formatted = (result.results || []).map((row) => ({
      id: row.id,
      section: row.section,
      title: row.title,
      url: row.url,
      description: row.description || '',
      tag: row.tag || 'General',
      provider: row.provider || undefined,
      badgeColor: row.badge_color || undefined,
      order_index: row.order_index,
    }));

    return jsonResponse({ success: true, data: formatted }, 200, origin);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return jsonResponse({ success: false, error: message }, 500, origin);
  }
};

// 2. CREAR NUEVO ENLACE O SEMBRAR DATOS (POST)
export const onRequestPost = async (context: { request: Request; env: Env }) => {
  const origin = context.request.headers.get('Origin');
  try {
    const { request, env } = context;
    if (!env.DB) {
      return jsonResponse({ error: 'Cloudflare D1 binding (DB) no configurado' }, 500, origin);
    }

    await ensureTable(env.DB);

    const body = (await request.json()) as {
      action?: string;
      links?: {
        id: string;
        section: string;
        title: string;
        url: string;
        description?: string;
        tag?: string;
        provider?: string;
        badgeColor?: string;
        order_index?: number;
      }[];
      id?: string;
      section?: string;
      title?: string;
      url?: string;
      description?: string;
      tag?: string;
      provider?: string;
      badgeColor?: string;
      order_index?: number;
    };

    // Soporte para sembrar enlaces masivamente desde el frontend solo si la BD está vacía
    if (body.action === 'seed' && Array.isArray(body.links) && body.links.length > 0) {
      const existingCount = await env.DB.prepare(`SELECT COUNT(*) AS total FROM links`).first<{
        total: number;
      }>();
      if (Number(existingCount?.total || 0) > 0) {
        const authCheck = await requireAuthIfUsersExist(request, env, true);
        if (!authCheck.authorized && authCheck.errorResponse) return authCheck.errorResponse;
      }

      const statements = body.links.map((link) =>
        env.DB!.prepare(
          `INSERT OR IGNORE INTO links (id, section, title, url, description, tag, provider, badge_color, order_index)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
        ).bind(
          link.id,
          link.section,
          link.title,
          link.url,
          link.description || '',
          link.tag || 'General',
          link.provider || null,
          link.badgeColor || null,
          link.order_index ?? 0
        )
      );

      // Enviar en bloques de hasta 40 declaraciones para respetar límites de D1
      for (let i = 0; i < statements.length; i += 40) {
        const chunk = statements.slice(i, i + 40);
        await env.DB!.batch(chunk);
      }

      return jsonResponse(
        {
          success: true,
          message: `Se sincronizaron exitosamente ${body.links.length} enlaces en Cloudflare D1`,
        },
        200,
        origin
      );
    }

    const authCheck = await requireAuthIfUsersExist(request, env, false);
    if (!authCheck.authorized && authCheck.errorResponse) return authCheck.errorResponse;

    if (!body.title || !body.url || !body.section) {
      return jsonResponse({ error: 'Faltan campos obligatorios (title, url, section)' }, 400, origin);
    }

    // Los usuarios no administradores solo pueden agregar en la sección 'user-links' (Enlaces Usuario)
    const targetSection =
      authCheck.user && authCheck.user.role !== 'admin' ? 'user-links' : body.section;

    const id = body.id || `link-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const orderIndex = body.order_index ?? 999;

    const query = `
      INSERT INTO links (id, section, title, url, description, tag, provider, badge_color, order_index)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    await env.DB.prepare(query)
      .bind(
        id,
        targetSection,
        body.title,
        body.url,
        body.description || '',
        body.tag || 'General',
        body.provider || null,
        body.badgeColor || null,
        orderIndex
      )
      .run();

    return jsonResponse(
      { success: true, id, section: targetSection, message: 'Enlace creado exitosamente' },
      200,
      origin
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return jsonResponse({ success: false, error: message }, 500, origin);
  }
};

// 3. EDITAR ENLACE O REORDENAR LOTES (PUT)
export const onRequestPut = async (context: { request: Request; env: Env }) => {
  const origin = context.request.headers.get('Origin');
  try {
    const { request, env } = context;
    if (!env.DB) {
      return jsonResponse({ error: 'Cloudflare D1 binding (DB) no configurado' }, 500, origin);
    }

    const authCheck = await requireAuthIfUsersExist(request, env, true);
    if (!authCheck.authorized && authCheck.errorResponse) return authCheck.errorResponse;

    await ensureTable(env.DB);

    const body = (await request.json()) as {
      reorder?: { id: string; order_index: number }[];
      id?: string;
      section?: string;
      title?: string;
      url?: string;
      description?: string;
      tag?: string;
      provider?: string;
      badgeColor?: string;
      order_index?: number;
    };

    // Caso A: Reordenar por lote (Drag & Drop masivo)
    if (Array.isArray(body.reorder) && body.reorder.length > 0) {
      const statements = body.reorder.map((item) =>
        env.DB!.prepare('UPDATE links SET order_index = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').bind(
          item.order_index,
          item.id
        )
      );

      // Ejecutar en lotes de 40
      for (let i = 0; i < statements.length; i += 40) {
        const chunk = statements.slice(i, i + 40);
        await env.DB!.batch(chunk);
      }

      return jsonResponse({ success: true, message: 'Orden de enlaces actualizado en D1' }, 200, origin);
    }

    // Caso B: Editar un enlace individual
    if (!body.id) {
      return jsonResponse({ error: 'Se requiere id para actualizar' }, 400, origin);
    }

    const query = `
      UPDATE links
      SET section = COALESCE(?, section),
          title = COALESCE(?, title),
          url = COALESCE(?, url),
          description = COALESCE(?, description),
          tag = COALESCE(?, tag),
          provider = ?,
          badge_color = COALESCE(?, badge_color),
          order_index = COALESCE(?, order_index),
          updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
    `;

    await env.DB.prepare(query)
      .bind(
        body.section || null,
        body.title || null,
        body.url || null,
        body.description ?? null,
        body.tag || null,
        body.provider ?? null,
        body.badgeColor || null,
        body.order_index ?? null,
        body.id
      )
      .run();

    return jsonResponse({ success: true, message: 'Enlace actualizado en D1' }, 200, origin);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return jsonResponse({ success: false, error: message }, 500, origin);
  }
};

// 4. ELIMINAR ENLACE (DELETE)
export const onRequestDelete = async (context: { request: Request; env: Env }) => {
  const origin = context.request.headers.get('Origin');
  try {
    const { request, env } = context;
    if (!env.DB) {
      return jsonResponse({ error: 'Cloudflare D1 binding (DB) no configurado' }, 500, origin);
    }

    const authCheck = await requireAuthIfUsersExist(request, env, true);
    if (!authCheck.authorized && authCheck.errorResponse) return authCheck.errorResponse;

    await ensureTable(env.DB);

    const url = new URL(request.url);
    let id = url.searchParams.get('id');

    if (!id) {
      try {
        const body = (await request.json()) as { id?: string };
        id = body?.id || null;
      } catch {
        // no body
      }
    }

    if (!id) {
      return jsonResponse({ error: 'Se requiere id para eliminar' }, 400, origin);
    }

    await env.DB.prepare('DELETE FROM links WHERE id = ?').bind(id).run();

    return jsonResponse({ success: true, message: `Enlace ${id} eliminado de D1` }, 200, origin);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return jsonResponse({ success: false, error: message }, 500, origin);
  }
};
