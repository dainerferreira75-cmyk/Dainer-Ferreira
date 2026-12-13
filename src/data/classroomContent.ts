export const PORTAL_IMAGES = {
  heroCampus: '/src/assets/images/hero_classroom_campus_1797184376197.jpg',
  securityVault: '/src/assets/images/portal_security_vault_1797184376713.jpg',
  classroomLab: '/src/assets/images/classroom_database_lab_1797184377149.jpg',
  studentAvatar: '/src/assets/images/avatar_student_portrait_1797184374952.jpg',
} as const;

export const EXAM_OVERVIEW = {
  titulo: 'Creación y publicación de una aplicación web con inicio de sesión',
  subtitulo: 'Google AI Studio · Neon · GitHub · Vercel',
  duracion: '2 horas',
  modalidad: 'Individual',
  producto: 'Aplicación web funcional',
  puntaje: '100 puntos',
  situacionProblema:
    'Una institución necesita un pequeño portal web para que sus usuarios puedan ingresar con una cuenta. El sistema debe permitir registrar un usuario, iniciar sesión y guardar en una base de datos quién ingresó y cuándo lo hizo. El estudiante construirá la aplicación con apoyo de Google AI Studio, conectará una base de datos Neon, guardará el proyecto en GitHub y lo publicará en Vercel.',
  reto:
    'Construye una aplicación llamada “Mi Portal” que tenga una pantalla de acceso y una sección privada. Después de iniciar sesión correctamente, debe mostrar un mensaje de bienvenida con el nombre del usuario y registrar el acceso en Neon. La sección privada puede ser un panel sencillo con un saludo, fecha de ingreso y una tarjeta de información.',
  notaTecnica:
    'Google AI Studio puede ayudar a generar y modificar el código, pero el estudiante debe comprobar que la solución realmente funciona. Neon almacena los datos; no sustituye por sí solo un sistema de autenticación. La aplicación debe implementar la autenticación en el servidor y proteger las sesiones. Si una función no queda lista dentro del tiempo, el estudiante debe dejar evidencia del avance, explicar qué falta y entregar los enlaces disponibles.',
};

export const REQUISITOS_MINIMOS = [
  'Interfaz visual clara, organizada y adaptable a computador o celular.',
  'Formulario para crear una cuenta con nombre, correo y contraseña.',
  'Formulario para iniciar sesión con correo y contraseña.',
  'Validación de campos y mensajes comprensibles cuando los datos sean incorrectos.',
  'Al ingresar, mostrar el nombre o correo del usuario autenticado.',
  'Guardar los usuarios y los inicios de sesión en una base de datos Neon.',
  'Guardar el código fuente en un repositorio de GitHub.',
  'Publicar la aplicación en Vercel y comprobar que funcione desde el enlace público.',
];

export const HERRAMIENTAS = [
  {
    herramienta: 'Google AI Studio',
    uso: 'Generar, estructurar y ajustar el código de la aplicación mediante instrucciones claras.',
  },
  {
    herramienta: 'Neon',
    uso: 'Crear una base de datos PostgreSQL y almacenar usuarios e historial de inicios de sesión.',
  },
  {
    herramienta: 'GitHub',
    uso: 'Crear un repositorio y guardar los cambios del proyecto.',
  },
  {
    herramienta: 'Vercel',
    uso: 'Importar el repositorio y desplegar la aplicación en internet.',
  },
];

export interface GuideStep {
  numero: number;
  titulo: string;
  duracion: string;
  instrucciones: string[];
  promptSugerido?: {
    titulo: string;
    contenido: string;
  };
}

export const PASOS_DESARROLLO: GuideStep[] = [
  {
    numero: 1,
    titulo: 'Crear el proyecto en Google AI Studio',
    duracion: '15 minutos',
    instrucciones: [
      '1. Ingresa a Google AI Studio e inicia sesión con tu cuenta de Google.',
      '2. Abre la opción disponible para crear o generar una aplicación/proyecto.',
      '3. Solicita una aplicación web llamada “Mi Portal”, con diseño moderno y adaptable.',
      '4. Pide que incluya registro, inicio de sesión y un panel privado. Indica que debe utilizar una arquitectura compatible con despliegue en Vercel y conexión a PostgreSQL mediante Neon.',
      '5. Revisa el resultado, ejecuta la vista previa y corrige textos, colores o distribución. No continúes si la interfaz presenta errores evidentes.',
    ],
    promptSugerido: {
      titulo: 'Prompt inicial sugerido para Google AI Studio',
      contenido:
        'Actúa como desarrollador web full-stack. Crea una aplicación llamada Mi Portal con una interfaz moderna y adaptable. Debe tener registro de usuario con nombre, correo y contraseña; inicio de sesión; cierre de sesión; y un panel privado que muestre el nombre del usuario autenticado. Utiliza una estructura compatible con Vercel y PostgreSQL de Neon. La lógica de autenticación y las consultas a la base de datos deben ejecutarse en el servidor, nunca expongas credenciales ni secretos en el navegador. Separa la interfaz, las rutas del servidor y el acceso a datos. Incluye validaciones y mensajes de error.',
    },
  },
  {
    numero: 2,
    titulo: 'Crear la base de datos en Neon',
    duracion: '15 minutos',
    instrucciones: [
      '6. Ingresa a Neon y crea un proyecto nuevo. Asígnale un nombre, por ejemplo: mi-portal.',
      '7. Abre el SQL Editor del proyecto.',
      '8. Crea las tablas necesarias. Como mínimo, utiliza una tabla para usuarios y otra para registrar cada inicio de sesión.',
      '9. Ejecuta el SQL de referencia (disponible en la pestaña SQL en Neon). Recuerda que password_hash debe guardar únicamente el hash de la contraseña (bcrypt o Argon2), nunca texto plano.',
    ],
  },
  {
    numero: 3,
    titulo: 'Conectar la aplicación con Neon',
    duracion: '20 minutos',
    instrucciones: [
      '10. En Neon, copia la cadena de conexión (connection string) de PostgreSQL.',
      '11. En el proyecto, configura la variable de entorno DATABASE_URL con esa cadena.',
      '12. No pegues la cadena dentro del código visible ni la publiques en GitHub. Debe permanecer como variable secreta del entorno.',
      '13. Pide a Google AI Studio que implemente las operaciones del servidor para registrar usuarios, validar el inicio de sesión y guardar el evento de acceso en la tabla inicios_sesion.',
      '14. Verifica que, al registrarse, se cree un usuario en usuarios y que, al iniciar sesión correctamente, se agregue una fila en inicios_sesion.',
    ],
    promptSugerido: {
      titulo: 'Prompt para implementar la conexión y autenticación',
      contenido:
        'Conecta el proyecto a PostgreSQL de Neon usando la variable de entorno DATABASE_URL. Implementa en el servidor el registro de usuarios, el inicio de sesión y el cierre de sesión. Guarda las contraseñas con bcrypt o Argon2; nunca almacenes contraseñas en texto plano. Al iniciar sesión correctamente, consulta el usuario y agrega un registro en la tabla inicios_sesion con su usuario_id y fecha_hora. Usa consultas parametrizadas, valida los datos y crea una sesión segura con cookie HttpOnly, Secure en producción y SameSite apropiado. No expongas DATABASE_URL ni secretos al cliente. Indícame qué archivos debo configurar y qué dependencias necesita el proyecto.',
    },
  },
  {
    numero: 4,
    titulo: 'Probar el funcionamiento',
    duracion: '15 minutos',
    instrucciones: [
      '15. Crea una cuenta con tus datos de prueba.',
      '16. Cierra sesión e inicia sesión con esa cuenta.',
      '17. Comprueba que aparezca el panel privado y el nombre del usuario.',
      '18. En Neon, consulta las tablas usuarios e inicios_sesion y verifica que se hayan guardado los datos.',
      '19. Prueba un correo o contraseña incorrectos y comprueba que el sistema muestre un mensaje sin revelar información sensible.',
    ],
  },
  {
    numero: 5,
    titulo: 'Guardar el proyecto en GitHub',
    duracion: '15 minutos',
    instrucciones: [
      '20. Ingresa a GitHub y crea un repositorio nuevo llamado mi-portal.',
      '21. Desde el entorno de desarrollo utilizado, conecta el proyecto al repositorio y sube los archivos (git init, git add ., git commit y git push).',
      '22. Antes de subir, revisa que el archivo .env y cualquier archivo con claves o contraseñas estén excluidos mediante .gitignore.',
      '23. Comprueba que los archivos del proyecto aparezcan en GitHub.',
    ],
  },
  {
    numero: 6,
    titulo: 'Publicar en Vercel',
    duracion: '20 minutos',
    instrucciones: [
      '24. Ingresa a Vercel e inicia sesión con GitHub.',
      '25. Selecciona Add New Project e importa el repositorio mi-portal.',
      '26. Configura las variables de entorno requeridas por la aplicación, especialmente DATABASE_URL, copiando el valor directamente desde Neon.',
      '27. Revisa el framework y los comandos de construcción que detecta Vercel. Mantén la configuración que corresponda al proyecto generado.',
      '28. Haz clic en Deploy y espera a que finalice la publicación.',
      '29. Abre el enlace público generado por Vercel y prueba el registro, el inicio de sesión y el panel privado.',
    ],
  },
  {
    numero: 7,
    titulo: 'Entrega y evidencias',
    duracion: '10 minutos',
    instrucciones: [
      '30. Entrega el enlace público de Vercel.',
      '31. Entrega el enlace del repositorio de GitHub.',
      '32. Incluye una captura de la aplicación antes de iniciar sesión y otra del panel después de ingresar.',
      '33. Incluye una captura de Neon donde se evidencie el usuario creado y el registro de inicio de sesión. Oculta cualquier dato de conexión, contraseña o secreto.',
    ],
  },
];

export const SQL_CREACION_TABLAS = `CREATE TABLE IF NOT EXISTS usuarios (
  id BIGSERIAL PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  correo VARCHAR(150) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  creado_en TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS inicios_sesion (
  id BIGSERIAL PRIMARY KEY,
  usuario_id BIGINT NOT NULL REFERENCES usuarios(id),
  fecha_hora TIMESTAMPTZ DEFAULT NOW()
);`;

export const SQL_VERIFICACION = `SELECT id, nombre, correo, creado_en
FROM usuarios
ORDER BY creado_en DESC;

SELECT u.nombre, u.correo, i.fecha_hora
FROM inicios_sesion i
JOIN usuarios u ON u.id = i.usuario_id
ORDER BY i.fecha_hora DESC;`;

export const DISTRIBUCION_TIEMPO = [
  { actividad: 'Diseño y generación inicial en AI Studio', tiempo: '15 min' },
  { actividad: 'Creación de Neon y tablas', tiempo: '15 min' },
  { actividad: 'Conexión y autenticación', tiempo: '20 min' },
  { actividad: 'Pruebas funcionales', tiempo: '15 min' },
  { actividad: 'Repositorio GitHub', tiempo: '15 min' },
  { actividad: 'Publicación en Vercel', tiempo: '20 min' },
  { actividad: 'Evidencias y entrega', tiempo: '10 min' },
  { actividad: 'Margen para ajustes', tiempo: '10 min' },
];

export const CRITERIOS_EVALUACION = [
  {
    criterio: 'Interfaz y experiencia de usuario',
    desempeno: 'Diseño claro, ordenado y adaptable; formularios fáciles de utilizar.',
    puntos: 15,
  },
  {
    criterio: 'Registro e inicio de sesión',
    desempeno: 'Permite crear una cuenta, ingresar y cerrar sesión correctamente.',
    puntos: 20,
  },
  {
    criterio: 'Base de datos Neon',
    desempeno: 'Guarda usuarios y registra cada inicio de sesión con fecha y hora.',
    puntos: 20,
  },
  {
    criterio: 'Seguridad y validaciones',
    desempeno: 'Contraseñas protegidas, secretos fuera del código y validación de datos.',
    puntos: 15,
  },
  {
    criterio: 'GitHub',
    desempeno: 'Repositorio creado y proyecto subido correctamente, sin secretos publicados.',
    puntos: 10,
  },
  {
    criterio: 'Vercel',
    desempeno: 'Aplicación publicada y accesible mediante enlace funcional.',
    puntos: 15,
  },
  {
    criterio: 'Evidencias y entrega',
    desempeno: 'Entrega enlaces y capturas solicitadas.',
    puntos: 5,
  },
];

export const CHECKLIST_ENTREGA = [
  'Mi aplicación tiene una pantalla de registro e inicio de sesión.',
  'El usuario puede ingresar y ver un panel privado.',
  'Neon guarda los datos del usuario y el historial de accesos.',
  'Las contraseñas no se almacenan en texto plano.',
  'No publiqué archivos .env, claves ni cadenas de conexión en GitHub.',
  'El proyecto está disponible en un repositorio de GitHub.',
  'La aplicación está publicada y funciona desde Vercel.',
  'Adjunté los enlaces y las capturas solicitadas.',
];
