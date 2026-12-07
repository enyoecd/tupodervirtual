import React from 'react';
import { Sliders, Monitor, ArrowRight, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { translations } from '../data/translations';
import { RecordlyReveal } from './ui/RecordlyReveal';

export const ServicesOverview: React.FC = () => {
  const { language, navigateTo } = useApp();
  const t = translations[language].servicesOverview;

  const isEs = language === 'ES';

  const supportBullets = isEs
    ? [
        {
          bold: 'Reparación y mantenimiento a nivel de software:',
          rest: 'Mantenimiento preventivo y correctivo para PC de escritorio y notebooks con respaldo seguro.',
        },
        {
          bold: 'Soporte presencial en Antofagasta:',
          rest: 'Atención a empresas en área de informática, sistemas, cableado de redes.',
        },
        {
          bold: 'Despliegue y roll out tecnológico:',
          rest: 'Instalación de tótems, equipos nuevos y configuración de dispositivos periféricos.',
        },
        {
          bold: 'Sistemas CCTV y alarmas:',
          rest: 'Instalación y configuración de videovigilancia y seguridad.',
        },
        {
          bold: 'Instalación de antenas Starlink y enlaces de red:',
          rest: 'Instalación y configuración de Starlink, antenas AP, enlaces punto a punto y redes Wi-Fi.',
        },
      ]
    : [
        {
          bold: 'Software-level repair & maintenance:',
          rest: 'preventive and corrective maintenance for desktop PCs and notebooks with secure backups.',
        },
        {
          bold: 'On-site support in Antofagasta:',
          rest: 'corporate assistance in IT systems, hardware infrastructure, and network cabling.',
        },
        {
          bold: 'Deployment & tech roll out:',
          rest: 'setup of self-service kiosks, new computer roll out, and peripheral configuration.',
        },
        {
          bold: 'CCTV systems & alarms:',
          rest: 'installation and setup of video surveillance and security systems.',
        },
        {
          bold: 'Starlink antennas & wireless links:',
          rest: 'installation and setup of Starlink kits, AP antennas, point-to-point links, and Wi-Fi networks.',
        },
      ];

  const webBullets = isEs
    ? [
        { bold: 'Creación de páginas web para empresas y negocios', rest: 'con diseño profesional.' },
        { bold: 'Diseño de sitios web profesionales', rest: 'atractivos, limpios y confiables.' },
        { bold: 'Presencia web para pequeños y medianos negocios', rest: '(PyMEs y emprendedores).' },
        { bold: 'Soluciones web personalizadas adaptadas a las necesidades', rest: 'de cada negocio.' },
      ]
    : [
        { bold: 'Website creation for companies and businesses', rest: 'with professional design.' },
        { bold: 'Professional website design', rest: 'attractive, clean, and reliable.' },
        { bold: 'Web presence for small and medium businesses', rest: '(SMEs and entrepreneurs).' },
        { bold: 'Custom web solutions tailored to the needs', rest: 'of each business.' },
      ];

  return (
    <section
      className="py-20 bg-white dark:bg-[#0B0F17] border-b border-slate-200 dark:border-[#1E293B] transition-colors duration-300 scroll-mt-24"
      id="servicios"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <RecordlyReveal variant="blur-up" className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-pink-50 dark:bg-pink-950/60 text-pink-700 dark:text-pink-300 text-xs font-bold uppercase tracking-wider mb-3 border border-pink-200/80 dark:border-pink-800/60">
            {t.kicker}
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
            {t.title}
          </h2>
          <p className="mt-3 text-base sm:text-lg text-slate-600 dark:text-slate-300">
            {t.subtitle}
          </p>
        </RecordlyReveal>

        {/* 2 Big Category Overview Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Soporte Técnico Card */}
          <RecordlyReveal variant="fade-up" delay={0.1} className="h-full">
            <div className="h-full bg-slate-50 dark:bg-[#0F172A] rounded-2xl sm:rounded-3xl p-5 sm:p-8 border border-slate-200 dark:border-[#1E293B] shadow-sm hover:shadow-xl transition-all flex flex-col justify-between group">
            <div>
              <div className="flex items-center justify-between mb-6">
                <div className="w-14 h-14 rounded-2xl bg-blue-500/10 text-blue-600 dark:bg-blue-900/30 dark:text-sky-400 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
                  <Sliders className="w-7 h-7" />
                </div>
                <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-white dark:bg-[#1E293B] text-slate-800 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700">
                  {t.supportArea}
                </span>
              </div>

              <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-3">
                {t.supportTitle}
              </h3>
              <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed mb-6">
                {t.supportDesc}
              </p>

              <ul className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
                {supportBullets.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="text-pink-600 dark:text-pink-400 font-bold mt-0.5 shrink-0">
                      ✓
                    </span>
                    <span>
                      <strong className="text-slate-900 dark:text-white font-semibold">
                        {item.bold}
                      </strong>{' '}
                      {item.rest}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-8 mt-6 border-t border-slate-200 dark:border-[#1E293B] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <a
                href="/soporte-tecnico"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('technical-support');
                }}
                aria-label={language === 'ES' ? 'Soporte Técnico - Más información' : 'Technical Support - Learn more'}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md shadow-blue-600/25 hover:scale-105 cursor-pointer"
              >
                <span>{language === 'ES' ? 'Más información' : 'Learn more'}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </a>
              <button
                type="button"
                onClick={() => {
                  const target =
                    document.getElementById('solicitar-cotizacion') ||
                    document.getElementById('formulario-cotizacion');
                  if (target) {
                    const headerOffset = 90;
                    const elementPosition = target.getBoundingClientRect().top;
                    const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
                    window.scrollTo({
                      top: offsetPosition,
                      behavior: 'smooth',
                    });
                  } else {
                    navigateTo('home', 'solicitar-cotizacion');
                  }
                }}
                className="text-xs font-semibold text-center bg-white dark:bg-[#1E293B] text-slate-800 dark:text-slate-200 hover:bg-blue-600 hover:text-white dark:hover:bg-blue-600 dark:hover:text-white px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
              >
                {t.supportAction}
              </button>
            </div>
            </div>
          </RecordlyReveal>

          {/* Desarrollo y Soluciones Web Card */}
          <RecordlyReveal variant="fade-up" delay={0.25} className="h-full">
            <div className="h-full bg-slate-50 dark:bg-[#0F172A] rounded-2xl sm:rounded-3xl p-5 sm:p-8 border border-slate-200 dark:border-[#1E293B] shadow-sm hover:shadow-xl transition-all flex flex-col justify-between group">
            <div>
              <div className="flex items-center justify-between mb-6">
                <div className="w-14 h-14 rounded-2xl bg-pink-50 dark:bg-pink-950/60 text-pink-600 dark:text-pink-400 flex items-center justify-center group-hover:bg-pink-600 group-hover:text-white transition-colors">
                  <Monitor className="w-7 h-7" />
                </div>
                <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-pink-50 dark:bg-pink-950/80 text-pink-700 dark:text-pink-300 border border-pink-200 dark:border-pink-800/80">
                  {t.webArea}
                </span>
              </div>

              <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-3">
                {t.webTitle}
              </h3>
              <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed mb-6">
                {t.webDesc}
              </p>

              <ul className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
                {webBullets.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="text-amber-600 dark:text-amber-400 font-bold mt-0.5 shrink-0">
                      ✓
                    </span>
                    <span>
                      <strong className="text-slate-900 dark:text-white font-semibold">
                        {item.bold}
                      </strong>{' '}
                      {item.rest}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-8 mt-6 border-t border-slate-200 dark:border-[#1E293B] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <a
                href="/desarrollo-web"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('web-design');
                }}
                aria-label={language === 'ES' ? 'Desarrollo Web - Más información' : 'Web Development - Learn more'}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-pink-600 hover:bg-pink-500 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md shadow-pink-600/25 hover:scale-105 cursor-pointer"
              >
                <span>{language === 'ES' ? 'Más información' : 'Learn more'}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </a>
              <button
                type="button"
                onClick={() => {
                  const target =
                    document.getElementById('solicitar-cotizacion') ||
                    document.getElementById('formulario-cotizacion');
                  if (target) {
                    const headerOffset = 90;
                    const elementPosition = target.getBoundingClientRect().top;
                    const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
                    window.scrollTo({
                      top: offsetPosition,
                      behavior: 'smooth',
                    });
                  } else {
                    navigateTo('home', 'solicitar-cotizacion');
                  }
                }}
                className="text-xs font-semibold text-center bg-white dark:bg-[#1E293B] text-slate-800 dark:text-slate-200 hover:bg-pink-600 hover:text-white dark:hover:bg-pink-600 dark:hover:text-white px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
              >
                {t.webAction}
              </button>
            </div>
            </div>
          </RecordlyReveal>
        </div>
      </div>
    </section>
  );
};
