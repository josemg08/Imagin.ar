// The contact form. It only says "received" when the server confirms it.
(function () {
  const { $, L } = window.site;
  const form = $('#contact-form'), out = $('[data-result]', form);
  let token = '';

  const mailto = d => `mailto:hola@imagin.ar?subject=${encodeURIComponent(L('Consulta de ', 'Enquiry from ') + d.name)}&body=${encodeURIComponent(`${d.message}\n\n${d.contact}`)}`;
  function say(text, link) {
    out.textContent = text + ' ';
    if (link) out.append(Object.assign(document.createElement('a'), { href: link, textContent: L('Enviar por correo', 'Send by email') }));
  }

  // Turnstile appears only when its site key is configured on the Worker.
  fetch('/api/config').then(r => r.json()).then(({ turnstile }) => {
    if (!turnstile) return;
    window.onTurnstile = () => window.turnstile.render('#challenge', { sitekey: turnstile, callback: t => (token = t) });
    document.head.append(Object.assign(document.createElement('script'), { src: 'https://challenges.cloudflare.com/turnstile/v0/api.js?onload=onTurnstile&render=explicit', async: true }));
  }).catch(() => {});

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form)), button = $('button', form);
    button.disabled = true;
    say(L('Enviando…', 'Sending…'));
    try {
      const response = await fetch('/api/lead', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...data, lang: window.site.lang, token }) });
      if (response.status === 400) say(L('Revisá tu nombre, tu correo o teléfono y el mensaje.', 'Check your name, email or phone, and message.'));
      else if (!response.ok) throw new Error(response.status);
      else { form.reset(); say(L('Listo, recibimos tu mensaje. Te vamos a responder.', 'Done, we got your message. We will reply to you.')); }
    } catch {
      say(L('No se pudo enviar.', 'It could not be sent.'), mailto(data));
    }
    window.turnstile?.reset();
    button.disabled = false;
  });
})();
