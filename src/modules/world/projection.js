import { geoContains, geoOrthographic, geoPath, geoDistance } from 'd3-geo';
import lands from '../../data/worldGeometry.json';
export function countryAt(lon, lat) {
  return lands.find((f) => f.id && geoContains(f.geometry, [lon, lat]))?.id;
}
export function globeFrame(lon, lat, r, cx, cy) {
  const projection = geoOrthographic()
    .rotate([-lon, -lat])
    .scale(r)
    .translate([cx, cy])
    .precision(0.55);
  const draw = geoPath(projection).digits(2);
  return {
    paths: lands
      .map((s) => ({ id: s.id, path: draw(s.geometry) }))
      .filter((s) => s.path),
    invert: (x, y) => projection.invert([x, y]),
    point: (a, b) =>
      geoDistance([lon, lat], [a, b]) < Math.PI / 2 ? projection([a, b]) : null,
  };
}
