import React, { useState } from 'react';
import {
  Home,
  ChevronRight,
  Monitor,
  Smartphone,
  Server,
  Lock,
  RefreshCw,
  Check,
  Send,
  MapPin,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Utensils,
  Building2,
  Layers,
  Zap,
  Globe,
  Clock,
  CheckCircle2,
  ExternalLink,
  FolderKanban,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { RecordlyReveal, RecordlyScrollDepthCard } from '../components/ui/RecordlyReveal';
import { contactService } from '../services/contactService';
import { featuredWebProjects } from '../data/webProjects';
import {
  detectPhoneRule,
  sanitizeWhatsappPhone,
  validateWhatsappPhone,
} from '../utils/phoneValidation';
import portfolioShowcaseImg from '../assets/images/web_portfolio_showcase_1795404069428.webp';
import qrMenuRestaurantImg from '../assets/images/qr_menu_restaurant_1795404067873.webp';
import corporateWebOfficeImg from '../assets/images/corporate_web_office_1795404068075.webp';

export const WebDesignPage: React.FC = () => {
  const { language, navigateTo, triggerSpill } = useApp();
  const isEs = language === 'ES';

  const [formData, setFormData] = useState({
    nombre: '',
    telefono: '',
    correo: '',
    tipoProyecto: 'qr',
    mensaje: '',
  });

  const [phoneError, setPhoneError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [submittedEmail, setSubmittedEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [ticketId, setTicketId] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nombre.trim()) return;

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

    const generatedTicket = `TPV-WEB-${Math.floor(1000 + Math.random() * 9000)}`;
    setTicketId(generatedTicket);
    setSubmittedEmail(trimmedEmail);

    try {
      await contactService.submitInquiry({
        name: formData.nombre.trim(),
        phone: formData.telefono.trim(),
        email: trimmedEmail,
        service: formData.tipoProyecto,
        source: 'Página Desarrollo Web',
        message:
          formData.mensaje.trim() ||
          (isEs
            ? 'Solicitud de cotización de proyecto web enviada desde la página de Desarrollo Web.'
            : 'Web project quote request submitted from the Web Development page.'),
        ticketId: generatedTicket,
        language,
      });
    } catch (err) {
      console.warn('Aviso al procesar solicitud web:', err);
    } finally {
      setIsSubmitting(false);
      setShowSuccess(true);
      setFormData({
        nombre: '',
        telefono: '',
        correo: '',
        tipoProyecto: 'qr',
        mensaje: '',
      });
      setTimeout(() => setShowSuccess(false), 10000);
    }
  };

  const scrollToForm = (projectType?: string) => {
    if (projectType) {
      setFormData(prev => ({ ...prev, tipoProyecto: projectType }));
    }
    const el = document.getElementById('formulario-cotizacion');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="relative w-full overflow-hidden bg-white dark:bg-[#0B0F17] text-slate-800 dark:text-slate-100 transition-colors duration-300">
      {/* Glow Ambient Lights */}
      <div className="absolute -top-32 -left-20 w-96 h-96 rounded-full bg-pink-500/10 dark:bg-pink-500/15 blur-3xl pointer-events-none" />
      <div className="absolute top-1/4 right-0 w-80 h-80 rounded-full bg-amber-500/10 dark:bg-sky-500/15 blur-3xl pointer-events-none" />

      {/* TOP COMMAND HERO SECTION */}
      <section className="relative w-full pt-10 pb-16 lg:pt-14 lg:pb-20 border-b border-slate-200 dark:border-[#1E293B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Breadcrumb Navigation */}
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-mono text-slate-500 dark:text-slate-400 mb-6">
            <button
              onClick={() => navigateTo('home')}
              className="hover:text-pink-600 dark:hover:text-pink-400 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Home className="w-3.5 h-3.5" />
              <span>{isEs ? 'Inicio' : 'Home'}</span>
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <button
              onClick={() => navigateTo('home', 'servicios')}
              className="hover:text-pink-600 dark:hover:text-pink-400 transition-colors cursor-pointer"
            >
              {isEs ? 'Servicios' : 'Services'}
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-pink-600 dark:text-pink-400 font-semibold">
              {isEs ? 'Desarrollo Web' : 'Web Development'}
            </span>
          </nav>

          {/* Badge System */}
          <RecordlyReveal variant="fade-up" delay={0.05} yOffset={24} triggerOnMount>
            <div className="flex items-center flex-wrap gap-2.5 mb-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-pink-50 dark:bg-pink-950/60 border border-pink-200 dark:border-pink-800/80 text-pink-700 dark:text-pink-300 text-xs font-bold tracking-wider uppercase">
                <span className="w-2 h-2 rounded-full bg-pink-500 animate-pulse" />
                {isEs ? 'Desarrollo a Medida y Presencia Digital' : 'Custom Development & Digital Presence'}
              </div>
            </div>
          </RecordlyReveal>

          {/* Main Headline */}
          <div className="max-w-4xl space-y-4 mb-10">
            <RecordlyReveal variant="blur-up" delay={0.12} triggerOnMount>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-[1.15]">
                {isEs ? (
                  <>
                    Diseño Web Profesional,{' '}
                    <span className="bg-clip-text text-transparent bg-gradient-to-r from-pink-600 via-rose-500 to-amber-500 dark:from-pink-500 dark:to-amber-400">
                      Rápido
                    </span>{' '}
                    y Optimizado para Impulsar tu Negocio
                  </>
                ) : (
                  <>
                    Professional Web Design,{' '}
                    <span className="bg-clip-text text-transparent bg-gradient-to-r from-pink-600 via-rose-500 to-amber-500 dark:from-pink-500 dark:to-amber-400">
                      Fast
                    </span>{' '}
                    and Optimized to Boost Your Business
                  </>
                )}
              </h1>
            </RecordlyReveal>
            <RecordlyReveal variant="blur-up" delay={0.22} triggerOnMount>
              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
                {isEs
                  ? 'Creamos soluciones digitales con arquitectura moderna, carga instantánea y diseño responsive a medida para negocios y empresas en cualquier lugar. Desde sitios informativos hasta menús QR interactivos y plataformas corporativas.'
                  : 'We build digital solutions with modern architecture, instant loading, and tailored responsive design for businesses anywhere. From corporate showcases to interactive QR menus and business platforms.'}
              </p>
            </RecordlyReveal>
          </div>

          {/* Value Metric Badges (4 Cards) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <RecordlyReveal variant="fade-up" delay={0.3} yOffset={28} triggerOnMount>
              <div className="flex items-center gap-3.5 p-4 bg-slate-50 dark:bg-[#0F172A] rounded-2xl border border-slate-200/80 dark:border-[#1E293B] shadow-xs">
                <div className="w-11 h-11 rounded-xl bg-pink-100 dark:bg-pink-950/60 text-pink-600 dark:text-pink-400 flex items-center justify-center shrink-0">
                  <Monitor className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-slate-900 dark:text-white text-sm">100% Responsive</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{isEs ? 'PC, celulares y tablets' : 'PCs, phones & tablets'}</p>
                </div>
              </div>
            </RecordlyReveal>

            <RecordlyReveal variant="fade-up" delay={0.4} yOffset={28} triggerOnMount>
              <div className="flex items-center gap-3.5 p-4 bg-slate-50 dark:bg-[#0F172A] rounded-2xl border border-slate-200/80 dark:border-[#1E293B] shadow-xs">
                <div className="w-11 h-11 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                  <Server className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-slate-900 dark:text-white text-sm">{isEs ? 'Dominio + Hosting SSD' : 'Domain + SSD Hosting'}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{isEs ? 'Alta velocidad incluida' : 'High speed included'}</p>
                </div>
              </div>
            </RecordlyReveal>

            <RecordlyReveal variant="fade-up" delay={0.5} yOffset={28} triggerOnMount>
              <div className="flex items-center gap-3.5 p-4 bg-slate-50 dark:bg-[#0F172A] rounded-2xl border border-slate-200/80 dark:border-[#1E293B] shadow-xs">
                <div className="w-11 h-11 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <Lock className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-slate-900 dark:text-white text-sm">{isEs ? 'Certificado SSL' : 'SSL Certificate'}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{isEs ? 'Cifrado TLS Gratuito' : 'Free TLS Encryption'}</p>
                </div>
              </div>
            </RecordlyReveal>

            <RecordlyReveal variant="fade-up" delay={0.6} yOffset={28} triggerOnMount>
              <div className="flex items-center gap-3.5 p-4 bg-slate-50 dark:bg-[#0F172A] rounded-2xl border border-slate-200/80 dark:border-[#1E293B] shadow-xs">
                <div className="w-11 h-11 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                  <RefreshCw className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-slate-900 dark:text-white text-sm">{isEs ? 'Revisiones Continuas' : 'Continuous Reviews'}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{isEs ? 'Hasta tu total aprobación' : 'Until total approval'}</p>
                </div>
              </div>
            </RecordlyReveal>
          </div>
        </div>
      </section>

      {/* MAIN SERVICES: ALTERNATING SPLIT SCREEN PANELS */}
      <section className="py-20 bg-slate-50/70 dark:bg-[#070B12]/80 border-b border-slate-200 dark:border-[#1E293B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-24">
          {/* FILA 1: Páginas Web Informativas (Texto Izquierda, Imagen Derecha) */}
          <RecordlyScrollDepthCard>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-pink-50 dark:bg-pink-950/60 text-pink-700 dark:text-pink-300 text-xs font-bold uppercase tracking-wider border border-pink-200 dark:border-pink-800">
                {isEs ? 'PRESENCIA DIGITAL DE ALTO IMPACTO' : 'HIGH-IMPACT DIGITAL PRESENCE'}
              </div>

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
                {isEs ? 'Páginas Web Informativas y Portafolios Profesionales' : 'Informative Websites & Professional Portfolios'}
              </h2>

              <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {isEs
                  ? 'Transmite el valor real de tus servicios con una presencia web moderna, limpia y ultra rápida. Diseñadas para proyectar máxima solidez y convertir visitantes en cotizaciones y clientes directos.'
                  : 'Communicate the true value of your services with a modern, clean, and ultra-fast web presence. Designed to build solid trust and convert visitors into active inquiries and clients.'}
              </p>

              <ul className="space-y-3.5 text-sm text-slate-700 dark:text-slate-300">
                <li className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-md bg-pink-100 dark:bg-pink-950/70 text-pink-600 dark:text-pink-400 flex items-center justify-center shrink-0 mt-0.5 font-bold">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span>
                    <strong className="text-slate-900 dark:text-white font-semibold">
                      {isEs ? 'Diseño 100% Personalizado:' : '100% Custom Design:'}
                    </strong>{' '}
                    {isEs
                      ? 'Catálogo interactivo de servicios, biografía comercial y vitrina de proyectos profesionales.'
                      : 'Interactive services catalog, company bio, and professional project showcase.'}
                  </span>
                </li>

                <li className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-md bg-pink-100 dark:bg-pink-950/70 text-pink-600 dark:text-pink-400 flex items-center justify-center shrink-0 mt-0.5 font-bold">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span>
                    <strong className="text-slate-900 dark:text-white font-semibold">
                      {isEs ? 'Velocidad Instantánea:' : 'Instant Speed:'}
                    </strong>{' '}
                    {isEs
                      ? 'Carga optimizada en servidores SSD NVMe con rendimiento superior en dispositivos móviles.'
                      : 'Optimized loading on SSD NVMe servers with blazing performance on mobile devices.'}
                  </span>
                </li>

                <li className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-md bg-pink-100 dark:bg-pink-950/70 text-pink-600 dark:text-pink-400 flex items-center justify-center shrink-0 mt-0.5 font-bold">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span>
                    <strong className="text-slate-900 dark:text-white font-semibold">
                      {isEs ? 'Contacto Inmediato:' : 'Direct Contact:'}
                    </strong>{' '}
                    {isEs
                      ? 'Botón directo a WhatsApp, formulario enlazado y llamada con un solo toque.'
                      : 'Direct WhatsApp integration, connected inquiry form, and one-tap calling.'}
                  </span>
                </li>
              </ul>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => scrollToForm('informativa')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-pink-600 hover:bg-pink-500 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-pink-600/25 hover:scale-105 cursor-pointer"
                >
                  <span>{isEs ? 'Cotizar Sitio Informativo' : 'Quote Informative Site'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Imagen Fila 1 */}
            <div className="lg:col-span-6 w-full">
              <div className="relative p-2.5 sm:p-4 rounded-3xl bg-gradient-to-t from-slate-200/80 dark:from-[#1E293B]/80 to-slate-100 dark:to-[#0F172A] border border-slate-200 dark:border-[#1E293B] shadow-xl group">
                <div className="relative h-72 sm:h-96 md:h-[420px] w-full rounded-2xl overflow-hidden bg-slate-900">
                  <img
                    alt="Portafolio y diseño web informativo multidispositivo"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    src={portfolioShowcaseImg}
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-900/85 backdrop-blur-md border border-slate-700/60 text-white text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-pink-500 animate-pulse shrink-0" />
                      <span className="font-mono font-semibold">
                        {isEs ? 'WEB INFORMATIVA // DISEÑO RESPONSIVO' : 'INFORMATIVE WEB // RESPONSIVE DESIGN'}
                      </span>
                    </div>
                    <span className="font-mono text-pink-400">
                      {isEs ? 'Adaptable a PC y Móvil' : 'PC & Mobile Ready'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          </RecordlyScrollDepthCard>

          {/* FILA 2: Menús QR para Gastronomía (Imagen Izquierda, Texto Derecha) */}
          <RecordlyScrollDepthCard>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Imagen Fila 2 (Izquierda en desktop) */}
            <div className="lg:col-span-6 w-full order-2 lg:order-1">
              <div className="relative p-2.5 sm:p-4 rounded-3xl bg-gradient-to-t from-amber-500/20 dark:from-amber-500/10 to-slate-100 dark:to-[#0F172A] border border-amber-200 dark:border-amber-900/40 shadow-xl group">
                <div className="relative h-72 sm:h-96 md:h-[420px] w-full rounded-2xl overflow-hidden bg-slate-900">
                  <img
                    alt="Menú digital interactivo QR para restaurantes"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    src={qrMenuRestaurantImg}
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-900/85 backdrop-blur-md border border-slate-700/60 text-white text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse shrink-0" />
                      <span className="font-mono font-semibold">
                        {isEs ? 'QR GOURMET // EN LOCAL Y PARA LLEVAR' : 'QR GOURMET // DINE-IN & TAKE-AWAY'}
                      </span>
                    </div>
                    <span className="font-mono text-amber-400">
                      {isEs ? 'Sin descargar apps' : 'No App Needed'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Texto Fila 2 (Derecha en desktop) */}
            <div className="lg:col-span-6 space-y-6 order-1 lg:order-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 text-xs font-bold uppercase tracking-wider border border-amber-200 dark:border-amber-800">
                {isEs ? 'PLAN DISEÑO WEB RESTAURANTES & GASTRONOMÍA' : 'RESTAURANTS & GASTRONOMY WEB DESIGN PLAN'}
              </div>

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
                {isEs ? 'Menús Digitales Interactivos y Cartas con Código QR y NFC' : 'Interactive QR & NFC Digital Menus & Food Catalogs'}
              </h2>
              <p className="text-sm font-semibold font-mono text-amber-600 dark:text-amber-400">
                {isEs ? 'Google Maps, NFC Contactless, SEO Local, Atracción y Fidelización' : 'Google Maps, NFC Contactless, Local SEO & Loyalty'}
              </p>

              <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {isEs
                  ? 'Transforma la experiencia gastronómica de tus comensales con cartas visuales de alta definición, menús interactivos, reservas online y acceso inmediato mediante código QR o acercamiento NFC sin descargas obligatorias.'
                  : 'Transform your guests dining experience with high-definition digital menus, online reservations, and instant smartphone access via QR code or NFC tap with no app download required.'}
              </p>

              <ul className="space-y-3.5 text-sm text-slate-700 dark:text-slate-300">
                <li className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-md bg-amber-100 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 mt-0.5 font-bold">
                    <Utensils className="w-3.5 h-3.5" />
                  </div>
                  <span>
                    <strong className="text-slate-900 dark:text-white font-semibold">
                      {isEs ? 'Acceso Dual por Código QR y NFC:' : 'Dual Access via QR & NFC:'}
                    </strong>{' '}
                    {isEs
                      ? 'Los clientes escanean el código QR en la mesa o simplemente acercan su celular al sticker/placa NFC para abrir el menú al instante sin escribir nada.'
                      : 'Guests can scan the table QR code or simply tap their phone on the NFC plate to open the menu instantly.'}
                  </span>
                </li>

                <li className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-md bg-amber-100 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 mt-0.5 font-bold">
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>
                  <span>
                    <strong className="text-slate-900 dark:text-white font-semibold">
                      {isEs ? 'Carta Digital Interactiva:' : 'Interactive Digital Menu:'}
                    </strong>{' '}
                    {isEs
                      ? 'Menús visuales con fotos en alta definición, descripción de ingredientes, calorías, maridajes y recomendaciones del chef.'
                      : 'Visual menus with high-def photos, ingredients, allergens, pairings, and chef recommendations.'}
                  </span>
                </li>

                <li className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-md bg-amber-100 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 mt-0.5 font-bold">
                    <Zap className="w-3.5 h-3.5" />
                  </div>
                  <span>
                    <strong className="text-slate-900 dark:text-white font-semibold">
                      {isEs ? 'Edición en Tiempo Real:' : 'Real-Time Updates:'}
                    </strong>{' '}
                    {isEs
                      ? 'Modifica platos agotados, valores o promociones del día al instante sin reimprimir papel.'
                      : 'Update sold-out items, pricing, or daily promos instantly without reprinting paper.'}
                  </span>
                </li>

                <li className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-md bg-amber-100 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 mt-0.5 font-bold">
                    <Smartphone className="w-3.5 h-3.5" />
                  </div>
                  <span>
                    <strong className="text-slate-900 dark:text-white font-semibold">
                      {isEs ? 'Reservas Online, Para Llevar y Pedidos WhatsApp:' : 'Online Reservations, Take Away & WhatsApp Orders:'}
                    </strong>{' '}
                    {isEs
                      ? 'Calendario de reservas, pedidos para retiro en local y derivación directa al WhatsApp de cocina o barra.'
                      : 'Table reservations calendar, take away management, and direct kitchen WhatsApp orders.'}
                  </span>
                </li>

                <li className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-md bg-amber-100 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 mt-0.5 font-bold">
                    <MapPin className="w-3.5 h-3.5" />
                  </div>
                  <span>
                    <strong className="text-slate-900 dark:text-white font-semibold">
                      {isEs ? 'SEO Local, Google Maps y Fidelización:' : 'Local SEO, Google Maps & Loyalty:'}
                    </strong>{' '}
                    {isEs
                      ? 'Optimización geolocalizada para que turistas y clientes locales encuentren tu local primero en Google Maps.'
                      : 'Geolocated optimization so tourists and local customers find your venue first on Google Maps.'}
                  </span>
                </li>
              </ul>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => scrollToForm('qr')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-amber-600/25 hover:scale-105 cursor-pointer"
                >
                  <span>{isEs ? 'Solicitar Menú QR para Restaurant' : 'Request QR Menu for Restaurant'}</span>
                  <Utensils className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
          </RecordlyScrollDepthCard>

          {/* FILA 3: Páginas Web Corporativas (Texto Izquierda, Imagen Derecha) */}
          <RecordlyScrollDepthCard>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-sky-300 text-xs font-bold uppercase tracking-wider border border-blue-200 dark:border-blue-800">
                {isEs ? 'EMPRESAS, MINERÍA & SERVICIOS INDUSTRIALES' : 'ENTERPRISE, MINING & INDUSTRIAL SERVICES'}
              </div>

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
                {isEs ? 'Páginas Web Corporativas y Empresariales' : 'Corporate & Enterprise Websites'}
              </h2>

              <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {isEs
                  ? 'Arquitectura digital robusta orientada a contratistas mineros, consultorías y empresas de la zona norte que necesitan proyectar solvencia corporativa, rigurosidad técnica y captar contratos de gran envergadura.'
                  : 'Robust digital architecture engineered for mining contractors, consultancies, and enterprises in northern Chile that need to demonstrate corporate solvency, technical rigor, and secure major bids.'}
              </p>

              <ul className="space-y-3.5 text-sm text-slate-700 dark:text-slate-300">
                <li className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-md bg-blue-100 dark:bg-blue-950/70 text-blue-600 dark:text-sky-400 flex items-center justify-center shrink-0 mt-0.5 font-bold">
                    <ShieldCheck className="w-3.5 h-3.5" />
                  </div>
                  <span>
                    <strong className="text-slate-900 dark:text-white font-semibold">
                      {isEs ? 'Ciberseguridad y Datos Cifrados:' : 'Cybersecurity & Encrypted Forms:'}
                    </strong>{' '}
                    {isEs
                      ? 'Formularios seguros de licitaciones, blindaje contra spam y cumplimiento de estándares corporativos.'
                      : 'Secure tender submission forms, anti-spam shielding, and corporate compliance.'}
                  </span>
                </li>

                <li className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-md bg-blue-100 dark:bg-blue-950/70 text-blue-600 dark:text-sky-400 flex items-center justify-center shrink-0 mt-0.5 font-bold">
                    <Globe className="w-3.5 h-3.5" />
                  </div>
                  <span>
                    <strong className="text-slate-900 dark:text-white font-semibold">
                      {isEs ? 'SEO Local Georreferenciado:' : 'Georeferenced Local SEO:'}
                    </strong>{' '}
                    {isEs
                      ? 'Posicionamiento natural para liderar búsquedas orgánicas en tu ciudad, tu país y en todo internet.'
                      : 'Organic positioning to dominate search queries in your city, country, and across the web.'}
                  </span>
                </li>

                <li className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-md bg-blue-100 dark:bg-blue-950/70 text-blue-600 dark:text-sky-400 flex items-center justify-center shrink-0 mt-0.5 font-bold">
                    <Layers className="w-3.5 h-3.5" />
                  </div>
                  <span>
                    <strong className="text-slate-900 dark:text-white font-semibold">
                      {isEs ? 'Integraciones Empresariales:' : 'Enterprise Integraciones:'}
                    </strong>{' '}
                    {isEs
                      ? 'Enlace con Webpay Plus, pasarelas bancarias seguras, plataformas CRM y correos corporativos.'
                      : 'Seamless links with Webpay Plus, payment gateways, CRMs, and custom corporate email suites.'}
                  </span>
                </li>
              </ul>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => scrollToForm('corporativa')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-blue-600/25 hover:scale-105 cursor-pointer"
                >
                  <span>{isEs ? 'Cotizar Web Corporativa' : 'Quote Corporate Website'}</span>
                  <Building2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Imagen Fila 3 */}
            <div className="lg:col-span-6 w-full">
              <div className="relative p-2.5 sm:p-4 rounded-3xl bg-gradient-to-t from-blue-500/20 dark:from-blue-500/10 to-slate-100 dark:to-[#0F172A] border border-blue-200 dark:border-blue-900/40 shadow-xl group">
                <div className="relative h-72 sm:h-96 md:h-[420px] w-full rounded-2xl overflow-hidden bg-slate-900">
                  <img
                    alt="Plataforma web empresarial en monitor de oficina ejecutiva"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    src={corporateWebOfficeImg}
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-900/85 backdrop-blur-md border border-slate-700/60 text-white text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse shrink-0" />
                      <span className="font-mono font-semibold">
                        {isEs ? 'WEB CORPORATIVA // EMPRESAS' : 'CORPORATE WEB // BUSINESS'}
                      </span>
                    </div>
                    <span className="font-mono text-sky-400">
                      {isEs ? 'Seguridad SSL y Cifrado' : 'SSL & Encrypted Security'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          </RecordlyScrollDepthCard>
        </div>
      </section>

      {/* PORTFOLIO PREVIEW SECTION: FEATURED LIVE DEVELOPMENTS */}
      <section
        id="portafolio"
        className="py-20 bg-white dark:bg-[#0B0F17] border-b border-slate-200 dark:border-[#1E293B]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RecordlyReveal variant="blur-up" className="text-center max-w-3xl mx-auto mb-12 space-y-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-pink-50 dark:bg-pink-950/60 text-pink-700 dark:text-pink-300 text-xs font-mono font-bold uppercase tracking-wider border border-pink-200 dark:border-pink-800">
              <Sparkles className="w-3.5 h-3.5 text-pink-500" />
              {isEs ? 'PORTAFOLIO DE PROYECTOS REALIZADOS' : 'COMPLETED PROJECTS PORTFOLIO'}
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
              {isEs ? 'Desarrollos Web en Producción' : 'Live Web Projects Built'}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {isEs
                ? 'Conoce algunos de los sitios y plataformas web que hemos diseñado y desarrollado a medida, operando actualmente en línea.'
                : 'Take a look at some of the custom websites and web platforms we have designed and built, currently running live online.'}
            </p>
          </RecordlyReveal>

          {/* Featured Projects Showcase (compact, friendly side-by-side grid) */}
          <div
            className={
              featuredWebProjects.length === 1
                ? 'max-w-3xl mx-auto'
                : featuredWebProjects.length === 2
                ? 'max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-5 lg:gap-8 items-stretch'
                : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6 items-stretch'
            }
          >
            {featuredWebProjects.map((project, idx) => (
              <RecordlyReveal key={project.id} variant="fade-up" delay={0.08 * idx} className="h-full min-w-0">
                <article className="group min-w-0 rounded-2xl bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-[#1E293B] hover:border-pink-500/50 shadow-lg hover:shadow-xl hover:-translate-y-1 overflow-hidden transition-all duration-300 flex flex-col h-full">
                  {/* Compact Browser Header */}
                  <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 bg-slate-200/80 dark:bg-[#131B2E] border-b border-slate-200 dark:border-slate-800">
                    <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-400/90" />
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-400/90" />
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/90" />
                    </div>

                    <a
                      href={project.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-w-0 flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/90 dark:bg-[#0B0F17]/90 border border-slate-300/80 dark:border-slate-700/80 text-[11px] font-mono text-slate-600 dark:text-slate-300 hover:text-pink-600 dark:hover:text-pink-400 transition-colors truncate max-w-[180px] lg:max-w-[260px]"
                    >
                      <Lock className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span className="truncate">{project.displayUrl}</span>
                    </a>

                    <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold text-emerald-700 dark:text-emerald-400 shrink-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="hidden lg:inline">{isEs ? 'ONLINE' : 'LIVE'}</span>
                    </span>
                  </div>

                  {/* Single Main Cover Screenshot (Uniform Aspect Ratio, Uncropped) */}
                  <button
                    type="button"
                    onClick={() => navigateTo('web-portfolio', project.id)}
                    className="relative block w-full aspect-[1360/607] overflow-hidden bg-[#090D18] text-left cursor-pointer focus:outline-none"
                    aria-label={
                      isEs
                        ? `Ver detalles y capturas de ${project.name}`
                        : `View details and screenshots of ${project.name}`
                    }
                  >
                    <img
                      src={project.coverImage.src}
                      alt={isEs ? project.coverImage.alt.es : project.coverImage.alt.en}
                      className="w-full h-full object-cover object-top block transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                      loading="lazy"
                    />
                  </button>

                  {/* Compact Project Info Footer */}
                  <div className="p-5 flex flex-col flex-1 gap-4">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-md border text-[10px] sm:text-[11px] font-mono font-bold uppercase tracking-wider ${
                            project.accent === 'pink'
                              ? 'bg-pink-50 dark:bg-pink-950/60 border-pink-200 dark:border-pink-800/80 text-pink-700 dark:text-pink-300'
                              : project.accent === 'blue'
                              ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-800/80 text-blue-700 dark:text-sky-300'
                              : project.accent === 'emerald'
                              ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800/80 text-emerald-700 dark:text-emerald-300'
                              : 'bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800/80 text-amber-700 dark:text-amber-300'
                          }`}
                        >
                          {isEs ? project.category.es : project.category.en}
                        </span>
                      </div>
                      <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight">
                        {project.name}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {isEs ? project.shortDescription.es : project.shortDescription.en}
                      </p>
                    </div>

                    <div className="mt-auto pt-3.5 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
                      <a
                        href={project.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-[#0B0F17] hover:bg-pink-50 dark:hover:bg-pink-950/40 border border-slate-300 dark:border-slate-700 hover:border-pink-400 dark:hover:border-pink-500/70 text-slate-800 dark:text-slate-100 hover:text-pink-600 dark:hover:text-pink-400 text-xs font-mono font-bold transition-all"
                      >
                        <span>{project.displayUrl}</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      </a>
                      <button
                        type="button"
                        onClick={() => navigateTo('web-portfolio', project.id)}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-200/80 hover:bg-slate-300/80 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
                      >
                        <span>{isEs ? 'Ver detalles' : 'View details'}</span>
                        <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                      </button>
                    </div>
                  </div>
                </article>
              </RecordlyReveal>
            ))}
          </div>

          {/* CTA Button to Dedicated Full Portfolio Subpage */}
          <RecordlyReveal variant="fade-up" delay={0.15} className="mt-10 text-center space-y-3">
            <button
              type="button"
              onClick={() => navigateTo('web-portfolio')}
              className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 text-white font-bold text-xs sm:text-sm uppercase tracking-wider transition-all shadow-lg shadow-pink-600/30 hover:scale-105 cursor-pointer"
            >
              <FolderKanban className="w-4 h-4 shrink-0" />
              <span>{isEs ? 'Ver todos los desarrollos' : 'View all developments'}</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
            <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
              {isEs
                ? 'Accede al portafolio completo con todas las capturas y enlaces de cada proyecto'
                : 'Open the full portfolio with all screenshots and live links for each project'}
            </p>
          </RecordlyReveal>
        </div>
      </section>

      {/* TECHNICAL STANDARDS / VALUE ADDED GRID */}
      <section className="py-20 bg-slate-50/70 dark:bg-[#070B12]/80 border-b border-slate-200 dark:border-[#1E293B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RecordlyReveal variant="blur-up" className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div>
              <span className="text-xs font-mono font-bold text-pink-600 dark:text-pink-400 uppercase tracking-widest">
                {isEs ? 'ESTÁNDAR DE INGENIERÍA' : 'ENGINEERING STANDARD'}
              </span>
              <h3 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight mt-1">
                {isEs ? 'Todo Incluido en Cada Desarrollo' : 'All-Inclusive in Every Build'}
              </h3>
            </div>
            <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base max-w-md">
              {isEs
                ? 'Sin costos ocultos ni configuraciones pendientes. Entregamos plataformas llaves en mano totalmente operativas desde el día uno.'
                : 'No hidden costs or pending configurations. We deliver turnkey digital platforms ready to operate from day one.'}
            </p>
          </RecordlyReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Feature 1 */}
            <RecordlyReveal variant="fade-up" delay={0.05} className="h-full">
              <div className="h-full p-6 bg-white dark:bg-[#0F172A] rounded-2xl border border-slate-200 dark:border-[#1E293B] hover:border-pink-500/50 transition-all hover:shadow-lg flex flex-col justify-between group">
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-xl bg-pink-100 dark:bg-pink-950/60 text-pink-600 dark:text-pink-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Monitor className="w-6 h-6" />
                  </div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-lg">100% Responsive</h4>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {isEs
                      ? 'Adaptabilidad milimétrica en PC, celulares y tablets sin quiebre de componentes.'
                      : 'Pixel-perfect adaptability on PCs, smartphones, and tablets.'}
                  </p>
                </div>
                <div className="pt-4 mt-4 border-t border-slate-200 dark:border-[#1E293B] font-mono text-[11px] text-pink-600 dark:text-pink-400 font-semibold">
                  {isEs ? 'TESTED: iOS, Android y Web' : 'TESTED: iOS, Android & Web'}
                </div>
              </div>
            </RecordlyReveal>

            {/* Feature 2 */}
            <RecordlyReveal variant="fade-up" delay={0.15} className="h-full">
              <div className="h-full p-6 bg-white dark:bg-[#0F172A] rounded-2xl border border-slate-200 dark:border-[#1E293B] hover:border-blue-500/50 transition-all hover:shadow-lg flex flex-col justify-between group">
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-sky-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Zap className="w-6 h-6" />
                  </div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-lg">{isEs ? 'Dominio & Hosting SSD' : 'Domain & SSD Hosting'}</h4>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {isEs
                      ? 'Gestión completa del dominio .cl o .com con servidores SSD NVMe de alta velocidad, DNS gestionadas y 99.9% de disponibilidad en línea garantizada.'
                      : 'Complete management of your .cl or .com domain with high-speed NVMe servers, managed DNS, and 99.9% uptime.'}
                  </p>
                </div>
                <div className="pt-4 mt-4 border-t border-slate-200 dark:border-[#1E293B] font-mono text-[11px] text-blue-600 dark:text-sky-400 font-semibold">
                  {isEs ? 'SERVIDORES SSD DE ALTA VELOCIDAD' : 'NVME SSD SERVERS'}
                </div>
              </div>
            </RecordlyReveal>

            {/* Feature 3 */}
            <RecordlyReveal variant="fade-up" delay={0.25} className="h-full">
              <div className="h-full p-6 bg-white dark:bg-[#0F172A] rounded-2xl border border-slate-200 dark:border-[#1E293B] hover:border-emerald-500/50 transition-all hover:shadow-lg flex flex-col justify-between group">
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Lock className="w-6 h-6" />
                  </div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-lg">{isEs ? 'Seguridad SSL & HTTPS' : 'SSL & HTTPS Security'}</h4>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {isEs
                      ? 'Instalación de cifrado TLS para proteger datos, generar absoluta credibilidad comercial y evitar penalizaciones de Google.'
                      : 'TLS encryption install to guard data, generate immediate commercial trust, and avoid Google penalties.'}
                  </p>
                </div>
                <div className="pt-4 mt-4 border-t border-slate-200 dark:border-[#1E293B] font-mono text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                  {isEs ? 'CONEXIÓN CIFRADA SSL / HTTPS' : 'ENCRYPTED SSL / HTTPS'}
                </div>
              </div>
            </RecordlyReveal>

            {/* Feature 4 */}
            <RecordlyReveal variant="fade-up" delay={0.35} className="h-full">
              <div className="h-full p-6 bg-white dark:bg-[#0F172A] rounded-2xl border border-slate-200 dark:border-[#1E293B] hover:border-amber-500/50 transition-all hover:shadow-lg flex flex-col justify-between group">
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <RefreshCw className="w-6 h-6" />
                  </div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-lg">{isEs ? 'Revisiones & Soporte' : 'Reviews & Support'}</h4>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {isEs
                      ? 'Ajustes hasta tu aprobación final, copias de seguridad de respaldo y planes continuos de mantención y actualización.'
                      : 'Iterative adjustments until your approval, backups, and ongoing support and update plans.'}
                  </p>
                </div>
                <div className="pt-4 mt-4 border-t border-slate-200 dark:border-[#1E293B] font-mono text-[11px] text-amber-600 dark:text-amber-400 font-semibold">
                  {isEs ? 'SOPORTE 100% ONLINE' : '100% ONLINE SUPPORT'}
                </div>
              </div>
            </RecordlyReveal>
          </div>
        </div>
      </section>

      {/* INTERACTIVE QUOTATION / DIRECT CONTACT FORM SECTION */}
      <section className="py-20 bg-white dark:bg-[#0B0F17]" id="formulario-cotizacion">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <RecordlyReveal variant="blur-up" className="text-center max-w-3xl mx-auto mb-12">
            <span className="inline-block px-3 py-1 rounded-md bg-pink-50 dark:bg-pink-950/60 text-pink-700 dark:text-pink-300 text-xs font-mono font-bold uppercase tracking-wider mb-3 border border-pink-200 dark:border-pink-800">
              {isEs ? 'DESPACHO DE PROYECTO INMEDIATO' : 'INSTANT PROJECT DISPATCH'}
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
              {isEs ? 'Cuéntanos tu Proyecto y Recibe una Propuesta en Menos de 24 Horas' : 'Tell Us About Your Project & Receive a Proposal Under 24h'}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300">
              {isEs
                ? 'Sin compromisos. Evaluamos tus requerimientos técnicos y te asesoramos con la arquitectura adecuada para tu negocio.'
                : 'No commitments. We evaluate your technical requirements and advise you on the best architecture for your business.'}
            </p>
          </RecordlyReveal>

          {/* Form Container */}
          <RecordlyReveal variant="spring-perspective" delay={0.15}>
          <div className="bg-white dark:bg-[#0F172A] p-6 sm:p-10 rounded-3xl border border-slate-200 dark:border-[#1E293B] shadow-2xl relative overflow-hidden">
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Input 1: Nombre */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold font-mono uppercase tracking-wider text-slate-700 dark:text-slate-300" htmlFor="cliente-nombre">
                  {isEs ? 'Nombre o Razón Social *' : 'Name or Company *'}
                </label>
                <input
                  id="cliente-nombre"
                  type="text"
                  required
                  value={formData.nombre}
                  onChange={e => setFormData({ ...formData, nombre: e.target.value })}
                  placeholder={isEs ? 'Ej: Minera del Norte SpA o María Silva' : 'e.g. Acme Mining Corp or John Doe'}
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0B0F17] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-pink-500 focus:ring-1 focus:ring-pink-500 outline-none transition-colors"
                />
              </div>

              {/* Input 2: Teléfono */}
              {(() => {
                const phoneInfo = detectPhoneRule(formData.telefono);
                return (
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-xs font-bold font-mono uppercase tracking-wider text-slate-700 dark:text-slate-300" htmlFor="cliente-telefono">
                        {isEs ? 'Teléfono / WhatsApp de Contacto *' : 'Phone / WhatsApp Contact *'}
                      </label>
                      {phoneInfo.rule ? (
                        <span className="text-[10px] font-mono text-pink-600 dark:text-pink-400 font-semibold truncate">
                          {isEs ? phoneInfo.rule.countryEs : phoneInfo.rule.countryEn} (+{phoneInfo.rule.code}) · {phoneInfo.localDigitsCount}/{phoneInfo.rule.maxLocal}
                        </span>
                      ) : formData.telefono.length > 0 ? (
                        <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
                          {phoneInfo.digits.length}/{phoneInfo.maxTotalDigits}
                        </span>
                      ) : null}
                    </div>
                    <input
                      id="cliente-telefono"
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
                          : 'border-slate-300 dark:border-slate-700 focus:border-pink-500 focus:ring-pink-500'
                      }`}
                    />
                    {phoneError && (
                      <p className="text-[11px] text-rose-600 dark:text-rose-400 font-medium">{phoneError}</p>
                    )}
                  </div>
                );
              })()}

              {/* Input 3: Correo Electrónico (para enviar copia al cliente) */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold font-mono uppercase tracking-wider text-slate-700 dark:text-slate-300" htmlFor="cliente-correo">
                  {isEs ? 'Correo Electrónico (Copia de respaldo)' : 'Email Address (Confirmation copy)'}
                </label>
                <input
                  id="cliente-correo"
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
                      : 'border-slate-300 dark:border-slate-700 focus:border-pink-500 focus:ring-pink-500'
                  }`}
                />
                {emailError && (
                  <p className="text-[11px] text-rose-600 dark:text-rose-400 font-medium">{emailError}</p>
                )}
              </div>

              {/* Select 4: Tipo de Proyecto */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold font-mono uppercase tracking-wider text-slate-700 dark:text-slate-300" htmlFor="tipo-proyecto">
                  {isEs ? 'Tipo de Proyecto Web *' : 'Type of Web Project *'}
                </label>
                <select
                  id="tipo-proyecto"
                  required
                  value={formData.tipoProyecto}
                  onChange={e => setFormData({ ...formData, tipoProyecto: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0B0F17] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-pink-500 focus:ring-1 focus:ring-pink-500 outline-none transition-colors cursor-pointer"
                >
                  <option value="qr">{isEs ? 'Menú Digital QR para Restaurante o Gastronomía' : 'Digital QR Menu for Restaurant / Gastronomy'}</option>
                  <option value="informativa">{isEs ? 'Página Web Informativa / Catálogo / Portafolio' : 'Informative Website / Catalog / Portfolio'}</option>
                  <option value="corporativa">{isEs ? 'Sitio Web Corporativo / Empresa / Pyme' : 'Corporate Website / Company / SME'}</option>
                  <option value="otro">{isEs ? 'Desarrollo a Medida / Integración de Sistemas' : 'Custom Development / System Integration'}</option>
                </select>
              </div>

              {/* Textarea 5: Mensaje */}
              <div className="flex flex-col gap-2 md:col-span-2">
                <label className="text-xs font-bold font-mono uppercase tracking-wider text-slate-700 dark:text-slate-300" htmlFor="cliente-mensaje">
                  {isEs ? 'Breve descripción de lo que necesitas' : 'Brief description of your requirements'}
                </label>
                <textarea
                  id="cliente-mensaje"
                  rows={3}
                  value={formData.mensaje}
                  onChange={e => setFormData({ ...formData, mensaje: e.target.value })}
                  placeholder={
                    isEs
                      ? 'Indícanos si tienes logotipo, cantidad estimada de platos o secciones, y fecha estimada en que te gustaría lanzar tu sitio...'
                      : 'Let us know if you have a logo, estimated sections or dishes, and target launch timeframe...'
                  }
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0B0F17] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-pink-500 focus:ring-1 focus:ring-pink-500 outline-none transition-colors resize-none"
                />
              </div>

              {/* Submission Feedback */}
              {showSuccess && (
                <div className="md:col-span-2 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 flex items-center gap-3 animate-fade-in text-sm">
                  <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <div>
                    <p className="font-bold">
                      {isEs ? `¡Solicitud ${ticketId} registrada con éxito!` : `Request ${ticketId} registered successfully!`}
                    </p>
                    <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-0.5">
                      {submittedEmail
                        ? isEs
                          ? `Enviamos una copia de respaldo a ${submittedEmail}. Nos comunicaremos contigo en breve para coordinar tu propuesta.`
                          : `We sent a confirmation copy to ${submittedEmail}. We will reach out shortly with your proposal.`
                        : isEs
                          ? 'Nos comunicaremos directamente a tu WhatsApp en breve para coordinar tu propuesta.'
                          : 'We will reach out to your WhatsApp shortly with your customized proposal.'}
                    </p>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="md:col-span-2 flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-pink-600 hover:bg-pink-500 disabled:opacity-60 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-pink-600/30 hover:scale-105 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>
                    {isSubmitting
                      ? (isEs ? 'Enviando Solicitud...' : 'Sending Request...')
                      : (isEs ? 'Enviar Solicitud y Cotizar Proyecto' : 'Send Request & Get Quote')}
                  </span>
                </button>

                <a
                  href={`https://wa.me/56987676879?text=${encodeURIComponent(
                    isEs
                      ? 'Hola Tu Poder Virtual, quisiera cotizar un servicio de desarrollo web para mi negocio.'
                      : 'Hello Tu Poder Virtual, I would like to get a quote for web development services.'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-emerald-600/25 hover:scale-105"
                >
                  <svg className="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"></path>
                  </svg>
                  <span>WhatsApp (+56 9 8767 6879)</span>
                </a>
              </div>
            </form>

            {/* Location & Trust Footer */}
            <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-pink-600 dark:text-pink-400 shrink-0" />
                <span>
                  {isEs ? 'Atención y Desarrollo Web: ' : 'Web Development & Service: '}
                  <strong className="text-slate-700 dark:text-slate-300">
                    {isEs ? '100% Online — Todo el Mundo' : '100% Online — Worldwide'}
                  </strong>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>{isEs ? 'RESPUESTA MEDIA: < 2 HORAS' : 'AVG RESPONSE: < 2 HOURS'}</span>
              </div>
            </div>
          </div>
          </RecordlyReveal>
        </div>
      </section>
    </div>
  );
};
