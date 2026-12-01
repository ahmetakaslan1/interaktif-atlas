import { useState } from 'react';
import { View, Text, Linking, Platform } from 'react-native';
import Svg, { Circle, G, Line, Text as Label } from 'react-native-svg';
import { Action } from '../../core/ui/Action';
const stars = [
  ['Proxima Centauri', 4.24],
  ['Barnard', 5.97],
  ['Sirius', 8.6],
  ['Tau Ceti', 11.9],
] as const;
export function Neighborhood() {
  const [i, select] = useState(0),
    [name, d] = stars[i];
  return (
    <View
      style={{
        padding: 16,
        gap: 9,
        backgroundColor: '#112039',
        borderRadius: 16,
      }}
    >
      <Svg width="100%" height={110} viewBox="0 0 320 90">
        <Line x1={12} x2={304} y1={51} y2={51} stroke="#698298" />
        {[0, 3, 6, 9, 12].map((n) => (
          <Label
            key={n}
            x={12 + n * 24}
            y={75}
            fill="#a7b9d7"
            textAnchor="middle"
          >
            {n}
          </Label>
        ))}
        <Circle cx={12} cy={51} r={7} fill="#f0ba6f" />
        {stars.map(([s, n], j) => (
          <G
            key={s}
            onPointerUp={Platform.OS === 'web' ? () => select(j) : undefined}
            onPress={Platform.OS !== 'web' ? () => select(j) : undefined}
          >
            <Circle
              cx={12 + n * 24}
              cy={51}
              r={i === j ? 8 : 4}
              fill={i === j ? '#f0c5a0' : '#b3d1ed'}
            />
          </G>
        ))}
        <Label x={12} y={22} fill="white">
          Güneş’ten uzaklık · ışık yılı
        </Label>
      </Svg>
      <Text style={{ color: 'white', fontSize: 19 }}>
        {name} · {d.toLocaleString('tr-TR')} ışık yılı
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
        {stars.map(([s], n) => (
          <Action
            key={s}
            label={s}
            selected={n === i}
            onPress={() => select(n)}
          />
        ))}
      </View>
      <Text
        style={{ color: '#b3cede' }}
        accessibilityRole="link"
        onPress={() =>
          Linking.openURL(
            'https://imagine.gsfc.nasa.gov/features/cosmic/solar_neighborhood_info.html',
          )
        }
      >
        NASA · Güneş’in komşuları ↗
      </Text>
    </View>
  );
}
