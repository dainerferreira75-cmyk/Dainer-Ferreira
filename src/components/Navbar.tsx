import type { PortalUser } from '../types/portal';

export type ClassroomTab = 'guia' | 'sql' | 'rubrica' | 'entrega';

interface NavbarProps {
  user: PortalUser | null;
  onPrimaryAction: () => void;
  onNavigateClassroomTab: (tab: ClassroomTab) => void;
  loggingOut?: boolean;
}

export function Navbar({
  user,
  onPrimaryAction,
  onNavigateClassroomTab,
  loggingOut = false,
}: NavbarProps) {
  function scrollToSection(id: string) {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  const navItems = user
    ? [
        {
          label: 'Panel Privado',
          onClick: () => scrollToSection('panel-privado'),
        },
        {
          label: 'Historial',
          onClick: () => scrollToSection('historial-accesos'),
        },
        {
          label: 'Aula de Clase',
          onClick: () => {
            onNavigateClassroomTab('guia');
            scrollToSection('aula-clase');
          },
        },
        {
          label: 'Evaluación',
          onClick: () => {
            onNavigateClassroomTab('rubrica');
            scrollToSection('aula-clase');
          },
        },
      ]
    : [
        {
          label: 'Acceso',
          onClick: () => scrollToSection('acceso'),
        },
        {
          label: 'Aula de Clase',
          onClick: () => {
            onNavigateClassroomTab('guia');
            scrollToSection('aula-clase');
          },
        },
        {
          label: 'Base Neon',
          onClick: () => {
            onNavigateClassroomTab('sql');
            scrollToSection('aula-clase');
          },
        },
        {
          label: 'Evaluación',
          onClick: () => {
            onNavigateClassroomTab('rubrica');
            scrollToSection('aula-clase');
          },
        },
      ];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <a
          href="#"
          className="font-display text-xl font-semibold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 rounded"
        >
          Mi Portal
        </a>

        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
        >
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.onClick}
              className="py-1 hover:text-slate-900 hover:underline underline-offset-4 decoration-slate-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onPrimaryAction}
            disabled={loggingOut}
            className="min-h-[40px] rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
          >
            {user ? (loggingOut ? 'Cerrando sesión...' : 'Cerrar Sesión') : 'Iniciar Sesión'}
          </button>
        </div>
      </div>
    </header>
  );
}
