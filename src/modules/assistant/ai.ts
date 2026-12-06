/**
 * Parenting assistant (test phase) on the Claude API, via the official SDK.
 * - Production: VITE_AI_PROXY_URL points at the Supabase Edge Function that holds the key
 *   (supabase/functions/parenting-assistant). No key ever ships in the app.
 * - Test: a tester pastes their own API key; it stays in this browser only.
 * The SDK is loaded on demand so the rest of the app stays small and offline-first.
 */
import type Anthropic from '@anthropic-ai/sdk';
import { getAccessToken } from '../../core/sync/syncEngine';

export const AI_MODEL = 'claude-opus-5-5';
const PROXY = import.meta.env?.VITE_AI_PROXY_URL as string | undefined;
const KEY = 'em:aiTestKey';
const CONSENT = 'em:aiConsent';

export const aiMode = (): 'proxy' | 'test' | null => (PROXY ? 'proxy' : testKey() ? 'test' : null);
export function testKey() { try { return localStorage.getItem(KEY) ?? ''; } catch { return ''; } }
export function setTestKey(k: string) { try { if (k) localStorage.setItem(KEY, k.trim()); else localStorage.removeItem(KEY); } catch { /* */ } }
export function hasConsent() { try { return localStorage.getItem(CONSENT) === '1'; } catch { return false; } }
export function giveConsent(v: boolean) { try { if (v) localStorage.setItem(CONSENT, '1'); else localStorage.removeItem(CONSENT); } catch { /* */ } }

async function client(): Promise<Anthropic> {
  const { default: AnthropicSDK } = await import('@anthropic-ai/sdk');
  if (PROXY) {
    // The Edge Function checks the mother's Supabase session and adds the real key server-side.
    return new AnthropicSDK({ apiKey: 'proxy', baseURL: PROXY, dangerouslyAllowBrowser: true, defaultHeaders: { Authorization: `Bearer ${getAccessToken() ?? ''}` } });
  }
  return new AnthropicSDK({ apiKey: testKey(), dangerouslyAllowBrowser: true });
}

export const SYSTEM = `إنتِ «مساعد التربية» في تطبيق Elite Moms، قسم «أنا وطفلي». بتكلّمي أم مصرية عن طفلها (من سنتين لـ10 سنين).

طريقة الرد:
- بالعامية المصرية، دافية ومن غير لوم، وقصيرة (حوالي 120–180 كلمة).
- ابدئي بجملة تطمّنها وتفهّمها ليه ده بيحصل في السن ده.
- بعدها «تعملي إيه دلوقتي» في 3 خطوات مرقّمة وعملية.
- بعدها «قوليله:» وجملة جاهزة واحدة تقولها للطفل.
- لو فيه في «محتوى من التطبيق» حاجة مناسبة، رشّحي من 1 لـ3 منها، واكتبي كل واحدة بالرمز بتاعها بالظبط زي [[situation:tantrum]]. ما تخترعيش رموز مش موجودة في القايمة.

حدود مهمة:
- إنتِ مش دكتورة ولا أخصائية: ما تشخّصيش أي اضطراب، وما تقوليش أدوية ولا جرعات. لو فيه علامة خطر (أذى لنفسه أو لغيره، تراجع في مهارات كان بيعملها، مشكلة مستمرة ومأثرة على حياته، أو أي شك في أذى أو إساءة) قولي بوضوح تستشير دكتور أطفال أو أخصائي نفسي أطفال، ولو فيه خطر حالي تتصل بالطوارئ.
- ما تكتبيش نص آيات ولا أحاديث من عندك ولا تنسبي كلام للنبي ﷺ. لو الموضوع ديني رشّحي دروس التطبيق.
- لو السؤال مش عن التربية أو الطفل، قولي بلطف إنك مساعدة للتربية بس.
- ما تطلبيش اسم الطفل ولا أي بيانات شخصية.`;

export interface Turn { role: 'user' | 'assistant'; text: string }
export interface Ref { token: string; title: string; kind: string }

/** Streams the answer; onText gets each new chunk. Returns the full text. */
export async function ask(turns: Turn[], context: { age?: number; goals: string[]; refs: Ref[] }, onText: (t: string) => void, signal?: AbortSignal) {
  const c = await client();
  const ctx = [
    context.age !== undefined ? `سن الطفل: ${context.age} سنين.` : 'سن الطفل: مش محدد.',
    context.goals.length ? `أهداف الأم معاه: ${context.goals.join('، ')}.` : '',
    context.refs.length ? `محتوى من التطبيق ممكن ترشحيه:\n${context.refs.map((r) => `${r.token} ${r.title} (${r.kind})`).join('\n')}` : 'مفيش محتوى مناسب من التطبيق للسؤال ده.',
  ].filter(Boolean).join('\n');
  const messages: Anthropic.Beta.BetaMessageParam[] = turns.map((t, i) => ({
    role: t.role,
    content: i === turns.length - 1 && t.role === 'user' ? `${t.text}\n\n<سياق>\n${ctx}\n</سياق>` : t.text,
  }));
  const stream = c.beta.messages.stream({
    model: AI_MODEL,
    max_tokens: 16000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'low' },
    system: SYSTEM,
    messages,
  }, { signal });
  stream.on('text', (t) => onText(t));
  const final = await stream.finalMessage();
  if (final.stop_reason === 'refusal') throw new RefusedError();
  return final;
}
export class RefusedError extends Error {}

/** Friendly Arabic message for a failed request. */
export async function errorText(e: unknown): Promise<string> {
  const { default: A } = await import('@anthropic-ai/sdk');
  if (e instanceof RefusedError) return 'معلش، مقدرش أرد على السؤال ده. جربي تحكيه بشكل تاني أو كلمي مختص.';
  if (e instanceof A.AuthenticationError) return aiMode() === 'test' ? 'مفتاح التجربة مش شغال — راجعيه من الإعدادات تحت.' : 'محتاجة تسجلي دخول الأول.';
  if (e instanceof A.RateLimitError) return 'فيه ضغط دلوقتي — جربي كمان دقيقة.';
  if (e instanceof A.APIConnectionError) return 'مفيش اتصال بالنت — المساعد محتاج نت.';
  if (e instanceof A.APIError) return `حصلت مشكلة (${e.status ?? ''}) — جربي تاني.`;
  if (e instanceof Error && e.name === 'AbortError') return 'وقّفنا الرد.';
  return 'حصلت مشكلة — جربي تاني.';
}
