import dataset from '../../data/provinces.json';
import paths from '../../data/paths.json';
export const provinces = dataset.provinces;
export type Province = (typeof provinces)[number];
export type Point = { x: number; y: number };
export const pathFor = (id: number) => (paths as Record<string, string>)[id];
export const project = (lat: number, lon: number): Point => ({
  x: (lon - 25) * 50,
  y: (43 - lat) * 65,
});
export const center = (p: Province) => project(p.centroid.lat, p.centroid.lon);
const normalize = (s: string) =>
  s
    .toLocaleLowerCase('tr')
    .replace(/ı/g, 'i')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
export function search(query: string) {
  const key = normalize(query);
  if (!key) return [];
  return provinces
    .filter(
      (p) =>
        normalize(p.name).includes(key) ||
        String(p.plateCode).padStart(2, '0') === key ||
        String(p.plateCode) === key,
    )
    .sort(
      (a, b) =>
        Number(normalize(b.name).startsWith(key)) -
          Number(normalize(a.name).startsWith(key)) ||
        a.name.localeCompare(b.name, 'tr'),
    );
}
export function distance(a: Province, b: Province) {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((b.centroid.lat - a.centroid.lat) * rad) / 2) ** 2 +
    Math.cos(a.centroid.lat * rad) *
      Math.cos(b.centroid.lat * rad) *
      Math.sin(((b.centroid.lon - a.centroid.lon) * rad) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(Math.min(1, h)));
}
const rings = provinces.map((p) => ({
  p,
  rings: pathFor(p.plateCode)
    .split('Z')
    .filter(Boolean)
    .map((r) =>
      r
        .slice(1)
        .split('L')
        .map((s) => s.split(',').map(Number)),
    ),
}));
export function provinceAt({ x, y }: Point) {
  for (const entry of rings) {
    let inside = false;
    for (const ring of entry.rings)
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [ax, ay] = ring[i],
          [bx, by] = ring[j];
        if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax)
          inside = !inside;
      }
    if (inside) return entry.p;
  }
}
