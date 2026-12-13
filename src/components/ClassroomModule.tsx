import {
  Check,
  CheckSquare,
  ClipboardCheck,
  Copy,
  Database,
  FileText,
  GraduationCap,
  Layers,
  Square,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  CHECKLIST_ENTREGA,
  CRITERIOS_EVALUACION,
  DISTRIBUCION_TIEMPO,
  EXAM_OVERVIEW,
  HERRAMIENTAS,
  PASOS_DESARROLLO,
  PORTAL_IMAGES,
  REQUISITOS_MINIMOS,
  SQL_CREACION_TABLAS,
  SQL_VERIFICACION,
} from '../data/classroomContent';
import type { StudentSubmissionDraft } from '../types/portal';
import { ResilientImage } from './ResilientImage';

import type { ClassroomTab } from './Navbar';

const CHECKLIST_STORAGE_KEY = 'mi_portal_checklist_v1';
const SUBMISSION_STORAGE_KEY = 'mi_portal_submission_v1';

interface ClassroomModuleProps {
  activeTab: ClassroomTab;
  onTabChange: (tab: ClassroomTab) => void;
}

export function ClassroomModule({ activeTab, onTabChange }: ClassroomModuleProps) {
  const [activeStep, setActiveStep] = useState<number>(1);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [checkedItems, setCheckedItems] = useState<boolean[]>(() => {
    try {
      const saved = localStorage.getItem(CHECKLIST_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as boolean[];
        if (Array.isArray(parsed) && parsed.length === CHECKLIST_ENTREGA.length) {
          return parsed;
        }
      }
    } catch {
      // Ignore storage errors
    }
    return CHECKLIST_ENTREGA.map(() => false);
  });

  const [submission, setSubmission] = useState<StudentSubmissionDraft>(() => {
    try {
      const saved = localStorage.getItem(SUBMISSION_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved) as StudentSubmissionDraft;
      }
    } catch {
      // Ignore storage errors
    }
    return {
      nombreCompleto: '',
      enlaceVercel: '',
      enlaceGithub: '',
      observaciones: '',
    };
  });

  useEffect(() => {
    try {
      localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(checkedItems));
    } catch {
      // Ignore storage errors
    }
  }, [checkedItems]);

  useEffect(() => {
    try {
      localStorage.setItem(SUBMISSION_STORAGE_KEY, JSON.stringify(submission));
    } catch {
      // Ignore storage errors
    }
  }, [submission]);

  async function copyText(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 2000);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  }

  function toggleChecklist(index: number) {
    setCheckedItems((prev) => prev.map((val, i) => (i === index ? !val : val)));
  }

  const completedCount = checkedItems.filter(Boolean).length;
  const totalPoints = CRITERIOS_EVALUACION.reduce((acc, item) => acc + item.puntos, 0);

  const formattedSubmissionSummary = [
    `Nombre completo: ${submission.nombreCompleto || 'Por completar'}`,
    `Enlace de la aplicación en Vercel: ${submission.enlaceVercel || 'Por completar'}`,
    `Enlace del repositorio en GitHub: ${submission.enlaceGithub || 'Por completar'}`,
    `Observaciones o dificultades: ${submission.observaciones || 'Ninguna'}`,
    `Lista de chequeo completada: ${completedCount}/${CHECKLIST_ENTREGA.length}`,
  ].join('\n');

  return (
    <section
      id="aula-clase"
      className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 border-t border-slate-200"
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-5 relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 min-h-[260px]">
          <ResilientImage
            src={PORTAL_IMAGES.classroomLab}
            alt="Laboratorio de informática y aula universitaria moderna"
            fallbackTitle="Aula de Clase Práctica"
            fallbackIcon={<GraduationCap className="h-8 w-8 text-blue-700" />}
            className="h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-transparent"
          />
          <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
            <p className="text-xs font-medium text-slate-200">
              Aula de Clase · Práctica Guiada
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-balance">
              {EXAM_OVERVIEW.titulo}
            </h2>
          </div>
        </div>

        <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <div>
            <p className="text-xs font-medium text-slate-500">
              1. Situación problema · {EXAM_OVERVIEW.subtitulo}
            </p>
            <h3 className="mt-2 font-display text-2xl font-semibold text-slate-900">
              Guía interactiva del taller en clase
            </h3>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-600">
              {EXAM_OVERVIEW.situacionProblema}
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-200 pt-5 sm:grid-cols-2">
            {HERRAMIENTAS.map((item) => (
              <div key={item.herramienta}>
                <p className="text-sm font-semibold text-slate-900">{item.herramienta}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600">{item.uso}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-8 rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-4 py-3 sm:px-6 overflow-x-auto">
          <div
            role="tablist"
            aria-label="Módulos del aula de clase"
            className="inline-flex items-center gap-1 rounded-xl bg-slate-100 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'guia'}
              onClick={() => onTabChange('guia')}
              className={`min-h-[40px] inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'guia'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layers className="h-4 w-4" />
              <span>Desarrollo paso a paso</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'sql'}
              onClick={() => onTabChange('sql')}
              className={`min-h-[40px] inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'sql'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Database className="h-4 w-4" />
              <span>SQL en Neon</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'rubrica'}
              onClick={() => onTabChange('rubrica')}
              className={`min-h-[40px] inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'rubrica'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileText className="h-4 w-4" />
              <span>Rúbrica y tiempos</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'entrega'}
              onClick={() => onTabChange('entrega')}
              className={`min-h-[40px] inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'entrega'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ClipboardCheck className="h-4 w-4" />
              <span>Checklist y entrega ({completedCount}/{CHECKLIST_ENTREGA.length})</span>
            </button>
          </div>
        </div>

        {activeTab === 'guia' && (
          <div className="p-6 sm:p-8">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="lg:col-span-4 space-y-1.5">
                <p className="text-xs font-semibold text-slate-500 mb-3">
                  5. Desarrollo paso a paso (7 etapas)
                </p>
                {PASOS_DESARROLLO.map((paso) => {
                  const isActive = activeStep === paso.numero;
                  return (
                    <button
                      key={paso.numero}
                      type="button"
                      onClick={() => setActiveStep(paso.numero)}
                      className={`w-full text-left rounded-xl px-4 py-3 transition-colors cursor-pointer border ${
                        isActive
                          ? 'border-blue-200 bg-blue-50/70 text-slate-900'
                          : 'border-transparent hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold">
                          Paso {paso.numero}. {paso.titulo}
                        </span>
                      </div>
                      <span className="mt-0.5 block text-xs text-slate-500 tabular-nums">
                        {paso.duracion}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="lg:col-span-8">
                {PASOS_DESARROLLO.filter((p) => p.numero === activeStep).map((paso) => (
                  <div key={paso.numero}>
                    <p className="text-xs font-medium text-blue-700">
                      Etapa {paso.numero} de 7 · Duración estimada: {paso.duracion}
                    </p>
                    <h4 className="mt-1 font-display text-2xl font-semibold text-slate-900">
                      {paso.titulo}
                    </h4>

                    <ol className="mt-5 space-y-3 border-t border-slate-200 pt-5">
                      {paso.instrucciones.map((linea, idx) => (
                        <li
                          key={idx}
                          className="text-sm leading-relaxed text-slate-700"
                        >
                          {linea}
                        </li>
                      ))}
                    </ol>

                    {paso.promptSugerido && (
                      <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-5">
                        <div className="flex items-center justify-between gap-4">
                          <p className="text-sm font-semibold text-slate-900">
                            {paso.promptSugerido.titulo}
                          </p>
                          <button
                            type="button"
                            onClick={() =>
                              copyText(`prompt-${paso.numero}`, paso.promptSugerido!.contenido)
                            }
                            className="min-h-[36px] inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            {copiedId === `prompt-${paso.numero}` ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-emerald-700" />
                                <span>Copiado</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                <span>Copiar prompt</span>
                              </>
                            )}
                          </button>
                        </div>
                        <p className="mt-3 text-sm leading-relaxed text-slate-700">
                          “{paso.promptSugerido.contenido}”
                        </p>
                      </div>
                    )}

                    <div className="mt-6 border-t border-slate-200 pt-5">
                      <h5 className="text-sm font-semibold text-slate-900">
                        3. Requisitos mínimos del producto
                      </h5>
                      <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {REQUISITOS_MINIMOS.map((req, i) => (
                          <li key={i} className="text-xs leading-relaxed text-slate-600">
                            • {req}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'sql' && (
          <div id="sql-neon" className="p-6 sm:p-8 space-y-8">
            <div>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h4 className="font-display text-xl font-semibold text-slate-900">
                    Tablas de referencia en PostgreSQL de Neon
                  </h4>
                  <p className="mt-1 text-sm text-slate-600">
                    La columna <code className="font-mono text-xs">password_hash</code> guarda
                    únicamente el hash cifrado de la contraseña con bcrypt, nunca texto plano.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => copyText('sql-create', SQL_CREACION_TABLAS)}
                  className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedId === 'sql-create' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-700" />
                      <span>SQL copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copiar SQL de creación</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="mt-4 overflow-x-auto rounded-xl bg-slate-950 p-5 text-xs sm:text-sm leading-relaxed text-slate-100 font-mono">
                <code>{SQL_CREACION_TABLAS}</code>
              </pre>
            </div>

            <div className="border-t border-slate-200 pt-8">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h4 className="font-display text-xl font-semibold text-slate-900">
                    6. Consultas de verificación en Neon SQL Editor
                  </h4>
                  <p className="mt-1 text-sm text-slate-600">
                    Ejecuta estas consultas en el SQL Editor de Neon para comprobar que los usuarios
                    y cada inicio de sesión se estén guardando.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => copyText('sql-verify', SQL_VERIFICACION)}
                  className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedId === 'sql-verify' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-700" />
                      <span>Consultas copiadas</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copiar consultas SELECT</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="mt-4 overflow-x-auto rounded-xl bg-slate-950 p-5 text-xs sm:text-sm leading-relaxed text-slate-100 font-mono">
                <code>{SQL_VERIFICACION}</code>
              </pre>
            </div>
          </div>
        )}

        {activeTab === 'rubrica' && (
          <div id="evaluacion" className="p-6 sm:p-8 space-y-10">
            <div>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h4 className="font-display text-xl font-semibold text-slate-900">
                    8. Criterios de evaluación
                  </h4>
                  <p className="mt-1 text-sm text-slate-600">
                    Distribución oficial de los 100 puntos del examen práctico.
                  </p>
                </div>
                <span className="font-display text-xl font-semibold text-blue-700 tabular-nums">
                  {totalPoints} puntos
                </span>
              </div>

              <div className="mt-5 overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                      <th className="py-3 pr-4">Criterio</th>
                      <th className="py-3 pr-4">Desempeño esperado</th>
                      <th className="py-3 text-right">Puntos</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {CRITERIOS_EVALUACION.map((row) => (
                      <tr key={row.criterio} className="hover:bg-slate-50">
                        <td className="py-3 pr-4 font-medium text-slate-900">{row.criterio}</td>
                        <td className="py-3 pr-4 text-slate-600">{row.desempeno}</td>
                        <td className="py-3 text-right font-mono font-semibold text-slate-900 tabular-nums">
                          {row.puntos}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <h4 className="font-display text-xl font-semibold text-slate-900">
                  7. Distribución del tiempo (120 min)
                </h4>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                        <th className="py-2.5 pr-4">Actividad</th>
                        <th className="py-2.5 text-right">Tiempo</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {DISTRIBUCION_TIEMPO.map((item) => (
                        <tr key={item.actividad}>
                          <td className="py-2.5 pr-4 text-slate-700">{item.actividad}</td>
                          <td className="py-2.5 text-right font-mono text-xs font-medium text-slate-900 tabular-nums">
                            {item.tiempo}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-slate-50 p-6">
                <h5 className="font-display text-lg font-semibold text-slate-900">
                  Nota técnica para el examen
                </h5>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {EXAM_OVERVIEW.notaTecnica}
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'entrega' && (
          <div className="p-6 sm:p-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="flex items-center justify-between gap-4">
                <h4 className="font-display text-xl font-semibold text-slate-900">
                  9. Lista de chequeo antes de entregar
                </h4>
                <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums">
                  {completedCount}/{CHECKLIST_ENTREGA.length}
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-600">
                Marca cada verificación a medida que avances en tu proyecto.
              </p>

              <ul className="mt-5 space-y-2.5">
                {CHECKLIST_ENTREGA.map((item, idx) => {
                  const checked = checkedItems[idx];
                  return (
                    <li key={idx}>
                      <button
                        type="button"
                        onClick={() => toggleChecklist(idx)}
                        className={`w-full flex items-start gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors cursor-pointer ${
                          checked
                            ? 'border-emerald-200 bg-emerald-50/60 text-slate-900'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {checked ? (
                          <CheckSquare className="h-4 w-4 shrink-0 text-emerald-700 mt-0.5" />
                        ) : (
                          <Square className="h-4 w-4 shrink-0 text-slate-400 mt-0.5" />
                        )}
                        <span className={checked ? 'line-through text-slate-500' : ''}>{item}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="lg:col-span-6">
              <div className="flex items-center justify-between gap-4">
                <h4 className="font-display text-xl font-semibold text-slate-900">
                  10. Entrega del estudiante
                </h4>
                <button
                  type="button"
                  onClick={() => copyText('entrega-resumen', formattedSubmissionSummary)}
                  className="min-h-[36px] inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedId === 'entrega-resumen' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-700" />
                      <span>Ficha copiada</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copiar ficha</span>
                    </>
                  )}
                </button>
              </div>
              <p className="mt-1 text-sm text-slate-600">
                Prepara tus enlaces y observaciones aquí; se guardan localmente en tu navegador.
              </p>

              <div className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="entrega-nombre"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Nombre completo
                  </label>
                  <input
                    id="entrega-nombre"
                    type="text"
                    value={submission.nombreCompleto}
                    onChange={(e) =>
                      setSubmission((prev) => ({ ...prev, nombreCompleto: e.target.value }))
                    }
                    placeholder="Tu nombre y apellidos"
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="entrega-vercel"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Enlace de la aplicación en Vercel
                  </label>
                  <input
                    id="entrega-vercel"
                    type="url"
                    value={submission.enlaceVercel}
                    onChange={(e) =>
                      setSubmission((prev) => ({ ...prev, enlaceVercel: e.target.value }))
                    }
                    placeholder="https://mi-portal.vercel.app"
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="entrega-github"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Enlace del repositorio en GitHub
                  </label>
                  <input
                    id="entrega-github"
                    type="url"
                    value={submission.enlaceGithub}
                    onChange={(e) =>
                      setSubmission((prev) => ({ ...prev, enlaceGithub: e.target.value }))
                    }
                    placeholder="https://github.com/usuario/mi-portal"
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="entrega-obs"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Observaciones o dificultades
                  </label>
                  <textarea
                    id="entrega-obs"
                    rows={3}
                    value={submission.observaciones}
                    onChange={(e) =>
                      setSubmission((prev) => ({ ...prev, observaciones: e.target.value }))
                    }
                    placeholder="Describe cualquier observación técnica o dificultad encontrada..."
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
