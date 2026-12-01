import { useState } from 'react';
import { Image, Text, View, type ImageSourcePropType } from 'react-native';
import { useSurfaceGesture } from './useSurfaceGesture';
import { Action } from './Action';
export function PhotoLens({
  image,
  caption,
  height,
}: {
  image: ImageSourcePropType;
  caption: string;
  height: number;
}) {
  const [zoom, setZoom] = useState(1),
    [offset, move] = useState({ x: 0, y: 0 }),
    [width, size] = useState(300);
  const gestures = useSurfaceGesture({
    zoom: (ratio) => setZoom((z) => Math.max(1, Math.min(6, z * ratio))),
    drag: (dx, dy) => move(previous=>({x:clamp(previous.x+dx,width*(zoom-1)/2),y:clamp(previous.y+dy,height*(zoom-1)/2)})),
  });
  function clamp(n: number, limit: number) {
    return Math.max(-limit, Math.min(limit, n));
  }
  const x = clamp(offset.x, (width * (zoom - 1)) / 2),
    y = clamp(offset.y, (height * (zoom - 1)) / 2);
  return (
    <>
      <View
        {...gestures}
        onLayout={(e) => size(e.nativeEvent.layout.width)}
        style={{
          height,
          overflow: 'hidden',
          backgroundColor: '#08151d',
          ...{ touchAction: 'none' },
        }}
      >
        <Image
          pointerEvents="none"
          accessible
          accessibilityLabel={caption}
          source={image}
          resizeMode="contain"
          style={{
            width: '100%',
            height,
            transform: [{ translateX: x }, { translateY: y }, { scale: zoom }],
          }}
        />
      </View>
      <View
        style={{
          padding: 8,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <Action
          label="−"
          disabled={zoom <= 1}
          onPress={() => setZoom(Math.max(1, zoom / 1.5))}
        />
        <Text style={{ color: 'white' }}>%{Math.round(zoom * 100)}</Text>
        <Action
          label="+"
          disabled={zoom >= 6}
          onPress={() => setZoom(Math.min(6, zoom * 1.5))}
        />
        <Action
          label="Sığdır"
          onPress={() => {
            setZoom(1);
            move({ x: 0, y: 0 });
          }}
        />
      </View>
    </>
  );
}
