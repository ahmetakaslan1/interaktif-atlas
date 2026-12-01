import { useState } from 'react';
import {
  Linking,
  ScrollView,
  Text,
  View,
  Pressable,
  useWindowDimensions,
} from 'react-native';
import { Action } from '../../core/ui/Action';
import { usePreferences } from '../../core/ui/preferences';

import { ToolMap } from '../maps/ToolMap';
import { provinces } from '../maps/geography';

const entries = [
  {
    name: 'Sâhib Ataoğulları',
    ids: [3],
    place: 'Afyonkarahisar',
    start: 1275,
    end: 1341,
  },
  {
    name: 'Pervâneoğulları',
    ids: [57],
    place: 'Sinop',
    start: 1277,
    end: 1322,
  },
  {
    name: 'Germiyanoğulları',
    ids: [43],
    place: 'Kütahya',
    start: 1300,
    end: 1429,
  },
  {
    name: 'Eretnaoğulları',
    ids: [58, 38],
    place: 'Sivas ve Kayseri',
    start: 1335,
    end: 1381,
  },
  {
    name: 'Ramazanoğulları',
    ids: [1],
    place: 'Adana ve Çukurova',
    start: 1352,
    end: 1608,
  },
];

export default function HistoryScreen() {
  const [year, setYear] = useState(1300);
  const colors = usePreferences();
  const ink = { color: colors.ink };
  const wide = useWindowDimensions().width >= 780;
  const [chosen, choose] = useState('');
  const current = entries.filter((e) => e.start <= year && year <= e.end);
  const entry = current.find((e) => e.name === chosen) ?? current[0];
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.bg,
        padding: 12,
        gap: 12,
        flexDirection: wide ? 'row' : 'column',
      }}
    >
      <ScrollView
        style={wide ? { maxWidth: 360 } : { maxHeight: '47%', flexGrow: 0 }}
        contentContainerStyle={{ padding: 8, gap: 10 }}
      >
        <Text
          accessibilityRole="header"
          style={[ink, { fontSize: 28, fontWeight: '800' }]}
        >
          Anadolu beylikleri
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
          {[1300, 1325, 1350, 1375].map((y) => (
            <Action
              key={y}
              label={String(y)}
              selected={year === y}
              onPress={() => setYear(y)}
            />
          ))}
        </View>
        {current.map((e) => (
          <Pressable
            key={e.name}
            accessibilityRole="button"
            accessibilityState={{ selected: e === entry }}
            onPress={() => choose(e.name)}
            style={{
              backgroundColor: e === entry ? '#254b57' : colors.card,
              padding: 14,
              borderRadius: 14,
              borderLeftWidth: 4,
              borderLeftColor: e === entry ? '#eac07b' : 'transparent',
            }}
          >
            <Text
              style={{
                color: e === entry ? 'white' : colors.ink,
                fontWeight: '700',
                fontSize: 18,
              }}
            >
              {e.name}
            </Text>
            <Text style={{ color: e === entry ? '#d8e9ed' : colors.ink }}>
              {e.place} · {e.start}–{e.end}
            </Text>
          </Pressable>
        ))}
        <Text
          accessibilityRole="link"
          style={ink}
          onPress={() =>
            Linking.openURL(
              'https://islamansiklopedisi.org.tr/anadolu-beylikleri',
            )
          }
        >
          Kaynak · TDV İslâm Ansiklopedisi
        </Text>
      </ScrollView>
      <View
        style={{
          flex: 1,
          minHeight: 140,
          borderRadius: 18,
          overflow: 'hidden',
          backgroundColor: colors.card,
        }}
      >
        <View style={{ padding: 14 }}>
          <Text style={[ink, { fontWeight: '700', fontSize: 20 }]}>
            {entry.place}
          </Text>
          <Text style={ink}>Günümüz il sınırları · {entry.name}</Text>
        </View>
        <ToolMap
          highlighted={entry.ids}
          selected={provinces.find((p) => p.plateCode === entry.ids[0])}
          filtered
        />
      </View>
    </View>
  );
}
