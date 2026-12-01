// Usage: node scripts/build-map.mjs provinces.json boundaries.geojson
import fs from 'node:fs';
const read = (path) => JSON.parse(fs.readFileSync(path, 'utf8'));
const altitudes = read(new URL('../src/data/altitudes.json', import.meta.url));
const records = read(process.argv[2]);
const boundaries = read(process.argv[3]).features;
const project = ([lon, lat]) => [
  Math.round((lon - 25) * 50),
  Math.round((43 - lat) * 65),
];
const edges = new Map();
const adjacent = new Map(records.map(({ id }) => [id, new Set()]));
const paths = {};
for (const { properties, geometry } of boundaries) {
  const id = Number(properties.shapeISO.slice(3));
  const polygons =
    geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
  const rings = polygons
    .flatMap((polygon) =>
      polygon.map((ring) => {
        const simplified = [];
        for (let i = 0; i < ring.length - 1; i++) {
          const key = [ring[i].join(','), ring[i + 1].join(',')]
            .sort()
            .join('|');
          const other = edges.get(key);
          if (other && id !== other) {
            adjacent.get(id).add(other);
            adjacent.get(other).add(id);
          }
          edges.set(key, id);
          const point = project(ring[i]);
          if (point.join(',') !== simplified.at(-1)?.join(','))
            simplified.push(point);
        }
        return simplified;
      }),
    )
    .filter((ring) => ring.length >= 3);
  paths[id] = rings
    .map((ring) => 'M' + ring.map((p) => p.join(',')).join('L') + 'Z')
    .join('');
}
const provinces = records.map((p) => ({
  plateCode: p.id,
  name: p.name,
  region: p.region.tr,
  areaKm2: p.area?.value ?? null,
  population: p.population,
  populationYear: 2025,
  altitudeM: altitudes.metres[p.id] ?? null,
  phoneAreaCode: p.phoneAreaCodes.join(' / '),
  centroid: { lat: p.coordinates.latitude, lon: p.coordinates.longitude },
  neighbors: [...adjacent.get(p.id)].sort((a, b) => a - b),
}));
if (
  provinces.length !== 81 ||
  provinces.some((p) => !paths[p.plateCode] || !p.neighbors.length)
)
  throw Error('Incomplete province topology');
const write = (file, data) =>
  fs.writeFileSync(
    new URL('../src/data/' + file, import.meta.url),
    JSON.stringify(data) + '\n',
  );
write('provinces.json', {
  meta: {
    source: 'https://api.turkiyeapi.dev/v2/datasets/2025/provinces.json',
    dataYear: 2025,
    altitudeSource: altitudes.source,
    altitudeYear: altitudes.year,
    generatedAt: new Date().toISOString(),
  },
  provinces,
});
write('paths.json', paths);

