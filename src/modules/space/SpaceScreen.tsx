import { Neighborhood } from './Neighborhood';
import { Exhibit } from '../../core/ui/Exhibit';
import LiveSky from './LiveSky';
import SkyCalendar from './SkyCalendar';
import SolarLab from './SolarLab';
import { useEffect, useState } from 'react';
import { Animated, Platform, View, Text, Pressable, ScrollView } from 'react-native';
import Svg, {
  Circle,
  Ellipse,
  Path,
  G,
  Defs,
  RadialGradient,
  Stop,
  Text as Label,
  ClipPath,
} from 'react-native-svg';
import { useSurfaceGesture } from '../../core/ui/useSurfaceGesture';
import { Action } from '../../core/ui/Action';

const stops = [
  [
    'Dünya',
    'Yeryüzü',
    'Kıtalar ve okyanuslar aynı gezegenin yüzeyini paylaşır.',
  ],
  [
    'Dünya ve Ay',
    'Dünya’nın çevresi',
    'Ay, Dünya’nın doğal uydusudur. Aralarındaki ortalama uzaklık yaklaşık 384 bin kilometredir.',
  ],
  [
    'Güneş Sistemi',
    'Gezegen yörüngeleri',
    'Bir gezegen seçerek Güneş’e göre sırasını keşfet.',
  ],
  [
    'Yakın yıldızlar',
    'Yıldızlar arası uzay',
    'Bir yıldız seçerek ışığının Güneş’e kaç yılda ulaştığını gör.',
  ],
  [
    'Samanyolu',
    'Galaksi ölçeği',
    'Güneş Sistemi, Samanyolu’nun merkezinden uzakta, diskin içinde yer alır.',
  ],
  [
    'Yerel Grup',
    'Galaksiler arası uzay',
    'Samanyolu, Andromeda ve Üçgen Galaksisi aynı galaksi grubunun üyeleridir.',
  ],
];
function Galaxy({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <G
      transform={`translate(${x} ${y}) rotate(-22) scale(${size} ${size * 0.54})`}
    >
      <Ellipse rx={87} ry={84} fill="url(#halo)" />
      {[0, 120, 240].map((turn) => (
        <Path
          key={turn}
          transform={`rotate(${turn})`}
          d="M 0 0 C 15 -11 27 4 17 22 C -2 53 -71 31 -65 -19 C -65 -42 -50 -64 -26 -75"
          fill="none"
          stroke="#b8b9ff"
          strokeOpacity={0.7}
          strokeWidth={3}
        />
      ))}
      <Circle r={8} fill="#ffdda8" />
    </G>
  );
}
export default function SpaceScreen() {
  const [stage, setStage] = useState(0);

  const [calendar, showCalendar] = useState(false);
  const [transition] = useState(() => new Animated.Value(1));
  useEffect(() => {
    transition.setValue(0);
    const a = Animated.timing(transition, {
      toValue: 1,
      duration: 480,
      useNativeDriver: Platform.OS !== 'web',
    });
    a.start();
    return () => a.stop();
  }, [stage, transition]);
  const [trackWidth, measure] = useState(320);
  const [scrubbing, setScrubbing] = useState(false);
  const scrub = (x: number) =>
    setStage(
      Math.max(
        0,
        Math.min(stops.length - 1, Math.floor((x / trackWidth) * stops.length)),
      ),
    );
  const track = useSurfaceGesture({
    active: setScrubbing,
    start: (p) => scrub(p.x),
    drag: (_dx, _dy, p) => scrub(p.x),
  });
  const [title, context, description] = stops[stage];
  return (
    <ScrollView
      scrollEnabled={!scrubbing}
      style={{ flex: 1, backgroundColor: '#0b1022' }}
      contentContainerStyle={{
        padding: 16,
        gap: 14,
        width: '100%',
        maxWidth: 900,
        alignSelf: 'center',
      }}
    >
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 5 }}>
        <Action
          label="Güneş Sistemini keşfet"
          onPress={() => {
            showCalendar(false);
            setStage(2);
          }}
        />
        <Action
          label="Gökyüzü takvimi"
          selected={calendar}
          onPress={() => showCalendar(!calendar)}
        />
      </View>
      <LiveSky />
      {calendar && <SkyCalendar />}
      <Text style={{ color: '#a9b8ed', fontWeight: '600' }}>{context}</Text>
      <Text
        accessibilityRole="header"
        style={{ fontSize: 32, color: 'white', fontWeight: '800' }}
      >
        {title}
      </Text>
      <View
        style={{
          backgroundColor: '#192642',
          borderRadius: 14,
          padding: 8,
          gap: 4,
        }}
      >
        <Text style={{ color: '#c4cfeb', paddingHorizontal: 8 }}>
          Uzay yolculuğu · {stage + 1} / {stops.length}
        </Text>
        <View
          {...track}
          onLayout={(e) => measure(e.nativeEvent.layout.width)}
          accessibilityRole="adjustable"
          accessibilityLabel="Uzay ölçeği"
          accessibilityValue={{
            min: 1,
            max: stops.length,
            now: stage + 1,
            text: title,
          }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={(e) =>
            setStage((s) =>
              Math.max(
                0,
                Math.min(
                  stops.length - 1,
                  s + (e.nativeEvent.actionName === 'increment' ? 1 : -1),
                ),
              ),
            )
          }
          style={{
            height: 34,
            justifyContent: 'center',
            ...{ touchAction: 'none' },
          }}
        >
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: '8.33%',
              right: '8.33%',
              height: 3,
              backgroundColor: '#526486',
            }}
          />
          <View
            pointerEvents="none"
            style={{ flexDirection: 'row', alignItems: 'center' }}
          >
            {stops.map(([name], i) => (
              <View key={name} style={{ flex: 1, alignItems: 'center' }}>
                <View
                  style={{
                    width: i === stage ? 16 : 10,
                    height: i === stage ? 16 : 10,
                    borderRadius: 8,
                    backgroundColor: i <= stage ? '#f6c48a' : '#8294b2',
                  }}
                />
              </View>
            ))}
          </View>
        </View>
        <View style={{ flexDirection: 'row' }}>
          {[
            'Dünya',
            'Ay',
            'Sistem',
            'Yıldızlar',
            'Samanyolu',
            'Yerel Grup',
          ].map((label, i) => (
            <Pressable
              key={label}
              accessibilityRole="button"
              accessibilityLabel={stops[i][0] + ' durağı'}
              accessibilityState={{ selected: stage === i }}
              onPress={() => setStage(i)}
              style={{ flex: 1, minHeight: 44, justifyContent: 'center' }}
            >
              <Text
                style={{
                  textAlign: 'center',
                  color: stage === i ? '#ffd099' : '#b5c2df',
                  fontSize: 10,
                }}
              >
                {label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
      <Animated.View
        style={{
          opacity: transition,
          transform: [
            {
              scale: transition.interpolate({
                inputRange: [0, 1],
                outputRange: [0.94, 1],
              }),
            },
          ],
        }}
      >
        {stage === 0 ? (
          <Exhibit
            id="earth"
            caption="Dünya · Apollo 17 mürettebatının objektifinden"
            height={280}
          />
        ) : stage === 3 ? (
          <Neighborhood />
        ) : (
          stage !== 2 && (
            <View
              style={{
                borderRadius: 22,
                overflow: 'hidden',
                backgroundColor: '#121a34',
              }}
            >
              <Svg width="100%" height={235} viewBox="0 0 360 210">
                <Defs>
                  <RadialGradient id="earth" cx="35%" cy="30%" r="80%">
                    <Stop offset="0" stopColor="#7cceff" />
                    <Stop offset={0.7} stopColor="#3677b5" />
                    <Stop offset="1" stopColor="#122746" />
                  </RadialGradient>
                  <RadialGradient id="halo">
                    <Stop offset="0" stopColor="#f4d3af" />
                    <Stop offset={0.35} stopColor="#9793f0" stopOpacity={0.7} />
                    <Stop offset="1" stopColor="#6968cc" stopOpacity={0} />
                  </RadialGradient>
                  <ClipPath id="globe">
                    <Circle r={75} />
                  </ClipPath>
                </Defs>
                {Array.from({ length: 75 }, (_, i) => (
                  <Circle
                    key={i}
                    cx={(i * 97 + 13) % 360}
                    cy={(i * i * 11 + 9) % 210}
                    r={i % 5 === 0 ? 1.3 : 0.7}
                    fill="#ced7ff"
                  />
                ))}
                {stage <= 1 && (
                  <G
                    transform={
                      stage === 0
                        ? 'translate(180 105)'
                        : 'translate(81 110) scale(.43)'
                    }
                  >
                    <Circle r={78} fill="#42749e" />
                    <Circle r={75} fill="url(#earth)" />
                    <G clipPath="url(#globe)">
                      <Path
                        d="M-71 -49l27 -13 22 9 5 15 -14 13 -7 19 -22 -11z M-38 -10l24 9 8 15 -12 31 -11 14 -6 -27z M7 -49l31 -13 43 17 -7 19 -27 8 -11 -11 -23 3z M11 -20l21 4 12 20 -15 30 -10 -9 -12 -30z"
                        fill="#84bb91"
                      />
                    </G>
                  </G>
                )}
                {stage === 1 && (
                  <>
                    <Path
                      d="M115 110H282"
                      stroke="#8896bf"
                      strokeDasharray="3 5"
                    />
                    <Circle cx={290} cy={110} r={10} fill="#ddd9cd" />
                  </>
                )}
                {stage === 4 && (
                  <>
                    <Galaxy x={180} y={103} size={1.72} />
                    <Circle cx={230} cy={105} r={4} fill="white" />
                    <Label x={237} y={121} fill="white">
                      Güneş Sistemi
                    </Label>
                  </>
                )}
                {stage === 5 && (
                  <>
                    <Galaxy x={80} y={136} size={0.62} />
                    <Galaxy x={245} y={63} size={0.86} />
                    <Galaxy x={281} y={146} size={0.38} />
                    {[
                      ['Samanyolu', 80, 177],
                      ['Andromeda', 245, 112],
                      ['Üçgen', 281, 173],
                    ].map(([n, x, y]) => (
                      <Label
                        key={n}
                        x={x}
                        y={y}
                        textAnchor="middle"
                        fill="white"
                      >
                        {n}
                      </Label>
                    ))}
                  </>
                )}
              </Svg>
            </View>
          )
        )}
        {stage === 4 && (
          <Exhibit id="milkyway" caption="Samanyolu · NASA sanatçı tasviri" />
        )}
        {stage === 1 && <Exhibit id="moon" caption="Ay · NASA arşivi" />}
        {stage === 5 && (
          <Exhibit id="andromeda" caption="Andromeda Galaksisi · NASA arşivi" />
        )}
      </Animated.View>
      <Text style={{ color: '#bac6e1', fontSize: 13 }}>
        Şematik görünüm · Boyut ve uzaklıklar temsili
      </Text>
      <Text style={{ color: 'white', fontSize: 17, lineHeight: 25 }}>
        {description}
      </Text>
      {stage === 2 && <SolarLab />}
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {[false, true].map((out) => {
          const target = stage + (out ? 1 : -1),
            disabled = !stops[target];
          return (
            <Pressable
              key={String(out)}
              accessibilityRole="button"
              disabled={disabled}
              onPress={() => setStage(target)}
              style={{
                flex: 1,
                padding: 14,
                borderRadius: 14,
                opacity: disabled ? 0.4 : 1,
                backgroundColor: out ? '#425998' : '#293552',
              }}
            >
              <Text style={{ color: 'white', fontWeight: '700' }}>
                {out ? 'Uzaklaş  −' : 'Yaklaş  +'}
              </Text>
              {!disabled && (
                <Text style={{ color: '#d9e4ff' }}>{stops[target][0]}</Text>
              )}
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}
