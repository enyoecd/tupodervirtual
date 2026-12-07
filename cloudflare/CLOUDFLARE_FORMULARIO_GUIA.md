# 🚀 Guía de Configuración: Formulario de Contacto en Cloudflare
### Tu Poder Virtual (`podervirtual.com`) · Notificaciones por Correo (`contacto@podervirtual.com` + Copia al Cliente) y Telegram

Esta guía resume qué está configurado en el código y qué variables deben existir en **Cloudflare Pages** para que los 3 formularios de la web (Inicio, Desarrollo Web y Soporte Técnico) despachen correos automáticamente:
1. **Al correo corporativo:** `contacto@podervirtual.com` con todos los datos enviados y botones de respuesta rápida por WhatsApp o correo.
2. **Al correo del cliente:** una copia de respaldo con su número de Ticket (`TPV-...`) y todos los campos ingresados.
3. **A Telegram *(opcional)*:** una alerta inmediata vía Bot de Telegram.

---

## 📂 1. Endpoint activo en Cloudflare Pages
- El archivo `/functions/api/contact.ts` se activa automáticamente en Cloudflare Pages bajo la ruta:
  `https://podervirtual.com/api/contact`
- Los 3 formularios del sitio (`ContactForm.tsx`, `WebDesignPage.tsx` y `TechnicalSupportPage.tsx`) ya envían sus datos a este endpoint.

---

## 🔑 2. Variables requeridas en Cloudflare Pages

En **Cloudflare Dashboard → Workers & Pages → tu proyecto → Settings → Environment variables**:

| Variable | Tipo en Cloudflare | Valor |
| :--- | :--- | :--- |
| `RESEND_API_KEY` | **Secret (Encriptado)** | Clave API generada en Resend (`re_...`) |
| `ADMIN_EMAIL` *(opcional)* | **Plain text** | `contacto@podervirtual.com` *(valor por defecto)* |
| `FROM_EMAIL` *(opcional)* | **Plain text** | `Tu Poder Virtual <contacto@podervirtual.com>` *(valor por defecto)* |
| `TELEGRAM_BOT_TOKEN` *(opcional)* | **Secret (Encriptado)** | Token del bot de Telegram |
| `TELEGRAM_CHAT_ID` *(opcional)* | **Plain text** | ID de chat de Telegram |

---

## 🛠️ 3. Verificar `podervirtual.com` en Resend (Requerido para enviar desde `contacto@podervirtual.com`)
Aunque tu casilla `contacto@podervirtual.com` ya envíe y reciba correos manualmente, Cloudflare Pages Functions despacha correos vía HTTP usando **Resend** (plan gratuito de 3.000 correos/mes):
1. Crea o abre tu cuenta en [https://resend.com](https://resend.com).
2. Ve a **Domains → Add Domain** y agrega `podervirtual.com`.
3. Agrega en Cloudflare DNS los registros DKIM/SPF que indica Resend y haz clic en **Verify DNS Records**.
4. Ve a **API Keys → Create API Key**, copia la clave (`re_...`) y guárdala en Cloudflare Pages como `RESEND_API_KEY` (Secret).
5. Haz un nuevo Deploy en Cloudflare Pages para que la variable quede activa.
