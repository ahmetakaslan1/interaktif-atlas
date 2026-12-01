import { useMemo, useRef, useState } from 'react';
import { View, Text, useWindowDimensions } from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import { Action } from '../../core/ui/Action';
import { useSurfaceGesture } from '../../core/ui/useSurfaceGesture';
const origin = { x: 180, y: 110 };
export function ShapeBoard({
  background,
  shape,
  scale,
  moon = false,
  onGesture,
}: {
  background: string;
  shape: string;
  scale: number;
  moon?: boolean;
  onGesture?: (active: boolean) => void;
}) {
  const screen = useWindowDimensions(),
    height = Math.max(220, Math.min(490, screen.height * 0.48));
  const [width, size] = useState(360),
    [pos, move] = useState(origin),
    [cam, set] = useState({ ...origin, z: 1 });
  const dragShape = useRef(false),
    unit = Math.min(width / 360, height / 220),
    factor = unit * cam.z,
    w = width / factor,
    h = height / factor;
  const rings = useMemo(
    () =>
      shape
        .split(/Z/i)
        .filter(Boolean)
        .map((r) =>
          (r.match(/[-+]?(?:\d*\.)?\d+(?:e[-+]?\d+)?/gi) ?? []).map(Number),
        ),
    [shape],
  );
  function zoom(ratio: number, p = { x: width / 2, y: height / 2 }) {
    set((c) => {
      const z = Math.max(0.2, Math.min(24, c.z * ratio)),
        d = (1 / c.z - 1 / z) / unit;
      return {
        x: c.x + (p.x - width / 2) * d,
        y: c.y + (p.y - height / 2) * d,
        z,
      };
    });
  }
  const gestures = useSurfaceGesture({
    zoom,
    active: onGesture,
    start: (p) => {
      const x = (cam.x + (p.x - width / 2) / factor - pos.x) / scale,
        y = (cam.y + (p.y - height / 2) / factor - pos.y) / scale;
      let inside = false;
      for (const ring of rings) {
        for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
          const [ax, ay, bx, by] = [ring[i], ring[i + 1], ring[j], ring[j + 1]];
          if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax)
            inside = !inside;
        }
      }
      dragShape.current = inside || Math.hypot(x, y) * scale * factor < 10;
    },
    drag: (dx, dy) => {
      if (dragShape.current)
        move((p) => ({ x: p.x + dx / factor, y: p.y + dy / factor }));
      else set((c) => ({ ...c, x: c.x - dx / factor, y: c.y - dy / factor }));
    },
  });
  return (
    <View style={{ gap: 8, width: '100%', maxWidth: 900, alignSelf: 'center' }}>
      <View
        {...gestures}
        onLayout={(e) => size(e.nativeEvent.layout.width)}
        style={{
          height,
          borderRadius: 16,
          overflow: 'hidden',
          backgroundColor: '#132b37',
          ...{ touchAction: 'none' },
        }}
      >
        <Svg
          width="100%"
          height="100%"
          pointerEvents="none"
          viewBox={`${cam.x - w / 2} ${cam.y - h / 2} ${w} ${h}`}
        >
          {moon ? (
            <Circle cx={180} cy={110} r={92} fill="#a6abb4" />
          ) : (
            <Path
              d={background}
              fill="#598a80"
              stroke="#163843"
              strokeWidth={0.4}
            />
          )}
          <Path
            d={shape}
            transform={`translate(${pos.x} ${pos.y}) scale(${scale})`}
            fill="#ffc87e"
            fillOpacity={0.84}
          />
        </Svg>
      </View>
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 6,
        }}
      >
        <Action label="−" onPress={() => zoom(1 / 1.4)} />
        <Action label="+" onPress={() => zoom(1.4)} />
        <Action
          label="Sığdır"
          onPress={() => {
            set({ ...origin, z: 1 });
            move(origin);
          }}
        />
        <Text style={{ color: '#78908c' }}>{Math.round(cam.z * 100)}%</Text>
      </View>
      <Text style={{ color: '#78908c' }}>
        Turuncu şekli taşı. Zemini sürükleyerek haritayı kaydır.
      </Text>
    </View>
  );
}
