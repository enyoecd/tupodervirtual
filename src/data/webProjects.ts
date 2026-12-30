import migallofinoInicioImg from '../assets/images/portfolio/migallofino-inicio.webp';
import migallofinoPanelImg from '../assets/images/portfolio/migallofino-panel.webp';
import danckoInicioImg from '../assets/images/portfolio/danckoproducciones-inicio.webp';

export interface BilingualText {
  es: string;
  en: string;
}

export interface WebProjectImage {
  src: string;
  alt: BilingualText;
  caption: BilingualText;
}

export type ProjectAccent = 'pink' | 'amber' | 'blue' | 'emerald';

export interface WebProject {
  id: string;
  name: string;
  url: string;
  displayUrl: string;
  category: BilingualText;
  shortDescription: BilingualText;
  fullDescription: BilingualText;
  highlights: {
    es: string[];
    en: string[];
  };
  tags: {
    es: string[];
    en: string[];
  };
  /** Determina si la captura principal aparece destacada en /desarrollo-web */
  featuredOnWebDesign: boolean;
  /** Captura principal mostrada en /desarrollo-web */
  coverImage: WebProjectImage;
  /** Galería completa de capturas mostrada en /desarrollo-web/portafolio */
  gallery: WebProjectImage[];
  accent: ProjectAccent;
}

export const webProjects: WebProject[] = [
  {
    id: 'migallofino',
    name: 'Mi Gallo Fino',
    url: 'https://migallofinoapp.com',
    displayUrl: 'migallofinoapp.com',
    category: {
      es: 'Plataforma Web SaaS · PWA',
      en: 'SaaS Web Platform · PWA',
    },
    shortDescription: {
      es: 'Plataforma web en la nube para gestión integral de criaderos: fichas técnicas, árbol genealógico hasta 5 generaciones, certificados QR verificables, salud, entrenamientos y reproducción.',
      en: 'Cloud web platform for comprehensive farm & lineage management: specimen records, 5-generation pedigree trees, verifiable QR certificates, health logs, training, and breeding modules.',
    },
    fullDescription: {
      es: 'Aplicación web progresiva (PWA) desarrollada a medida para administrar criaderos desde cualquier teléfono, tablet o computador. Integra inventario fotográfico completo, árbol genealógico de hasta 5 generaciones, certificados con código QR verificable, control sanitario, seguimiento de entrenamientos, reproducción, gestión de cuidadores por roles y soporte multiidioma en la nube.',
      en: 'Custom-built Progressive Web App (PWA) designed to manage breeding farms from any phone, tablet, or computer. Includes full photographic inventory, 5-generation pedigree trees, verifiable QR certificates, health tracking, training schedules, breeding management, role-based permissions, and cloud multi-language support.',
    },
    highlights: {
      es: [
        'Fichas técnicas completas con placas, categoría, linaje, peso y registro fotográfico.',
        'Árbol genealógico interactivo hasta 5 generaciones y certificados con código QR verificable.',
        'Módulos de salud, entrenamientos, reproducción, cuerdas y control de cuidadores por roles.',
        '100% responsiva, instalable como app (PWA), modo oscuro/claro y plataforma multiidioma.',
      ],
      en: [
        'Complete specimen sheets with tags, category, lineage, weight, and photographic records.',
        'Interactive 5-generation pedigree tree and verifiable QR-code certificates.',
        'Health, training, breeding, and role-based caretaker management modules.',
        '100% responsive, installable PWA, dark/light modes, and multi-language platform.',
      ],
    },
    tags: {
      es: ['Plataforma Web', 'PWA Instalable', 'Certificados QR', 'Multiidioma', 'Nube en Tiempo Real'],
      en: ['Web Platform', 'Installable PWA', 'QR Certificates', 'Multi-language', 'Cloud Real-Time'],
    },
    featuredOnWebDesign: true,
    coverImage: {
      src: migallofinoInicioImg,
      alt: {
        es: 'Mi Gallo Fino — Página principal de la plataforma web migallofinoapp.com',
        en: 'Mi Gallo Fino — Main landing page of migallofinoapp.com',
      },
      caption: {
        es: 'Página principal y acceso a la plataforma',
        en: 'Main landing page & platform sign-in',
      },
    },
    gallery: [
      {
        src: migallofinoInicioImg,
        alt: {
          es: 'Mi Gallo Fino — Portada principal y acceso seguro en migallofinoapp.com',
          en: 'Mi Gallo Fino — Main landing page and secure login on migallofinoapp.com',
        },
        caption: {
          es: 'Página principal y acceso a la plataforma',
          en: 'Main landing page & platform sign-in',
        },
      },
      {
        src: migallofinoPanelImg,
        alt: {
          es: 'Mi Gallo Fino — Panel de gestión de ejemplares, salud, entrenamiento y reproducción',
          en: 'Mi Gallo Fino — Specimen management dashboard with health, training and breeding modules',
        },
        caption: {
          es: 'Panel interno de gestión de ejemplares y módulos',
          en: 'Internal dashboard for specimens & farm modules',
        },
      },
    ],
    accent: 'amber',
  },
  {
    id: 'danckoproducciones',
    name: 'Dancko Producciones',
    url: 'https://danckoproducciones.cl',
    displayUrl: 'danckoproducciones.cl',
    category: {
      es: 'Sitio Web Corporativo · Eventos',
      en: 'Corporate Website · Events',
    },
    shortDescription: {
      es: 'Sitio web corporativo para productora integral de eventos y banquetería gourmet: matrimonios, fiestas de 15 años, eventos empresariales, decoración, sonido e iluminación.',
      en: 'Corporate website for a full-service event production & gourmet catering company: weddings, quinceañeras, corporate events, decor, sound, and lighting.',
    },
    fullDescription: {
      es: 'Sitio web diseñado y desarrollado para Dancko Producciones, productora integral de eventos y banquetería gourmet. Presenta sus servicios especializados para matrimonios y bodas, fiestas de 15 años y eventos corporativos, con identidad visual elegante, navegación clara, diseño 100% responsivo y canales directos para solicitar cotizaciones.',
      en: 'Website designed and built for Dancko Producciones, a full-service event production and gourmet catering company. Highlights specialized lines for weddings, quinceañeras, and corporate events with an elegant visual identity, clear navigation, 100% responsive layout, and direct quote channels.',
    },
    highlights: {
      es: [
        'Secciones dedicadas para Matrimonios y Bodas, Fiestas de 15 Años, Eventos Corporativos y Quiénes Somos.',
        'Identidad visual elegante enfocada en banquetería gourmet, ambientación, decoración, sonido e iluminación.',
        'Diseño 100% responsivo optimizado para carga rápida en celulares, tablets y computadores.',
        'SEO local estructurado y canales directos de contacto para facilitar cotizaciones de eventos.',
      ],
      en: [
        'Dedicated pages for Weddings, Quinceañeras, Corporate Events, and About Us.',
        'Elegant brand identity showcasing gourmet catering, decor, sound, and lighting.',
        '100% responsive layout optimized for fast loading on phones, tablets, and desktops.',
        'Structured local SEO and direct contact channels to streamline event quote requests.',
      ],
    },
    tags: {
      es: ['Sitio Corporativo', 'Producción de Eventos', 'Diseño Responsivo', 'SEO Local', 'Contacto Directo'],
      en: ['Corporate Website', 'Event Production', 'Responsive Design', 'Local SEO', 'Direct Contact'],
    },
    featuredOnWebDesign: true,
    coverImage: {
      src: danckoInicioImg,
      alt: {
        es: 'Dancko Producciones — Portada principal del sitio web danckoproducciones.cl',
        en: 'Dancko Producciones — Main homepage of danckoproducciones.cl',
      },
      caption: {
        es: 'Portada principal — Eventos & Gourmet',
        en: 'Main homepage — Events & Gourmet',
      },
    },
    gallery: [
      {
        src: danckoInicioImg,
        alt: {
          es: 'Dancko Producciones — Portada principal del sitio web danckoproducciones.cl',
          en: 'Dancko Producciones — Main homepage of danckoproducciones.cl',
        },
        caption: {
          es: 'Portada principal — Eventos & Gourmet',
          en: 'Main homepage — Events & Gourmet',
        },
      },
    ],
    accent: 'pink',
  },
];

export const featuredWebProjects = webProjects.filter((project) => project.featuredOnWebDesign);
