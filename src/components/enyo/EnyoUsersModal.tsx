import React, { useState, useEffect, useCallback } from 'react';
import {
  X,
  UserPlus,
  Users,
  Trash2,
  Shield,
  User,
  Mail,
  Lock,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { authService, AuthUser } from '../../services/authService';
import { EnyoConfirmModal } from './EnyoConfirmModal';

interface EnyoUsersModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: AuthUser;
}

export const EnyoUsersModal: React.FC<EnyoUsersModalProps> = ({
  isOpen,
  onClose,
  currentUser,
}) => {
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [loadingList, setLoadingList] = useState(false);

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'editor' | 'admin'>('editor');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [userPendingDelete, setUserPendingDelete] = useState<AuthUser | null>(null);

  const loadUsers = useCallback(async () => {
    setLoadingList(true);
    const res = await authService.listUsers();
    setLoadingList(false);
    if (res.success) {
      setUsers(res.users);
    } else if (res.error) {
      setErrorMsg(res.error);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      setErrorMsg(null);
      setSuccessMsg(null);
      loadUsers();
    }
  }, [isOpen, loadUsers]);

  if (!isOpen) return null;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!username.trim() || !email.trim() || !password) {
      setErrorMsg('Completa usuario, correo electrónico y contraseña.');
      return;
    }

    setSubmitting(true);
    const res = await authService.createUser({
      username: username.trim(),
      email: email.trim(),
      password,
      role,
    });
    setSubmitting(false);

    if (res.success) {
      setSuccessMsg(res.message || 'Usuario creado correctamente.');
      setUsername('');
      setEmail('');
      setPassword('');
      setRole('editor');
      loadUsers();
    } else {
      setErrorMsg(res.error || 'No se pudo crear el usuario.');
    }
  };

  const handleDelete = (u: AuthUser) => {
    setUserPendingDelete(u);
  };

  const handleConfirmDeleteUser = async () => {
    if (!userPendingDelete) return;
    const u = userPendingDelete;
    setUserPendingDelete(null);
    setErrorMsg(null);
    setSuccessMsg(null);
    const res = await authService.deleteUser(u.id);
    if (res.success) {
      setSuccessMsg(`Usuario "${u.username}" eliminado.`);
      loadUsers();
    } else {
      setErrorMsg(res.error || 'No se pudo eliminar el usuario.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm">
      <div className="w-full max-w-xl rounded-2xl bg-slate-900 border border-cyan-500/30 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-950/90 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-mono font-bold text-sm text-white">Gestión de Usuarios</h3>
              <p className="text-[11px] font-mono text-slate-400">
                Solo Administrador · [{currentUser.username}]
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Cerrar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6 overflow-y-auto">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-mono flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Formulario Añadir Usuario */}
          <form onSubmit={handleCreate} className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider">
              <UserPlus className="w-4 h-4" />
              <span>Añadir nuevo usuario</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1">Usuario</label>
                <div className="relative flex items-center">
                  <User className="w-3.5 h-3.5 text-slate-500 absolute left-3 pointer-events-none" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="ej. carlos"
                    className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-900 border border-slate-700 focus:border-cyan-500 text-xs text-white font-mono outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1">Correo (para recuperación)</label>
                <div className="relative flex items-center">
                  <Mail className="w-3.5 h-3.5 text-slate-500 absolute left-3 pointer-events-none" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="usuario@correo.com"
                    className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-900 border border-slate-700 focus:border-cyan-500 text-xs text-white font-mono outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1">
                  Contraseña inicial (se cifra en BD)
                </label>
                <div className="relative flex items-center">
                  <Lock className="w-3.5 h-3.5 text-slate-500 absolute left-3 pointer-events-none" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-900 border border-slate-700 focus:border-cyan-500 text-xs text-white font-mono outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1">Rol</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value === 'admin' ? 'admin' : 'editor')}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 focus:border-cyan-500 text-xs text-white font-mono outline-none cursor-pointer"
                >
                  <option value="editor">Usuario (solo agregar en Enlaces Usuario)</option>
                  <option value="admin">Superadministrador (todo + añadir usuarios)</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-60 text-slate-950 font-mono font-bold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>{submitting ? 'Creando usuario...' : 'Crear usuario'}</span>
            </button>
          </form>

          {/* Lista de usuarios */}
          <div className="space-y-2.5">
            <div className="text-xs font-mono text-slate-400 uppercase tracking-wider">
              Usuarios autorizados ({users.length})
            </div>

            {loadingList ? (
              <p className="text-xs font-mono text-slate-500 py-3">Cargando usuarios...</p>
            ) : users.length === 0 ? (
              <p className="text-xs font-mono text-slate-500 py-3">No hay usuarios registrados.</p>
            ) : (
              <div className="space-y-2">
                {users.map((u) => (
                  <div
                    key={u.id}
                    className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-sm text-white truncate">
                          {u.username}
                        </span>
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded border inline-flex items-center gap-1 ${
                            u.role === 'admin'
                              ? 'border-emerald-500/40 text-emerald-300 bg-emerald-500/10'
                              : 'border-slate-700 text-slate-300 bg-slate-800/80'
                          }`}
                        >
                          {u.role === 'admin' && <Shield className="w-2.5 h-2.5" />}
                          {u.role === 'admin' ? 'Admin' : 'Editor'}
                        </span>
                        {u.id === currentUser.id && (
                          <span className="text-[10px] font-mono text-cyan-400">(Tú)</span>
                        )}
                      </div>
                      <p className="text-[11px] font-mono text-slate-400 truncate mt-0.5">{u.email}</p>
                    </div>

                    {u.id !== currentUser.id && (
                      <button
                        type="button"
                        onClick={() => handleDelete(u)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer shrink-0"
                        title={`Eliminar a ${u.username}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <EnyoConfirmModal
        isOpen={Boolean(userPendingDelete)}
        title="Eliminar usuario"
        itemName={userPendingDelete?.username || ''}
        description="Se revocará el acceso y se eliminará este usuario de la base de datos."
        confirmLabel="Sí, eliminar"
        cancelLabel="No"
        onConfirm={handleConfirmDeleteUser}
        onCancel={() => setUserPendingDelete(null)}
      />
    </div>
  );
};
