import React, { useState, useRef, useEffect } from 'react';
import { Sun, Moon, Phone, Menu, X, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { translations } from '../data/translations';
import logo from '../assets/tu-poder-virtual-logo.png';

// Crisp SVG Flags (guarantees perfect display across Windows, Mac, iOS, Android)
const SpainFlag: React.FC<{ className?: string }> = ({ className = 'w-5 h-3.5' }) => (
  <svg className={`${className} rounded-xs shadow-xs overflow-hidden shrink-0 border border-black/10`} viewBox="0 0 750 500" aria-hidden="true">
    <rect width="750" height="500" fill="#c60b1e" />
    <rect width="750" height="250" y="125" fill="#ffc400" />
    <circle cx="210" cy="250" r="42" fill="#c60b1e" />
    <circle cx="210" cy="250" r="28" fill="#ffc400" />
    <rect x="202" y="235" width="16" height="30" fill="#c60b1e" rx="3" />
  </svg>
);

const UsaFlag: React.FC<{ className?: string }> = ({ className = 'w-5 h-3.5' }) => (
  <svg className={`${className} rounded-xs shadow-xs overflow-hidden shrink-0 border border-black/10`} viewBox="0 0 741 390" aria-hidden="true">
    <rect width="741" height="390" fill="#b22234" />
    <path d="M0,30h741M0,90h741M0,150h741M0,210h741M0,270h741M0,330h741" stroke="#fff" strokeWidth="30" />
    <rect width="296.4" height="210" fill="#3c3b6e" />
    <circle cx="45" cy="40" r="9" fill="#fff" />
    <circle cx="105" cy="40" r="9" fill="#fff" />
    <circle cx="165" cy="40" r="9" fill="#fff" />
    <circle cx="225" cy="40" r="9" fill="#fff" />
    <circle cx="75" cy="80" r="9" fill="#fff" />
    <circle cx="135" cy="80" r="9" fill="#fff" />
    <circle cx="195" cy="80" r="9" fill="#fff" />
    <circle cx="45" cy="120" r="9" fill="#fff" />
    <circle cx="105" cy="120" r="9" fill="#fff" />
    <circle cx="165" cy="120" r="9" fill="#fff" />
    <circle cx="225" cy="120" r="9" fill="#fff" />
    <circle cx="75" cy="160" r="9" fill="#fff" />
    <circle cx="135" cy="160" r="9" fill="#fff" />
    <circle cx="195" cy="160" r="9" fill="#fff" />
  </svg>
);

type NavSection = 'inicio' | 'servicios' | 'desarrollo-web' | 'soporte-tecnico' | 'contacto';

export const Header: React.FC = () => {
  const { theme, toggleTheme, language, setLanguage, currentPage, navigateTo } = useApp();
  const t = translations[language].nav;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const langDropdownRef = useRef<HTMLDivElement | null>(null);

  const [activeSection, setActiveSection] = useState<NavSection>(() => {
    if (typeof window !== 'undefined' && window.location.hash) {
      const h = window.location.hash.replace('#', '').toLowerCase();
      if (h === 'inicio' || h === 'servicios' || h === 'desarrollo-web' || h === 'soporte-tecnico' || h === 'contacto') {
        return h as NavSection;
      }
    }
    return 'inicio';
  });

  // ScrollSpy: Dynamically colorize the menu item for the section where the user is currently positioned
  useEffect(() => {
    if (currentPage !== 'home') {
      if (currentPage === 'web-design' || currentPage === 'web-portfolio') setActiveSection('desarrollo-web');
      else if (currentPage === 'technical-support') setActiveSection('soporte-tecnico');
      return;
    }

    const sectionIds: NavSection[] = ['inicio', 'servicios', 'soporte-tecnico', 'desarrollo-web', 'contacto'];

    const handleScroll = () => {
      const scrollY = window.scrollY;
      const windowHeight = window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;

      // Bottom of page -> Contacto
      if (scrollY + windowHeight >= docHeight - 140) {
        setActiveSection('contacto');
        return;
      }

      // Very top of page -> Inicio
      if (scrollY < 120) {
        setActiveSection('inicio');
        return;
      }

      // Find section currently in view closest to header
      const offsetThreshold = 180;
      let matched: NavSection = 'inicio';

      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= offsetThreshold) {
            matched = id;
          }
        }
      }

      setActiveSection(matched);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    const handleHash = () => {
      const h = window.location.hash.replace('#', '').toLowerCase();
      if (h === 'inicio' || h === 'servicios' || h === 'desarrollo-web' || h === 'soporte-tecnico' || h === 'contacto') {
        setActiveSection(h as NavSection);
      }
    };
    window.addEventListener('hashchange', handleHash);

    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('hashchange', handleHash);
    };
  }, [currentPage]);

  // Close language dropdown when clicking outside
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (langDropdownRef.current && !langDropdownRef.current.contains(e.target as Node)) {
        setLangDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  return (
    <>
      <header className="fixed top-0 left-0 right-0 w-full z-50 bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-md border-b border-slate-200 dark:border-[#1E293B] shadow-sm transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-3 xl:gap-6">
          {/* Brand Logo */}
          <a
            className="flex items-center shrink-0 group cursor-pointer"
            data-purpose="site-brand"
            href="/"
            onClick={(e) => {
              e.preventDefault();
              setActiveSection('inicio');
              navigateTo('home', 'inicio');
            }}
          >
            <img
              alt="Tu Poder Virtual"
              className="w-[8.5rem] sm:w-40 md:w-44 xl:w-48 h-auto max-h-[4.5rem] object-contain group-hover:scale-105 transition-transform"
              height={291}
              src={logo}
              width={777}
            />
          </a>

          {/* Desktop Navigation Links */}
          <nav
            className="hidden lg:flex items-center gap-4 xl:gap-7 text-sm font-medium text-slate-600 dark:text-slate-300"
            data-purpose="main-nav"
          >
            <button
              onClick={() => {
                setActiveSection('inicio');
                navigateTo('home', 'inicio');
              }}
              className={`transition-all whitespace-nowrap cursor-pointer ${
                activeSection === 'inicio'
                  ? 'text-pink-600 dark:text-pink-400 font-bold border-b-2 border-pink-500 pb-0.5'
                  : 'text-slate-600 dark:text-slate-300 hover:text-pink-600 dark:hover:text-pink-400 font-medium'
              }`}
            >
              {t.inicio}
            </button>
            <button
              onClick={() => {
                setActiveSection('servicios');
                navigateTo('home', 'servicios');
              }}
              className={`transition-all whitespace-nowrap cursor-pointer ${
                activeSection === 'servicios'
                  ? 'text-amber-500 dark:text-amber-400 font-bold border-b-2 border-amber-500 pb-0.5'
                  : 'text-slate-600 dark:text-slate-300 hover:text-amber-500 dark:hover:text-amber-400 font-medium'
              }`}
            >
              {t.servicios}
            </button>
            <button
              onClick={() => {
                setActiveSection('soporte-tecnico');
                navigateTo('home', 'soporte-tecnico');
              }}
              className={`transition-all whitespace-nowrap cursor-pointer ${
                activeSection === 'soporte-tecnico'
                  ? 'text-blue-600 dark:text-sky-400 font-bold border-b-2 border-blue-500 dark:border-sky-400 pb-0.5'
                  : 'text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-sky-400 font-medium'
              }`}
            >
              {t.soporteTI}
            </button>
            <button
              onClick={() => {
                setActiveSection('desarrollo-web');
                navigateTo('home', 'desarrollo-web');
              }}
              className={`transition-all whitespace-nowrap cursor-pointer ${
                activeSection === 'desarrollo-web'
                  ? 'text-pink-600 dark:text-pink-400 font-bold border-b-2 border-pink-500 pb-0.5'
                  : 'text-slate-600 dark:text-slate-300 hover:text-pink-600 dark:hover:text-pink-400 font-medium'
              }`}
            >
              {t.desarrolloWeb}
            </button>
            <button
              onClick={() => {
                setActiveSection('contacto');
                if (currentPage === 'web-design' || currentPage === 'web-portfolio') {
                  navigateTo('web-design', 'formulario-cotizacion');
                } else if (currentPage === 'technical-support') {
                  navigateTo('technical-support', 'contacto-rapido');
                } else {
                  navigateTo('home', 'contacto');
                }
              }}
              className={`transition-all whitespace-nowrap cursor-pointer ${
                activeSection === 'contacto'
                  ? 'text-emerald-600 dark:text-emerald-400 font-bold border-b-2 border-emerald-500 pb-0.5'
                  : 'text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 font-medium'
              }`}
            >
              {t.contacto}
            </button>
          </nav>

          {/* Header Actions */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            {/* Language Flag Dropdown (Compact: Only Flag when closed, hidden on mobile) */}
            <div className="hidden sm:block relative" ref={langDropdownRef}>
              <button
                type="button"
                onClick={() => setLangDropdownOpen(!langDropdownOpen)}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center bg-slate-100 hover:bg-slate-200 dark:bg-[#1E293B] dark:hover:bg-slate-700/80 border border-slate-200 dark:border-slate-700 transition-all cursor-pointer shadow-xs hover:scale-105 active:scale-95"
                title={language === 'ES' ? 'Idioma: Español (Clic para cambiar)' : 'Language: English (Click to change)'}
                aria-label={language === 'ES' ? 'Cambiar idioma (actual: Español)' : 'Change language (current: English)'}
              >
                {language === 'ES' ? (
                  <SpainFlag className="w-5 h-3.5" />
                ) : (
                  <UsaFlag className="w-5 h-3.5" />
                )}
              </button>

              {/* Dropdown Menu (Flags + Initials ES / EN) */}
              {langDropdownOpen && (
                <div className="absolute right-0 mt-1.5 w-28 bg-white dark:bg-[#1E293B] rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 py-1 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                  <button
                    type="button"
                    onClick={() => {
                      setLanguage('ES');
                      setLangDropdownOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
                      language === 'ES'
                        ? 'bg-pink-50 dark:bg-pink-950/50 text-pink-700 dark:text-pink-300'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <SpainFlag className="w-5 h-3.5" />
                      <span>ES</span>
                    </div>
                    {language === 'ES' && <Check className="w-3.5 h-3.5 text-pink-600 dark:text-pink-400" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setLanguage('EN');
                      setLangDropdownOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
                      language === 'EN'
                        ? 'bg-pink-50 dark:bg-pink-950/50 text-pink-700 dark:text-pink-300'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <UsaFlag className="w-5 h-3.5" />
                      <span>EN</span>
                    </div>
                    {language === 'EN' && <Check className="w-3.5 h-3.5 text-pink-600 dark:text-pink-400" />}
                  </button>
                </div>
              )}
            </div>

            {/* Dark/Light Mode Toggle Button (Hidden on mobile) */}
            <button
              aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              title={theme === 'dark' ? 'Activar versión clara (Modo Día)' : 'Activar versión oscura (Modo Noche)'}
              className="hidden sm:flex w-9 h-9 rounded-xl items-center justify-center bg-slate-100 hover:bg-slate-200 dark:bg-[#1E293B] dark:hover:bg-slate-700 text-slate-700 dark:text-amber-400 border border-slate-200 dark:border-slate-700 transition-all cursor-pointer shadow-xs hover:scale-105 active:scale-95"
              onClick={toggleTheme}
              type="button"
            >
              {theme === 'dark' ? (
                <Sun className="w-4.5 h-4.5 text-amber-400 transition-transform rotate-0 hover:rotate-45" />
              ) : (
                <Moon className="w-4.5 h-4.5 text-slate-800 transition-transform -rotate-12 hover:rotate-0" />
              )}
            </button>

            {/* Direct WhatsApp Phone link */}
            <a
              className="hidden xl:flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors whitespace-nowrap"
              href="https://wa.me/56987676879"
              target="_blank"
              rel="noopener noreferrer"
              title={language === 'ES' ? 'Escribir por WhatsApp' : 'Chat on WhatsApp'}
              aria-label={language === 'ES' ? 'Escribir por WhatsApp al +56 9 8767 6879' : 'Chat on WhatsApp +56 9 8767 6879'}
            >
              <div className="w-7 h-7 rounded-lg bg-pink-50 dark:bg-pink-950/60 flex items-center justify-center text-pink-600 dark:text-pink-400">
                <Phone className="w-3.5 h-3.5" />
              </div>
              <span>{t.phone}</span>
            </a>

            {/* Cotizar Ahora / Contacto CTA Button */}
            <button
              type="button"
              onClick={() => {
                if (currentPage === 'web-design' || currentPage === 'web-portfolio') {
                  navigateTo('web-design', 'formulario-cotizacion');
                } else if (currentPage === 'technical-support') {
                  navigateTo('technical-support', 'contacto-rapido');
                } else {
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
                }
              }}
              className="inline-flex items-center justify-center px-3 sm:px-4 py-2 text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 rounded-xl shadow-md shadow-pink-600/25 transition-all whitespace-nowrap shrink-0 cursor-pointer hover:scale-105"
            >
              <span className="sm:hidden">{language === 'ES' ? 'Contacto' : 'Contact'}</span>
              <span className="hidden sm:inline">{t.cotizar}</span>
            </button>

            {/* Mobile menu hamburger (Prominent, cleanly visible, no overlap) */}
            <button
              className="lg:hidden p-2 rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0 flex items-center justify-center"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            >
              {mobileMenuOpen ? <X className="w-6 h-6 text-pink-600 dark:text-pink-400" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden py-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
            {/* Mobile Inicio */}
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setActiveSection('inicio');
                navigateTo('home', 'inicio');
              }}
              className={`block w-full text-left px-3 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                activeSection === 'inicio'
                  ? 'text-pink-600 dark:text-pink-400 bg-pink-50 dark:bg-pink-950/40 font-bold border-l-4 border-pink-500'
                  : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {t.inicio}
            </button>

            {/* Mobile Servicios */}
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setActiveSection('servicios');
                navigateTo('home', 'servicios');
              }}
              className={`block w-full text-left px-3 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                activeSection === 'servicios'
                  ? 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 font-bold border-l-4 border-amber-500'
                  : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {t.servicios}
            </button>

            {/* Mobile Soporte TI */}
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setActiveSection('soporte-tecnico');
                navigateTo('home', 'soporte-tecnico');
              }}
              className={`block w-full text-left px-3 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                activeSection === 'soporte-tecnico'
                  ? 'text-blue-600 dark:text-sky-400 bg-blue-50 dark:bg-blue-950/40 font-bold border-l-4 border-blue-500 dark:border-sky-400'
                  : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {t.soporteTI}
            </button>

            {/* Mobile Desarrollo Web */}
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setActiveSection('desarrollo-web');
                navigateTo('home', 'desarrollo-web');
              }}
              className={`block w-full text-left px-3 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                activeSection === 'desarrollo-web'
                  ? 'text-pink-600 dark:text-pink-400 bg-pink-50 dark:bg-pink-950/40 font-bold border-l-4 border-pink-500'
                  : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {t.desarrolloWeb}
            </button>

            {/* Mobile Contacto */}
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setActiveSection('contacto');
                if (currentPage === 'web-design' || currentPage === 'web-portfolio') {
                  navigateTo('web-design', 'formulario-cotizacion');
                } else if (currentPage === 'technical-support') {
                  navigateTo('technical-support', 'contacto-rapido');
                } else {
                  navigateTo('home', 'contacto');
                }
              }}
              className={`block w-full text-left px-3 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                activeSection === 'contacto'
                  ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 font-bold border-l-4 border-emerald-500'
                  : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {t.contacto}
            </button>

            {/* Mobile Language and Theme Options */}
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between px-3">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                {language === 'ES' ? 'Idioma:' : 'Language:'}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setLanguage('ES')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                    language === 'ES'
                      ? 'bg-pink-50 dark:bg-pink-950/60 text-pink-700 dark:text-pink-300 border-pink-300 dark:border-pink-800'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <SpainFlag className="w-4 h-3" />
                  <span>ES</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('EN')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                    language === 'EN'
                      ? 'bg-pink-50 dark:bg-pink-950/60 text-pink-700 dark:text-pink-300 border-pink-300 dark:border-pink-800'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <UsaFlag className="w-4 h-3" />
                  <span>EN</span>
                </button>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between px-3">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                {language === 'ES' ? 'Modo de visualización:' : 'Display Theme:'}
              </span>
              <button
                type="button"
                onClick={toggleTheme}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 cursor-pointer"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="w-4 h-4 text-amber-400" />
                    <span>{language === 'ES' ? 'Modo Claro' : 'Light Mode'}</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-4 h-4 text-slate-700" />
                    <span>{language === 'ES' ? 'Modo Oscuro' : 'Dark Mode'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
      </header>
      <div className="h-20 w-full shrink-0" aria-hidden="true" />
    </>
  );
};
