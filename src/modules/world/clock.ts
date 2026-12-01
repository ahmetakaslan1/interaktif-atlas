import {
  Body,
  Equator,
  Horizon,
  Observer,
  SiderealTime,
} from 'astronomy-engine';
export function worldLight(now: Date) {
  const sun = Equator(Body.Sun, now, new Observer(0, 0, 0), true, true),
    rad = Math.PI / 180;
  const sublon = (sun.ra - SiderealTime(now)) * 15;
  const edge = sun.dec >= 0 ? 180 : 0;
  const points = Array.from({ length: 361 }, (_, x) => {
    const lat =
      Math.atan(-Math.cos((x - 180 - sublon) * rad) / Math.tan(sun.dec * rad)) /
      rad;
    return 'L' + x + ',' + (90 - lat);
  }).join('');
  return 'M0,' + edge + points + 'L360,' + edge + 'Z';
}
export function clockAt(now: Date, zone: string, lat: number, lon: number) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: zone,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(now);
  const get = (key: string) => Number(parts.find((p) => p.type === key)?.value);
  const local = Date.UTC(
    get('year'),
    get('month') - 1,
    get('day'),
    get('hour'),
    get('minute'),
    get('second'),
  );
  const obs = new Observer(lat, lon, 0),
    eq = Equator(Body.Sun, now, obs, true, true);
  const altitude = Horizon(now, obs, eq.ra, eq.dec).altitude;
  return {
    time: now.toLocaleTimeString('tr-TR', {
      timeZone: zone,
      hour: '2-digit',
      minute: '2-digit',
    }),
    date: now.toLocaleDateString('tr-TR', {
      timeZone: zone,
      day: 'numeric',
      month: 'long',
    }),
    offset: Math.round((local - +now) / 60000),
    phase:
      altitude >= -0.833 ? 'Gündüz' : altitude >= -6 ? 'Alacakaranlık' : 'Gece',
  };
}
