import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Home,
  ChevronRight,
  Terminal,
  Shield,
  Clock,
  CheckCircle2,
  HardDrive,
  Cpu,
  Zap,
  Lock,
  MapPin,
  Globe,
  Send,
  Sparkles,
  ArrowRight,
  Layers,
  Wrench,
  Check,
  FileCheck,
  RefreshCw,
  Sliders,
  Laptop,
  Network,
  Camera,
  BellRing,
  Server,
  Boxes,
  Monitor,
  Building2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TerminalMatrixRain } from '../components/matrix/TerminalMatrixRain';
import { RecordlyReveal } from '../components/ui/RecordlyReveal';
import { contactService } from '../services/contactService';
import {
  detectPhoneRule,
  sanitizeWhatsappPhone,
  validateWhatsappPhone,
} from '../utils/phoneValidation';

const MAX_NAME_LENGTH = 30;

interface ConsoleHistoryItem {
  prompt?: string;
  output?: string;
  isLink?: boolean;
  url?: string;
  targetPage?: 'tools-online';
}

export const TechnicalSupportPage: React.FC = () => {
  const { language, navigateTo, triggerSpill, unlockEnyoWithAnimation } = useApp();
  const isEs = language === 'ES';

  const [formData, setFormData] = useState({
    nombre: '',
    telefono: '',
    correo: '',
    modalidad: '',
    tipoRequerimiento: '',
    detalle: '',
  });

  const [phoneError, setPhoneError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [submittedEmail, setSubmittedEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [ticketId, setTicketId] = useState('');

  // Console state & behavior identical to Home console
  const [activeStep, setActiveStep] = useState(0);
  const [isConsoleGlitching, setIsConsoleGlitching] = useState(false);
  const [historyItems, setHistoryItems] = useState<ConsoleHistoryItem[]>([]);
  const [inputCmd, setInputCmd] = useState('');

  const animTimeoutsRef = useRef<NodeJS.Timeout[]>([]);
  const terminalBodyRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const runTypingSequence = useCallback((initialDelay = 100) => {
    animTimeoutsRef.current.forEach(clearTimeout);
    animTimeoutsRef.current = [];

    setActiveStep(0);
    setHistoryItems([]);
    setInputCmd('');
    terminalBodyRef.current?.scrollTo({ top: 0, behavior: 'smooth' });

    const t1 = setTimeout(() => setActiveStep(1), initialDelay + 140);
    const t2 = setTimeout(() => setActiveStep(2), initialDelay + 300);
    const t3 = setTimeout(() => setActiveStep(3), initialDelay + 460);
    const t4 = setTimeout(() => setActiveStep(4), initialDelay + 620);
    const t5 = setTimeout(() => setActiveStep(5), initialDelay + 780);
    const t6 = setTimeout(() => setActiveStep(6), initialDelay + 940);

    animTimeoutsRef.current.push(t1, t2, t3, t4, t5, t6);
  }, []);

  useEffect(() => {
    runTypingSequence(300);
    return () => {
      animTimeoutsRef.current.forEach(clearTimeout);
    };
  }, [runTypingSequence]);

  const handleConsoleClick = () => {
    if (isConsoleGlitching) return;

    animTimeoutsRef.current.forEach(clearTimeout);
    animTimeoutsRef.current = [];

    setActiveStep(-1);
    setHistoryItems([]);
    setInputCmd('');
    terminalBodyRef.current?.scrollTo({ top: 0, behavior: 'smooth' });

    setIsConsoleGlitching(true);
  };

  const handleMatrixRainFinish = useCallback(() => {
    setIsConsoleGlitching(false);
    runTypingSequence(80);
  }, [runTypingSequence]);

  const handleCommandKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const entered = inputCmd;
      const clean = entered.trim().toLowerCase();

      if (!clean) {
        setHistoryItems(prev => [...prev, { prompt: '' }]);
        setInputCmd('');
        setTimeout(() => {
          terminalBodyRef.current?.scrollTo({
            top: terminalBodyRef.current.scrollHeight,
            behavior: 'smooth',
          });
        }, 50);
        return;
      }

      if (clean === 'matrix') {
        setHistoryItems(prev => [...prev, { prompt: entered }]);
        setInputCmd('');
        handleConsoleClick();
        return;
      }

      if (clean === 'clear') {
        setHistoryItems([]);
        setInputCmd('');
        runTypingSequence(100);
        return;
      }

      if (
        clean === 'enyo' ||
        clean === '/enyo' ||
        clean === 'enyo/' ||
        clean === 'enjo' ||
        clean === '/enjo' ||
        clean === 'enjo/'
      ) {
        let originUrl = 'https://podervirtual.com';
        let basePath = '';
        if (typeof window !== 'undefined' && window.location.origin && window.location.origin !== 'null') {
          originUrl = window.location.origin;
          const segments = window.location.pathname
            .split('/')
            .filter(Boolean)
            .filter(seg => {
              const s = seg.toLowerCase();
              return (
                s !== 'index.html' &&
                s !== 'enyo' &&
                s !== 'enjo' &&
                s !== 'soporte-tecnico' &&
                s !== 'soporte-tecnico.html' &&
                s !== 'desarrollo-web' &&
                s !== 'desarrollo-web.html'
              );
            });
          basePath = segments.length > 0 ? '/' + segments.join('/') : '';
        }
        const fullUrl = `${originUrl}${basePath}/enyo`;

        unlockEnyoWithAnimation();

        setHistoryItems(prev => [
          ...prev,
          { prompt: entered },
          {
            isLink: true,
            url: fullUrl,
            targetPage: 'tools-online',
          },
        ]);
        setInputCmd('');

        setTimeout(() => {
          terminalBodyRef.current?.scrollTo({
            top: terminalBodyRef.current.scrollHeight,
            behavior: 'smooth',
          });
        }, 50);
        return;
      }

      setHistoryItems(prev => [...prev, { prompt: entered }]);
      setInputCmd('');

      setTimeout(() => {
        terminalBodyRef.current?.scrollTo({
          top: terminalBodyRef.current.scrollHeight,
          behavior: 'smooth',
        });
      }, 50);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = formData.nombre.trim();
    if (!trimmedName || !formData.modalidad || !formData.tipoRequerimiento) return;

    const telError = validateWhatsappPhone(formData.telefono, isEs);
    if (telError) {
      setPhoneError(telError);
      return;
    }
    setPhoneError('');

    const trimmedEmail = formData.correo.trim();
    if (trimmedEmail) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(trimmedEmail)) {
        setEmailError(
          isEs
            ? 'Ingresa un correo electrónico válido (ej. usuario@correo.com).'
            : 'Please enter a valid email address (e.g. user@domain.com).'
        );
        return;
      }
    }
    setEmailError('');

    setIsSubmitting(true);
    triggerSpill(window.innerHeight / 2, true);

    const generatedTicket = `TPV-SOP-${Math.floor(1000 + Math.random() * 9000)}`;
    setTicketId(generatedTicket);
    setSubmittedEmail(trimmedEmail);

    try {
      await contactService.submitInquiry({
        name: trimmedName,
        phone: formData.telefono.trim(),
        email: trimmedEmail,
        service: formData.tipoRequerimiento,
        modality: formData.modalidad,
        source: 'Página Soporte Técnico',
        message:
          formData.detalle.trim() ||
          (isEs
            ? 'Solicitud de soporte técnico enviada desde la página de Soporte Técnico.'
            : 'Technical support request submitted from the Technical Support page.'),
        ticketId: generatedTicket,
        language,
      });
    } catch (err) {
      console.warn('Aviso al procesar solicitud de soporte:', err);
    } finally {
      setIsSubmitting(false);
      setShowSuccess(true);
      setFormData({
        nombre: '',
        telefono: '',
        correo: '',
        modalidad: '',
        tipoRequerimiento: '',
        detalle: '',
      });
      setTimeout(() => setShowSuccess(false), 10000);
    }
  };

  const scrollToContact = (reqType?: string, mod?: string) => {
    if (reqType) {
      setFormData(prev => ({ ...prev, tipoRequerimiento: reqType }));
    }
    if (mod) {
      setFormData(prev => ({ ...prev, modalidad: mod }));
    }
    const el = document.getElementById('contacto-rapido');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="relative w-full overflow-hidden bg-white dark:bg-[#0B0F17] text-slate-800 dark:text-slate-100 transition-colors duration-300">
      {/* Ambient background glow */}
      <div className="absolute -top-24 right-1/4 w-96 h-96 bg-blue-500/10 dark:bg-blue-500/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 -left-20 w-80 h-80 bg-pink-500/10 dark:bg-pink-500/15 rounded-full blur-3xl pointer-events-none" />

      {/* HERO SECTION WITH BENTO SPLIT */}
      <section className="relative w-full pt-10 pb-16 lg:pt-14 lg:pb-20 border-b border-slate-200 dark:border-[#1E293B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Breadcrumb Navigation */}
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-mono text-slate-500 dark:text-slate-400 mb-6">
            <button
              onClick={() => navigateTo('home')}
              className="hover:text-blue-600 dark:hover:text-sky-400 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Home className="w-3.5 h-3.5" />
              <span>{isEs ? 'Inicio' : 'Home'}</span>
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <button
              onClick={() => navigateTo('home', 'servicios')}
              className="hover:text-blue-600 dark:hover:text-sky-400 transition-colors cursor-pointer"
            >
              {isEs ? 'Servicios' : 'Services'}
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-blue-600 dark:text-sky-400 font-semibold">
              {isEs ? 'Soporte Técnico' : 'Technical Support'}
            </span>
          </nav>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Column: Headline, Subtitle, Badges, CTAs */}
            <div className="xl:col-span-7 space-y-6">
              {/* Operational Status Pill */}
              <RecordlyReveal variant="fade-up" delay={0.05} yOffset={24} triggerOnMount>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-sky-300 text-xs font-bold uppercase tracking-wider">
                    <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse" />
                    {isEs ? 'Laboratorio Activo · Presencial y Remoto' : 'Active Lab · On-Site & Remote'}
                  </div>
                  <span className="hidden sm:inline text-slate-300 dark:text-slate-700">|</span>
                  <span className="text-xs font-mono text-slate-600 dark:text-slate-400 font-semibold">
                    100% Software & Seguridad Lógica
                  </span>
                </div>
              </RecordlyReveal>

              {/* Main Headline */}
              <RecordlyReveal variant="blur-up" delay={0.12} triggerOnMount>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-[1.15]">
                  {isEs ? 'Soporte Técnico de Software' : 'Software Technical Support'}
                </h1>
              </RecordlyReveal>

              <RecordlyReveal variant="blur-up" delay={0.22} triggerOnMount>
                <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                  {isEs
                    ? 'Reparación de problemas, mantenimiento de software y optimización de equipos para PC de escritorio y notebooks con respaldo seguro de datos. Atendemos actividades presenciales en Antofagasta, Chile, además de asistencia técnica remota.'
                    : 'Troubleshooting, software maintenance, and performance optimization for desktop PCs and laptops with secure data backup. We provide on-site service in Antofagasta, Chile, as well as remote technical assistance.'}
                </p>
              </RecordlyReveal>

              {/* 3 Value Commitment Badges */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <RecordlyReveal variant="fade-up" delay={0.3} yOffset={28} triggerOnMount>
                  <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-[#0F172A] border border-slate-200/80 dark:border-[#1E293B]">
                    <Clock className="w-5 h-5 text-sky-500 shrink-0" />
                    <div>
                      <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 uppercase">{isEs ? 'Respuesta' : 'Response'}</p>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">{isEs ? 'El mismo día' : 'Same day'}</p>
                    </div>
                  </div>
                </RecordlyReveal>

                <RecordlyReveal variant="fade-up" delay={0.4} yOffset={28} triggerOnMount>
                  <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-[#0F172A] border border-slate-200/80 dark:border-[#1E293B]">
                    <Shield className="w-5 h-5 text-blue-500 shrink-0" />
                    <div>
                      <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 uppercase">{isEs ? 'Garantía Técnica' : 'Warranty'}</p>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">{isEs ? '30 a 90 días' : '30 to 90 days'}</p>
                    </div>
                  </div>
                </RecordlyReveal>

                <RecordlyReveal variant="fade-up" delay={0.5} yOffset={28} triggerOnMount>
                  <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-[#0F172A] border border-slate-200/80 dark:border-[#1E293B]">
                    <FileCheck className="w-5 h-5 text-pink-500 shrink-0" />
                    <div>
                      <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 uppercase">{isEs ? 'Archivos Protegidos' : 'Files Protected'}</p>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">{isEs ? '100% Sin Pérdida' : '100% Zero Loss'}</p>
                    </div>
                  </div>
                </RecordlyReveal>
              </div>

              {/* Action Buttons */}
              <RecordlyReveal variant="fade-up" delay={0.55} yOffset={28} triggerOnMount>
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button
                    type="button"
                    onClick={() => scrollToContact('soporte-remoto', 'remoto')}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-blue-600/30 hover:scale-105 cursor-pointer"
                  >
                    <Zap className="w-4 h-4" />
                    <span>{isEs ? 'Solicitar Asistencia Remota' : 'Request Remote Support'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => scrollToContact('reparacion-software', 'antofagasta')}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-[#1E293B] dark:hover:bg-[#283852] text-slate-900 dark:text-white font-bold text-xs uppercase tracking-wider border border-slate-200 dark:border-slate-700 transition-all hover:scale-105 cursor-pointer"
                  >
                    <MapPin className="w-4 h-4 text-pink-500" />
                    <span>{isEs ? 'Agendar en Antofagasta' : 'Book Lab in Antofagasta'}</span>
                  </button>
                </div>
              </RecordlyReveal>
            </div>

            {/* Right Column: Console identical in style & behavior to Home Console */}
            <RecordlyReveal variant="spring-perspective" delay={0.25} triggerOnMount className="xl:col-span-5 relative min-w-0">
              <div>
              <div
                onClick={handleConsoleClick}
                title="Haz clic para activar ráfaga Matrix"
                className="relative rounded-2xl overflow-hidden shadow-2xl border border-slate-700/80 dark:border-[#1E293B] bg-[#0B132B] text-slate-100 font-mono text-xs sm:text-sm cursor-pointer group transition-all hover:border-emerald-500/60 hover:shadow-emerald-950/30"
              >
                {/* Window Titlebar with 3 control dots on the right */}
                <div
                  onClick={handleConsoleClick}
                  className="bg-[#152238] px-3.5 sm:px-4 py-2.5 sm:py-3 border-b border-slate-800 flex items-center justify-between cursor-pointer select-none group"
                  title="Haz clic para activar ráfaga Matrix"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Terminal className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-400 transition-colors shrink-0" />
                    <span className="text-xs text-slate-300 font-mono truncate">
                      <span className="md:hidden">Tu Poder Virtual</span>
                      <span className="hidden md:inline">Tu Poder Virtual (Consola)</span>
                    </span>
                  </div>

                  {/* Controles de ventana en la esquina derecha: Amarillo, Verde y Rojo */}
                  <div className="flex items-center gap-2 shrink-0 ml-2" aria-label="Controles de ventana">
                    <button
                      type="button"
                      onClick={handleConsoleClick}
                      className="w-3 h-3 rounded-full bg-amber-400 inline-block shadow-xs hover:brightness-110 active:scale-90 transition-all cursor-pointer"
                      title="Minimizar (Activar Matrix)"
                    />
                    <button
                      type="button"
                      onClick={handleConsoleClick}
                      className="w-3 h-3 rounded-full bg-emerald-500 inline-block shadow-xs hover:brightness-110 active:scale-90 transition-all cursor-pointer"
                      title="Maximizar (Activar Matrix)"
                    />
                    <button
                      type="button"
                      onClick={handleConsoleClick}
                      className="w-3 h-3 rounded-full bg-rose-500 inline-block shadow-xs hover:brightness-110 active:scale-90 transition-all cursor-pointer"
                      title="Cerrar (Activar Matrix)"
                    />
                  </div>
                </div>

                {/* Terminal Content Lines */}
                <div
                  ref={terminalBodyRef}
                  className="p-3 sm:p-3.5 md:p-4 space-y-2 sm:space-y-2.5 font-mono leading-relaxed bg-[#0B132B]/95 h-[200px] sm:h-[268px] relative overflow-y-auto overflow-x-hidden [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden select-none text-xs sm:text-sm w-full max-w-full"
                >
                  {/* Ráfaga Matrix de una sola pasada hacia abajo */}
                  <TerminalMatrixRain
                    isActive={isConsoleGlitching}
                    onFinish={handleMatrixRainFinish}
                    durationMs={900}
                  />

                  {/* Primera línea: X:\source> */}
                  <div className="text-slate-400 flex items-center text-xs sm:text-sm">
                    <span className="text-emerald-400 font-bold mr-1.5 shrink-0">X:\source&gt;</span>
                    {activeStep === 0 && (
                      <span className="inline-block w-2 h-4 bg-emerald-400 animate-pulse ml-0.5 shrink-0" />
                    )}
                  </div>

                  {/* Línea 1: Se inicia optimización de Windows 11 */}
                  <div
                    className={`text-sky-400 text-[11px] sm:text-xs lg:text-[13px] transition-opacity duration-200 ${
                      activeStep >= 1 ? 'opacity-100' : 'opacity-0'
                    }`}
                  >
                    {isEs
                      ? '> Se inicia optimización de Windows 11'
                      : '> Starting Windows 11 optimization'}
                  </div>

                  {/* Línea 2: Optimización de arranque y aplicaciones de inicio de Windows */}
                  <div
                    className={`text-pink-400 text-[11px] sm:text-xs lg:text-[13px] transition-opacity duration-200 ${
                      activeStep >= 2 ? 'opacity-100' : 'opacity-0'
                    }`}
                  >
                    {isEs
                      ? '> Optimización de arranque y aplicaciones de inicio de Windows'
                      : '> Windows boot & startup applications optimization'}
                  </div>

                  {/* Línea 3: Asistencia remota AnyDesk y RustDesk */}
                  <div
                    className={`text-amber-400 text-[11px] sm:text-xs lg:text-[13px] transition-opacity duration-200 ${
                      activeStep >= 3 ? 'opacity-100' : 'opacity-0'
                    }`}
                  >
                    {isEs
                      ? '> Asistencia remota AnyDesk y RustDesk, cifrado directo'
                      : '> Remote assistance AnyDesk & RustDesk, direct encryption'}
                  </div>

                  {/* Línea 4 (Verde): Limpieza profunda sin pérdida de datos */}
                  <div
                    className={`text-emerald-400 text-[11px] sm:text-xs lg:text-[13px] transition-opacity duration-200 ${
                      activeStep >= 4 ? 'opacity-100' : 'opacity-0'
                    }`}
                  >
                    {isEs
                      ? 'Limpieza profunda sin pérdida de datos.'
                      : 'Deep cleaning with zero data loss.'}
                  </div>

                  {/* Línea 5 (Blanca): Comando de telemetría */}
                  <div
                    className={`flex items-center flex-wrap gap-1.5 text-[11px] sm:text-xs lg:text-[13px] pt-0.5 transition-opacity duration-200 ${
                      activeStep >= 5 ? 'opacity-100' : 'opacity-0'
                    }`}
                  >
                    <span className="text-pink-400 font-bold shrink-0">ops@tpv-lab:~$</span>
                    <span className="text-slate-200">telemetria --optimizar-rendimiento --sin-perdida</span>
                  </div>

                  {/* Historial de comandos ingresados por el usuario */}
                  {historyItems.map((item, idx) => (
                    <div key={idx} className="pt-1">
                      {item.prompt !== undefined && (
                        <div className="text-emerald-400 flex items-center gap-1 font-bold text-[11px] sm:text-xs lg:text-[13px]">
                          <span className="text-emerald-400 font-bold shrink-0">root@system:~#</span>
                          <span className="text-slate-200 font-normal ml-1 break-all">{item.prompt}</span>
                        </div>
                      )}
                      {item.output && (
                        <div className="text-slate-300 pl-4 font-mono text-xs leading-relaxed">
                          {item.output}
                        </div>
                      )}
                      {item.isLink && item.targetPage && (
                        <div className="pl-4 pt-0.5">
                          <a
                            href={item.url || '/enyo'}
                            onClick={e => {
                              e.preventDefault();
                              e.stopPropagation();
                              unlockEnyoWithAnimation();
                              try {
                                const parsed = new URL(item.url || '/enyo', window.location.href);
                                window.history.pushState(null, '', parsed.pathname + parsed.search + parsed.hash);
                              } catch {
                                window.history.pushState(null, '', item.url || '/enyo');
                              }
                              if (item.targetPage) {
                                navigateTo(item.targetPage, 'enyo');
                              }
                            }}
                            className="text-emerald-400 hover:text-emerald-300 underline font-mono text-xs sm:text-sm inline-block break-all cursor-pointer transition-colors"
                          >
                            {item.url || '/enyo'}
                          </a>
                        </div>
                      )}
                    </div>
                  ))}

                  {/* Última línea: root@system:~# con cursor parpadeante esperando ingreso (igual a la consola de inicio) */}
                  {activeStep >= 6 && (
                    <div
                      onClick={e => {
                        e.stopPropagation();
                        inputRef.current?.focus({ preventScroll: true });
                      }}
                      className="pt-1 text-emerald-400 flex items-center flex-wrap font-bold cursor-text select-text text-[11px] sm:text-xs lg:text-[13px]"
                    >
                      <span className="text-emerald-400 font-bold shrink-0">root@system:~#&nbsp;</span>
                      <div className="relative inline-flex items-center max-w-full">
                        <span className="text-slate-100 font-mono text-xs sm:text-sm font-normal break-all">
                          {inputCmd}
                        </span>
                        <span className="inline-block w-2 sm:w-2.5 h-4 bg-emerald-400 animate-pulse-terminal shrink-0 ml-0.5 select-none" />
                        <input
                          ref={inputRef}
                          type="text"
                          value={inputCmd}
                          onChange={e => setInputCmd(e.target.value)}
                          onKeyDown={handleCommandKeyDown}
                          className="absolute inset-0 w-full h-full opacity-0 text-transparent bg-transparent border-none focus:outline-none focus:ring-0 p-0 font-mono text-xs sm:text-sm cursor-text caret-transparent"
                          spellCheck="false"
                          autoComplete="off"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Bottom Console Status Bar */}
                <div
                  onClick={handleConsoleClick}
                  className="bg-[#0e172a] px-4 py-2 text-[11px] text-slate-400 hover:text-slate-200 border-t border-slate-800 flex items-center justify-between cursor-pointer transition-colors"
                  title="Haz clic para activar ráfaga Matrix"
                >
                  <span>{isEs ? 'Soporte Técnico & Soluciones Digitales' : 'Technical Support & Digital Solutions'}</span>
                </div>
              </div>
              </div>
            </RecordlyReveal>
          </div>
        </div>
      </section>

      {/* LOS 3 SERVICIOS PRINCIPALES DE SOFTWARE */}
      <section className="py-20 bg-slate-50/70 dark:bg-[#070B12]/80 border-b border-slate-200 dark:border-[#1E293B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RecordlyReveal variant="blur-up" className="mb-14">
            <div>
              <span className="text-xs font-mono font-bold text-blue-600 dark:text-sky-400 uppercase tracking-widest">
                {isEs ? 'CATÁLOGO OPERATIVO ESPECIALIZADO' : 'SPECIALIZED OPERATIONAL CATALOG'}
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight mt-1">
                {isEs ? 'Los 3 Servicios Principales de Software' : 'Top 3 Software Services'}
              </h2>
            </div>
          </RecordlyReveal>

          {/* 3 Symmetrical Bento Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Card 1: Soporte Técnico y Teleasistencia Remota */}
            <RecordlyReveal variant="fade-up" delay={0.1} className="h-full">
            <div className="h-full bg-white dark:bg-[#0F172A] rounded-3xl p-8 border border-slate-200 dark:border-[#1E293B] shadow-sm hover:shadow-xl hover:border-sky-500/50 transition-all flex flex-col justify-between group">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Zap className="w-6 h-6" />
                  </div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded bg-slate-100 dark:bg-[#1E293B] text-sky-600 dark:text-sky-300 border border-slate-200 dark:border-slate-700">
                    {isEs ? 'REMOTO' : 'REMOTE'}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                  {isEs ? 'Soporte Técnico Remoto' : 'Remote Technical Support'}
                </h3>

                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isEs
                    ? 'Atenciones de actividades remotas para problemas con los equipos: solución de problemas de lentitud, errores de sistema, instalación de software a solicitud y soporte en tiempo real vía herramientas seguras y cifradas (AnyDesk, TeamViewer, RustDesk).'
                    : 'Remote support for computer issues: lag resolution, system errors, on-request software installation, and live assistance via encrypted tools (AnyDesk, TeamViewer, RustDesk).'}
                </p>

                {/* Capacity Chips */}
                <div className="flex flex-wrap gap-2 pt-2">
                  <span className="text-[11px] font-mono px-2 py-1 rounded-md bg-slate-100 dark:bg-[#1E293B] text-slate-600 dark:text-slate-400">
                    {isEs ? 'Asistencia Remota' : 'Remote Assistance'}
                  </span>
                  <span className="text-[11px] font-mono px-2 py-1 rounded-md bg-slate-100 dark:bg-[#1E293B] text-slate-600 dark:text-slate-400">
                    {isEs ? 'Aceleración del Sistema' : 'System Acceleration'}
                  </span>
                  <span className="text-[11px] font-mono px-2 py-1 rounded-md bg-slate-100 dark:bg-[#1E293B] text-slate-600 dark:text-slate-400">
                    {isEs ? 'Configuraciones' : 'Configurations'}
                  </span>
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-slate-200 dark:border-[#1E293B] flex items-center justify-between">
                <span className="text-xs font-mono text-sky-600 dark:text-sky-400 font-semibold">
                  {isEs ? 'Modalidad: Remoto Global' : 'Modality: Global Remote'}
                </span>
                <button
                  type="button"
                  onClick={() => scrollToContact('soporte-remoto', 'remoto')}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-sky-400 hover:text-pink-500 cursor-pointer"
                >
                  <span>{isEs ? 'Solicitar' : 'Request'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            </RecordlyReveal>

            {/* Card 2: Reparación de Software y Respaldo Seguro */}
            <RecordlyReveal variant="fade-up" delay={0.2} className="h-full">
            <div className="h-full bg-white dark:bg-[#0F172A] rounded-3xl p-8 border border-slate-200 dark:border-[#1E293B] shadow-sm hover:shadow-xl hover:border-blue-500/50 transition-all flex flex-col justify-between group">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-sky-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <HardDrive className="w-6 h-6" />
                  </div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded bg-slate-100 dark:bg-[#1E293B] text-blue-600 dark:text-sky-300 border border-slate-200 dark:border-slate-700">
                    RESPALDO SEGURO
                  </span>
                </div>

                <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                  {isEs ? 'Reparación de Software y Respaldo de Sistemas' : 'Software Repair & Secure System Backup'}
                </h3>

                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isEs
                    ? 'Reparación y mantenimiento de software para PC de escritorio y notebooks con respaldo seguro de datos y sistemas. Instalación limpia de Windows 11/10 o Linux con activación oficial, eliminación de troyanos/virus y preservación 100% íntegra de archivos personales.'
                    : 'Software repair and maintenance for desktop PCs and laptops with secure data and system backup. Clean installation of Windows 11/10 or Linux with genuine licensing, malware eradication, and 100% data preservation.'}
                </p>

                {/* Capacity Chips */}
                <div className="flex flex-wrap gap-2 pt-2">
                  <span className="text-[11px] font-mono px-2 py-1 rounded-md bg-slate-100 dark:bg-[#1E293B] text-slate-600 dark:text-slate-400">
                    Respaldo Seguro
                  </span>
                  <span className="text-[11px] font-mono px-2 py-1 rounded-md bg-slate-100 dark:bg-[#1E293B] text-slate-600 dark:text-slate-400">
                    Windows 11 / Linux
                  </span>
                  <span className="text-[11px] font-mono px-2 py-1 rounded-md bg-slate-100 dark:bg-[#1E293B] text-slate-600 dark:text-slate-400">
                    Desinfección Total
                  </span>
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-slate-200 dark:border-[#1E293B] flex items-center justify-between">
                <span className="text-xs font-mono text-blue-600 dark:text-sky-400 font-semibold">
                  {isEs ? 'Modalidad: Laboratorio' : 'Modality: Lab'}
                </span>
                <button
                  type="button"
                  onClick={() => scrollToContact('reparacion-software', 'antofagasta')}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-sky-400 hover:text-pink-500 cursor-pointer"
                >
                  <span>{isEs ? 'Solicitar' : 'Request'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            </RecordlyReveal>

            {/* Card 3: Tickets Presenciales para Empresas en Antofagasta */}
            <RecordlyReveal variant="fade-up" delay={0.3} className="h-full">
            <div className="h-full bg-white dark:bg-[#0F172A] rounded-3xl p-8 border border-slate-200 dark:border-[#1E293B] shadow-sm hover:shadow-xl hover:border-pink-500/50 transition-all flex flex-col justify-between group">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-pink-50 dark:bg-pink-950/60 text-pink-600 dark:text-pink-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Building2 className="w-6 h-6" />
                  </div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded bg-slate-100 dark:bg-[#1E293B] text-pink-600 dark:text-pink-300 border border-slate-200 dark:border-slate-700">
                    COBERTURA EMPRESAS
                  </span>
                </div>

                <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                  {isEs ? 'Tickets Presenciales Empresas en Antofagasta' : 'On-Site Corporate Tickets in Antofagasta'}
                </h3>

                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isEs
                    ? 'Atención técnica en terreno para empresas en informática, sistemas, cableado estructurado de redes, instalación de antenas Starlink, AP y enlaces punto a punto, soporte a tótems, equipamiento computacional, roll out, mantenimientos preventivos y correctivos, instalación de periféricos, cámaras de seguridad (CCTV) y alarmas.'
                    : 'On-site technical support for companies in IT systems, network cabling, Starlink antennas, AP & point-to-point links, self-service kiosks, computer equipment, roll out, preventive/corrective maintenance, peripherals, security cameras (CCTV), and alarm systems.'}
                </p>

                {/* Capacity Chips */}
                <div className="flex flex-wrap gap-2 pt-2">
                  <span className="text-[11px] font-mono px-2 py-1 rounded-md bg-slate-100 dark:bg-[#1E293B] text-slate-600 dark:text-slate-400">
                    Redes & Conectividad
                  </span>
                  <span className="text-[11px] font-mono px-2 py-1 rounded-md bg-slate-100 dark:bg-[#1E293B] text-slate-600 dark:text-slate-400">
                    Starlink, AP & Punto a Punto
                  </span>
                  <span className="text-[11px] font-mono px-2 py-1 rounded-md bg-slate-100 dark:bg-[#1E293B] text-slate-600 dark:text-slate-400">
                    Tótems & Roll Out
                  </span>
                  <span className="text-[11px] font-mono px-2 py-1 rounded-md bg-slate-100 dark:bg-[#1E293B] text-slate-600 dark:text-slate-400">
                    CCTV & Alarmas
                  </span>
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-slate-200 dark:border-[#1E293B] flex items-center justify-between">
                <span className="text-xs font-mono text-pink-600 dark:text-pink-400 font-semibold">
                  {isEs ? 'Modalidad: En Terreno Antofagasta' : 'Modality: On-Site Antofagasta'}
                </span>
                <button
                  type="button"
                  onClick={() => scrollToContact('ticket-empresas', 'terreno-empresas')}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-sky-400 hover:text-pink-500 cursor-pointer"
                >
                  <span>{isEs ? 'Solicitar' : 'Request'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            </RecordlyReveal>
          </div>
        </div>
      </section>

      {/* SECCIÓN DETALLADA: TICKETS DE ATENCIÓN PRESENCIAL EN ANTOFAGASTA PARA EMPRESAS */}
      <section className="py-20 bg-slate-50/80 dark:bg-[#070B12] border-b border-slate-200 dark:border-[#1E293B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RecordlyReveal variant="blur-up" className="text-center max-w-3xl mx-auto mb-14">
            <span className="text-xs font-mono font-bold text-pink-600 dark:text-pink-400 uppercase tracking-widest px-3 py-1 rounded-full bg-pink-50 dark:bg-pink-950/60 border border-pink-200 dark:border-pink-800">
              {isEs ? 'COBERTURA CORPORATIVA & EN TERRENO' : 'CORPORATE & ON-SITE COVERAGE'}
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight mt-4">
              {isEs
                ? 'Tickets de Atención Presencial en Antofagasta para Empresas'
                : 'On-Site Corporate Tickets in Antofagasta for Businesses'}
            </h2>
            <p className="mt-3 text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
              {isEs
                ? 'Brindamos soporte técnico presencial para empresas, comercios e industrias de Antofagasta. Atendemos requerimientos críticos de informática, sistemas, infraestructura de red, tótems y seguridad con total garantía y respuesta oportuna.'
                : 'We provide on-site technical support for companies, retail, and industry across Antofagasta. We resolve critical IT, systems, network cabling, kiosk, and electronic security needs with full warranty.'}
            </p>
          </RecordlyReveal>

          {/* Grid de 8 Especialidades de Terreno */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* 1. Informática y Sistemas */}
            <RecordlyReveal variant="fade-up" delay={0.05} className="h-full">
            <div className="h-full p-6 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-[#1E293B] shadow-sm hover:shadow-lg hover:border-blue-500/40 transition-all flex flex-col justify-between group">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-sky-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Server className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-slate-100 dark:bg-[#1E293B] text-blue-600 dark:text-sky-300 border border-slate-200 dark:border-slate-700">
                    SISTEMAS
                  </span>
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  {isEs ? 'Informática y Sistemas' : 'IT & Enterprise Systems'}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isEs
                    ? 'Soporte y diagnóstico para estaciones operativas, entornos de trabajo corporativos, configuración de sistema para empresas y continuidad de sistemas.'
                    : 'Diagnosis and support for workstations, corporate environments, enterprise system configuration, and operational continuity.'}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] font-mono text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-blue-500" />
                <span>Estaciones de trabajo & SO</span>
              </div>
            </div>
            </RecordlyReveal>

            {/* 2. Cableado de Redes y Conectividad */}
            <RecordlyReveal variant="fade-up" delay={0.12} className="h-full">
            <div className="h-full p-6 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-[#1E293B] shadow-sm hover:shadow-lg hover:border-sky-500/40 transition-all flex flex-col justify-between group">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Network className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-slate-100 dark:bg-[#1E293B] text-sky-600 dark:text-sky-300 border border-slate-200 dark:border-slate-700">
                    CONECTIVIDAD
                  </span>
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  {isEs ? 'Redes, Starlink & Antenas AP' : 'Networks, Starlink & AP Antennas'}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isEs
                    ? 'Instalación de antenas Starlink, antenas AP, enlaces punto a punto, redes Wi-Fi, tendido de cableado estructurado, racks, switches y routers.'
                    : 'Installation of Starlink antennas, AP antennas, point-to-point links, Wi-Fi networks, structured cabling, racks, switches, and routers.'}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] font-mono text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                <span>{isEs ? 'Starlink, AP, Punto a Punto & Racks' : 'Starlink, AP, Point-to-Point & Racks'}</span>
              </div>
            </div>
            </RecordlyReveal>

            {/* 3. Atención con Tótems */}
            <RecordlyReveal variant="fade-up" delay={0.19} className="h-full">
            <div className="h-full p-6 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-[#1E293B] shadow-sm hover:shadow-lg hover:border-purple-500/40 transition-all flex flex-col justify-between group">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Laptop className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-slate-100 dark:bg-[#1E293B] text-purple-600 dark:text-purple-300 border border-slate-200 dark:border-slate-700">
                    TÓTEMS
                  </span>
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  {isEs ? 'Atención con Tótems' : 'Self-Service Kiosks'}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isEs
                    ? 'Mantenimiento preventivo, correctivo y configuración de tótems interactivos de autoservicio, terminales de pago y pantallas de turno.'
                    : 'Preventive/corrective maintenance and setup for interactive self-service kiosks, payment portals, and ticketing displays.'}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] font-mono text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-purple-500" />
                <span>Mantenimiento & calibración</span>
              </div>
            </div>
            </RecordlyReveal>

            {/* 4. Equipos Computacionales */}
            <RecordlyReveal variant="fade-up" delay={0.26} className="h-full">
            <div className="h-full p-6 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-[#1E293B] shadow-sm hover:shadow-lg hover:border-emerald-500/40 transition-all flex flex-col justify-between group">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Cpu className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-slate-100 dark:bg-[#1E293B] text-emerald-600 dark:text-emerald-300 border border-slate-200 dark:border-slate-700">
                    EQUIPOS
                  </span>
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  {isEs ? 'Equipos Computacionales' : 'Computer Equipment'}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isEs
                    ? 'Puesta a punto, configuración corporativa y soporte de software para computadores de escritorio y notebooks de uso administrativo y técnico.'
                    : 'Tuning, corporate configuration, and software support for desktop PCs and notebooks across administrative and operational teams.'}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] font-mono text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-500" />
                <span>PCs & Notebooks corporativos</span>
              </div>
            </div>
            </RecordlyReveal>

            {/* 5. Roll Out Tecnológico */}
            <RecordlyReveal variant="fade-up" delay={0.08} className="h-full">
            <div className="h-full p-6 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-[#1E293B] shadow-sm hover:shadow-lg hover:border-pink-500/40 transition-all flex flex-col justify-between group">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-pink-50 dark:bg-pink-950/60 text-pink-600 dark:text-pink-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <RefreshCw className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-slate-100 dark:bg-[#1E293B] text-pink-600 dark:text-pink-300 border border-slate-200 dark:border-slate-700">
                    ROLL OUT
                  </span>
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  {isEs ? 'Roll Out de Equipos' : 'Equipment Roll Out'}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isEs
                    ? 'Despliegue masivo y coordinado de nuevos equipos, migración de perfiles, enrolamiento en redes y traspaso seguro de información.'
                    : 'Mass deployment of machines, user profile migration, network domain joining, and secure business data transfer.'}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] font-mono text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-pink-500" />
                <span>Renovación tecnológica</span>
              </div>
            </div>
            </RecordlyReveal>

            {/* 6. Mantenimientos Preventivos y Correctivos */}
            <RecordlyReveal variant="fade-up" delay={0.15} className="h-full">
            <div className="h-full p-6 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-[#1E293B] shadow-sm hover:shadow-lg hover:border-amber-500/40 transition-all flex flex-col justify-between group">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Wrench className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-slate-100 dark:bg-[#1E293B] text-amber-600 dark:text-amber-300 border border-slate-200 dark:border-slate-700">
                    MANTENCIÓN
                  </span>
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  {isEs ? 'Mantenimiento Preventivo & Correctivo' : 'Preventive & Corrective'}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isEs
                    ? 'Planes de revisión periódica para evitar interrupciones de faena y atención rápida ante fallas críticas o paradas de sistema.'
                    : 'Scheduled maintenance plans to avoid business downtime and fast response to critical incidents.'}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] font-mono text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-amber-500" />
                <span>Planes periódicos y urgencias</span>
              </div>
            </div>
            </RecordlyReveal>

            {/* 7. Instalación de Equipos Nuevos & Periféricos */}
            <RecordlyReveal variant="fade-up" delay={0.22} className="h-full">
            <div className="h-full p-6 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-[#1E293B] shadow-sm hover:shadow-lg hover:border-teal-500/40 transition-all flex flex-col justify-between group">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Boxes className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-slate-100 dark:bg-[#1E293B] text-teal-600 dark:text-teal-300 border border-slate-200 dark:border-slate-700">
                    PERIFÉRICOS
                  </span>
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  {isEs ? 'Instalación de Equipos & Periféricos' : 'New Equipment & Peripherals'}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isEs
                    ? 'Puesta en marcha de computadores nuevos, impresoras en red, escáneres, lectores de código de barra y periféricos comerciales.'
                    : 'Setup of new computers, network printers, scanners, barcode readers, and retail point-of-sale peripherals.'}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] font-mono text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-teal-500" />
                <span>Impresoras, lectores & escáneres</span>
              </div>
            </div>
            </RecordlyReveal>

            {/* 8. Cámaras de Seguridad (CCTV) & Sistemas de Alarma */}
            <RecordlyReveal variant="fade-up" delay={0.29} className="h-full">
            <div className="h-full p-6 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-[#1E293B] shadow-sm hover:shadow-lg hover:border-rose-500/40 transition-all flex flex-col justify-between group">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Camera className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-slate-100 dark:bg-[#1E293B] text-rose-600 dark:text-rose-300 border border-slate-200 dark:border-slate-700">
                    SEGURIDAD
                  </span>
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  {isEs ? 'Cámaras de Seguridad & CCTV' : 'Security Cameras & CCTV'}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isEs
                    ? 'Instalación y configuración de circuitos cerrados CCTV, grabadores DVR/NVR, visualización remota en teléfonos y sistemas de alarma disuasiva.'
                    : 'Installation and setup of closed-circuit CCTV, DVR/NVR recorders, mobile remote monitoring, and alarm deterrent systems.'}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] font-mono text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-rose-500" />
                <span>DVR/NVR, cableado & alarmas</span>
              </div>
            </div>
            </RecordlyReveal>
          </div>

          {/* Action Callout for Corporate Tickets */}
          <RecordlyReveal variant="spring-perspective" delay={0.15}>
          <div className="mt-12 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-blue-900/90 via-slate-900 to-indigo-950 text-white border border-blue-700/40 shadow-xl flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center lg:text-left">
              <span className="inline-flex items-center gap-2 text-xs font-mono font-bold text-sky-300 uppercase tracking-wider">
                <Building2 className="w-4 h-4" />
                <span>{isEs ? 'Atención a Empresas en Antofagasta' : 'Corporate Service in Antofagasta'}</span>
              </span>
              <h3 className="text-xl sm:text-2xl font-black">
                {isEs
                  ? '¿Necesitas coordinar un ticket de soporte presencial para tu empresa?'
                  : 'Need to coordinate an on-site corporate support ticket for your business?'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
                {isEs
                  ? 'Coordinamos visitas técnicas en terreno para evaluación, ejecución de tickets puntuales o convenios de mantenimiento recurrente.'
                  : 'We schedule on-site technical visits for assessments, single ticket resolution, or recurring maintenance service agreements.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => scrollToContact('ticket-empresas', 'terreno-empresas')}
                className="px-6 py-3 rounded-xl bg-pink-600 hover:bg-pink-500 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-lg hover:scale-105 cursor-pointer"
              >
                {isEs ? 'Abrir Ticket Corporativo' : 'Open Corporate Ticket'}
              </button>
              <a
                href="https://wa.me/56987676879?text=Hola%2C%20necesito%20coordinar%20un%20ticket%20presencial%20para%20mi%20empresa%20en%20Antofagasta"
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-lg hover:scale-105 flex items-center gap-2"
              >
                <svg className="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"></path>
                </svg>
                <span>{isEs ? 'WhatsApp Empresas' : 'Business WhatsApp'}</span>
              </a>
            </div>
          </div>
          </RecordlyReveal>
        </div>
      </section>

      {/* PROCEDIMIENTOS CLAVE DE SOFTWARE */}
      <section className="py-20 bg-white dark:bg-[#0B0F17] border-b border-slate-200 dark:border-[#1E293B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RecordlyReveal variant="blur-up" className="flex items-center justify-between mb-12">
            <div>
              <span className="text-xs font-mono font-bold text-pink-600 dark:text-pink-400 uppercase tracking-widest">
                {isEs ? 'PROTOCOLO TÉCNICO LÓGICO' : 'LOGICAL TECHNICAL PROTOCOL'}
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight mt-1">
                {isEs ? 'Procedimientos Clave de Software' : 'Key Software Procedures'}
              </h2>
            </div>
            <div className="hidden md:flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400">PROCESO ESTANDARIZADO</span>
            </div>
          </RecordlyReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Proc 1 */}
            <RecordlyReveal variant="fade-up" delay={0.1} className="h-full">
            <div className="h-full p-6 rounded-2xl bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-[#1E293B] flex flex-col justify-between">
              <div className="space-y-3">
                <span className="font-mono text-xs font-bold text-sky-600 dark:text-sky-400 uppercase tracking-wider">
                  01. PROCEDIMIENTO
                </span>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {isEs ? 'Limpieza y Desinfección de Software' : 'Deep Software Cleaning & Disinfection'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isEs
                    ? 'Eliminación profunda de archivos temporales acumulados, caché del sistema, corrección de inconsistencias en el registro de Windows y purga de software no deseado o malicioso.'
                    : 'System temporary cache purging, Windows registry correction, and deep uninstallation of resident adware, toolbars, and malware.'}
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-200 dark:border-[#1E293B] flex items-center gap-2 text-xs font-mono text-sky-600 dark:text-sky-400 font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                <span>{isEs ? 'Registro Saneado' : 'Clean Registry'}</span>
              </div>
            </div>
            </RecordlyReveal>

            {/* Proc 2 */}
            <RecordlyReveal variant="fade-up" delay={0.2} className="h-full">
            <div className="h-full p-6 rounded-2xl bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-[#1E293B] flex flex-col justify-between">
              <div className="space-y-3">
                <span className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                  02. PROCEDIMIENTO
                </span>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {isEs ? 'Optimización y Aceleración de Arranque' : 'Startup Acceleration & OS Tuning'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isEs
                    ? 'Ajuste fino de programas de inicio, calibración de servicios del sistema, reducción sustancial del tiempo de encendido y recuperación inmediata de memoria RAM activa disponible.'
                    : 'Fine-tuning startup processes, calibrating background services, drastically decreasing boot times, and freeing active RAM.'}
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-200 dark:border-[#1E293B] flex items-center gap-2 text-xs font-mono text-blue-600 dark:text-blue-400 font-semibold">
                <Zap className="w-4 h-4" />
                <span>{isEs ? 'Máxima Fluidez' : 'Peak Fluidity'}</span>
              </div>
            </div>
            </RecordlyReveal>

            {/* Proc 3 */}
            <RecordlyReveal variant="fade-up" delay={0.3} className="h-full">
            <div className="h-full p-6 rounded-2xl bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-[#1E293B] flex flex-col justify-between">
              <div className="space-y-3">
                <span className="font-mono text-xs font-bold text-pink-600 dark:text-pink-400 uppercase tracking-wider">
                  03. PROCEDIMIENTO
                </span>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {isEs ? 'Instalación y Configuración Limpia' : 'Clean Installation & Setup'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isEs
                    ? 'Restablecimiento integral del sistema operativo preservando documentos, instalación de drivers nativos del fabricante y despliegue del entorno de programas base para uso inmediato.'
                    : 'Full OS reinstall preserving user data, official OEM drivers deployment, and setup of foundational work software suites.'}
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-200 dark:border-[#1E293B] flex items-center gap-2 text-xs font-mono text-pink-600 dark:text-pink-400 font-semibold">
                <Shield className="w-4 h-4" />
                <span>{isEs ? 'Archivos Seguros' : 'Safe Files'}</span>
              </div>
            </div>
            </RecordlyReveal>
          </div>
        </div>
      </section>

      {/* COBERTURA Y MODALIDADES (ANTOFAGASTA VS TODO CHILE) */}
      <section className="py-20 bg-slate-50/70 dark:bg-[#070B12]/80 border-b border-slate-200 dark:border-[#1E293B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RecordlyReveal variant="blur-up" className="text-center max-w-3xl mx-auto mb-14">
            <span className="text-xs font-mono font-bold text-sky-600 dark:text-sky-400 uppercase tracking-widest">
              {isEs ? 'MODALIDADES FLEXIBLES' : 'FLEXIBLE MODALITIES'}
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight mt-1">
              {isEs ? 'Cobertura y Puntos de Atención' : 'Coverage & Service Points'}
            </h2>
            <p className="mt-2 text-slate-600 dark:text-slate-300 text-sm sm:text-base">
              {isEs
                ? 'Elige entre atención directa en nuestro laboratorio técnico o conexión remota segura sin importar en qué punto del país te encuentres.'
                : 'Choose between direct service at our physical lab or encrypted remote teleassistance from anywhere in Chile.'}
            </p>
          </RecordlyReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Bloque Presencial Antofagasta */}
            <RecordlyReveal variant="fade-up" delay={0.1} className="h-full">
            <div className="h-full p-8 rounded-3xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-[#1E293B] shadow-xl flex flex-col justify-between">
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-pink-100 dark:bg-pink-950/60 text-pink-600 dark:text-pink-400 flex items-center justify-center">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                      {isEs ? 'Presencial en Antofagasta' : 'On-Site in Antofagasta'}
                    </h3>
                  </div>
                  <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-slate-100 dark:bg-[#1E293B] text-pink-600 dark:text-pink-300 border border-slate-200 dark:border-slate-700">
                    LABORATORIO
                  </span>
                </div>

                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isEs
                    ? 'Atención personalizada recibiendo tu equipo en nuestro local para evaluación detallada, desinfección profunda de virus y malware, formateos integrales con respaldo seguro de información y diagnósticos de software.'
                    : 'Personalized service receiving your computer at our local lab for detailed checks, deep virus & malware disinfection, clean reinstalls with secure data backup, and software diagnostics.'}
                </p>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-slate-800 space-y-2 text-xs font-mono">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <a
                      href="#contenedor-mapa"
                      onClick={(e) => {
                        e.preventDefault();
                        navigateTo('home', 'contenedor-mapa');
                      }}
                      className="flex items-center gap-2 text-slate-900 dark:text-white hover:text-pink-600 dark:hover:text-pink-400 font-bold transition-colors group/map cursor-pointer"
                      title={isEs ? 'Ver ubicación en el mapa' : 'View location on map'}
                    >
                      <MapPin className="w-4 h-4 text-pink-500 shrink-0 group-hover/map:scale-110 transition-transform" />
                      <span className="group-hover/map:underline">Calle Ecuador 1438, Antofagasta</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => navigateTo('home', 'contenedor-mapa')}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-pink-50 hover:bg-pink-100 dark:bg-pink-950/60 dark:hover:bg-pink-900/70 text-pink-600 dark:text-pink-300 border border-pink-200/80 dark:border-pink-800/70 text-[11px] font-bold transition-colors cursor-pointer shrink-0"
                      title={isEs ? 'Ir al mapa en la página principal' : 'Go to map on home page'}
                    >
                      <span>{isEs ? 'Ver mapa' : 'View map'}</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                  <p className="text-slate-500 dark:text-slate-400 pl-6">Sector Centro-Norte · Fácil acceso</p>
                  <div className="flex items-center gap-2 text-sky-600 dark:text-sky-400 pl-6 pt-1">
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    <span>Lunes a Sábado: 09:30 - 19:30 hrs</span>
                  </div>
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-slate-200 dark:border-[#1E293B]">
                <button
                  type="button"
                  onClick={() => scrollToContact(undefined, 'antofagasta')}
                  className="w-full py-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-[#1E293B] dark:hover:bg-[#283852] text-slate-900 dark:text-white font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
                >
                  {isEs ? 'Agendar Turno en Laboratorio' : 'Book Lab Appointment'}
                </button>
              </div>
            </div>
            </RecordlyReveal>

            {/* Bloque Conexión Remota Global */}
            <RecordlyReveal variant="fade-up" delay={0.25} className="h-full">
            <div className="h-full p-8 rounded-3xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-[#1E293B] shadow-xl flex flex-col justify-between">
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                      <Globe className="w-5 h-5" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                      {isEs ? 'Conexión Remota en Todo el Mundo' : 'Worldwide Remote Connection'}
                    </h3>
                  </div>
                  <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-slate-100 dark:bg-[#1E293B] text-blue-600 dark:text-sky-300 border border-slate-200 dark:border-slate-700 shrink-0">
                    GLOBAL
                  </span>
                </div>

                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isEs
                    ? 'Acceso remoto en cualquier lugar del mundo. Atención inmediata, sin traslados y con control encriptado de extremo a extremo.'
                    : 'Remote access anywhere in the world. Immediate assistance, zero travel, with end-to-end encrypted control.'}
                </p>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-slate-800 space-y-2 text-xs font-mono">
                  <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold">
                    <Lock className="w-4 h-4 text-sky-400 shrink-0" />
                    <span>{isEs ? 'Conexión Remota: AnyDesk, TeamViewer, RustDesk' : 'Remote Connection: AnyDesk, TeamViewer, RustDesk'}</span>
                  </div>
                  <p className="text-slate-500 dark:text-slate-400 pl-6">
                    {isEs ? 'Compatible con Windows 10, 11, Linux, Android y macOS' : 'Compatible with Windows 10, 11, Linux, Android & macOS'}
                  </p>
                  <div className="flex items-center gap-2 text-sky-600 dark:text-sky-400 pl-6 pt-1">
                    <Laptop className="w-3.5 h-3.5 shrink-0" />
                    <span>{isEs ? 'Supervisión en tu pantalla en todo momento' : 'Live supervision on your screen at all times'}</span>
                  </div>
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-slate-200 dark:border-[#1E293B]">
                <button
                  type="button"
                  onClick={() => scrollToContact(undefined, 'remoto')}
                  className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-blue-600/30 hover:scale-105 cursor-pointer"
                >
                  {isEs ? 'Iniciar Sesión Remota Ahora' : 'Start Remote Session Now'}
                </button>
              </div>
            </div>
            </RecordlyReveal>
          </div>
        </div>
      </section>

      {/* PROTOCOLO EN 4 PASOS */}
      <section className="py-20 bg-white dark:bg-[#0B0F17] border-b border-slate-200 dark:border-[#1E293B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RecordlyReveal variant="blur-up" className="mb-12">
            <span className="text-xs font-mono font-bold text-blue-600 dark:text-sky-400 uppercase tracking-widest">
              {isEs ? 'METODOLOGÍA ÁGIL Y TRANSPARENTE' : 'AGILE & TRANSPARENT METHODOLOGY'}
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight mt-1">
              {isEs ? 'Protocolo en 4 Pasos' : '4-Step Protocol'}
            </h2>
          </RecordlyReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Step 1 */}
            <RecordlyReveal variant="fade-up" delay={0.05} className="h-full">
            <div className="h-full p-6 rounded-2xl bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-[#1E293B] space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-2xl font-black text-sky-500">01</span>
                <span className="text-xs font-mono text-slate-400">PASO</span>
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base">
                {isEs ? 'Conexión o Recepción' : 'Connection or Check-In'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {isEs
                  ? 'Coordinación rápida vía WhatsApp, enlace seguro de control remoto temporal o ingreso de equipo físico en el laboratorio de Antofagasta.'
                  : 'Fast coordination on WhatsApp, secure one-time remote link, or device intake at the Antofagasta workshop.'}
              </p>
            </div>
            </RecordlyReveal>

            {/* Step 2 */}
            <RecordlyReveal variant="fade-up" delay={0.15} className="h-full">
            <div className="h-full p-6 rounded-2xl bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-[#1E293B] space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-2xl font-black text-blue-500">02</span>
                <span className="text-xs font-mono text-slate-400">PASO</span>
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base">
                {isEs ? 'Diagnóstico Rápido' : 'Rapid Diagnosis'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {isEs
                  ? 'Auditoría del estado lógico en 15 a 30 minutos: consumo de recursos, amenazas latentes, saturación de disco y fallas de dependencias.'
                  : 'Logical system audit in 15 to 30 min: resource hogging, latent threats, disk fragmentation, and software crashes.'}
              </p>
            </div>
            </RecordlyReveal>

            {/* Step 3 */}
            <RecordlyReveal variant="fade-up" delay={0.25} className="h-full">
            <div className="h-full p-6 rounded-2xl bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-[#1E293B] space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-2xl font-black text-pink-500">03</span>
                <span className="text-xs font-mono text-slate-400">PASO</span>
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base">
                {isEs ? 'Solución y Optimización' : 'Resolution & Tuning'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {isEs
                  ? 'Ejecución quirúrgica de software: desinfección, aceleración de inicio, parches o instalación de sistema sin tocar ni arriesgar tus archivos.'
                  : 'Surgical software execution: disinfection, startup boost, patch installs without touching or risking your data.'}
              </p>
            </div>
            </RecordlyReveal>

            {/* Step 4 */}
            <RecordlyReveal variant="fade-up" delay={0.35} className="h-full">
            <div className="h-full p-6 rounded-2xl bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-[#1E293B] space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-2xl font-black text-emerald-500">04</span>
                <span className="text-xs font-mono text-slate-400">PASO</span>
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base">
                {isEs ? 'Verificación y Garantía' : 'Verification & Warranty'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {isEs
                  ? 'Comprobación de rendimiento junto a ti en pantalla, cierre seguro de sesión y respaldo con garantía técnica de 30 a 90 días.'
                  : 'Joint performance test on your screen, session termination, and warranty backed for 30 to 90 days.'}
              </p>
            </div>
            </RecordlyReveal>
          </div>
        </div>
      </section>

      {/* FORMULARIO RÁPIDO & CONTACTO DIRECTO */}
      <section className="py-20 bg-slate-50/70 dark:bg-[#070B12]/80" id="contacto-rapido">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <RecordlyReveal variant="spring-perspective" delay={0.15}>
          <div className="bg-white dark:bg-[#0F172A] p-6 sm:p-10 rounded-3xl border border-slate-200 dark:border-[#1E293B] shadow-2xl relative overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Info Column */}
              <div className="lg:col-span-5 space-y-6">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-sky-600 dark:text-sky-400 uppercase tracking-wider mb-2">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{isEs ? 'ATENCIÓN INMEDIATA' : 'IMMEDIATE ATTENTION'}</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                    {isEs ? 'Inicia tu Soporte Hoy Mismo' : 'Start Your Support Today'}
                  </h2>
                  <p className="text-slate-600 dark:text-slate-300 text-sm mt-2 leading-relaxed">
                    {isEs
                      ? 'Completa el formulario y un especialista técnico se pondrá en contacto contigo vía WhatsApp para iniciar el diagnóstico express o agendar tu ingreso en Antofagasta.'
                      : 'Fill out this brief form and our technical team will contact you directly on WhatsApp to initiate remote diagnosis or book an in-person slot.'}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-slate-800 flex items-center gap-3.5 sm:gap-4">
                  <a
                    href="https://wa.me/56987676879"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={isEs ? 'Contactar por WhatsApp de Guardia TI' : 'Contact IT On-Call WhatsApp'}
                    className="w-12 h-12 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-lg shadow-emerald-600/25 hover:scale-105 transition-transform duration-200"
                  >
                    <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"></path>
                    </svg>
                  </a>
                  <div className="min-w-0 space-y-1">
                    <div className="text-slate-900 dark:text-white text-sm font-bold leading-snug">
                      WhatsApp de Guardia TI:
                    </div>
                    <a
                      href="https://wa.me/56987676879"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block font-mono text-base font-bold text-emerald-600 dark:text-emerald-400 hover:underline leading-tight"
                    >
                      +56 9 8767 6879
                    </a>
                    <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                      <span>{isEs ? 'Respuesta durante el mismo día' : 'Same-day reply'}</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Form Column */}
              <div className="lg:col-span-7">
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <label className="text-xs font-bold font-mono uppercase text-slate-700 dark:text-slate-300">
                          {isEs ? 'Nombre Completo *' : 'Full Name *'}
                        </label>
                        <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
                          {formData.nombre.length}/{MAX_NAME_LENGTH}
                        </span>
                      </div>
                      <input
                        type="text"
                        required
                        maxLength={MAX_NAME_LENGTH}
                        value={formData.nombre}
                        onChange={e =>
                          setFormData({ ...formData, nombre: e.target.value.slice(0, MAX_NAME_LENGTH) })
                        }
                        placeholder={isEs ? 'Ej: Marcela González' : 'e.g. Michael Scott'}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0B0F17] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-sky-500 focus:ring-1 focus:ring-sky-500 outline-none transition-colors"
                      />
                    </div>

                    {(() => {
                      const phoneInfo = detectPhoneRule(formData.telefono);
                      return (
                        <div className="flex flex-col gap-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <label className="text-xs font-bold font-mono uppercase text-slate-700 dark:text-slate-300">
                              {isEs ? 'WhatsApp de Contacto *' : 'Contact WhatsApp *'}
                            </label>
                            {phoneInfo.rule ? (
                              <span className="text-[10px] font-mono text-sky-600 dark:text-sky-400 font-semibold truncate">
                                {isEs ? phoneInfo.rule.countryEs : phoneInfo.rule.countryEn} (+{phoneInfo.rule.code}) · {phoneInfo.localDigitsCount}/{phoneInfo.rule.maxLocal}
                              </span>
                            ) : (
                              <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
                                {phoneInfo.digits.length}/{phoneInfo.maxTotalDigits}
                              </span>
                            )}
                          </div>
                          <input
                            type="tel"
                            inputMode="tel"
                            required
                            value={formData.telefono}
                            onChange={e => {
                              const cleaned = sanitizeWhatsappPhone(e.target.value);
                              setFormData({ ...formData, telefono: cleaned });
                              if (phoneError) setPhoneError('');
                            }}
                            placeholder="+56987676879"
                            className={`w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0B0F17] border text-slate-900 dark:text-white text-sm font-mono focus:ring-1 outline-none transition-colors ${
                              phoneError
                                ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500'
                                : 'border-slate-300 dark:border-slate-700 focus:border-sky-500 focus:ring-sky-500'
                            }`}
                          />
                          {phoneError && (
                            <p className="text-[11px] text-rose-600 dark:text-rose-400 font-medium">
                              {phoneError}
                            </p>
                          )}
                        </div>
                      );
                    })()}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold font-mono uppercase text-slate-700 dark:text-slate-300">
                        {isEs ? 'Ubicación / Modalidad *' : 'Location / Modality *'}
                      </label>
                      <select
                        required
                        value={formData.modalidad}
                        onChange={e => setFormData({ ...formData, modalidad: e.target.value })}
                        className={`w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0B0F17] border border-slate-300 dark:border-slate-700 text-sm focus:border-sky-500 focus:ring-1 focus:ring-sky-500 outline-none transition-colors cursor-pointer ${
                          formData.modalidad
                            ? 'text-slate-900 dark:text-white'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        <option value="" disabled>
                          {isEs ? 'Seleccionar' : 'Select'}
                        </option>
                        <option value="remoto">{isEs ? 'Soporte Remoto Online (Cualquier ubicación)' : 'Remote Support Online (Any location)'}</option>
                        <option value="antofagasta">{isEs ? 'Presencial en Laboratorio (Ecuador 1438, Antofagasta)' : 'On-Site Lab (Ecuador 1438, Antofagasta)'}</option>
                        <option value="terreno-empresas">{isEs ? 'Ticket en Terreno para Empresas (Antofagasta)' : 'On-Site Corporate Ticket (Antofagasta)'}</option>
                      </select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold font-mono uppercase text-slate-700 dark:text-slate-300">
                        {isEs ? 'Tipo de Requerimiento *' : 'Requirement Type *'}
                      </label>
                      <select
                        required
                        value={formData.tipoRequerimiento}
                        onChange={e => setFormData({ ...formData, tipoRequerimiento: e.target.value })}
                        className={`w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0B0F17] border border-slate-300 dark:border-slate-700 text-sm focus:border-sky-500 focus:ring-1 focus:ring-sky-500 outline-none transition-colors cursor-pointer ${
                          formData.tipoRequerimiento
                            ? 'text-slate-900 dark:text-white'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        <option value="" disabled>
                          {isEs ? 'Seleccionar' : 'Select'}
                        </option>
                        <option value="reparacion-software">{isEs ? 'Reparación de Software y Respaldo Seguro' : 'Software Repair & Secure Backup'}</option>
                        <option value="soporte-remoto">{isEs ? 'Soporte Remoto Inmediato (Problemas en Equipos / Lentitud)' : 'Immediate Remote Support (Computer Lag / Crashes)'}</option>
                        <option value="ticket-empresas">{isEs ? 'Ticket Presencial Empresas: Informática & Sistemas' : 'Corporate Ticket: IT & Systems'}</option>
                        <option value="redes-cableado">{isEs ? 'Cableado Estructurado de Redes & Conectividad' : 'Structured Network Cabling & Connectivity'}</option>
                        <option value="starlink-antenas">{isEs ? 'Instalación de Antenas Starlink, AP & Enlaces Punto a Punto' : 'Starlink Antennas, AP & Point-to-Point Links'}</option>
                        <option value="totems-rollout">{isEs ? 'Tótems de Autoservicio, Equipos & Roll Out' : 'Self-Service Kiosks, PCs & Tech Roll Out'}</option>
                        <option value="mantenimiento-empresas">{isEs ? 'Mantenimiento Preventivo / Correctivo Empresarial' : 'Preventive / Corrective Corporate Maintenance'}</option>
                        <option value="perifericos-nuevos">{isEs ? 'Instalación de Equipos Nuevos & Periféricos' : 'New Equipment Setup & Peripherals'}</option>
                        <option value="cctv-alarmas">{isEs ? 'Cámaras de Seguridad, CCTV & Sistemas de Alarma' : 'Security Cameras, CCTV & Alarm Systems'}</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold font-mono uppercase text-slate-700 dark:text-slate-300">
                      {isEs ? 'Correo Electrónico (Copia de respaldo)' : 'Email Address (Confirmation copy)'}
                    </label>
                    <input
                      type="email"
                      value={formData.correo}
                      onChange={e => {
                        setFormData({ ...formData, correo: e.target.value });
                        if (emailError) setEmailError('');
                      }}
                      placeholder={isEs ? 'ejemplo@correo.com' : 'example@email.com'}
                      className={`w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0B0F17] border text-slate-900 dark:text-white text-sm focus:ring-1 outline-none transition-colors ${
                        emailError
                          ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500'
                          : 'border-slate-300 dark:border-slate-700 focus:border-sky-500 focus:ring-sky-500'
                      }`}
                    />
                    {emailError && (
                      <p className="text-[11px] text-rose-600 dark:text-rose-400 font-medium">
                        {emailError}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold font-mono uppercase text-slate-700 dark:text-slate-300">
                      {isEs ? 'Detalle Breve del Problema (Opcional)' : 'Brief Problem Details (Optional)'}
                    </label>
                    <textarea
                      rows={2}
                      value={formData.detalle}
                      onChange={e => setFormData({ ...formData, detalle: e.target.value })}
                      placeholder={
                        isEs
                          ? 'Ej: Mi computador demora mucho en iniciar y aparecen ventanas emergentes extrañas...'
                          : 'e.g. My computer takes very long to boot and weird popups appear...'
                      }
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0B0F17] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-sky-500 focus:ring-1 focus:ring-sky-500 outline-none transition-colors resize-none"
                    />
                  </div>

                  {showSuccess && (
                    <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 flex items-center gap-3 animate-fade-in text-sm">
                      <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      <div>
                        <p className="font-bold">
                          {isEs ? `✓ Solicitud ${ticketId} recibida.` : `✓ Request ${ticketId} received.`}
                        </p>
                        <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-0.5">
                          {submittedEmail
                            ? isEs
                              ? `Enviamos una copia de respaldo a ${submittedEmail}. Un técnico de Tu Poder Virtual te contactará durante el mismo día.`
                              : `We sent a confirmation copy to ${submittedEmail}. A technician will contact you the same day.`
                            : isEs
                              ? 'Un técnico de Tu Poder Virtual te contactará durante el mismo día.'
                              : 'A technician will contact you via WhatsApp the same day.'}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span>
                        {isSubmitting
                          ? (isEs ? 'Enviando...' : 'Sending...')
                          : (isEs ? 'Enviar Solicitud' : 'Send Request')}
                      </span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
          </RecordlyReveal>
        </div>
      </section>
    </div>
  );
};
