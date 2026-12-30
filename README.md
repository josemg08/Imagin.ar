# imagin.ar

Company website: a Cloudflare Worker that serves `public/` and two API routes. No build step, no dependencies.

| File | Job |
|---|---|
| `public/` | Pages, styles, browser scripts. Spanish in the HTML, English in `data-en*` attributes |
| `src/worker.js` | Routes `/api/config`, `/api/chat`, `/api/lead` |
| `src/chat.js` | Assistant rules: 3 visitor messages, then hand-off to a person |
| `src/lead.js` | Validates a contact request and builds its email |
| `test/` | `npm test` (Node 22+) |

## Deploy
1. Cloudflare dashboard > Workers & Pages > Create > import this repository. Worker name: `imagin`.
2. Email: enable Email Routing for the domain, verify the destination address, onboard the domain for sending.
3. Worker > Settings > Variables and Secrets: secret `LEAD_TO` = the verified destination address.
4. Test on the workers.dev address, then add the custom domain `imagin.ar`.

Optional: `TURNSTILE_SITE_KEY` (variable) and `TURNSTILE_SECRET` (secret) turn on the bot check.
`AI_MODEL` (variable) replaces the default chat model.
