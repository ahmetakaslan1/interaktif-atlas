import { Exhibit } from '../../core/ui/Exhibit';
import { useEffect, useState } from 'react';
import { Linking, ScrollView, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import records from '../../data/wildlife.json';
import { provinces } from '../maps/geography';
import { ProvincePicker } from '../maps/ProvincePicker';
import { usePreferences } from '../../core/ui/preferences';
import { Action } from '../../core/ui/Action';

const groups = ['Tümü', 'Kuş', 'Memeli', 'Bitki'];
const key = 'atlas.wildlife.seen';

export default function WildlifeScreen() {
  const colors = usePreferences();
  const [province, pick] = useState(() =>
    provinces.find((p) => p.plateCode === records[0].province)!,
  );
  const [group, filter] = useState('Tümü');
  const [seen, setSeen] = useState<string[]>([]),
    [ready, loaded] = useState(false);
  useEffect(() => {
    let live = true;
    AsyncStorage.getItem(key)
      .then((raw) => {
        const saved = JSON.parse(raw ?? '[]');
        if (live && Array.isArray(saved))
          setSeen(saved.filter((x) => typeof x === 'string'));
      })
      .catch(() => {})
      .finally(() => {
        if (live) loaded(true);
      });
    return () => {
      live = false;
    };
  }, []);
  useEffect(() => {
    if (ready)
      AsyncStorage.setItem(key, JSON.stringify(seen)).catch(console.warn);
  }, [seen, ready]);
  const rows = records
    .filter(
      (r) =>
        r.province === province.plateCode &&
        (group === 'Tümü' || group === r.group),
    )
    .sort((a, b) => a.name.localeCompare(b.name));
  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: 16, gap: 10 }}
    >
      <ProvincePicker label="Canlıları görmek için il seç" onPick={pick} />
      <Text style={{ color: colors.ink, fontSize: 24, fontWeight: '700' }}>
        {province.name}
      </Text>
      <Text style={{ color: colors.ink }}>
        GBIF gözlem örnekleri · Gördüklerim: {seen.length}
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {groups.map((g) => (
          <Action
            key={g}
            label={g}
            selected={g === group}
            onPress={() => filter(g)}
          />
        ))}
      </View>
      {!rows.length && (
        <Text style={{ color: colors.ink }}>
          Bu seçim için çevrimdışı örnek bulunmuyor.
        </Text>
      )}
      {rows.map((r) => {
        const id = r.province + '-' + r.name,
          marked = seen.includes(id);
        return (
          <View
            key={id}
            style={{
              backgroundColor: colors.card,
              padding: 14,
              borderRadius: 14,
              gap: 6,
            }}
          >
            <Exhibit
              id={r.name}
              caption={r.name + ' · Tür fotoğrafı'}
              height={155}
            />
            <Text
              style={{ color: colors.ink, fontSize: 18, fontStyle: 'italic' }}
            >
              {r.name}
            </Text>
            <Text style={{ color: colors.ink }}>
              {r.group} · {r.date}
            </Text>
            <Action
              label={marked ? '✓ Gördüm' : 'Gördüm'}
              selected={marked}
              disabled={!ready}
              onPress={() =>
                setSeen((prev) =>
                  prev.includes(id)
                    ? prev.filter((v) => v !== id)
                    : [...prev, id],
                )
              }
            />
            <Text
              accessibilityRole="link"
              style={{ color: colors.ink, textDecorationLine: 'underline' }}
              onPress={() =>
                Linking.openURL('https://www.gbif.org/occurrence/' + r.key)
              }
            >
              Kaynak gözlemi
            </Text>
          </View>
        );
      })}
    </ScrollView>
  );
}
