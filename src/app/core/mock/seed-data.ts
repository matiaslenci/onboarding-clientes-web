import {
  AccessItem,
  Activity,
  Company,
  Deliverable,
  DocumentPage,
  Notification,
  Phase,
  User,
  WelcomeContent,
} from '../models/domain.model';

const now = () => new Date().toISOString();

export const SEED_USERS: User[] = [
  { id: 'u-1', name: 'Matías Lenci', email: 'matias@lenci.dev', role: 'super_admin' },
  {
    id: 'u-2',
    name: 'Ana García',
    email: 'ana@empresademo.com',
    role: 'admin',
    companyId: 'c-1',
  },
  {
    id: 'u-3',
    name: 'Luis Pérez',
    email: 'luis@empresademo.com',
    role: 'employee',
    companyId: 'c-1',
  },
];

export const SEED_COMPANIES: Company[] = [
  {
    id: 'c-1',
    name: 'Distribuidora Andina',
    industry: 'Distribución mayorista',
    status: 'onboarding',
    currentPhaseId: 'p-1-2',
    progressPct: 42,
    scope: ['CRM', 'Portal de pedidos', 'Automatización de reportes'],
    createdAt: now(),
  },
  {
    id: 'c-2',
    name: 'Constructora Los Álamos',
    industry: 'Construcción',
    status: 'active',
    currentPhaseId: 'p-2-3',
    progressPct: 87,
    scope: ['ERP obras', 'Panel de control ejecutivo'],
    createdAt: now(),
  },
  {
    id: 'c-3',
    name: 'Clínica San Ramón',
    industry: 'Salud',
    status: 'onboarding',
    currentPhaseId: 'p-3-1',
    progressPct: 15,
    scope: ['Sistema de turnos', 'Portal de pacientes'],
    createdAt: now(),
  },
];

const buildActivities = (
  phaseId: string,
  companyOffset: number,
  items: Array<Partial<Activity> & { title: string; status: Activity['status'] }>,
): Activity[] =>
  items.map((it, idx) => ({
    id: `${phaseId}-a-${idx + 1}`,
    phaseId,
    title: it.title,
    description: it.description,
    week: it.week ?? idx + 1 + companyOffset,
    status: it.status,
    blockedReason: it.blockedReason,
    order: idx + 1,
  }));

export const SEED_PHASES: Phase[] = [
  {
    id: 'p-1-1',
    companyId: 'c-1',
    title: 'Descubrimiento',
    order: 1,
    activities: buildActivities('p-1-1', 0, [
      { title: 'Reunión de kickoff', status: 'completed', week: 1 },
      { title: 'Relevamiento de procesos', status: 'completed', week: 1 },
      { title: 'Definición del alcance', status: 'completed', week: 2 },
    ]),
  },
  {
    id: 'p-1-2',
    companyId: 'c-1',
    title: 'Configuración inicial',
    order: 2,
    activities: buildActivities('p-1-2', 2, [
      {
        title: 'Provisión de accesos',
        status: 'blocked_by_client',
        blockedReason: 'Faltan credenciales del ERP actual y del correo corporativo.',
      },
      { title: 'Configuración base del CRM', status: 'in_progress' },
      { title: 'Importación de contactos', status: 'pending' },
    ]),
  },
  {
    id: 'p-1-3',
    companyId: 'c-1',
    title: 'Capacitación',
    order: 3,
    activities: buildActivities('p-1-3', 4, [
      { title: 'Capacitación de administradores', status: 'pending' },
      { title: 'Capacitación de empleados', status: 'pending' },
    ]),
  },
  {
    id: 'p-1-4',
    companyId: 'c-1',
    title: 'Go-live',
    order: 4,
    activities: buildActivities('p-1-4', 6, [
      { title: 'Migración de datos', status: 'pending' },
      { title: 'Puesta en producción', status: 'pending' },
      { title: 'Soporte post go-live', status: 'pending' },
    ]),
  },
  // c-2
  {
    id: 'p-2-1',
    companyId: 'c-2',
    title: 'Descubrimiento',
    order: 1,
    activities: buildActivities('p-2-1', 0, [{ title: 'Kickoff', status: 'completed' }]),
  },
  {
    id: 'p-2-2',
    companyId: 'c-2',
    title: 'Implementación',
    order: 2,
    activities: buildActivities('p-2-2', 2, [
      { title: 'Deploy inicial', status: 'completed' },
      { title: 'Integración contable', status: 'completed' },
    ]),
  },
  {
    id: 'p-2-3',
    companyId: 'c-2',
    title: 'Cierre',
    order: 3,
    activities: buildActivities('p-2-3', 4, [
      { title: 'Documentación final', status: 'in_progress' },
      { title: 'Entrega de accesos maestros', status: 'pending' },
    ]),
  },
  // c-3
  {
    id: 'p-3-1',
    companyId: 'c-3',
    title: 'Descubrimiento',
    order: 1,
    activities: buildActivities('p-3-1', 0, [
      { title: 'Kickoff', status: 'in_progress' },
      { title: 'Relevamiento', status: 'pending' },
    ]),
  },
];

export const SEED_ACCESS_ITEMS: AccessItem[] = [
  {
    id: 'ac-1',
    companyId: 'c-1',
    title: 'Acceso al correo corporativo',
    instructions:
      'Creá un usuario `onboarding@empresademo.com` desde Google Workspace y asigná el rol Viewer sobre la cuenta principal. **No compartas contraseñas** — otorgá el acceso desde la consola.',
    completed: false,
  },
  {
    id: 'ac-2',
    companyId: 'c-1',
    title: 'Acceso al ERP actual (SAP Business One)',
    instructions:
      'En SAP > Administración > Usuarios, creá un usuario de solo lectura y otorgale los permisos del rol "Consulta". Compartinos únicamente el usuario, sin contraseña.',
    completed: false,
  },
  {
    id: 'ac-3',
    companyId: 'c-1',
    title: 'Acceso a Meta Business Suite',
    instructions:
      'Invitá a `matias@lenci.dev` desde Meta Business > Configuración > Personas, con rol de Analista.',
    completed: true,
    completedBy: 'u-2',
    completedAt: now(),
    note: 'Ya enviamos la invitación desde el panel.',
  },
];

const welcomeDocContent = {
  type: 'doc',
  content: [
    {
      type: 'heading',
      attrs: { level: 1 },
      content: [{ type: 'text', text: 'Guía de uso del CRM' }],
    },
    {
      type: 'paragraph',
      content: [
        {
          type: 'text',
          text: 'Esta guía te ayudará a manejar el CRM implementado durante el onboarding. Incluye los flujos principales de gestión de contactos, oportunidades y reportes.',
        },
      ],
    },
    {
      type: 'heading',
      attrs: { level: 2 },
      content: [{ type: 'text', text: 'Primeros pasos' }],
    },
    {
      type: 'bulletList',
      content: [
        {
          type: 'listItem',
          content: [
            {
              type: 'paragraph',
              content: [{ type: 'text', text: 'Iniciá sesión con tu correo corporativo.' }],
            },
          ],
        },
        {
          type: 'listItem',
          content: [
            {
              type: 'paragraph',
              content: [{ type: 'text', text: 'Completá tu perfil (foto, teléfono, cargo).' }],
            },
          ],
        },
        {
          type: 'listItem',
          content: [
            {
              type: 'paragraph',
              content: [{ type: 'text', text: 'Cargá tu primer contacto desde el botón "Nuevo".' }],
            },
          ],
        },
      ],
    },
    {
      type: 'heading',
      attrs: { level: 2 },
      content: [{ type: 'text', text: 'Buenas prácticas' }],
    },
    {
      type: 'paragraph',
      content: [
        {
          type: 'text',
          text: 'Registrá siempre la fuente del contacto: campaña, referido o inbound. Esto alimenta los reportes de conversión.',
        },
      ],
    },
  ],
};

export const SEED_DOCUMENTS: DocumentPage[] = [
  {
    id: 'd-1',
    companyId: 'c-1',
    category: 'Capacitación',
    title: 'Guía de uso del CRM',
    contentJson: welcomeDocContent,
    status: 'published',
    updatedAt: now(),
    completedBy: ['u-2'],
  },
  {
    id: 'd-2',
    companyId: 'c-1',
    category: 'Capacitación',
    title: 'Automatizaciones de reportes',
    contentJson: {
      type: 'doc',
      content: [
        {
          type: 'heading',
          attrs: { level: 1 },
          content: [{ type: 'text', text: 'Automatizaciones de reportes' }],
        },
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'Los reportes se generan automáticamente cada lunes a las 08:00.',
            },
          ],
        },
      ],
    },
    status: 'draft',
    updatedAt: now(),
  },
  {
    id: 'd-3',
    companyId: 'c-1',
    category: 'Procesos',
    title: 'Flujo de aprobación de pedidos',
    contentJson: {
      type: 'doc',
      content: [
        {
          type: 'heading',
          attrs: { level: 1 },
          content: [{ type: 'text', text: 'Flujo de aprobación de pedidos' }],
        },
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'Los pedidos superiores a USD 10.000 requieren aprobación del gerente comercial.',
            },
          ],
        },
      ],
    },
    status: 'published',
    updatedAt: now(),
  },
];

export const SEED_DELIVERABLES: Deliverable[] = [
  {
    id: 'de-1',
    companyId: 'c-1',
    title: 'Diagrama de arquitectura v1',
    description: 'Diagrama funcional del CRM y sus integraciones.',
    fileName: 'arquitectura-v1.pdf',
    fileSize: 842_112,
    mimeType: 'application/pdf',
    uploadedAt: now(),
    downloads: 3,
  },
  {
    id: 'de-2',
    companyId: 'c-1',
    title: 'Manual de usuario final',
    description: 'PDF con capturas y flujos del CRM.',
    fileName: 'manual-usuario.pdf',
    fileSize: 2_411_002,
    mimeType: 'application/pdf',
    uploadedAt: now(),
    downloads: 1,
  },
];

export const SEED_WELCOME: WelcomeContent[] = [
  {
    companyId: 'c-1',
    greetingMarkdown:
      '## ¡Bienvenidos al portal!\n\nAcá vas a poder seguir el avance del proyecto, ver los entregables y capacitar a tu equipo. Cualquier duda escribinos por WhatsApp.',
    firstSteps: [
      {
        id: 'fs-1',
        title: 'Completá el checklist de accesos',
        description: 'Necesitamos algunos accesos para configurar el CRM.',
        targetRoute: '/portal/accesos',
        completed: false,
      },
      {
        id: 'fs-2',
        title: 'Agendá la reunión de kickoff',
        description: 'Reservá 30 minutos en la agenda del consultor.',
        targetRoute: '/portal/agenda',
        completed: true,
      },
      {
        id: 'fs-3',
        title: 'Invitá a tu equipo',
        description: 'Agregá a los usuarios que van a usar la herramienta.',
        targetRoute: '/portal/equipo',
        completed: false,
      },
    ],
  },
];

export const SEED_NOTIFICATIONS: Notification[] = [
  {
    id: 'n-1',
    companyId: 'c-1',
    message: 'Se publicó un nuevo documento: "Guía de uso del CRM".',
    createdAt: now(),
    read: false,
    type: 'info',
    link: '/portal/documentacion',
  },
  {
    id: 'n-2',
    companyId: 'c-1',
    message: 'La actividad "Provisión de accesos" está esperando tu confirmación.',
    createdAt: now(),
    read: false,
    type: 'warning',
    link: '/portal/accesos',
  },
];
