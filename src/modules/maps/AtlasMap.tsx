import { endpointStyles } from './endpoints';
import { useEffect, useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  Text,
  View,
  type GestureResponderEvent,
} from 'react-native';
import Svg, { Path, Line, G, Rect, Text as Label } from 'react-native-svg';
import {
  center,
  pathFor,
  provinceAt,
  provinces,
  type Province,
  type Point,
} from './geography';
import { usePreferences } from '../../core/ui/preferences';

type Camera = Point & { zoom: number };
const initial: Camera = { x: 530, y: 250, zoom: 1 };
type Props = {
  provinceFill?: (p: Province) => string;
  overlay?: (scale: number) => React.ReactNode;
  endpoints?: Province[];
  selected?: Province;
  highlighted: number[];
  filtered: boolean;
  named: boolean;
  searching: boolean;
  distances: Map<number, number>;
  line?: [Province, Province];
  focus?: { province: Province };
  onPick: (province: Province) => void;
};

export function AtlasMap({
  provinceFill,
  overlay,
  endpoints,
  selected,
  highlighted,
  filtered,
  named,
  searching,
  distances,
  line,
  focus,
  onPick,
}: Props) {
  const colors = usePreferences();
  const [size, setSize] = useState({ width: 1, height: 1 });
  const [camera, setCamera] = useState(initial);
  const surface = useRef<React.ComponentRef<typeof View>>(null);
  function zoomBy(factor: number) {
    setCamera((prev) => {
      const zoom = Math.max(1, Math.min(12, prev.zoom * factor));
      return zoom === 1 ? initial : { ...prev, zoom };
    });
  }
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const element = surface.current as unknown as HTMLElement;
    function wheel(event: WheelEvent) {
      event.preventDefault();
      const rect = element.getBoundingClientRect();
      const dx = event.clientX - rect.left - rect.width / 2,
        dy = event.clientY - rect.top - rect.height / 2;
      const baseScale = Math.min(rect.width / 1060, rect.height / 510);
      if (!baseScale) return;
      const delta =
        event.deltaY *
        (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? rect.height : 1);
      setCamera((prev) => {
        const zoom = Math.max(
          1,
          Math.min(12, prev.zoom * Math.exp(-delta * 0.002)),
        );
        if (zoom === 1) return initial;
        const shift = (1 / prev.zoom - 1 / zoom) / baseScale;
        return {
          zoom,
          x: Math.max(0, Math.min(1060, prev.x + dx * shift)),
          y: Math.max(0, Math.min(510, prev.y + dy * shift)),
        };
      });
    }
    element.addEventListener('wheel', wheel, { passive: false });
    return () => element.removeEventListener('wheel', wheel);
  }, []);
  const gesture = useRef<{
    camera: Camera;
    start: Point;
    gap: number;
    moved: boolean;
  } | null>(null);
  const lastTap = useRef({ time: 0, x: 0, y: 0 });
  const base = Math.min(size.width / 1060, size.height / 510);
  const scale = base * camera.zoom;
  const width = size.width / scale,
    height = size.height / scale;
  const local = (e: GestureResponderEvent) => ({
    x: e.nativeEvent.locationX,
    y: e.nativeEvent.locationY,
  });
  function span(e: GestureResponderEvent) {
    const [a, b] = e.nativeEvent.touches;
    return b ? Math.hypot(a.pageX - b.pageX, a.pageY - b.pageY) : 0;
  }
  const [previous, remember] = useState({ focus, searching, endpoints });
  const [savedCamera, saveCamera] = useState<Camera | null>(null);
  if (
    previous.focus !== focus ||
    previous.searching !== searching ||
    previous.endpoints !== endpoints
  ) {
    remember({ focus, searching, endpoints });
    if (endpoints?.length === 0 && previous.endpoints !== endpoints) {
      saveCamera(null);
      setCamera(initial);
    } else if (searching && !previous.searching) {
      saveCamera(camera);
      setCamera(initial);
    } else if (!searching && (focus !== previous.focus || previous.searching)) {
      setCamera(
        focus
          ? { ...center(focus.province), zoom: 3 }
          : (savedCamera ?? camera),
      );
      saveCamera(null);
    }
  }
  useEffect(() => {
    if (endpoints?.length === 0) lastTap.current.time = 0;
  }, [endpoints]);
  function move(e: GestureResponderEvent) {
    const g = gesture.current;
    if (!g) return;
    const point = local(e),
      gap = span(e);
    if (gap && !g.gap) {
      gesture.current = { start: point, camera, gap, moved: true };
      return;
    }
    if (!gap && g.gap) {
      gesture.current = { start: point, camera, gap: 0, moved: true };
      return;
    }
    const dx = point.x - g.start.x,
      dy = point.y - g.start.y;
    if (Math.hypot(dx, dy) > 4 || gap) g.moved = true;
    if (!g.moved) return;
    const zoom = Math.max(
      1,
      Math.min(12, g.camera.zoom * (gap && g.gap ? gap / g.gap : 1)),
    );
    const oldScale = base * g.camera.zoom,
      newScale = base * zoom;
    setCamera({
      zoom,
      x: Math.max(
        0,
        Math.min(
          1060,
          g.camera.x +
            (g.start.x - size.width / 2) / oldScale -
            (point.x - size.width / 2) / newScale,
        ),
      ),
      y: Math.max(
        0,
        Math.min(
          510,
          g.camera.y +
            (g.start.y - size.height / 2) / oldScale -
            (point.y - size.height / 2) / newScale,
        ),
      ),
    });
  }
  function release(e: GestureResponderEvent) {
    const g = gesture.current;
    gesture.current = null;
    if (!g || g.moved) return;
    const { x, y } = local(e);
    const point = {
      x: camera.x + (x - size.width / 2) / scale,
      y: camera.y + (y - size.height / 2) / scale,
    };
    const now = Date.now(),
      last = lastTap.current;
    if (now - last.time < 330 && Math.hypot(last.x - x, last.y - y) < 24) {
      setCamera({ ...point, zoom: Math.min(12, camera.zoom * 2) });
      lastTap.current.time = 0;
    } else {
      lastTap.current = { time: now, x, y };
      const province = provinceAt(point);
      if (province) onPick(province);
    }
  }
  const accents = provinces.filter((p) => highlighted.includes(p.plateCode));
  const spotlight = searching && accents.length === 1 ? accents[0] : selected;
  const pin = spotlight && center(spotlight);
  const pinWidth = ((spotlight?.name.length ?? 0) * 8 + 22) / scale;
  const occupied: { x: number; y: number; w: number }[] = [];
  return (
    <View
      style={{
        flex: 1,
        minHeight: 110,
        backgroundColor: colors.mapBg,
      }}
      onLayout={(e) => setSize(e.nativeEvent.layout)}
    >
      <Svg
        width="100%"
        height="100%"
        viewBox={`${camera.x - width / 2} ${camera.y - height / 2} ${width} ${height}`}
      >
        {provinces.map((p) => (
          <Path
            key={p.plateCode}
            d={pathFor(p.plateCode)}
            fillRule="evenodd"
            fill={
              provinceFill
                ? provinceFill(p)
                : p === selected || highlighted.includes(p.plateCode)
                  ? colors.selectedProvince
                  : filtered
                    ? colors.mutedProvince
                    : colors.province
            }
            stroke={colors.mapBorder}
            strokeWidth={0.75 / scale}
          />
        ))}
        {(searching ? accents : selected ? [selected] : []).map((p) => (
          <Path
            key={p.plateCode}
            d={pathFor(p.plateCode)}
            fill="none"
            stroke={colors.mapOutline}
            strokeWidth={2 / scale}
          />
        ))}
        {endpoints?.map((p, i) => (
          <Path
            key={p.plateCode}
            d={pathFor(p.plateCode)}
            fill={endpointStyles[i].fill}
            stroke={endpointStyles[i].badge}
            strokeWidth={2 / scale}
          />
        ))}
        {line && (
          <Line
            x1={center(line[0]).x}
            y1={center(line[0]).y}
            x2={center(line[1]).x}
            y2={center(line[1]).y}
            stroke={colors.mapLine}
            strokeDasharray={[5 / scale, 4 / scale]}
            strokeWidth={2 / scale}
          />
        )}
        {provinces.map((p) => {
          if (
            endpoints?.includes(p) ||
            p === spotlight ||
            (searching && !highlighted.includes(p.plateCode))
          )
            return null;
          const km = distances.get(p.plateCode);
          if (!named && !searching && km === undefined) return null;
          const label =
            km === undefined ? p.name : `${p.name} · ${Math.round(km)} km`;
          const { x, y } = center(p),
            w = (label.length * 3.1) / scale;
          if (
            km === undefined &&
            occupied.some(
              (o) =>
                Math.abs(o.x - x) < o.w + w && Math.abs(o.y - y) < 13 / scale,
            )
          )
            return null;
          occupied.push({ x, y, w });
          return (
            <Label
              key={p.plateCode}
              x={x}
              y={y}
              textAnchor="middle"
              fontSize={12 / scale}
              fontFamily="sans-serif"
              fill={
                highlighted.includes(p.plateCode)
                  ? colors.selectedProvinceInk
                  : colors.mapInk
              }
            >
              {label}
            </Label>
          );
        })}
        {spotlight && pin && (
          <G>
            <Rect
              x={pin.x - pinWidth / 2}
              y={pin.y - 15 / scale}
              width={pinWidth}
              height={26 / scale}
              rx={10 / scale}
              fill={colors.mapPin}
              stroke={colors.mapPinBorder}
              strokeWidth={1 / scale}
            />
            <Label
              x={pin.x}
              y={pin.y + 3 / scale}
              textAnchor="middle"
              fontFamily="sans-serif"
              fontSize={13 / scale}
              fontWeight="bold"
              fill="#ffffff"
            >
              {spotlight.name}
            </Label>
          </G>
        )}
        {endpoints?.map((p, i) => {
          const point = center(p);
          const style = endpointStyles[i];
          const y = point.y + (i === 0 ? -13 : 13) / scale;
          return (
            <G key={p.plateCode}>
              <Rect
                x={point.x - 11 / scale}
                y={y - 11 / scale}
                width={22 / scale}
                height={22 / scale}
                rx={11 / scale}
                fill={style.badge}
                stroke="white"
                strokeWidth={1.5 / scale}
              />
              <Label
                x={point.x}
                y={y + 4 / scale}
                fontSize={12 / scale}
                fontWeight="bold"
                textAnchor="middle"
                fill="white"
              >
                {style.letter}
              </Label>
            </G>
          );
        })}
        {overlay?.(scale)}
      </Svg>
      <View
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          bottom: 0,
          left: 0,
          ...{ touchAction: 'none' },
        }}
        ref={surface}
        onStartShouldSetResponder={() => true}
        onResponderGrant={(e) => {
          gesture.current = {
            camera,
            start: local(e),
            gap: span(e),
            moved: false,
          };
        }}
        onResponderMove={move}
        onResponderRelease={release}
        onResponderTerminate={() => {
          gesture.current = null;
        }}
      />
      <View
        style={{
          position: 'absolute',
          right: 10,
          bottom: 10,
          borderRadius: 14,
          backgroundColor: colors.card,
          overflow: 'hidden',
        }}
      >
        {[true, false].map((plus) => (
          <Pressable
            key={String(plus)}
            accessibilityRole="button"
            accessibilityLabel={plus ? 'Yakınlaştır' : 'Uzaklaştır'}
            onPress={() => zoomBy(plus ? 1.5 : 1 / 1.5)}
            style={{
              width: 44,
              height: 44,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ fontSize: 23, color: colors.ink }}>
              {plus ? '+' : '−'}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
