import { AlertCircle, BookOpen, CheckCircle2, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { EXAM_OVERVIEW, PORTAL_IMAGES } from '../data/classroomContent';
import type { PortalSessionData } from '../types/portal';
import { ResilientImage } from './ResilientImage';

interface AuthSectionProps {
  mode: 'login' | 'register';
  onModeChange: (mode: 'login' | 'register') => void;
  onAuthenticated: (data: PortalSessionData) => void;
  databaseConnected: boolean | null;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AuthSection({
  mode,
  onModeChange,
  onAuthenticated,
  databaseConnected,
}: AuthSectionProps) {
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  function switchTab(nextMode: 'login' | 'register') {
    onModeChange(nextMode);
    setErrorMessage(null);
    setInfoMessage(null);
  }

  function validateForm(): string | null {
    const cleanCorreo = correo.trim().toLowerCase();
    if (mode === 'register') {
      const cleanNombre = nombre.trim();
      if (cleanNombre.length < 2) {
        return 'Escribe tu nombre completo (mínimo 2 caracteres).';
      }
      if (cleanNombre.length > 100) {
        return 'El nombre no puede superar los 100 caracteres.';
      }
    }

    if (!EMAIL_PATTERN.test(cleanCorreo)) {
      return 'Ingresa un correo electrónico con formato válido.';
    }

    if (mode === 'register') {
      if (password.length < 8) {
        return 'La contraseña debe tener al menos 8 caracteres.';
      }
      if (password !== confirmPassword) {
        return 'Las contraseñas no coinciden. Verifica ambos campos.';
      }
    } else if (password.length === 0) {
      return 'Ingresa tu contraseña para continuar.';
    }

    return null;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);

    const validationError = validateForm();
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const payload =
        mode === 'register'
          ? {
              nombre: nombre.trim(),
              correo: correo.trim().toLowerCase(),
              password,
            }
          : {
              correo: correo.trim().toLowerCase(),
              password,
            };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'MiPortal',
        },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as Partial<PortalSessionData> & {
        error?: string;
      };

      if (!res.ok) {
        setErrorMessage(data.error ?? 'No se pudo completar la operación. Intenta nuevamente.');
        return;
      }

      if (data.user) {
        onAuthenticated({
          user: data.user,
          ultimoAcceso: data.ultimoAcceso ?? null,
          totalAccesos: data.totalAccesos ?? 0,
          historialAccesos: data.historialAccesos ?? [],
        });
      }
    } catch {
      setErrorMessage('Error de conexión con el servidor. Verifica que el servicio esté activo.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="acceso" className="mx-auto max-w-6xl px-4 pt-8 pb-12 sm:px-6 lg:px-8 lg:pt-12">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 min-h-[380px] lg:min-h-[540px] flex flex-col justify-end">
          <ResilientImage
            src={PORTAL_IMAGES.heroCampus}
            alt="Estudiantes trabajando en un aula universitaria iluminada con luz natural"
            fallbackTitle="Aula Digital Mi Portal"
            fallbackIcon={<BookOpen className="h-8 w-8 text-blue-700" />}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/50 to-slate-950/15"
          />
          <div className="relative z-10 p-6 sm:p-10 text-white max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-slate-200">
              <span>Portal Institucional</span>
              <span aria-hidden="true" className="mx-2 text-slate-400">
                ·
              </span>
              <span>Aula Digital</span>
            </p>
            <h1 className="mt-3 font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold leading-tight tracking-tight text-balance">
              Acceso académico y registro de sesiones en tiempo real
            </h1>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-slate-200">
              {EXAM_OVERVIEW.reto}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-300">
              <span>Google AI Studio</span>
              <span aria-hidden="true">·</span>
              <span>PostgreSQL Neon</span>
              <span aria-hidden="true">·</span>
              <span>GitHub</span>
              <span aria-hidden="true">·</span>
              <span>Vercel</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <div>
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-slate-900">
                  {mode === 'login' ? 'Iniciar sesión' : 'Crear cuenta nueva'}
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  {mode === 'login'
                    ? 'Ingresa con tu correo registrado para abrir tu panel privado.'
                    : 'Regístrate para guardar tu usuario de forma segura en Neon.'}
                </p>
              </div>
            </div>

            <div
              role="tablist"
              aria-label="Opciones de acceso"
              className="mt-6 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                onClick={() => switchTab('login')}
                className={`min-h-[40px] rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  mode === 'login'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Iniciar Sesión
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'register'}
                onClick={() => switchTab('register')}
                className={`min-h-[40px] rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  mode === 'register'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Crear Cuenta
              </button>
            </div>

            {databaseConnected === false && (
              <div
                role="status"
                className="mt-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" />
                <div>
                  <p className="font-semibold">Base de datos Neon pendiente de enlace</p>
                  <p className="mt-1 leading-relaxed text-amber-800">
                    Para guardar usuarios e inicios de sesión, ejecuta{' '}
                    <code className="font-mono font-medium">neon login</code> y{' '}
                    <code className="font-mono font-medium">neon deploy</code> o configura{' '}
                    <code className="font-mono font-medium">DATABASE_URL</code> en tu entorno.
                  </p>
                </div>
              </div>
            )}

            {errorMessage && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-900"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-red-700 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            {infoMessage && (
              <div
                role="status"
                className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-900"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700 mt-0.5" />
                <span>{infoMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              {mode === 'register' && (
                <div>
                  <label
                    htmlFor="input-nombre"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Nombre completo
                  </label>
                  <div className="relative mt-1.5">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="input-nombre"
                      name="nombre"
                      type="text"
                      autoComplete="name"
                      required
                      value={nombre}
                      onChange={(e) => setNombre(e.target.value)}
                      placeholder="Ej. Laura Camila Mendoza"
                      className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20"
                    />
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="input-correo"
                  className="block text-sm font-medium text-slate-700"
                >
                  Correo electrónico
                </label>
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="input-correo"
                    name="correo"
                    type="email"
                    autoComplete="email"
                    required
                    value={correo}
                    onChange={(e) => setCorreo(e.target.value)}
                    placeholder="estudiante@institucion.edu"
                    className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="input-password"
                  className="block text-sm font-medium text-slate-700"
                >
                  Contraseña
                </label>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="input-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      mode === 'register' ? 'Mínimo 8 caracteres' : 'Ingresa tu contraseña'
                    }
                    className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white pl-10 pr-11 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-500 hover:text-slate-800 cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {mode === 'register' && (
                  <p className="mt-1 text-xs text-slate-500">
                    Tu contraseña se cifra en el servidor con bcrypt antes de guardarse.
                  </p>
                )}
              </div>

              {mode === 'register' && (
                <div>
                  <label
                    htmlFor="input-confirm-password"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Confirmar contraseña
                  </label>
                  <div className="relative mt-1.5">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="input-confirm-password"
                      name="confirmPassword"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repite tu contraseña"
                      className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="min-h-[44px] w-full rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
              >
                {submitting
                  ? mode === 'register'
                    ? 'Registrando cuenta...'
                    : 'Verificando credenciales...'
                  : mode === 'register'
                    ? 'Crear mi cuenta en Mi Portal'
                    : 'Entrar a Mi Portal'}
              </button>
            </form>
          </div>

          <div className="mt-6 border-t border-slate-200 pt-4 text-xs text-slate-500 flex items-center justify-between gap-4">
            <span>Sesión protegida con cookie HttpOnly</span>
            <a
              href="#aula-clase"
              className="font-medium text-blue-700 hover:underline whitespace-nowrap shrink-0"
            >
              Ver guía del aula
            </a>
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white px-5 py-4">
          <p className="text-xs text-slate-500">Duración del taller</p>
          <p className="mt-1 font-display text-xl font-semibold text-slate-900 tabular-nums">
            {EXAM_OVERVIEW.duracion}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-5 py-4">
          <p className="text-xs text-slate-500">Modalidad</p>
          <p className="mt-1 font-display text-xl font-semibold text-slate-900">
            {EXAM_OVERVIEW.modalidad}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-5 py-4">
          <p className="text-xs text-slate-500">Producto esperado</p>
          <p className="mt-1 font-display text-xl font-semibold text-slate-900">
            {EXAM_OVERVIEW.producto}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-5 py-4">
          <p className="text-xs text-slate-500">Puntaje máximo</p>
          <p className="mt-1 font-display text-xl font-semibold text-slate-900 tabular-nums">
            {EXAM_OVERVIEW.puntaje}
          </p>
        </div>
      </div>
    </section>
  );
}
