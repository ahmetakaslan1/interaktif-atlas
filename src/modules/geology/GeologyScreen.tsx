import { FieldPlate } from './FieldPlate';
import { Exhibit } from '../../core/ui/Exhibit';
import { EarthYear } from './EarthYear';
import { useState } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { Action } from '../../core/ui/Action';
import { usePreferences } from '../../core/ui/preferences';
const events = [
  ['Dünya oluştu', 4540],
  ['Atmosferde oksijen artışı', 2400],
  ['Kambriyen çeşitlenmesi', 539],
  ['İlk dinozorlar', 230],
  ['Kuş olmayan dinozorların yok oluşu', 66],
  ['Homo sapiens', 0.3],
] as const;
export default function GeologyScreen() {
  const c = usePreferences(),
    [i, choose] = useState(0);
  const [name, mya] = events[i],
    date = new Date(Date.UTC(2001, 0, 1) + (1 - mya / 4540) * 365 * 86400000);
  return (
    <ScrollView
      style={{ backgroundColor: c.bg }}
      contentContainerStyle={{ padding: 18, gap: 12 }}
    >
      <Text style={{ color: c.ink }}>
        Dünya’nın yaklaşık 4,54 milyar yıllık geçmişi bir yıla sığsaydı…
      </Text>
      <View
        style={{
          padding: 20,
          borderRadius: 18,
          backgroundColor: c.card,
          gap: 8,
        }}
      >
        <Text style={{ color: c.ink, fontSize: 28, fontWeight: '800' }}>
          {date.toLocaleString('tr-TR', {
            timeZone: 'UTC',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </Text>
        <Text style={{ color: c.ink }}>
          {name} · yaklaşık {mya.toLocaleString('tr-TR')} milyon yıl önce
        </Text>
      </View>
      <EarthYear age={mya} />
      <FieldPlate event={i} />
      {i === 0 && (
        <Exhibit
          id="formation"
          caption="Sanatçı tasviri · Genç bir yıldız çevresindeki madde diski"
        />
      )}
      {i === 4 && (
        <Exhibit
          id="impact"
          caption="Radar görüntüsü · Chicxulub bölgesi, Yucatán"
        />
      )}
      {events.map(([t], n) => (
        <Action
          key={t}
          label={t}
          selected={i === n}
          onPress={() => choose(n)}
        />
      ))}
    </ScrollView>
  );
}
