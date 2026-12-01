import { ScaleJourney, DepthScene } from './ScaleJourney';
import TrueSize from './TrueSize';
import { useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { planetData } from '../space/SolarLab';
import { Action } from '../../core/ui/Action';
import { usePreferences } from '../../core/ui/preferences';
export default function ScaleScreen() {
  const c = usePreferences(),
    [moving, setMoving] = useState(false),
    [tab, choose] = useState(0),
    [i, select] = useState(3),
    [kg, mass] = useState('70'),
    [years, age] = useState('30'),
    [jump, height] = useState('0,4');
  const num = (v: string) =>
    v.trim() &&
    Number.isFinite(Number(v.replace(',', '.'))) &&
    Number(v.replace(',', '.')) >= 0
      ? Number(v.replace(',', '.'))
      : NaN;
  const p = planetData[i],
    ink = { color: c.ink };
  return (
    <ScrollView
      scrollEnabled={!moving}
      style={{ backgroundColor: c.bg }}
      contentContainerStyle={{ padding: 15, gap: 12 }}
    >
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 5 }}>
        {[
          'Evrenin ölçeği',
          'Derinlik ve yükseklik',
          'Başka gezegende ben',
          'Gerçek boyut',
        ].map((t, n) => (
          <Action
            key={t}
            label={t}
            selected={n === tab}
            onPress={() => choose(n)}
          />
        ))}
      </View>
      {tab === 3 ? (
        <TrueSize onGesture={setMoving} />
      ) : tab === 2 ? (
        <>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
            {planetData.map((p, n) => (
              <Action
                key={p[0]}
                label={p[0]}
                selected={n === i}
                onPress={() => select(n)}
              />
            ))}
          </View>
          {[
            [kg, mass, 'Kütle (kg)'],
            [years, age, 'Yaş (Dünya yılı)'],
            [jump, height, 'Dünya’da sıçrama (m)'],
          ].map(([v, fn, label]) => (
            <View key={String(label)}>
              <Text style={ink}>{String(label)}</Text>
              <TextInput
                accessibilityLabel={String(label)}
                keyboardType="decimal-pad"
                value={String(v)}
                onChangeText={fn as (s: string) => void}
                style={{ color: c.ink, padding: 12, backgroundColor: c.card }}
              />
            </View>
          ))}
          <Text style={{ ...ink, fontSize: 20 }}>
            {[kg, years, jump].every((v) => Number.isFinite(num(v)))
              ? p[0] +
                ' üzerinde ağırlık: ' +
                (num(kg) * p[6]).toFixed(1) +
                ' N\nYerel yıl cinsinden yaş: ' +
                ((num(years) * 365.26) / p[5]).toFixed(2) +
                '\nAynı kalkış hızıyla sıçrama: ' +
                ((num(jump) * 9.81) / p[6]).toFixed(2) +
                ' m'
              : 'Geçerli bir sayı girin.'}
          </Text>
        </>
      ) : tab === 0 ? (
        <ScaleJourney />
      ) : (
        <DepthScene />
      )}
    </ScrollView>
  );
}
