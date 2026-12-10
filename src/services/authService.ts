export interface AuthUser {
  id: string;
  username: string;
  email: string;
  role: 'admin' | 'editor';
  createdAt?: string;
}

export interface AuthMeResponse {
  authenticated: boolean;
  user: AuthUser | null;
  d1Available?: boolean;
}

export interface AuthActionResult {
  success: boolean;
  user?: AuthUser;
  message?: string;
  error?: string;
}

export const authService = {
  async getSession(): Promise<AuthMeResponse> {
    try {
      const res = await fetch('/api/auth/me', {
        method: 'GET',
        headers: { Accept: 'application/json' },
        credentials: 'include',
      });
      if (!res.ok) {
        return { authenticated: false, user: null, d1Available: false };
      }
      return (await res.json()) as AuthMeResponse;
    } catch {
      return { authenticated: false, user: null, d1Available: false };
    }
  },

  async login(identifier: string, password: string): Promise<AuthActionResult> {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ identifier, password }),
      });
      const json = (await res.json()) as AuthActionResult;
      if (!res.ok) {
        return { success: false, error: json.error || 'No se pudo iniciar sesión.' };
      }
      return json;
    } catch {
      return {
        success: false,
        error: 'No hay conexión con la API de autenticación (/api/auth/login). Ejecuta en Cloudflare Pages.',
      };
    }
  },

  async logout(): Promise<void> {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
    } catch {
      // ignore
    }
  },

  async forgotPassword(identifier: string): Promise<AuthActionResult> {
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ identifier }),
      });
      const json = (await res.json()) as AuthActionResult;
      if (!res.ok) {
        return { success: false, error: json.error || 'No se pudo enviar el correo de recuperación.' };
      }
      return json;
    } catch {
      return {
        success: false,
        error: 'No se pudo contactar con el servidor de recuperación.',
      };
    }
  },

  async verifyResetToken(token: string): Promise<{ valid: boolean; username?: string; error?: string }> {
    try {
      const res = await fetch(`/api/auth/reset-password?token=${encodeURIComponent(token)}`, {
        method: 'GET',
        headers: { Accept: 'application/json' },
      });
      return (await res.json()) as { valid: boolean; username?: string; error?: string };
    } catch {
      return { valid: false, error: 'No se pudo verificar el enlace de recuperación.' };
    }
  },

  async resetPassword(token: string, newPassword: string): Promise<AuthActionResult> {
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ token, newPassword }),
      });
      const json = (await res.json()) as AuthActionResult;
      if (!res.ok) {
        return { success: false, error: json.error || 'No se pudo actualizar la contraseña.' };
      }
      return json;
    } catch {
      return { success: false, error: 'Error de conexión al guardar la nueva contraseña.' };
    }
  },

  async listUsers(): Promise<{ success: boolean; users: AuthUser[]; error?: string }> {
    try {
      const res = await fetch('/api/auth/users', {
        method: 'GET',
        headers: { Accept: 'application/json' },
        credentials: 'include',
      });
      const json = (await res.json()) as { success?: boolean; users?: AuthUser[]; error?: string };
      if (!res.ok || !json.success) {
        return { success: false, users: [], error: json.error || 'No se pudieron cargar los usuarios.' };
      }
      return { success: true, users: json.users || [] };
    } catch {
      return { success: false, users: [], error: 'Error conectando con /api/auth/users.' };
    }
  },

  async createUser(payload: {
    username: string;
    email: string;
    password: string;
    role: 'admin' | 'editor';
  }): Promise<AuthActionResult> {
    try {
      const res = await fetch('/api/auth/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as AuthActionResult;
      if (!res.ok) {
        return { success: false, error: json.error || 'No se pudo crear el usuario.' };
      }
      return json;
    } catch {
      return { success: false, error: 'Error de conexión al crear el usuario.' };
    }
  },

  async deleteUser(id: string): Promise<AuthActionResult> {
    try {
      const res = await fetch(`/api/auth/users?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Accept: 'application/json' },
        credentials: 'include',
      });
      const json = (await res.json()) as AuthActionResult;
      if (!res.ok) {
        return { success: false, error: json.error || 'No se pudo eliminar el usuario.' };
      }
      return json;
    } catch {
      return { success: false, error: 'Error de conexión al eliminar el usuario.' };
    }
  },
};
