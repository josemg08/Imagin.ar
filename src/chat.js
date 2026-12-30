// The assistant's conversation rules. It is short on purpose: its job is to hand the visitor to a person.
export const MAX_TURNS = 3;
const MAX_CHARS = 500;
const DEFAULT_MODEL = '@cf/meta/llama-3.1-8b-instruct-fp8-fast';

const HANDOFF = {
  es: 'Para seguir, dejanos tus datos en el formulario o escribinos a hola@imagin.ar.',
  en: 'To continue, leave your details in the form or write to hola@imagin.ar.'
};
const system = lang => [
  'You are the assistant on the website of imagin.ar, a small company in Paraguay that offers automation,',
  'AI assistants, custom web and Android software, and AI and software consulting.',
  lang === 'en' ? 'Reply in English.' : 'Respondé en español de Paraguay, usando "vos".',
  'At most two short sentences. Your only goal is to understand the need and get the visitor to leave their',
  'name and contact in the form, or write to hola@imagin.ar.',
  'Never give prices, deadlines or promises. Never invent clients, projects or features.',
  'If asked about anything else, say you only handle enquiries about these services.',
  'The only market you mention is Paraguay.'
].join(' ');

function clean(messages) {
  if (!Array.isArray(messages)) return [];
  return messages
    .filter(m => (m?.role === 'user' || m?.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .slice(-2 * MAX_TURNS - 1)
    .map(m => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }));
}

export async function answer(body, env) {
  const messages = clean(body?.messages);
  const lang = body?.lang === 'en' ? 'en' : 'es';
  const turns = messages.filter(m => m.role === 'user').length;
  if (!turns) return null;
  if (turns > MAX_TURNS) return { reply: HANDOFF[lang], done: true };
  try {
    const result = await env.AI.run(env.AI_MODEL || DEFAULT_MODEL,
      { messages: [{ role: 'system', content: system(lang) }, ...messages], max_tokens: 160 });
    const reply = result?.response?.trim();
    if (reply) return turns < MAX_TURNS ? { reply, done: false } : { reply: `${reply}\n\n${HANDOFF[lang]}`, done: true };
  } catch (error) {
    console.error('assistant unavailable:', error.message); // usually the free daily AI quota
  }
  return { reply: HANDOFF[lang], done: true };
}
