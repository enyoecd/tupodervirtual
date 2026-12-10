-- ==============================================================================
-- CLOUDFLARE D1 DATABASE SCHEMA
-- Proyecto: Tu Poder Virtual (/enyo enlaces, herramientas y autenticación)
-- ==============================================================================

-- 1. TABLA DE ENLACES (/enyo)
CREATE TABLE IF NOT EXISTS links (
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
);

CREATE INDEX IF NOT EXISTS idx_links_section_order ON links(section, order_index);

-- 2. TABLA DE USUARIOS PARA ACCESO PRIVADO (/enyo)
-- Nota: puedes escribir inicialmente una contraseña en texto plano en `password_hash`.
-- Al iniciar sesión o al cambiarla con "Olvidé mi contraseña", el sistema la cifra
-- automáticamente con PBKDF2-SHA256 (`pbkdf2$<salt>$<hash>`) y reemplaza el texto plano.
CREATE TABLE IF NOT EXISTS enyo_users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE COLLATE NOCASE,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'editor', -- 'admin' | 'editor'
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_enyo_users_username ON enyo_users(username);
CREATE INDEX IF NOT EXISTS idx_enyo_users_email ON enyo_users(email);

-- 3. TABLA DE SESIONES ACTIVAS (tokens almacenados como hash SHA-256)
CREATE TABLE IF NOT EXISTS enyo_sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  expires_at DATETIME NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES enyo_users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_enyo_sessions_user ON enyo_sessions(user_id);

-- 4. TABLA DE TOKENS DE RECUPERACIÓN DE CONTRASEÑA (expiran en 30 minutos)
CREATE TABLE IF NOT EXISTS enyo_password_resets (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  expires_at DATETIME NOT NULL,
  used_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES enyo_users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_enyo_resets_user ON enyo_password_resets(user_id);

-- ==============================================================================
-- ADMINISTRADOR INICIAL EN D1:
-- El backend crea automáticamente este registro la primera vez que se usa /api/auth/*
-- con estado '!PENDING_PASSWORD_RESET!' (bloqueado hasta que recuperes tu clave
-- desde "Login -> ¿Olvidaste tu contraseña?" usando enyo o enyoecd@gmail.com).
-- También puedes ejecutarlo manualmente en D1 Console:
-- ==============================================================================
INSERT OR IGNORE INTO enyo_users (id, username, email, password_hash, role, is_active)
VALUES ('usr-admin-enyo', 'enyo', 'enyoecd@gmail.com', '!PENDING_PASSWORD_RESET!', 'admin', 1);

INSERT OR IGNORE INTO enyo_users (id, username, email, password_hash, role, is_active)
VALUES ('usr-usuario-enyo', 'usuario', 'usuario@podervirtual.com', 'usuario', 'editor', 1);
