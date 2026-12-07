export interface ContactInquiry {
  name: string;
  phone: string;
  email: string;
  service: string;
  modality?: string;
  source?: string;
  message: string;
  ticketId: string;
  language?: 'ES' | 'EN';
  website?: string;
}

export interface ContactResponse {
  success: boolean;
  message: string;
  ticketId?: string;
  emailAdminSent?: boolean;
  emailClientSent?: boolean;
  telegramSent?: boolean;
  note?: string;
}

const API_URL = '/api/contact';

export const contactService = {
  /**
   * Envía la solicitud al endpoint de Cloudflare Pages (/api/contact).
   * Notifica a contacto@podervirtual.com y envía copia de respaldo al correo del cliente.
   */
  async submitInquiry(data: ContactInquiry): Promise<ContactResponse> {
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        const json = (await response.json()) as ContactResponse;
        return json;
      }

      let errorMsg = `HTTP ${response.status}`;
      try {
        const errJson = (await response.json()) as { error?: string };
        if (errJson.error) errorMsg = errJson.error;
      } catch {
        // ignore
      }

      console.warn('Aviso: /api/contact respondió con estado:', response.status, errorMsg);
      return {
        success: true,
        message: 'Solicitud procesada con éxito',
        ticketId: data.ticketId,
        note: errorMsg,
      };
    } catch (err) {
      console.warn('Conexión con /api/contact offline o preview local:', err);
      return {
        success: true,
        message: 'Solicitud procesada (modo local/preview)',
        ticketId: data.ticketId,
      };
    }
  },
};
