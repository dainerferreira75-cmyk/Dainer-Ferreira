import { CalendarClock, CheckCircle2, LogOut, RefreshCw, ShieldCheck, UserCheck } from 'lucide-react';
import { PORTAL_IMAGES } from '../data/classroomContent';
import type { PortalSessionData } from '../types/portal';
import { ResilientImage } from './ResilientImage';

interface PrivateDashboardProps {
  session: PortalSessionData;
  onLogout: () => void;
  onRefresh: () => void;
  refreshing: boolean;
  loggingOut: boolean;
}

function formatDateTime(iso: string | null): string {
  if (!iso) return 'Sin accesos previos registrados';
  try {
    return new Intl.DateTimeFormat('es-CO', {
      dateStyle: 'long',
      timeStyle: 'medium',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function formatShortDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('es-CO', {
      dateStyle: 'medium',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function formatShortTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('es-CO', {
      timeStyle: 'medium',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function PrivateDashboard({
  session,
  onLogout,
  onRefresh,
  refreshing,
  loggingOut,
}: PrivateDashboardProps) {
  const { user, ultimoAcceso, totalAccesos, historialAccesos } = session;

  return (
    <section
      id="panel-privado"
      className="mx-auto max-w-6xl px-4 pt-8 pb-12 sm:px-6 lg:px-8 lg:pt-10"
    >
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-5">
            <ResilientImage
              src={PORTAL_IMAGES.studentAvatar}
              alt={`Retrato de perfil para ${user.nombre}`}
              fallbackTitle={user.nombre.slice(0, 2).toUpperCase()}
              fallbackIcon={<UserCheck className="h-6 w-6 text-blue-700" />}
              className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl object-cover border border-slate-200 shrink-0"
            />
            <div>
              <p className="text-xs font-medium text-emerald-700 flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Sesión autenticada en Mi Portal</span>
              </p>
              <h1 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-slate-900 text-balance">
                Bienvenido, {user.nombre}
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                <span>{user.correo}</span>
                <span aria-hidden="true" className="mx-2 text-slate-300">
                  ·
                </span>
                <span>Cuenta registrada el {formatShortDate(user.creadoEn)}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onRefresh}
              disabled={refreshing}
              className="min-h-[40px] inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
              <span>Actualizar historial</span>
            </button>
            <button
              type="button"
              onClick={onLogout}
              disabled={loggingOut}
              className="min-h-[40px] inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>{loggingOut ? 'Saliendo...' : 'Cerrar sesión'}</span>
            </button>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 border-t border-slate-200 pt-6 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-xs text-slate-500">Usuario autenticado</p>
            <p className="mt-1 text-base font-semibold text-slate-900 truncate">{user.nombre}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Correo electrónico</p>
            <p className="mt-1 text-base font-semibold text-slate-900 truncate">{user.correo}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Fecha y hora de ingreso</p>
            <p className="mt-1 text-sm font-semibold text-slate-900 tabular-nums">
              {formatDateTime(ultimoAcceso)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Inicios guardados en Neon</p>
            <p className="mt-1 font-display text-2xl font-semibold text-blue-700 tabular-nums">
              {totalAccesos}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <ResilientImage
            src={PORTAL_IMAGES.securityVault}
            alt="Tarjeta institucional de acceso seguro sobre escritorio arquitectónico"
            fallbackTitle="Credencial Institucional Segura"
            fallbackIcon={<ShieldCheck className="h-8 w-8 text-blue-700" />}
            className="aspect-[4/3] w-full object-cover"
          />
          <div className="p-6">
            <h2 className="font-display text-xl font-semibold text-slate-900">
              Tarjeta de información y seguridad
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Este panel privado confirma que tu identidad fue verificada en el servidor. Tu
              contraseña se almacena como hash criptográfico en la tabla{' '}
              <code className="font-mono text-xs text-slate-800">usuarios</code> y cada inicio de
              sesión queda auditado en{' '}
              <code className="font-mono text-xs text-slate-800">inicios_sesion</code>.
            </p>
            <dl className="mt-5 space-y-3 border-t border-slate-200 pt-4 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">Cifrado de contraseña</dt>
                <dd className="font-mono text-xs font-medium text-slate-900">bcrypt (12 rondas)</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">Protección de sesión</dt>
                <dd className="font-mono text-xs font-medium text-slate-900">
                  Cookie HttpOnly firmada
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">ID de usuario en Neon</dt>
                <dd className="font-mono text-xs font-medium text-slate-900 tabular-nums">
                  #{user.id}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <div
          id="historial-accesos"
          className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"
        >
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-xl font-semibold text-slate-900">
                Historial de inicios de sesión en Neon
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Registros recientes de la tabla{' '}
                <code className="font-mono text-xs text-slate-800">inicios_sesion</code> para tu
                cuenta.
              </p>
            </div>
            <span className="text-xs font-medium text-slate-500 tabular-nums">
              {historialAccesos.length} registros mostrados
            </span>
          </div>

          {historialAccesos.length === 0 ? (
            <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-6 text-center">
              <CalendarClock className="mx-auto h-7 w-7 text-slate-400" />
              <p className="mt-3 text-sm font-medium text-slate-900">
                Cuenta creada correctamente
              </p>
              <p className="mt-1 text-sm text-slate-600 max-w-md mx-auto">
                Acabas de registrar tu usuario en <code className="font-mono text-xs">usuarios</code>.
                Cierra sesión e inicia sesión con tu correo y contraseña para registrar tu primer
                evento en <code className="font-mono text-xs">inicios_sesion</code>.
              </p>
            </div>
          ) : (
            <div className="mt-6 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                    <th className="py-3 pr-4">Registro</th>
                    <th className="py-3 pr-4">Fecha</th>
                    <th className="py-3 pr-4">Hora exacta</th>
                    <th className="py-3 text-right">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {historialAccesos.map((item, idx) => (
                    <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 pr-4 font-mono text-xs text-slate-600 tabular-nums">
                        #{item.id}
                      </td>
                      <td className="py-3 pr-4 text-slate-900 tabular-nums">
                        {formatShortDate(item.fechaHora)}
                      </td>
                      <td className="py-3 pr-4 font-mono text-xs text-slate-700 tabular-nums">
                        {formatShortTime(item.fechaHora)}
                      </td>
                      <td className="py-3 text-right">
                        <span className="inline-flex items-center justify-end gap-1.5 text-xs font-medium text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                          <span>{idx === 0 ? 'Sesión actual' : 'Acceso guardado'}</span>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
