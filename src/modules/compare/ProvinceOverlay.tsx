import { useMemo } from 'react';
import { pathFor, type Province } from '../maps/geography';
import { ShapeBoard } from '../scale/ShapeBoard';
function silhouette(p: Province) {
  const rings = pathFor(p.plateCode)
    .split('Z')
    .filter(Boolean)
    .map((r) =>
      r
        .slice(1)
        .split('L')
        .map((pt) => pt.split(',').map(Number)),
    );
  const pts = rings.flat(),
    xs = pts.map((a) => a[0]),
    ys = pts.map((a) => a[1]);
  const w = Math.max(...xs) - Math.min(...xs),
    h = Math.max(...ys) - Math.min(...ys);
  const area = Math.abs(
    rings.reduce(
      (sum, r) =>
        sum +
        r.reduce((a, [x, y], i) => {
          const b = r[(i + 1) % r.length];
          return a + (x * b[1] - y * b[0]) / 2;
        }, 0),
      0,
    ),
  );
  const factor = Math.sqrt(p.areaKm2 / area),
    cx = Math.min(...xs) + w / 2,
    cy = Math.min(...ys) + h / 2;
  return {
    path: rings
      .map(
        (r) =>
          'M' +
          r
            .map(([x, y]) =>
              [(x - cx) * factor, (y - cy) * factor]
                .map((n) => n.toFixed(2))
                .join(','),
            )
            .join('L') +
          'Z',
      )
      .join(''),
    w: w * factor,
    h: h * factor,
  };
}
export function ProvinceOverlay({
  first,
  second,
  onGesture,
}: {
  first: Province;
  second: Province;
  onGesture?: (active: boolean) => void;
}) {
  const a = useMemo(() => silhouette(first), [first]),
    b = useMemo(() => silhouette(second), [second]);
  const scale = Math.min(305 / Math.max(a.w, b.w), 175 / Math.max(a.h, b.h));
  const base = b.path.replace(
    /(-?[\d.]+),(-?[\d.]+)/g,
    (_, x, y) =>
      (180 + Number(x) * scale).toFixed(2) +
      ',' +
      (110 + Number(y) * scale).toFixed(2),
  );
  return (
    <ShapeBoard
      key={first.plateCode + '-' + second.plateCode}
      onGesture={onGesture}
      background={base}
      shape={a.path}
      scale={scale}
    />
  );
}
