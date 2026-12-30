import React, { useEffect, useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { MatrixBackground } from './components/matrix/MatrixBackground';
import { MatrixClickSpill } from './components/matrix/MatrixClickSpill';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ClientMarquee } from './components/ClientMarquee';
import { ServicesOverview } from './components/ServicesOverview';
import { DetailedSpecialties } from './components/DetailedSpecialties';
import { CoverageSection } from './components/CoverageSection';
import { CtaBanner } from './components/CtaBanner';
import { LocationMap } from './components/LocationMap';
import { ContactForm } from './components/ContactForm';
import { Footer } from './components/Footer';
import { FloatingControls } from './components/FloatingControls';
import { WebDesignPage } from './pages/WebDesignPage';
import { WebPortfolioPage } from './pages/WebPortfolioPage';
import { TechnicalSupportPage } from './pages/TechnicalSupportPage';
import { ToolsOnlinePage } from './pages/ToolsOnlinePage';
import { MatrixPasswordGate } from './components/matrix/MatrixPasswordGate';
import { EnyoResetPasswordView } from './components/enyo/EnyoResetPasswordView';

const AppContent: React.FC = () => {
  const { currentPage, isEnyoAuthorized, isPreUnlocked, unlockEnyo } = useApp();
  const [resetToken, setResetToken] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      return params.get('reset_token');
    }
    return null;
  });

  // Sincronización dinámica de metadatos SEO (title, description, canonical, OpenGraph y robots) por ruta
  useEffect(() => {
    const seoByPage: Record<
      string,
      { title: string; description: string; canonical: string; robots: string }
    > = {
      home: {
        title: 'Poder Virtual – Desarrollo Web y Soporte Técnico',
        description:
          'Sitios web para empresas y PyMEs, menús digitales QR/NFC, optimización de PC y notebooks, asistencia remota en todo Chile y atención en terreno en Antofagasta.',
        canonical: 'https://podervirtual.com/',
        robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      },
      'technical-support': {
        title: 'Poder Virtual – Soporte Técnico Computacional y Remoto',
        description:
          'Optimización de PC y notebooks, eliminación de virus, respaldo seguro, asistencia en línea en todo Chile y atención presencial para empresas en Antofagasta.',
        canonical: 'https://podervirtual.com/soporte-tecnico',
        robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      },
      'web-design': {
        title: 'Poder Virtual – Desarrollo Web Profesional y Menús QR',
        description:
          'Sitios corporativos y para PyMEs 100% responsivos, cartas interactivas QR y NFC para restaurantes, dominio, hosting SSD y seguridad SSL incluidos.',
        canonical: 'https://podervirtual.com/desarrollo-web',
        robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      },
      'web-portfolio': {
        title: 'Poder Virtual – Portafolio de Desarrollos Web',
        description:
          'Portafolio de sitios web y plataformas desarrolladas a medida por Poder Virtual. Revisa capturas reales, características y enlaces en producción.',
        canonical: 'https://podervirtual.com/desarrollo-web/portafolio',
        robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      },
      'tools-online': {
        title: 'Poder Virtual – Acceso Privado',
        description: 'Área privada de herramientas.',
        canonical: 'https://podervirtual.com/',
        robots: 'noindex, nofollow, noarchive, nosnippet',
      },
    };

    const meta = seoByPage[currentPage] || seoByPage.home;
    document.title = meta.title;

    const setMeta = (selector: string, attr: 'name' | 'property', key: string, value: string) => {
      let el = document.querySelector(selector) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.content = value;
    };

    setMeta('meta[name="robots"]', 'name', 'robots', meta.robots);
    setMeta('meta[name="description"]', 'name', 'description', meta.description);
    setMeta('meta[property="og:title"]', 'property', 'og:title', meta.title);
    setMeta('meta[property="og:description"]', 'property', 'og:description', meta.description);
    setMeta('meta[property="og:url"]', 'property', 'og:url', meta.canonical);
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', meta.title);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', meta.description);

    let canonicalEl = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.rel = 'canonical';
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.href = meta.canonical;
  }, [currentPage]);

  // Si el usuario viene desde un enlace de recuperación de contraseña (?reset_token=...),
  // mostrar directamente la pantalla para crear la nueva contraseña cifrada.
  if (resetToken) {
    return (
      <EnyoResetPasswordView
        token={resetToken}
        onComplete={() => {
          setResetToken(null);
          if (typeof window !== 'undefined') {
            try {
              window.history.replaceState(null, '', '/enyo');
            } catch {
              // ignore
            }
          }
          unlockEnyo();
        }}
      />
    );
  }

  // Cuando se accede a /enyo sin autenticar, se muestra SOLAMENTE la pantalla en negro estilo Neo Matrix.
  // Sin header, sin footer, sin controles flotantes ni contenedores externos.
  // Si viene desde la consola principal donde ya se ingresó 'enyo', autoBypass ejecuta la animación y lluvia Matrix sin pedir clave.
  if (currentPage === 'tools-online' && !isEnyoAuthorized) {
    return <MatrixPasswordGate onUnlock={unlockEnyo} autoBypass={isPreUnlocked} />;
  }

  return (
    <div className="min-h-screen relative w-full overflow-x-clip bg-white dark:bg-[#0B0F17] text-slate-800 dark:text-slate-100 transition-colors duration-300">
      {/* 1. Global Subtle Matrix Rain Background Layer */}
      <MatrixBackground />

      {/* 2. & 3. Right-Flank Click Spill & Dense Form Submit Cascade */}
      <MatrixClickSpill />

      {/* Application Header */}
      <Header />

      {/* Main Content Sections Based on Current Page */}
      <main className="relative z-10 w-full overflow-x-clip">
        {currentPage === 'home' && (
          <>
            <Hero />
            <ServicesOverview />
            <DetailedSpecialties />
            <CoverageSection />
            <CtaBanner />
            <LocationMap />
            <ContactForm />
            <ClientMarquee />
          </>
        )}

        {currentPage === 'web-design' && <WebDesignPage />}

        {currentPage === 'web-portfolio' && <WebPortfolioPage />}

        {currentPage === 'technical-support' && <TechnicalSupportPage />}

        {currentPage === 'tools-online' && <ToolsOnlinePage />}
      </main>

      {/* Site Footer */}
      <Footer />

      {/* Floating Action Controls */}
      <FloatingControls />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

