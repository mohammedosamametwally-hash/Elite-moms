/**
 * «الأقرب ليا»: places have no coordinates, so distance is area-level —
 * approximate centre of each area in the data (±a few km).
 */
import type { Branch, Place } from './outingsData';

export type LatLng = [number, number];
export const AREA_CENTERS: Record<string, LatLng> = {
  'الإسكندرية': [31.2001, 29.9187], 'سيدي جابر': [31.2185, 29.942], 'شرق الإسكندرية': [31.26, 29.99], 'غرب الإسكندرية': [31.13, 29.82], 'وسط الإسكندرية': [31.198, 29.9],
  'الإسماعيلية': [30.5965, 32.2715], 'الجونة': [27.3949, 33.6782], 'الغردقة': [27.2579, 33.8116], 'دمنهور': [31.0341, 30.4682],
  'الشيخ زايد': [30.04, 30.985], '6 أكتوبر': [29.97, 30.95], 'الدقي': [30.0385, 31.212], 'الجيزة': [30.0131, 31.2089], 'الهرم': [29.99, 31.15],
  'طريق مصر إسكندرية الصحراوي': [30.1, 30.85], 'سقارة': [29.8711, 31.2165], 'المهندسين': [30.057, 31.2],
  'المنصورة': [31.0409, 31.3785], 'السويس': [29.9668, 32.5498], 'العين السخنة': [29.6, 32.33], 'الزقازيق': [30.5877, 31.502], 'العاشر من رمضان': [30.295, 31.743],
  'طنطا': [30.7865, 31.0004], 'وادي الريان وتونس': [29.35, 30.55], 'الفيوم': [29.3084, 30.8428],
  'القاهرة الجديدة': [30.03, 31.47], 'المعادي': [29.9602, 31.2569], 'مصر الجديدة': [30.091, 31.322], 'مدينة نصر': [30.0561, 31.33], 'مصر القديمة': [30.006, 31.23],
  'الشروق': [30.14, 31.63], 'الزمالك': [30.0626, 31.2197], 'المقطم': [30.015, 31.3], 'مدينتي': [30.095, 31.66], 'الأزهر والحسين': [30.0459, 31.2625],
  'الرحاب': [30.059, 31.493], 'طريق الإسماعيلية': [30.2, 31.55], 'وسط البلد': [30.0478, 31.24], 'العاصمة الإدارية': [30.02, 31.76],
  'العبور': [30.228, 31.48], 'بنها': [30.466, 31.1848], 'شبين الكوم': [30.552, 31.009], 'بورسعيد': [31.2653, 32.3019], 'دمياط الجديدة': [31.42, 31.68],
  'كفر الشيخ': [31.1107, 30.9388], 'الساحل الشمالي': [30.83, 28.95],
};
/** Fallback when an area name isn't in the table. */
const GOV_CENTERS: Record<string, LatLng> = {
  'القاهرة': [30.0444, 31.2357], 'الجيزة': [30.0131, 31.2089], 'الإسكندرية': [31.2001, 29.9187], 'القليوبية': [30.3, 31.3], 'الشرقية': [30.5877, 31.502],
  'الدقهلية': [31.0409, 31.3785], 'الغربية': [30.7865, 31.0004], 'المنوفية': [30.552, 31.009], 'البحيرة': [31.0341, 30.4682], 'كفر الشيخ': [31.1107, 30.9388],
  'دمياط': [31.42, 31.68], 'بورسعيد': [31.2653, 32.3019], 'الإسماعيلية': [30.5965, 32.2715], 'السويس': [29.9668, 32.5498], 'الفيوم': [29.3084, 30.8428],
  'البحر الأحمر': [27.2579, 33.8116], 'مطروح': [30.83, 28.95],
};
export const MOBILE_AREA = 'خدمة متنقلة';

export function km(a: LatLng, b: LatLng) {
  const r = (x: number) => (x * Math.PI) / 180, R = 6371;
  const dLat = r(b[0] - a[0]), dLng = r(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a[0])) * Math.cos(r(b[0])) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
function center(area: string, governorate: string): LatLng | undefined {
  return AREA_CENTERS[area.trim()] ?? governorate.split('|').map((g) => GOV_CENTERS[g.trim()]).find(Boolean);
}
/**
 * Distance (km) to the nearest branch, undefined when unknown.
 * A mobile service counts from its governorate's centre (it covers that governorate);
 * a nationwide one has no distance and goes to the end.
 */
export function distanceTo(me: LatLng, p: Place, branches: Branch[]): number | undefined {
  const locs = branches.length ? branches : [{ area: p.area, governorate: p.governorate }];
  const d = locs.map((l) => (l.area.trim() === MOBILE_AREA ? l.governorate.split('|').map((g) => GOV_CENTERS[g.trim()]).find(Boolean) : center(l.area, l.governorate)))
    .filter((c): c is LatLng => Boolean(c)).map((c) => km(me, c));
  return d.length ? Math.min(...d) : undefined;
}
export const isMobile = (p: Place, branches: Branch[]) => (branches.length ? branches : [p]).every((l) => l.area.trim() === MOBILE_AREA);
export const distanceText = (d: number | undefined, mobile = false) => (mobile ? (d !== undefined && d > 40 ? `بيجولك • ≈ ${Math.round(d).toLocaleString('ar-EG-u-nu-latn')} كم` : 'بيجولك البيت') : d === undefined ? '' : d < 3 ? 'قريب جدًا' : `≈ ${Math.round(d).toLocaleString('ar-EG-u-nu-latn')} كم`);

/** Where the mother is: GPS point or a chosen area, remembered on this device. */
export interface MyPlace { kind: 'gps' | 'area'; label: string; at: LatLng }
const KEY = 'em:myPlace';
export function loadMyPlace(): MyPlace | null { try { const v = localStorage.getItem(KEY); return v ? (JSON.parse(v) as MyPlace) : null; } catch { return null; } }
export function saveMyPlace(p: MyPlace | null) { try { if (p) localStorage.setItem(KEY, JSON.stringify(p)); else localStorage.removeItem(KEY); } catch { /* */ } }
export function areaPlace(area: string): MyPlace | null { const c = AREA_CENTERS[area]; return c ? { kind: 'area', label: area, at: c } : null; }

/** Price ranges (starting price, EGP). Places with no listed price are hidden while a price filter is on. */
export const PRICE_RANGES: { id: string; label: string; min: number; max: number }[] = [
  { id: '0-200', label: 'لحد 200 ج.م', min: 0, max: 200 },
  { id: '200-400', label: '200 – 400 ج.م', min: 200, max: 400 },
  { id: '400-700', label: '400 – 700 ج.م', min: 400, max: 700 },
  { id: '700-1000', label: '700 – 1000 ج.م', min: 700, max: 1000 },
  { id: '1000+', label: 'أكتر من 1000 ج.م', min: 1000, max: Infinity },
];
export function inPriceFilter(from: number | null | undefined, range: string, budget?: number) {
  if (!range) return true;
  if (!from) return false;
  if (range === 'budget') return budget ? from <= budget : true;
  const r = PRICE_RANGES.find((x) => x.id === range);
  return r ? from > r.min - (r.min === 0 ? 1 : 0) && from <= r.max : true;
}
