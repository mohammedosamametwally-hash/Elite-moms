/** Export to the phone's own calendar (.ics): events + weekly schedules as RRULEs. */
import type { CalendarEvent } from './calendar';
import type { ScheduleItem } from './schedules';
const DAY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/[,;]/g, (c) => `\\${c}`);
const dt = (d: string, t?: string) => (t ? `${d.replace(/-/g, '')}T${t.replace(':', '')}00` : d.replace(/-/g, ''));
export function buildIcs(events: CalendarEvent[], items: ScheduleItem[], childName: (id: string) => string): string {
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Elite Moms//Ana wa Tifli//AR', 'CALSCALE:GREGORIAN'];
  const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  for (const e of events) L.push('BEGIN:VEVENT', `UID:${e.id}@elitemoms`, `DTSTAMP:${stamp}`, e.time ? `DTSTART:${dt(e.date, e.time)}` : `DTSTART;VALUE=DATE:${dt(e.date)}`, `SUMMARY:${esc(`${e.groupTitle} — ${e.title}`)}`, 'END:VEVENT');
  for (const s of items) {
    const who = childName(s.childId);
    const start = s.repeat === 'once' ? s.date! : s.from ?? new Date().toISOString().slice(0, 10);
    L.push('BEGIN:VEVENT', `UID:${s.id}@elitemoms`, `DTSTAMP:${stamp}`, `DTSTART:${dt(start, s.time)}`);
    if (s.endTime) L.push(`DTEND:${dt(start, s.endTime)}`);
    L.push(`SUMMARY:${esc(`${s.title}${who ? ` — ${who}` : ''}`)}`);
    if (s.location) L.push(`LOCATION:${esc(s.location)}`);
    if (s.repeat === 'weekly' && s.days.length) L.push(`RRULE:FREQ=WEEKLY;BYDAY=${s.days.map((d) => DAY[d]).join(',')}${s.until ? `;UNTIL=${s.until.replace(/-/g, '')}T235959` : ''}`);
    L.push('END:VEVENT');
  }
  L.push('END:VCALENDAR');
  return L.join('\r\n');
}
export function downloadIcs(text: string, name = 'elite-moms-tifli.ics') {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/calendar;charset=utf-8' }));
  const a = document.createElement('a'); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 2000);
}
