// A contact request: validation and the email it becomes. No platform calls.
const EMAIL = /^[^\s@<>,;:"]+@[^\s@<>,;:"]+\.[^\s@<>,;:"]+$/;
const PHONE = /^\+?[\d\s().-]{6,20}$/;

const oneLine = text => text.replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, ' ').trim();
const text = value => (typeof value === 'string' ? value : '');

export function parseLead(body) {
  const lead = {
    name: oneLine(text(body?.name)),
    contact: oneLine(text(body?.contact)),
    topic: oneLine(text(body?.topic)).slice(0, 60),
    message: text(body?.message).trim(),
    lang: body?.lang === 'en' ? 'en' : 'es'
  };
  const ok = !body?.website // honeypot: people never see this field
    && lead.name.length >= 2 && lead.name.length <= 80
    && lead.contact.length <= 120 && (EMAIL.test(lead.contact) || PHONE.test(lead.contact))
    && lead.message.length >= 5 && lead.message.length <= 2000;
  return ok ? { ok, lead } : { ok: false };
}

export function buildEmail(lead, to) {
  return {
    to,
    from: { email: 'web@imagin.ar', name: 'imagin.ar web' },
    subject: `Consulta web: ${lead.name}`,
    text: `Nombre: ${lead.name}\nContacto: ${lead.contact}\nTema: ${lead.topic || '-'}\nIdioma: ${lead.lang}\n\n${lead.message}\n`,
    ...(EMAIL.test(lead.contact) && { replyTo: lead.contact })
  };
}
