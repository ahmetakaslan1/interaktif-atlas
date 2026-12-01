import { LengthPlate } from './LengthPlate';
import { Exhibit } from '../../core/ui/Exhibit';
import { useRef, useState } from 'react';
import { Animated, Text, View, ScrollView } from 'react-native';
import Svg, {
  Path,
  Rect,
  Line,
  Text as Label,
  Circle,
  Defs,
  LinearGradient,
  Stop,
} from 'react-native-svg';
import { Action } from '../../core/ui/Action';

const steps = [
  ['Hidrojen atomu', '0,1 nm', 1e-10],
  ['DNA sarmalının eni', '2 nm', 2e-9],
  ['Alyuvar', '8 µm', 8e-6],
  ['Saç telinin eni', '70 µm', 7e-5],
  ['Kum tanesi', '0,5 mm', 5e-4],
  ['Bal arısı', '15 mm', 0.015],
  ['İnsan', '1,7 m', 1.7],
  ['Mavi balina', '25 m', 25],
  ['Everest’in yüksekliği', '8,85 km', 8849],
  ['Ay’ın çapı', '3.475 km', 3475e3],
  ['Dünya’nın çapı', '12.742 km', 12742e3],
  ['Jüpiter’in çapı', '139.820 km', 139820e3],
  ['Güneş’in çapı', '1,39 milyon km', 1.39e9],
  ['Dünya–Güneş uzaklığı', '150 milyon km', 1.5e11],
  ['Bir ışık yılı', '9,46 trilyon km', 9.46e15],
  ['Samanyolu diskinin çapı', '100 bin ışık yılı', 9.46e20],
] as const;
const elevations = [
  ['Yolcu uçağı', 10000],
  ['Everest', 8849],
  ['Ağrı Dağı', 5137],
  ['Deniz seviyesi', 0],
  ['Güneşli katmanın alt sınırı', -200],
  ['Alacakaranlık katmanının alt sınırı', -1000],
  ['Titanic batığı', -3800],
  ['Abisal düzlük', -4500],
  ['Mariana Çukuru', -10900],
] as const;
const heightY = (m: number) => 16 + ((10000 - m) / 20900) * 222;
export function DepthScene() {
  const [i, set] = useState(3);
  const [name, meters] = elevations[i],
    y = heightY(meters);
  return (
    <View style={{ gap: 12 }}>
      <View
        style={{ backgroundColor: '#112937', borderRadius: 16, padding: 12 }}
      >
        <Svg width="100%" height={260} viewBox="0 0 360 250">
          <Defs>
            <LinearGradient id="sea" x1="0%" y1="0%" x2="0%" y2="100%">
              <Stop offset="0" stopColor="#288ca4" />
              <Stop offset="1" stopColor="#071524" />
            </LinearGradient>
          </Defs>
          <Rect width={360} height={250} fill="#749db0" />
          <Rect y={heightY(0)} width={360} height={145} fill="url(#sea)" />
          <Path
            d={`M0 70L38 43L54 57L85 ${heightY(8849)}L146 110L168 122L190 144L230 170L279 180L314 238L345 189L360 185V250H0Z`}
            fill="#354d54"
          />
          <Path d="M66 50L85 28L108 57L90 46L85 49L78 43Z" fill="#dfedee" />
          {[-10000, -5000, 0, 5000, 10000].map((n) => (
            <Label
              key={n}
              x={354}
              y={heightY(n) + 3}
              textAnchor="end"
              fill="white"
              fontSize={9}
            >
              {n.toLocaleString('tr-TR')} m
            </Label>
          ))}
          <Path
            d="M40 18l9 -2 8 -9 3 0 -4 9 12 2 -1 2 -13 0 -6 5 -3 0 2 -5 -7 0z"
            fill="#f9f7e9"
          />
          <Line
            x1={0}
            x2={305}
            y1={y}
            y2={y}
            stroke="#ffcf85"
            strokeDasharray="3 3"
          />
          <Circle cx={302} cy={y} r={4} fill="#ffcf85" />
        </Svg>
        <Text style={{ color: '#ffcf85', fontSize: 24, fontWeight: '700' }}>
          {meters.toLocaleString('tr-TR')} m
        </Text>
        <Text style={{ color: 'white' }}>{name}</Text>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {elevations.map(([name], n) => (
          <Action
            key={name}
            label={name}
            selected={n === i}
            onPress={() => set(n)}
          />
        ))}
      </View>
    </View>
  );
}
export function ScaleJourney() {
  const [width, setWidth] = useState(320),
    [index, select] = useState(0),
    [offset] = useState(() => new Animated.Value(0)),
    scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  function jump(i: number) {
    scroll.current?.scrollTo({ x: i * width, animated: true });
  }
  return (
    <View
      style={{ gap: 12, width: '100%', maxWidth: 800, alignSelf: 'center' }}
      onLayout={(e) => {
        const w = e.nativeEvent.layout.width;
        if (w !== width) {
          setWidth(w);
          requestAnimationFrame(() =>
            scroll.current?.scrollTo({ x: index * w, animated: false }),
          );
        }
      }}
    >
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 5 }}>
        {[
          ['Mikroskobik', 0],
          ['Canlılar', 5],
          ['Dünya', 8],
          ['Uzay', 9],
        ].map(([label, n]) => (
          <Action
            key={label}
            label={String(label)}
            onPress={() => jump(Number(n))}
          />
        ))}
      </View>
      <Animated.ScrollView
        ref={scroll}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: offset } } }],
          {
            useNativeDriver: false,
            listener: (e: any) =>
              select(
                Math.max(
                  0,
                  Math.min(
                    steps.length - 1,
                    Math.round(e.nativeEvent.contentOffset.x / width),
                  ),
                ),
              ),
          },
        )}
      >
        {steps.map(([name, unit, length], n) => {
          const prev = steps[n - 1],
            ratio = prev ? length / prev[2] : 1;
          return (
            <View
              key={name}
              style={{
                width,
                backgroundColor: '#112634',
                borderRadius: 18,
                padding: 24,
                gap: 8,
              }}
            >
              <Text style={{ color: '#a8d8d0' }}>
                {n + 1} / {steps.length} · Yaklaşık uzunluk
              </Text>
              {(n >= 9 && n <= 12) || n === 15 ? (
                <Exhibit
                  id={
                    (
                      {
                        9: 'moon',
                        10: 'earth',
                        11: 'jupiter',
                        12: 'sun',
                        15: 'milkyway',
                      } as Record<number, string>
                    )[n]
                  }
                  caption={
                    n === 15
                      ? 'Samanyolu · Sanatçı tasviri'
                      : n === 12
                        ? 'Güneş yüzeyinde plazma'
                        : 'NASA arşivi'
                  }
                  height={150}
                />
              ) : (
                <Animated.View
                  style={{
                    transform: [
                      {
                        scale: offset.interpolate({
                          inputRange: [
                            (n - 1) * width,
                            n * width,
                            (n + 1) * width,
                          ],
                          outputRange: [0.45, 1, 1.6],
                          extrapolate: 'clamp',
                        }),
                      },
                    ],
                  }}
                >
                  <LengthPlate index={n} unit={unit} />
                </Animated.View>
              )}
              <Text style={{ fontSize: 27, fontWeight: '800', color: 'white' }}>
                {name}
              </Text>
              <Text style={{ color: '#ffcf85', fontSize: 22 }}>{unit}</Text>
              <View
                style={{
                  backgroundColor: '#78c4b3',
                  height: 6,
                  borderRadius: 3,
                }}
              />
              {prev && (
                <>
                  <View
                    style={{
                      backgroundColor: '#ffcf85',
                      width: `${100 / ratio}%`,
                      height: 6,
                    }}
                  />
                  <Text style={{ color: 'white' }}>
                    Önceki ölçü ({prev[0]}), bu uzunluğa yaklaşık{' '}
                    {ratio.toLocaleString('tr-TR', {
                      maximumFractionDigits: 1,
                    })}{' '}
                    kez sığar.
                  </Text>
                </>
              )}
            </View>
          );
        })}
      </Animated.ScrollView>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Action
          label="Daha küçük"
          disabled={index === 0}
          onPress={() => jump(index - 1)}
        />
        <Action
          label="Daha büyük"
          disabled={index === steps.length - 1}
          onPress={() => jump(index + 1)}
        />
      </View>
    </View>
  );
}
