import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Globe,
  Home,
  Images,
  Lock,
  Maximize2,
  Sparkles,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { RecordlyReveal } from '../components/ui/RecordlyReveal';
import { webProjects, WebProject } from '../data/webProjects';

interface LightboxState {
  project: WebProject;
  imageIndex: number;
}

const ACCENT_STYLES = {
  pink: {
    badge: 'bg-pink-50 dark:bg-pink-950/60 text-pink-700 dark:text-pink-300 border-pink-200 dark:border-pink-800',
    check: 'bg-pink-100 dark:bg-pink-950/70 text-pink-600 dark:text-pink-400',
    ring: 'ring-2 ring-pink-500 border-pink-500',
    dot: 'bg-pink-500',
  },
  amber: {
    badge: 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800',
    check: 'bg-amber-100 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400',
    ring: 'ring-2 ring-amber-500 border-amber-500',
    dot: 'bg-amber-400',
  },
  blue: {
    badge: 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-sky-300 border-blue-200 dark:border-blue-800',
    check: 'bg-blue-100 dark:bg-blue-950/70 text-blue-600 dark:text-sky-400',
    ring: 'ring-2 ring-sky-500 border-sky-500',
    dot: 'bg-sky-400',
  },
  emerald: {
    badge: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    check: 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400',
    ring: 'ring-2 ring-emerald-500 border-emerald-500',
    dot: 'bg-emerald-400',
  },
} as const;

interface ProjectShowcaseCardProps {
  project: WebProject;
  index: number;
  isEs: boolean;
  onOpenLightbox: (project: WebProject, imageIndex: number) => void;
  onQuoteSimilar: () => void;
}

const ProjectShowcaseCard: React.FC<ProjectShowcaseCardProps> = ({
  project,
  index,
  isEs,
  onOpenLightbox,
  onQuoteSimilar,
}) => {
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const accent = ACCENT_STYLES[project.accent];
  const images = project.gallery.length > 0 ? project.gallery : [project.coverImage];
  const activeImage = images[activeImgIdx] || images[0];
  const hasMultipleImages = images.length > 1;
  const projectNumber = String(index + 1).padStart(2, '0');

  const handlePrev = () => {
    setActiveImgIdx((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleNext = () => {
    setActiveImgIdx((prev) => (prev + 1) % images.length);
  };

  return (
    <RecordlyReveal variant="fade-up" delay={0.08 * Math.min(index, 4)} id={project.id} className="h-full min-w-0">
      <article className="h-full min-w-0 rounded-2xl sm:rounded-3xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-[#1E293B] shadow-xl overflow-hidden transition-colors duration-300 flex flex-col">
        {/* Project Header Bar */}
        <div className="px-4 py-4 sm:px-6 sm:py-5 border-b border-slate-200 dark:border-[#1E293B] flex flex-col gap-3 bg-slate-50/80 dark:bg-[#0B1220]/70">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2 py-0.5 rounded-md bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-mono font-bold">
              #{projectNumber}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[10px] sm:text-[11px] font-bold uppercase tracking-wider border ${accent.badge}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${accent.dot}`} />
              {isEs ? project.category.es : project.category.en}
            </span>
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/70 text-emerald-700 dark:text-emerald-300 text-[10px] font-mono font-semibold ml-auto">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              {isEs ? 'En Producción' : 'Live'}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              {project.name}
            </h2>

            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-[#0B0F17] hover:bg-pink-50 dark:hover:bg-pink-950/40 border border-slate-300 dark:border-slate-700 hover:border-pink-400 dark:hover:border-pink-500/70 text-slate-800 dark:text-slate-100 hover:text-pink-600 dark:hover:text-pink-400 text-xs font-mono font-semibold transition-all shadow-xs shrink-0"
            >
              <Globe className="w-3.5 h-3.5 text-pink-600 dark:text-pink-400 shrink-0" />
              <span>{project.displayUrl}</span>
              <ExternalLink className="w-3 h-3 shrink-0" />
            </a>
          </div>
        </div>

        {/* Interactive Browser Gallery */}
        <div className="p-4 sm:p-5 bg-slate-100/70 dark:bg-[#070B12]/70 border-b border-slate-200 dark:border-[#1E293B] space-y-4">
          {/* Main Browser Frame */}
          <div className="rounded-xl overflow-hidden border border-slate-300/90 dark:border-slate-700/80 bg-[#0B0F17] shadow-lg">
            {/* Browser Top Chrome */}
            <div className="flex items-center justify-between gap-2 px-3 py-2 bg-slate-200/90 dark:bg-[#131B2E] border-b border-slate-300/80 dark:border-slate-700/80">
              <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                <span className="w-2 h-2 rounded-full bg-rose-400/90" />
                <span className="w-2 h-2 rounded-full bg-amber-400/90" />
                <span className="w-2 h-2 rounded-full bg-emerald-400/90" />
              </div>

              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="min-w-0 flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-white/90 dark:bg-[#0B0F17]/90 border border-slate-300/80 dark:border-slate-700/80 text-[11px] font-mono text-slate-600 dark:text-slate-300 hover:text-pink-600 dark:hover:text-pink-400 transition-colors truncate max-w-[170px] lg:max-w-[260px]"
              >
                <Lock className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span className="truncate">{project.displayUrl}</span>
              </a>

              <div className="flex items-center gap-1.5 shrink-0">
                {hasMultipleImages && (
                  <span className="hidden lg:inline-flex items-center gap-1 text-[10px] font-mono font-semibold text-slate-600 dark:text-slate-400">
                    <Images className="w-3 h-3" />
                    {activeImgIdx + 1}/{images.length}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => onOpenLightbox(project, activeImgIdx)}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/90 dark:bg-[#0B0F17]/90 hover:bg-pink-600 dark:hover:bg-pink-600 text-slate-700 dark:text-slate-200 hover:text-white border border-slate-300/80 dark:border-slate-700/80 text-[10px] font-mono font-semibold transition-colors cursor-pointer"
                  aria-label={isEs ? 'Ampliar captura en pantalla completa' : 'Expand screenshot fullscreen'}
                >
                  <Maximize2 className="w-3 h-3" />
                  <span className="hidden lg:inline">{isEs ? 'Ampliar' : 'Zoom'}</span>
                </button>
              </div>
            </div>

            {/* Active Image Viewport (Uniform Aspect Ratio) */}
            <div className="relative group bg-[#090D18]">
              <button
                type="button"
                onClick={() => onOpenLightbox(project, activeImgIdx)}
                className="block w-full aspect-[1360/607] overflow-hidden text-left cursor-zoom-in focus:outline-none"
                aria-label={isEs ? `Ver en pantalla completa: ${activeImage.caption.es}` : `View fullscreen: ${activeImage.caption.en}`}
              >
                <img
                  src={activeImage.src}
                  alt={isEs ? activeImage.alt.es : activeImage.alt.en}
                  className="w-full h-full object-cover object-top block transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                  loading="lazy"
                />
              </button>

              {/* Prev / Next Overlay Controls when multiple screenshots exist */}
              {hasMultipleImages && (
                <>
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label={isEs ? 'Captura anterior' : 'Previous screenshot'}
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-slate-900/75 hover:bg-pink-600 text-white border border-white/20 flex items-center justify-center shadow-lg transition-all cursor-pointer opacity-90 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label={isEs ? 'Siguiente captura' : 'Next screenshot'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-slate-900/75 hover:bg-pink-600 text-white border border-white/20 flex items-center justify-center shadow-lg transition-all cursor-pointer opacity-90 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>

            {/* Active Caption Footer */}
            <div className="px-3.5 py-2 bg-slate-900/95 border-t border-slate-800 flex items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-2 text-slate-200 min-w-0">
                <span className={`w-1.5 h-1.5 rounded-full ${accent.dot} shrink-0`} />
                <span className="font-medium truncate">
                  {isEs ? activeImage.caption.es : activeImage.caption.en}
                </span>
              </div>
              <span className="font-mono text-[10px] text-slate-400 shrink-0 hidden lg:inline">
                {isEs ? 'Clic para ampliar' : 'Click to zoom'}
              </span>
            </div>
          </div>

          {/* Thumbnails Strip (All Captures of this Project) */}
          {hasMultipleImages && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {isEs
                    ? `Capturas (${images.length})`
                    : `Screenshots (${images.length})`}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {images.map((img, idx) => {
                  const isActive = idx === activeImgIdx;
                  return (
                    <button
                      key={`${project.id}-thumb-${idx}`}
                      type="button"
                      onClick={() => setActiveImgIdx(idx)}
                      className={`group/thumb text-left rounded-lg overflow-hidden border bg-white dark:bg-[#0F172A] transition-all cursor-pointer min-w-0 ${
                        isActive
                          ? `${accent.ring} shadow-md`
                          : 'border-slate-200 dark:border-slate-800 hover:border-pink-400/70 dark:hover:border-pink-500/50 opacity-85 hover:opacity-100'
                      }`}
                    >
                      <div className="relative aspect-[1360/607] bg-[#090D18] overflow-hidden">
                        <img
                          src={img.src}
                          alt={isEs ? img.alt.es : img.alt.en}
                          className="w-full h-full object-cover object-top block transition-transform duration-300 group-hover/thumb:scale-[1.03]"
                          loading="lazy"
                        />
                        <span
                          className={`absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold backdrop-blur-md ${
                            isActive
                              ? 'bg-pink-600 text-white'
                              : 'bg-slate-900/80 text-slate-200 border border-white/15'
                          }`}
                        >
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      </div>
                      <div className="px-2.5 py-1.5 flex items-center justify-between gap-1.5">
                        <span
                          className={`text-[11px] font-semibold truncate ${
                            isActive
                              ? 'text-slate-900 dark:text-white'
                              : 'text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {isEs ? img.caption.es : img.caption.en}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Project Description, Highlights & CTAs */}
        <div className="p-4 sm:p-6 flex flex-col flex-1 gap-5">
          <div className="space-y-3">
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {isEs ? project.fullDescription.es : project.fullDescription.en}
            </p>

            <ul className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
              {(isEs ? project.highlights.es : project.highlights.en).map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <div
                    className={`w-4 h-4 rounded flex items-center justify-center shrink-0 mt-0.5 ${accent.check}`}
                  >
                    <Check className="w-3 h-3" />
                  </div>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(isEs ? project.tags.es : project.tags.en).map((tag) => (
              <span
                key={tag}
                className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-[#0B1220] border border-slate-200 dark:border-slate-700/80 text-[11px] font-semibold text-slate-700 dark:text-slate-300"
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="mt-auto pt-4 border-t border-slate-200 dark:border-[#1E293B] grid grid-cols-1 xl:grid-cols-2 gap-2.5">
            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md shadow-pink-600/20 hover:scale-[1.02]"
            >
              <span className="truncate">
                {isEs ? `Visitar ${project.displayUrl}` : `Visit ${project.displayUrl}`}
              </span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            </a>

            <button
              type="button"
              onClick={onQuoteSimilar}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-[#0B1220] hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
            >
              <span>{isEs ? 'Cotizar similar' : 'Quote similar'}</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          </div>
        </div>
      </article>
    </RecordlyReveal>
  );
};

export const WebPortfolioPage: React.FC = () => {
  const { language, navigateTo } = useApp();
  const isEs = language === 'ES';
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);

  useEffect(() => {
    if (!lightbox) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightbox(null);
      } else if (e.key === 'ArrowRight') {
        setLightbox((prev) => {
          if (!prev) return null;
          const total = prev.project.gallery.length;
          return total > 1
            ? { ...prev, imageIndex: (prev.imageIndex + 1) % total }
            : prev;
        });
      } else if (e.key === 'ArrowLeft') {
        setLightbox((prev) => {
          if (!prev) return null;
          const total = prev.project.gallery.length;
          return total > 1
            ? { ...prev, imageIndex: (prev.imageIndex - 1 + total) % total }
            : prev;
        });
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [lightbox]);

  const scrollToProject = (projectId: string) => {
    const el = document.getElementById(projectId);
    if (el) {
      const offsetPosition = el.getBoundingClientRect().top + window.pageYOffset - 96;
      window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
    }
  };

  return (
    <div className="relative w-full overflow-hidden bg-white dark:bg-[#0B0F17] text-slate-800 dark:text-slate-100 transition-colors duration-300">
      {/* Glow Ambient Lights */}
      <div className="absolute -top-32 -left-20 w-96 h-96 rounded-full bg-pink-500/10 dark:bg-pink-500/15 blur-3xl pointer-events-none" />
      <div className="absolute top-1/4 right-0 w-80 h-80 rounded-full bg-amber-500/10 dark:bg-sky-500/15 blur-3xl pointer-events-none" />

      {/* HERO SECTION */}
      <section className="relative w-full pt-10 pb-14 lg:pt-14 lg:pb-16 border-b border-slate-200 dark:border-[#1E293B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Top Breadcrumb + Back Button */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-1.5 text-xs font-mono text-slate-500 dark:text-slate-400"
            >
              <button
                type="button"
                onClick={() => navigateTo('home')}
                className="hover:text-pink-600 dark:hover:text-pink-400 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <Home className="w-3.5 h-3.5" />
                <span>{isEs ? 'Inicio' : 'Home'}</span>
              </button>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              <button
                type="button"
                onClick={() => navigateTo('web-design')}
                className="hover:text-pink-600 dark:hover:text-pink-400 transition-colors cursor-pointer"
              >
                {isEs ? 'Desarrollo Web' : 'Web Development'}
              </button>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-pink-600 dark:text-pink-400 font-semibold">
                {isEs ? 'Portafolio de Desarrollos' : 'Development Portfolio'}
              </span>
            </nav>

            <button
              type="button"
              onClick={() => navigateTo('web-design')}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-[#0F172A] dark:hover:bg-slate-800 border border-slate-200 dark:border-[#1E293B] text-xs font-bold text-slate-700 dark:text-slate-200 transition-all cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-pink-600 dark:text-pink-400" />
              <span>{isEs ? 'Volver a Desarrollo Web' : 'Back to Web Development'}</span>
            </button>
          </div>

          <RecordlyReveal variant="fade-up" delay={0.05} yOffset={24} triggerOnMount>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-pink-50 dark:bg-pink-950/60 border border-pink-200 dark:border-pink-800/80 text-pink-700 dark:text-pink-300 text-xs font-bold tracking-wider uppercase mb-5">
              <Sparkles className="w-3.5 h-3.5 text-pink-500" />
              {isEs ? 'Portafolio de Proyectos Realizados' : 'Completed Projects Portfolio'}
            </div>
          </RecordlyReveal>

          <div className="max-w-4xl space-y-4">
            <RecordlyReveal variant="blur-up" delay={0.12} triggerOnMount>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-[1.15]">
                {isEs ? (
                  <>
                    Todos Nuestros{' '}
                    <span className="bg-clip-text text-transparent bg-gradient-to-r from-pink-600 via-rose-500 to-amber-500 dark:from-pink-500 dark:to-amber-400">
                      Desarrollos Web
                    </span>{' '}
                    en Producción
                  </>
                ) : (
                  <>
                    All Our Live{' '}
                    <span className="bg-clip-text text-transparent bg-gradient-to-r from-pink-600 via-rose-500 to-amber-500 dark:from-pink-500 dark:to-amber-400">
                      Web Developments
                    </span>
                  </>
                )}
              </h1>
            </RecordlyReveal>

            <RecordlyReveal variant="blur-up" delay={0.2} triggerOnMount>
              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
                {isEs
                  ? 'Explora las capturas reales, arquitectura y enlaces activos de los sitios y plataformas web que hemos desarrollado a medida para nuestros clientes.'
                  : 'Explore real screenshots, architecture details, and live URLs of the custom websites and web platforms we have built for our clients.'}
              </p>
            </RecordlyReveal>
          </div>

          {/* Quick Jump Pills (renders automatically when 2+ projects exist) */}
          {webProjects.length > 1 && (
            <RecordlyReveal variant="fade-up" delay={0.28} yOffset={16} triggerOnMount>
              <div className="mt-8 flex flex-wrap items-center gap-2.5">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
                  {isEs ? 'Ir a proyecto:' : 'Jump to project:'}
                </span>
                {webProjects.map((project, idx) => (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => scrollToProject(project.id)}
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 hover:bg-pink-50 dark:bg-[#0F172A] dark:hover:bg-pink-950/50 border border-slate-200 dark:border-[#1E293B] hover:border-pink-400 dark:hover:border-pink-600 text-xs font-bold text-slate-700 dark:text-slate-200 hover:text-pink-600 dark:hover:text-pink-300 transition-all cursor-pointer"
                  >
                    <span className="font-mono text-[10px] text-pink-600 dark:text-pink-400">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span>{project.name}</span>
                  </button>
                ))}
              </div>
            </RecordlyReveal>
          )}
        </div>
      </section>

      {/* PROJECTS LIST */}
      <section className="py-16 lg:py-20 bg-slate-50/70 dark:bg-[#070B12]/80 border-b border-slate-200 dark:border-[#1E293B]">
        <div
          className={
            webProjects.length === 1
              ? 'max-w-3xl mx-auto px-4 sm:px-6 lg:px-8'
              : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 gap-6 lg:gap-8 items-stretch'
          }
        >
          {webProjects.map((project, idx) => (
            <ProjectShowcaseCard
              key={project.id}
              project={project}
              index={idx}
              isEs={isEs}
              onOpenLightbox={(proj, imageIndex) => setLightbox({ project: proj, imageIndex })}
              onQuoteSimilar={() => navigateTo('web-design', 'formulario-cotizacion')}
            />
          ))}
        </div>
      </section>

      {/* BOTTOM CTA SECTION */}
      <section className="py-16 lg:py-20 bg-white dark:bg-[#0B0F17]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <RecordlyReveal variant="blur-up" className="space-y-6">
            <span className="inline-block px-3 py-1 rounded-md bg-pink-50 dark:bg-pink-950/60 text-pink-700 dark:text-pink-300 text-xs font-mono font-bold uppercase tracking-wider border border-pink-200 dark:border-pink-800">
              {isEs ? 'TU PROYECTO PUEDE SER EL PRÓXIMO' : 'YOUR PROJECT COULD BE NEXT'}
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
              {isEs
                ? '¿Listo para construir tu propia web o plataforma a medida?'
                : 'Ready to build your own custom website or platform?'}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
              {isEs
                ? 'Cuéntanos tu idea y te preparamos una propuesta técnica clara, con dominio, hosting SSD, SSL y diseño 100% responsivo.'
                : 'Tell us your idea and we will prepare a clear technical proposal with domain, SSD hosting, SSL, and 100% responsive design.'}
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => navigateTo('web-design', 'formulario-cotizacion')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-pink-600/25 hover:scale-105 cursor-pointer"
              >
                <span>{isEs ? 'Cotizar mi Proyecto Web' : 'Quote My Web Project'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigateTo('web-design')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-[#0F172A] dark:hover:bg-slate-800 border border-slate-200 dark:border-[#1E293B] text-slate-800 dark:text-slate-100 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{isEs ? 'Volver a Desarrollo Web' : 'Back to Web Development'}</span>
              </button>
            </div>
          </RecordlyReveal>
        </div>
      </section>

      {/* FULLSCREEN LIGHTBOX MODAL */}
      {lightbox && (
        <div
          className="fixed inset-0 z-[100] bg-black/92 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.project.name}
          onClick={() => setLightbox(null)}
        >
          <div
            className="w-full max-w-6xl flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Lightbox Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 text-white">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-black text-base sm:text-lg">{lightbox.project.name}</span>
                <span className="text-xs font-mono text-slate-300 px-2.5 py-0.5 rounded-full bg-white/10">
                  {lightbox.imageIndex + 1} / {lightbox.project.gallery.length}
                </span>
                <a
                  href={lightbox.project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-mono text-pink-400 hover:text-pink-300 transition-colors"
                >
                  <span>{lightbox.project.displayUrl}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label={isEs ? 'Cerrar vista ampliada' : 'Close fullscreen preview'}
                className="w-10 h-10 rounded-xl bg-white/10 hover:bg-pink-600 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Lightbox Image + Arrows */}
            <div className="relative rounded-2xl overflow-hidden border border-white/15 bg-[#090D18] shadow-2xl">
              <img
                src={lightbox.project.gallery[lightbox.imageIndex].src}
                alt={
                  isEs
                    ? lightbox.project.gallery[lightbox.imageIndex].alt.es
                    : lightbox.project.gallery[lightbox.imageIndex].alt.en
                }
                className="w-full max-h-[75vh] object-contain mx-auto block"
              />

              {lightbox.project.gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightbox((prev) =>
                        prev
                          ? {
                              ...prev,
                              imageIndex:
                                (prev.imageIndex - 1 + prev.project.gallery.length) %
                                prev.project.gallery.length,
                            }
                          : null
                      )
                    }
                    aria-label={isEs ? 'Imagen anterior' : 'Previous image'}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-slate-900/80 hover:bg-pink-600 text-white border border-white/20 flex items-center justify-center transition-all cursor-pointer"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightbox((prev) =>
                        prev
                          ? {
                              ...prev,
                              imageIndex: (prev.imageIndex + 1) % prev.project.gallery.length,
                            }
                          : null
                      )
                    }
                    aria-label={isEs ? 'Siguiente imagen' : 'Next image'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-slate-900/80 hover:bg-pink-600 text-white border border-white/20 flex items-center justify-center transition-all cursor-pointer"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>
                </>
              )}
            </div>

            {/* Lightbox Caption */}
            <p className="text-center text-xs sm:text-sm text-slate-300">
              {isEs
                ? lightbox.project.gallery[lightbox.imageIndex].caption.es
                : lightbox.project.gallery[lightbox.imageIndex].caption.en}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
