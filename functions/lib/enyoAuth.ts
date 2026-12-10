// ==============================================================================
// CLOUDFLARE PAGES FUNCTIONS — UTILIDADES DE AUTENTICACIÓN /enyo
// Base de datos: Cloudflare D1 (Binding: DB)
// Cifrado de contraseñas: Web Crypto API PBKDF2-SHA256 (100,000 iteraciones)
// Compatible con contraseñas iniciales escritas en texto plano en D1 (auto-upgrade)
// ==============================================================================

export interface D1Result<T = unknown> {
  results?: T[];
  success: boolean;
  error?: string;
  meta?: unknown;
}

export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  all<T = unknown>(): Promise<D1Result<T>>;
  first<T = unknown>(): Promise<T | null>;
  run(): Promise<D1Result>;
}

export interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch(statements: D1PreparedStatement[]): Promise<D1Result[]>;
}

export interface AuthEnv {
  DB?: D1Database;
  RESEND_API_KEY?: string;
  FROM_EMAIL?: string;
  ADMIN_EMAIL?: string;
}

export interface EnyoUserRow {
  id: string;
  username: string;
  email: string;
  password_hash: string;
  role: 'admin' | 'editor';
  is_active: number;
  created_at: string;
  updated_at: string;
}

export interface SafeEnyoUser {
  id: string;
  username: string;
  email: string;
  role: 'admin' | 'editor';
  createdAt?: string;
}

export const SESSION_COOKIE_NAME = 'enyo_session';
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 días
export const RESET_TOKEN_TTL_MS = 1000 * 60 * 30; // 30 minutos
export const SITE_URL = 'https://podervirtual.com';

const ALLOWED_ORIGINS = new Set([
  'https://podervirtual.com',
  'https://www.podervirtual.com',
  'http://localhost:3000',
  'http://localhost:3001',
  'http://localhost:5173',
  'http://localhost:8788',
]);

export const isAllowedOrigin = (origin: string | null): boolean => {
  if (!origin) return true;
  if (ALLOWED_ORIGINS.has(origin)) return true;
  try {
    const parsed = new URL(origin);
    return parsed.hostname.endsWith('.pages.dev') && parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

export const authCorsHeaders = (origin: string | null): Record<string, string> => {
  const headers: Record<string, string> = {
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Credentials': 'true',
    'Cache-Control': 'no-store',
    'X-Robots-Tag': 'noindex, nofollow, noarchive, nosnippet',
    Vary: 'Origin',
  };
  if (origin && isAllowedOrigin(origin)) {
    headers['Access-Control-Allow-Origin'] = origin;
  }
  return headers;
};

export const authJsonResponse = (
  data: unknown,
  status = 200,
  origin: string | null = null,
  extraHeaders: Record<string, string> = {}
): Response => {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...authCorsHeaders(origin),
      ...extraHeaders,
    },
  });
};

export const ensureAuthTables = async (db: D1Database): Promise<void> => {
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS enyo_users (
        id TEXT PRIMARY KEY,
        username TEXT NOT NULL UNIQUE COLLATE NOCASE,
        email TEXT NOT NULL UNIQUE COLLATE NOCASE,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'editor',
        is_active INTEGER NOT NULL DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`
    )
    .run();

  await db
    .prepare(`CREATE INDEX IF NOT EXISTS idx_enyo_users_username ON enyo_users(username)`)
    .run();

  await db
    .prepare(`CREATE INDEX IF NOT EXISTS idx_enyo_users_email ON enyo_users(email)`)
    .run();

  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS enyo_sessions (
        token_hash TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        expires_at DATETIME NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES enyo_users(id) ON DELETE CASCADE
      )`
    )
    .run();

  await db
    .prepare(`CREATE INDEX IF NOT EXISTS idx_enyo_sessions_user ON enyo_sessions(user_id)`)
    .run();

  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS enyo_password_resets (
        token_hash TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        expires_at DATETIME NOT NULL,
        used_at DATETIME,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES enyo_users(id) ON DELETE CASCADE
      )`
    )
    .run();

  await db
    .prepare(`CREATE INDEX IF NOT EXISTS idx_enyo_resets_user ON enyo_password_resets(user_id)`)
    .run();

  // Sembrar automáticamente el superadministrador inicial (enyo) y el usuario de prueba/colaborador (usuario).
  // 'enyo' usa '!PENDING_PASSWORD_RESET!' para exigir recuperación por correo;
  // 'usuario' inicia con clave 'usuario' (rol 'editor': solo puede agregar enlaces en 'Enlaces Usuario') y se cifra en su primer login.
  await db
    .prepare(
      `INSERT OR IGNORE INTO enyo_users (id, username, email, password_hash, role, is_active)
       VALUES ('usr-admin-enyo', 'enyo', 'enyoecd@gmail.com', '!PENDING_PASSWORD_RESET!', 'admin', 1)`
    )
    .run();

  await db
    .prepare(
      `INSERT OR IGNORE INTO enyo_users (id, username, email, password_hash, role, is_active)
       VALUES ('usr-usuario-enyo', 'usuario', 'usuario@podervirtual.com', 'usuario', 'editor', 1)`
    )
    .run();
};

const bytesToHex = (bytes: Uint8Array): string =>
  Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

const hexToBytes = (hex: string): Uint8Array<ArrayBuffer> => {
  const clean = hex.trim();
  const buffer = new ArrayBuffer(clean.length / 2);
  const out = new Uint8Array(buffer);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
};

const timingSafeEqualBytes = (a: Uint8Array, b: Uint8Array): boolean => {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
};

export const generateRandomToken = (byteLength = 32): string => {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return bytesToHex(bytes);
};

export const sha256Hex = async (value: string): Promise<string> => {
  const encoded = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', encoded);
  return bytesToHex(new Uint8Array(digest));
};

const PBKDF2_ITERATIONS = 100000;

export const hashPassword = async (plainPassword: string): Promise<string> => {
  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(plainPassword),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );
  return `pbkdf2$${bytesToHex(salt)}$${bytesToHex(new Uint8Array(derivedBits))}`;
};

/**
 * Verifica una contraseña contra el valor guardado en D1.
 * - Si empieza con `pbkdf2$`, valida el hash PBKDF2-SHA256.
 * - Si está en texto plano (escrita manualmente por el admin en D1 Console),
 *   compara en tiempo constante y marca `needsUpgrade = true` para cifrarla automáticamente.
 */
export const verifyPassword = async (
  plainPassword: string,
  storedValue: string
): Promise<{ valid: boolean; needsUpgrade: boolean }> => {
  if (!storedValue || storedValue === '!PENDING_PASSWORD_RESET!') {
    return { valid: false, needsUpgrade: false };
  }

  if (storedValue.startsWith('pbkdf2$')) {
    const parts = storedValue.split('$');
    if (parts.length !== 3) return { valid: false, needsUpgrade: false };
    const [, saltHex, hashHex] = parts;
    if (!saltHex || !hashHex || saltHex.length % 2 !== 0 || hashHex.length % 2 !== 0) {
      return { valid: false, needsUpgrade: false };
    }
    const salt = hexToBytes(saltHex);
    const expectedHash = hexToBytes(hashHex);
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(plainPassword),
      'PBKDF2',
      false,
      ['deriveBits']
    );
    const derivedBits = await crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt,
        iterations: PBKDF2_ITERATIONS,
        hash: 'SHA-256',
      },
      keyMaterial,
      256
    );
    const actualHash = new Uint8Array(derivedBits);
    return {
      valid: timingSafeEqualBytes(actualHash, expectedHash),
      needsUpgrade: false,
    };
  }

  // Comparación en tiempo constante para contraseñas iniciales en texto plano en D1
  const enc = new TextEncoder();
  const a = enc.encode(plainPassword);
  const b = enc.encode(storedValue);
  const valid = timingSafeEqualBytes(a, b);
  return { valid, needsUpgrade: valid };
};

export const getCookieValue = (request: Request, cookieName: string): string | null => {
  const cookieHeader = request.headers.get('Cookie');
  if (!cookieHeader) return null;
  const parts = cookieHeader.split(';');
  for (const part of parts) {
    const [rawName, ...rest] = part.trim().split('=');
    if (rawName === cookieName) {
      return decodeURIComponent(rest.join('='));
    }
  }
  return null;
};

export const extractSessionToken = (request: Request): string | null => {
  const fromCookie = getCookieValue(request, SESSION_COOKIE_NAME);
  if (fromCookie) return fromCookie;

  const authHeader = request.headers.get('Authorization');
  if (authHeader && authHeader.toLowerCase().startsWith('bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) return token;
  }
  return null;
};

export const buildSessionCookie = (request: Request, token: string, maxAgeSeconds: number): string => {
  const url = new URL(request.url);
  const isSecure = url.protocol === 'https:';
  const attrs = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (isSecure) attrs.push('Secure');
  return attrs.join('; ');
};

export const createSession = async (db: D1Database, userId: string): Promise<string> => {
  // Limpiar sesiones expiradas oportunistamente
  await db.prepare(`DELETE FROM enyo_sessions WHERE expires_at <= CURRENT_TIMESTAMP`).run();

  const rawToken = generateRandomToken(32);
  const tokenHash = await sha256Hex(rawToken);
  const expiresAtIso = new Date(Date.now() + SESSION_TTL_SECONDS * 1000)
    .toISOString()
    .replace('T', ' ')
    .slice(0, 19);

  await db
    .prepare(
      `INSERT INTO enyo_sessions (token_hash, user_id, expires_at)
       VALUES (?, ?, ?)`
    )
    .bind(tokenHash, userId, expiresAtIso)
    .run();

  return rawToken;
};

export const getAuthenticatedUser = async (
  request: Request,
  env: AuthEnv
): Promise<SafeEnyoUser | null> => {
  if (!env.DB) return null;
  await ensureAuthTables(env.DB);

  const rawToken = extractSessionToken(request);
  if (!rawToken) return null;

  const tokenHash = await sha256Hex(rawToken);

  const row = await env.DB.prepare(
    `SELECT u.id, u.username, u.email, u.role, u.is_active, u.created_at
     FROM enyo_sessions s
     JOIN enyo_users u ON u.id = s.user_id
     WHERE s.token_hash = ?
       AND s.expires_at > CURRENT_TIMESTAMP
       AND u.is_active = 1
     LIMIT 1`
  )
    .bind(tokenHash)
    .first<Pick<EnyoUserRow, 'id' | 'username' | 'email' | 'role' | 'is_active' | 'created_at'>>();

  if (!row) return null;

  return {
    id: row.id,
    username: row.username,
    email: row.email,
    role: row.role === 'admin' ? 'admin' : 'editor',
    createdAt: row.created_at,
  };
};

export const escapeHtml = (input: string): string =>
  input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
