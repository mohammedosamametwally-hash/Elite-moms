// Supabase Edge Function: proxy for the «مساعد التربية» chat.
// The app's Anthropic SDK client points its baseURL here; this function
//  1. accepts only signed-in mothers (Supabase session JWT),
//  2. pins the model and caps the request (no tools, bounded tokens and history),
//  3. adds the real API key (secret ANTHROPIC_API_KEY) and streams the reply back unchanged.
// Deploy:  supabase secrets set ANTHROPIC_API_KEY=...   then   supabase functions deploy parenting-assistant
// App env: VITE_AI_PROXY_URL=https://<project-ref>.supabase.co/functions/v1/parenting-assistant
// Note: this is a byte-for-byte pass-through of /v1/messages, so it forwards the SDK's own request.

const ALLOWED_MODEL = 'claude-opus-5-5';
const MAX_TOKENS = 16000;
const MAX_MESSAGES = 24;
const MAX_CHARS = 20000;
const CORS = {
  'Access-Control-Allow-Origin': Deno.env.get('ALLOWED_ORIGIN') ?? '*',
  'Access-Control-Allow-Headers': 'authorization, content-type, anthropic-version, anthropic-beta, x-api-key, x-stainless-arch, x-stainless-lang, x-stainless-os, x-stainless-package-version, x-stainless-retry-count, x-stainless-runtime, x-stainless-runtime-version, x-stainless-timeout, anthropic-dangerous-direct-browser-access',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST' || !new URL(req.url).pathname.endsWith('/v1/messages')) return json(404, { error: 'not_found' });

  // 1) Signed-in mother only.
  const auth = req.headers.get('Authorization') ?? '';
  const user = await fetch(`${Deno.env.get('SUPABASE_URL')}/auth/v1/user`, { headers: { Authorization: auth, apikey: Deno.env.get('SUPABASE_ANON_KEY') ?? '' } });
  if (!auth.startsWith('Bearer ') || !user.ok) return json(401, { type: 'error', error: { type: 'authentication_error', message: 'sign in required' } });

  // 2) Pin and cap the request.
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json(400, { type: 'error', error: { type: 'invalid_request_error', message: 'bad json' } }); }
  const messages = Array.isArray(body.messages) ? body.messages : [];
  if (body.model !== ALLOWED_MODEL || !messages.length || messages.length > MAX_MESSAGES || JSON.stringify(messages).length > MAX_CHARS) {
    return json(400, { type: 'error', error: { type: 'invalid_request_error', message: 'request not allowed' } });
  }
  delete body.tools; delete body.mcp_servers; delete body.container;
  body.max_tokens = Math.min(Number(body.max_tokens) || MAX_TOKENS, MAX_TOKENS);

  // 3) Forward with the server-side key; stream the response straight back.
  const upstream = await fetch(`https://api.anthropic.com/v1/messages${new URL(req.url).search}`, {
    method: 'POST',
    headers: {
      'x-api-key': Deno.env.get('ANTHROPIC_API_KEY') ?? '',
      'anthropic-version': req.headers.get('anthropic-version') ?? '2023-06-01',
      ...(req.headers.get('anthropic-beta') ? { 'anthropic-beta': req.headers.get('anthropic-beta')! } : {}),
      'content-type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  return new Response(upstream.body, { status: upstream.status, headers: { ...CORS, 'Content-Type': upstream.headers.get('content-type') ?? 'application/json' } });
});
