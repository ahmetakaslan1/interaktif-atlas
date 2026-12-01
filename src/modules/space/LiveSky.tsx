import { useEffect, useState } from 'react';
import { Platform, Text, View } from 'react-native';
import * as Location from 'expo-location';
import { DeviceMotion } from 'expo-sensors';
import { Body, DefineStar, Equator, Horizon, Observer } from 'astronomy-engine';
import Svg, { Circle, Text as Label, G } from 'react-native-svg';
import { Action } from '../../core/ui/Action';

const stars = [
  [Body.Star1, 6.7525, -16.716, 8.6, 'Sirius · Büyük Köpek'],
  [Body.Star2, 18.6156, 38.784, 25, 'Vega · Çalgı'],
  [Body.Star3, 5.9195, 7.407, 548, 'Betelgeuse · Avcı'],
  [Body.Star4, 2.5303, 89.264, 433, 'Kutup Yıldızı · Küçük Ayı'],
] as const;
stars.forEach(([body, ra, dec, dist]) => DefineStar(body, ra, dec, dist));
const targets: readonly (readonly [Body, string])[] = [
  ...stars.map((s) => [s[0], s[4]] as const),
  [Body.Moon, 'Ay'],
  [Body.Venus, 'Venüs'],
  [Body.Mars, 'Mars'],
  [Body.Jupiter, 'Jüpiter'],
  [Body.Saturn, 'Satürn'],
];
export default function LiveSky() {
  const [on, toggle] = useState(false),
    [status, say] = useState(''),
    [heading, turn] = useState(0),
    [pitch, tilt] = useState(0);
  const [objects, setObjects] = useState<
    { name: string; azimuth: number; altitude: number }[]
  >([]);
  useEffect(() => {
    if (!on) return;
    let live = true;
    const cleanup: (() => void)[] = [];
    function keep(fn: () => void) {
      if (live) cleanup.push(fn);
      else fn();
    }
    async function run() {
      if (Platform.OS === 'web')
        throw Error('Canlı pusula görünümü için mobil uygulamayı açın.');
      if (
        !(await DeviceMotion.isAvailableAsync()) ||
        !(await DeviceMotion.requestPermissionsAsync()).granted
      )
        throw Error('Hareket sensörü kullanılamıyor.');
      if (!(await Location.requestForegroundPermissionsAsync()).granted)
        throw Error('Gökyüzü yönü için konum izni gerekiyor.');
      const { coords } = await Location.getCurrentPositionAsync({});
      if (!live) return;
      const observer = new Observer(
        coords.latitude,
        coords.longitude,
        coords.altitude ?? 0,
      );
      const calculate = () => {
        const date = new Date();
        setObjects(
          targets
            .map(([b, name]) => {
              const eq = Equator(b, date, observer, true, true);
              return {
                name,
                ...Horizon(date, observer, eq.ra, eq.dec, 'normal'),
              };
            })
            .filter((o) => o.altitude >= 0),
        );
      };
      calculate();
      const timer = setInterval(calculate, 30000);
      keep(() => clearInterval(timer));
      const compass = await Location.watchHeadingAsync((h) => {
        if (live) turn(h.trueHeading >= 0 ? h.trueHeading : h.magHeading);
      });
      keep(() => compass.remove());
      if (!live) return;
      DeviceMotion.setUpdateInterval(120);
      const motion = DeviceMotion.addListener((e) => {
        if (e.accelerationIncludingGravity) {
          const { x, y, z } = e.accelerationIncludingGravity;
          if (live)
            tilt(
              ((Math.atan2(-z, Math.hypot(x, y)) * 180) / Math.PI) *
                (Platform.OS === 'ios' ? -1 : 1),
            );
        }
      });
      keep(() => motion.remove());
      say('');
    }
    run().catch((e) => {
      if (live) {
        say(e.message);
        toggle(false);
      }
    });
    return () => {
      live = false;
      cleanup.forEach((f) => f());
    };
  }, [on]);
  return (
    <View style={{ gap: 6 }}>
      <Action
        label={on ? 'Gökyüzü vizörünü kapat' : 'Telefonu göğe tut'}
        onPress={() => {
          say(on ? '' : 'Sensörler bekleniyor…');
          toggle(!on);
        }}
      />
      {!!status && <Text style={{ color: 'white' }}>{status}</Text>}
      {on && (
        <>
          <Text style={{ color: 'white' }}>
            Telefonu dik tut · Yön {Math.round(heading)}° · Eğim{' '}
            {Math.round(pitch)}°
          </Text>
          <Svg width="100%" height={200} viewBox="0 0 300 180">
            <Circle cx={150} cy={90} r={12} stroke="#b9cde8" fill="none" />
            {objects.map((o) => {
              const x = 150 + (((o.azimuth - heading + 540) % 360) - 180) * 3,
                y = 90 - (o.altitude - pitch) * 3;
              return x >= 0 && x <= 300 && y >= 0 && y <= 180 ? (
                <G key={o.name}>
                  <Circle cx={x} cy={y} r={4} fill="white" />
                  <Label x={x} y={y - 6} textAnchor="middle" fill="#d8eaff">
                    {o.name}
                  </Label>
                </G>
              ) : null;
            })}
          </Svg>
        </>
      )}
    </View>
  );
}
