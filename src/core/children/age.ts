export type AgeGroup = '0-2' | '3-5' | '6-8' | '9-10';
export function ageInYears(birth: string | undefined, today = new Date()): number | undefined {
  if (!birth) return undefined;
  const [y, m, d] = birth.split('-').map(Number);
  if (!y || !m || !d) return undefined;
  let a = today.getFullYear() - y;
  if (today.getMonth() + 1 < m || (today.getMonth() + 1 === m && today.getDate() < d)) a--;
  return a < 0 ? undefined : a;
}
export function ageInMonths(birth: string | undefined, today = new Date()): number | undefined {
  if (!birth) return undefined;
  const [y, m, d] = birth.split('-').map(Number);
  let mo = (today.getFullYear() - y) * 12 + (today.getMonth() + 1 - m);
  if (today.getDate() < d) mo--;
  return mo < 0 ? undefined : mo;
}
export function ageGroup(a: number | undefined): AgeGroup | undefined { if (a === undefined) return undefined; return a <= 2 ? '0-2' : a <= 5 ? '3-5' : a <= 8 ? '6-8' : '9-10'; }
/** Items without age data always fit (never invented). */
export function fitsAge(a: number | undefined, min?: number, max?: number) { if (a === undefined) return true; if (min !== undefined && a < min) return false; if (max !== undefined && a > max) return false; return true; }
export function ageText(a: number | undefined): string { if (a === undefined) return 'العمر غير محدد'; if (a === 0) return 'أقل من سنة'; if (a === 1) return 'سنة'; if (a === 2) return 'سنتين'; return a <= 10 ? `${a} سنين` : `${a} سنة`; }
export function rangeText(min?: number, max?: number) { if (min === undefined && max === undefined) return undefined; if (min !== undefined && max !== undefined) return `${min} – ${max} سنين`; return min !== undefined ? `من ${min} سنين` : `حتى ${max} سنين`; }
