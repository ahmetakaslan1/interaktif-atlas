import { useEffect, useRef } from 'react';
import { Platform, View, type GestureResponderEvent } from 'react-native';
export type SurfacePoint = { x: number; y: number };
type Handlers = {
  start?: (p: SurfacePoint) => void;
  drag?: (dx: number, dy: number, p: SurfacePoint) => void;
  zoom?: (ratio: number, p: SurfacePoint) => void;
  tap?: (p: SurfacePoint) => void;
  active?: (on: boolean) => void;
};
export function useSurfaceGesture(handlers: Handlers) {
  const ref = useRef<React.ComponentRef<typeof View>>(null);
  const current = useRef(handlers);
  useEffect(() => {
    current.current = handlers;
  }, [handlers]);
  const gesture = useRef({ x: 0, y: 0, gap: 0, moved: false });
  function point(e: GestureResponderEvent) {
    return { x: e.nativeEvent.locationX, y: e.nativeEvent.locationY };
  }
  function gap(e: GestureResponderEvent) {
    const [a, b] = e.nativeEvent.touches ?? [];
    return b ? Math.hypot(b.pageX - a.pageX, b.pageY - a.pageY) : 0;
  }
  function end() {
    handlers.active?.(false);
  }
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const el = ref.current as unknown as HTMLElement;
    function wheel(e: WheelEvent) {
      if (!current.current.zoom) return;
      e.preventDefault();
      const r = el.getBoundingClientRect();
      current.current.zoom(Math.exp(-e.deltaY * 0.002), {
        x: e.clientX - r.left,
        y: e.clientY - r.top,
      });
    }
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  }, []);
  return {
    ref,
    onStartShouldSetResponder: () => true,
    onResponderTerminationRequest: () => false,
    onResponderGrant: (e: GestureResponderEvent) => {
      const p = point(e);
      gesture.current = { ...p, gap: gap(e), moved: false };
      handlers.active?.(true);
      handlers.start?.(p);
    },
    onResponderMove: (e: GestureResponderEvent) => {
      const p = point(e),
        g = gesture.current,
        next = gap(e),
        dx = p.x - g.x,
        dy = p.y - g.y;
      if (next) {
        if (g.gap > 0) {
          const [a, b] = e.nativeEvent.touches;
          handlers.zoom?.(next / g.gap, {
            x: p.x + (b.pageX - a.pageX) / 2,
            y: p.y + (b.pageY - a.pageY) / 2,
          });
        }
      } else if (!g.gap) {
        if (!g.moved && Math.hypot(dx, dy) < 3) return;
        handlers.drag?.(dx, dy, p);
      }
      gesture.current = { ...p, gap: next, moved: true };
    },
    onResponderRelease: (e: GestureResponderEvent) => {
      if (!gesture.current.moved) handlers.tap?.(point(e));
      end();
    },
    onResponderTerminate: end,
  };
}
