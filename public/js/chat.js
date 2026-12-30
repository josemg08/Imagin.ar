// The assistant widget. It talks to /api/chat and hands the visitor to the contact form or email.
(function () {
  const { $, L } = window.site;
  const make = (tag, props = {}) => Object.assign(document.createElement(tag), props);
  const history = [];
  let done = false, busy = false;

  const button = make('button', { type: 'button', className: 's-chat' });
  const panel = make('div', { className: 's-panel', hidden: true });
  const title = make('b'), note = make('small'), log = make('div', { className: 's-log' });
  const input = make('input', { maxLength: 500, autocomplete: 'off' }), send = make('button', { className: 's-send' });
  const form = make('form'), toForm = make('button', { type: 'button', className: 's-hand' });
  const mail = make('a', { className: 's-hand', href: 'mailto:hola@imagin.ar', textContent: 'hola@imagin.ar' });
  log.setAttribute('aria-live', 'polite');
  form.append(input, send);
  panel.append(title, note, log, form, toForm, mail);
  document.body.append(panel, button);

  const bubble = (text, me) => { const p = make('p', { textContent: text, className: me ? 'me' : '' }); log.append(p); log.scrollTop = log.scrollHeight; return p; };
  const toggle = open => { panel.hidden = !open; button.setAttribute('aria-expanded', open); if (open && !done) input.focus(); };

  button.onclick = () => toggle(panel.hidden);
  panel.addEventListener('keydown', e => { if (e.key === 'Escape') { toggle(false); button.focus(); } });
  toForm.onclick = () => {
    const field = $('#contact-form textarea');
    if (!field) return (location.href = '/#contacto');
    if (!field.value) field.value = history.filter(m => m.role === 'user').map(m => m.content).join('\n');
    toggle(false);
    $('#contacto').scrollIntoView();
    $('#contact-form input').focus({ preventScroll: true });
  };

  form.onsubmit = async e => {
    e.preventDefault();
    const content = input.value.trim();
    if (!content || busy || done) return;
    busy = true; input.value = '';
    history.push({ role: 'user', content }); bubble(content, true);
    const reply = bubble('…');
    try {
      const response = await fetch('/api/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages: history, lang: window.site.lang }) });
      if (!response.ok) throw new Error(response.status);
      const result = await response.json();
      reply.textContent = result.reply;
      history.push({ role: 'assistant', content: result.reply });
      done = result.done;
    } catch {
      reply.textContent = L('No puedo responder ahora. Dejanos tus datos o escribinos a hola@imagin.ar.', 'I cannot reply right now. Leave your details or write to hola@imagin.ar.');
      done = true;
    }
    busy = false;
    form.hidden = done;
    log.scrollTop = log.scrollHeight;
  };

  window.site.onLang(() => {
    button.textContent = L('Preguntar', 'Ask');
    title.textContent = L('Asistente con IA', 'AI assistant');
    note.textContent = L('Puede equivocarse. No escribas datos sensibles.', 'It can make mistakes. Do not type sensitive data.');
    input.placeholder = L('¿Qué querés resolver?', 'What do you want to solve?');
    input.setAttribute('aria-label', input.placeholder);
    send.textContent = L('Enviar', 'Send');
    toForm.textContent = L('Dejar mis datos', 'Leave my details');
    if (!history.length) { log.textContent = ''; bubble(L('Hola. Contame en una frase qué tarea querés resolver.', 'Hi. Tell me in one sentence which task you want to solve.')); }
  });
})();
