import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ProvincePicker } from '../maps/ProvincePicker';
import { distance, provinces, type Province } from '../maps/geography';
import { usePreferences } from '../../core/ui/preferences';
function day() {
  const now = new Date();
  return Math.floor(
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000,
  );
}
function direction(a: Province, b: Province) {
  const rad = Math.PI / 180,
    d = (b.centroid.lon - a.centroid.lon) * rad,
    p = a.centroid.lat * rad,
    q = b.centroid.lat * rad;
  const angle =
    Math.atan2(
      Math.sin(d) * Math.cos(q),
      Math.cos(p) * Math.sin(q) - Math.sin(p) * Math.cos(q) * Math.cos(d),
    ) / rad;
  return [
    '↑ Kuzey',
    '↗ Kuzeydoğu',
    '→ Doğu',
    '↘ Güneydoğu',
    '↓ Güney',
    '↙ Güneybatı',
    '← Batı',
    '↖ Kuzeybatı',
  ][(Math.round(angle / 45) + 8) % 8];
}
function Round({ date }: { date: number }) {
  const c = usePreferences(),
    key = 'atlas.daily.' + date,
    target = provinces[(date * 53) % 81];
  const [guesses, set] = useState<number[]>([]),
    [ready, loaded] = useState(false),
    [notice, say] = useState('');
  useEffect(() => {
    let live = true;
    AsyncStorage.getItem(key)
      .then((raw) => {
        if (live && raw) {
          const ids = JSON.parse(raw);
          if (Array.isArray(ids))
            set(
              ids
                .filter((n) => Number.isInteger(n) && n >= 1 && n <= 81)
                .slice(0, 6),
            );
        }
      })
      .catch(() => {})
      .finally(() => {
        if (live) loaded(true);
      });
    return () => {
      live = false;
    };
  }, [key]);
  useEffect(() => {
    if (ready)
      AsyncStorage.setItem(key, JSON.stringify(guesses)).catch(console.warn);
  }, [ready, key, guesses]);
  const won = guesses.includes(target.plateCode),
    done = won || guesses.length >= 6;
  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      style={{ backgroundColor: c.bg }}
      contentContainerStyle={{ padding: 18, gap: 12 }}
    >
      <Text style={{ color: c.ink, fontWeight: '800', fontSize: 26 }}>
        Günün İli
      </Text>
      <Text style={{ color: c.ink }}>
        Gizli ili altı tahminde bul. Ok, tahmininden hedefe doğru yönü gösterir.
      </Text>
      {!done && ready && (
        <ProvincePicker
          label="Tahminini yaz"
          onPick={(p) => {
            if (guesses.includes(p.plateCode)) say('Bu ili zaten denedin.');
            else {
              say('');
              set((prev) => [...prev, p.plateCode]);
            }
          }}
        />
      )}
      <Text
        accessibilityLiveRegion="polite"
        style={{ color: c.ink, fontWeight: '700' }}
      >
        {done
          ? (won ? 'Bildin! ' : 'Hakların bitti. ') + target.name
          : guesses.length + '/6 tahmin'}{' '}
        {notice}
      </Text>
      {guesses.map((id) => {
        const p = provinces.find((p) => p.plateCode === id)!;
        return (
          <View
            key={id}
            style={{ padding: 14, borderRadius: 14, backgroundColor: c.card }}
          >
            <Text style={{ color: c.ink }}>
              {p.name} ·{' '}
              {id === target.plateCode
                ? '✓ Doğru'
                : Math.round(distance(p, target)) +
                  ' km · ' +
                  direction(p, target)}
            </Text>
          </View>
        );
      })}
    </ScrollView>
  );
}
export default function DailyScreen() {
  const [date, set] = useState(day);
  useEffect(() => {
    const id = setInterval(() => set(day()), 30000);
    return () => clearInterval(id);
  }, []);
  return <Round key={date} date={date} />;
}
