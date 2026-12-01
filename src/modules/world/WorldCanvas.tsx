import { usePreferences } from '../../core/ui/preferences';
import { useMemo, useState } from 'react';
import { Text, View, useWindowDimensions } from 'react-native';
import Svg, { Path, G, Circle, Defs, Use } from 'react-native-svg';
import shapes from '../../data/worldShapes.json';
import cards from '../../data/countries.json';
import { Action } from '../../core/ui/Action';
import { useSurfaceGesture } from '../../core/ui/useSurfaceGesture';
import { countryAt, globeFrame } from './projection';
const drawn = new Set(shapes.map((s) => s.id)),
  dots = cards.filter((p) => !drawn.has(p.id));
const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));
const wrap = (n: number) => ((((n + 180) % 360) + 360) % 360) - 180;
export function WorldCanvas({
  id,
  focus,
  onPick,
  onGesture,
  night,
}: {
  id: string;
  focus?: { lon: number; lat: number };
  onPick: (id: string) => void;
  onGesture: (on: boolean) => void;
  night?: string;
}) {
  const colors = usePreferences();
  const screen = useWindowDimensions(),
    height = Math.max(210, Math.min(560, screen.height * 0.51));
  const [width, size] = useState(360),
    [sphere, globe] = useState(false);
  const [cam, set] = useState(() => ({
    lon: screen.width < 600 ? 35 : 0,
    lat: screen.width < 600 ? 28 : 0,
    z: screen.width < 600 ? 2 : 1,
  }));
  const [focused, rememberFocus] = useState(focus);
  if (focused !== focus) {
    rememberFocus(focus);
    if (focus) set({ ...focus, z: Math.max(2, cam.z) });
  }
  const unit = Math.min(width / 360, height / 180),
    factor = unit * cam.z,
    w = width / factor,
    h = height / factor;
  const x = 180 + cam.lon - w / 2,
    y = 90 - cam.lat - h / 2,
    r = Math.min(width, height) * 0.46 * cam.z;
  const frame = useMemo(
    () =>
      sphere ? globeFrame(cam.lon, cam.lat, r, width / 2, height / 2) : null,
    [sphere, cam.lon, cam.lat, r, width, height],
  );
  function zoom(ratio: number, p = { x: width / 2, y: height / 2 }) {
    set((prev) => {
      const z = clamp(prev.z * ratio, 1, 16),
        delta = (1 / prev.z - 1 / z) / unit;
      return {
        ...prev,
        z,
        lon: sphere ? prev.lon : wrap(prev.lon + (p.x - width / 2) * delta),
        lat: sphere
          ? prev.lat
          : clamp(prev.lat - (p.y - height / 2) * delta, -85, 85),
      };
    });
  }
  const responder = useSurfaceGesture({
    active: onGesture,
    zoom,
    drag: (dx, dy) =>
      set((prev) => ({
        ...prev,
        lon: wrap(prev.lon - dx / (sphere ? (r * Math.PI) / 180 : factor)),
        lat: clamp(
          prev.lat + dy / (sphere ? (r * Math.PI) / 180 : factor),
          -88,
          88,
        ),
      })),
    tap: (p) => {
      if (sphere && Math.hypot(p.x - width / 2, p.y - height / 2) > r) return;
      const coords = frame
        ? frame.invert(p.x, p.y)
        : [wrap(x + p.x / factor - 180), 90 - y - p.y / factor];
      if (!coords || Math.abs(coords[1]) > 90) return;
      const tiny = dots.find(
        (c) =>
          Math.hypot(
            wrap(c.center[1] - coords[0]) *
              Math.cos((coords[1] * Math.PI) / 180),
            c.center[0] - coords[1],
          ) <
          1.3 / cam.z,
      );
      const key = tiny?.id ?? countryAt(coords[0], coords[1]);
      if (key) onPick(key);
    },
  });
  return (
    <View style={{ gap: 8 }}>
      <View
        {...responder}
        onLayout={(e) => size(e.nativeEvent.layout.width)}
        style={{
          height,
          backgroundColor:
            colors.palette === 'classic' ? '#112936' : colors.mapBg,
          borderRadius: 16,
          overflow: 'hidden',
          ...{ touchAction: 'none' },
        }}
      >
        <Svg
          width="100%"
          height="100%"
          pointerEvents="none"
          viewBox={sphere ? `0 0 ${width} ${height}` : `${x} ${y} ${w} ${h}`}
        >
          {sphere && (
            <Circle
              cx={width / 2}
              cy={height / 2}
              r={r}
              fill={
                colors.palette === 'classic' ? '#225775' : colors.mutedProvince
              }
            />
          )}
          <Defs>
            <G id="landmass">
              {(frame?.paths ?? shapes).map((s, i) => (
                <Path
                  key={i}
                  d={s.path ?? ''}
                  fill={s.id === id ? colors.worldHighlight : colors.worldLand}
                  stroke={colors.worldBorder}
                  strokeWidth={sphere ? 0.55 : 0.22 / cam.z}
                />
              ))}
              {dots.map((c) => {
                const p = frame
                  ? frame.point(c.center[1], c.center[0])
                  : [180 + c.center[1], 90 - c.center[0]];
                return (
                  p && (
                    <Circle
                      key={c.id}
                      cx={p[0]}
                      cy={p[1]}
                      r={sphere ? 1.4 : 1 / cam.z}
                      fill={
                        id === c.id ? colors.worldHighlight : colors.worldDot
                      }
                    />
                  )
                );
              })}
              {night && !sphere && (
                <Path d={night} fill="#081331" opacity={0.65} />
              )}
            </G>
          </Defs>
          {!sphere && <Use href="#landmass" x={-360} />}
          <Use href="#landmass" />
          {!sphere && <Use href="#landmass" x={360} />}
        </Svg>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        <Action label="−" onPress={() => zoom(1 / 1.5)} />
        <Action label="+" onPress={() => zoom(1.5)} />
        <Action label="Sığdır" onPress={() => set({ lon: 0, lat: 0, z: 1 })} />
        {!night && (
          <Action
            label={sphere ? 'Düz harita' : 'Küreyi döndür'}
            onPress={() => {
              globe(!sphere);
              set((v) => ({ ...v, z: 1 }));
            }}
          />
        )}
      </View>
      <Text style={{ color: '#78908c' }}>
        {sphere ? 'Küreyi parmağınla döndür.' : 'Haritayı sürükle.'} İki
        parmakla yakınlaş.
      </Text>
    </View>
  );
}
