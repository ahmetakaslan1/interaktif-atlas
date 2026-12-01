import fs from 'node:fs';
import {
  geoAzimuthalEqualArea,
  geoEqualEarth,
  geoEquirectangular,
  geoPath,
  geoCentroid,
} from 'd3-geo';
import topo from 'topojson-client';
const world = JSON.parse(fs.readFileSync(process.argv[2])),
  countries = JSON.parse(fs.readFileSync(process.argv[3]));
const features = topo.feature(world, world.objects.countries).features;
const byId = new Map(countries.map((c) => [c.ccn3, c]));
function fitted(projection, list) {
  const collection = { type: 'FeatureCollection', features: list };
  projection.fitExtent(
    [
      [7, 7],
      [353, 213],
    ],
    collection,
  );
  const path = geoPath(projection);
  return { path: list.map(path).join(''), scale: projection.scale() };
}
function region(lon, lat, radius, filter) {
  return fitted(
    geoAzimuthalEqualArea().rotate([-lon, -lat]).clipAngle(radius),
    features.filter((f) => filter(byId.get(f.id))),
  );
}
const silhouettes = {};
for (const f of features) {
  if (!f.id) continue;
  const [lon, lat] = geoCentroid(f);
  silhouettes[f.id] = geoPath(
    geoAzimuthalEqualArea().rotate([-lon, -lat]).scale(1).translate([0, 0]),
  ).digits(6)(f);
}
fs.writeFileSync(
  'src/data/trueSize.json',
  JSON.stringify({
    europe: region(15, 52, 35, (c) => c?.region === 'Europe'),
    america: region(
      -100,
      46,
      75,
      (c) => c?.region === 'Americas' && c.subregion !== 'South America',
    ),
    southAmerica: region(-60, -18, 54, (c) => c?.subregion === 'South America'),
    africa: region(18, 1, 63, (c) => c?.region === 'Africa'),
    asia: region(95, 39, 88, (c) => c?.region === 'Asia' || c?.ccn3 === '643'),
    oceania: region(155, -22, 85, (c) => c?.region === 'Oceania'),
    antarctica: fitted(
      geoAzimuthalEqualArea().rotate([0, 90]),
      features.filter((f) => f.id === '010'),
    ),
    world: fitted(geoEqualEarth(), features),
    silhouettes,
  }),
);

const worldPath = geoPath(
  geoEquirectangular()
    .scale(180 / Math.PI)
    .translate([180, 90]),
).digits(3);
fs.writeFileSync(
  'src/data/worldShapes.json',
  JSON.stringify(
    features.map((feature) => ({
      id: feature.id ?? '',
      path: worldPath(feature),
    })),
  ),
);

fs.writeFileSync(
  'src/data/worldGeometry.json',
  JSON.stringify(
    features.map(({ id, geometry }) => ({ id: id ?? '', geometry })),
    (key, value) =>
      typeof value === 'number' ? Number(value.toFixed(2)) : value,
  ),
);
