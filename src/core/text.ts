/** Arabic-friendly normalisation for search (no React here so tests and workers can use it). */
export function normalizeAr(s: string) { return s.toLowerCase().replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').trim(); }
