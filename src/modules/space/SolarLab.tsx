import { Exhibit } from '../../core/ui/Exhibit';
import { useEffect, useState } from 'react';
import { Platform, Pressable, ScrollView, Text, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Text as Label } from 'react-native-svg';
import { Action } from '../../core/ui/Action';

// NASA Planetary Fact Sheet. Days are sidereal; distances are mean orbital radii in AU.
const planets = [
  [
    'Merkür',
    0.387,
    4879,
    0.33,
    58.65,
    87.97,
    3.7,
    'Doğal uydusu yok.',
    '#c9bdb0',
  ],
  [
    'Venüs',
    0.723,
    12104,
    4.87,
    243.0,
    224.7,
    8.87,
    'Doğal uydusu yok.',
    '#e7bf84',
  ],
  ['Dünya', 1, 12742, 5.97, 0.9973, 365.26, 9.81, 'Ay', '#75baff'],
  [
    'Mars',
    1.524,
    6779,
    0.642,
    1.026,
    686.98,
    3.71,
    'Phobos ve Deimos',
    '#e69474',
  ],
  [
    'Jüpiter',
    5.203,
    139820,
    1898,
    0.414,
    4332.6,
    24.79,
    'Io, Europa, Ganymede, Callisto',
    '#dfbd9f',
  ],
  [
    'Satürn',
    9.537,
    116460,
    568,
    0.444,
    10759,
    10.44,
    'Titan ve Enceladus',
    '#f1d5a7',
  ],
  [
    'Uranüs',
    19.19,
    50724,
    86.8,
    0.718,
    30687,
    8.69,
    'Titania ve Oberon',
    '#a4dcda',
  ],
  ['Neptün', 30.07, 49244, 102, 0.671, 60190, 11.15, 'Triton', '#849fff'],
] as const;
export const planetData = planets;
export default function SolarLab() {
  const [index, select] = useState(2),
    [running, play] = useState(true),
    [days, time] = useState(0),
    [linear, setLinear] = useState(false);
  const [width, setWidth] = useState(340),
    [offset, scroll] = useState(0);
  useEffect(() => {
    if (!running || linear) return;
    const id = setInterval(() => time((d) => d + 0.5), 80);
    return () => clearInterval(id);
  }, [running, linear]);
  const p = planets[index];
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 5 }}>
        <Action
          label="Yörüngeler"
          selected={!linear}
          onPress={() => setLinear(false)}
        />
        <Action
          label="Uzaklık ölçeği"
          selected={linear}
          onPress={() => setLinear(true)}
        />
        {!linear && (
          <Action
            label={running ? 'Duraklat' : 'Oynat'}
            onPress={() => play(!running)}
          />
        )}
      </View>
      {linear ? (
        <View
          onLayout={(e) => setWidth(Math.max(100, e.nativeEvent.layout.width))}
        >
          <ScrollView
            horizontal
            onScroll={(e) => scroll(e.nativeEvent.contentOffset.x)}
            scrollEventThrottle={32}
          >
            <View
              style={{
                width: width * 10.5 + 100,
                height: 150,
                backgroundColor: '#141d35',
                justifyContent: 'center',
              }}
            >
              <View style={{ height: 1, backgroundColor: '#8398b7' }} />
              <Text
                style={{
                  position: 'absolute',
                  left: 2,
                  top: 18,
                  color: '#ffdb8c',
                }}
              >
                Güneş
              </Text>
              {planets.map(([name, au], i) => (
                <Pressable
                  key={name}
                  accessibilityRole="button"
                  accessibilityLabel={name}
                  onPress={() => select(i)}
                  style={{
                    position: 'absolute',
                    left: 10 + (au * width) / 3,
                    top: 39 + (i % 2) * 36,
                    padding: 3,
                  }}
                >
                  <Text style={{ color: planets[i][8], fontWeight: 'bold' }}>
                    ● {name}
                  </Text>
                </Pressable>
              ))}
            </View>
          </ScrollView>
          <Text style={{ color: '#ccd6ed' }}>
            Her ekran 3 astronomik birim · {(offset / width).toFixed(1)} ekran
            ilerledin
          </Text>
        </View>
      ) : (
        <Svg width="100%" height={260} viewBox="0 0 360 250">
          <Circle cx={180} cy={123} r={8} fill="#ffcc75" />
          {planets.map((planet, i) => {
            const r = 22 + i * 21;
            const angle = i * 2 + (days * 2 * Math.PI) / planet[5];
            const x = 180 + r * Math.cos(angle),
              y = 123 + r * 0.64 * Math.sin(angle);
            return (
              <G key={planet[0]}>
                <Ellipse
                  cx={180}
                  cy={123}
                  rx={r}
                  ry={r * 0.64}
                  fill="none"
                  stroke="#394862"
                />
                <G
                  testID={`orbit-planet-${i}`}
                  onPointerUp={Platform.OS === 'web' ? () => select(i) : undefined}
                  onPress={Platform.OS !== 'web' ? () => select(i) : undefined}
                >
                  <Circle cx={x} cy={y} r={13} fill="transparent" />
                  <Circle
                    cx={x}
                    cy={y}
                    r={Math.max(2, planet[2] / 13000)}
                    fill={planet[8]}
                  />
                  {index === i && (
                    <Circle cx={x} cy={y} r={14} fill="none" stroke="white" />
                  )}
                </G>
              </G>
            );
          })}
          <Label x={12} y={243} fill="#bcc9e1" fontSize={11}>
            Şematik yörüngeler · hızlandırılmış zaman
          </Label>
        </Svg>
      )}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
        {planets.map(([name], i) => (
          <Action
            key={name}
            label={name}
            selected={i === index}
            onPress={() => select(i)}
          />
        ))}
      </View>
      <View
        style={{
          backgroundColor: '#202d49',
          padding: 18,
          borderRadius: 18,
          gap: 6,
        }}
      >
        <Exhibit
          id={
            [
              'mercury',
              'venus',
              'earth',
              'mars',
              'jupiter',
              'saturn',
              'uranus',
              'neptune',
            ][index]
          }
          caption={
            p[0] +
            (index === 1
              ? ' · Radar verilerinden yüzey modeli'
              : ' · NASA arşivi')
          }
        />
        <Text style={{ color: p[8], fontWeight: '800', fontSize: 25 }}>
          {p[0]}
        </Text>
        <Text style={{ color: 'white' }}>
          {p[0]} · Güneş’e en yakın {index + 1}. gezegen
        </Text>
        <Text style={{ color: 'white' }}>
          Çap · {p[2].toLocaleString('tr-TR')} km Kütle · {p[3]} × 10²⁴ kg
        </Text>
        <Text style={{ color: 'white' }}>
          Dönme süresi · {p[4]} gün Yıl · {p[5]} gün
        </Text>
        <Text style={{ color: 'white' }}>Uydular · {p[7]}</Text>
      </View>
    </View>
  );
}
