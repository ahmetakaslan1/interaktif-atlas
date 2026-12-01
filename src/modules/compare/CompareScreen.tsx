import { ProvinceOverlay } from './ProvinceOverlay';
import { useState } from 'react';
import { ScrollView, View, Text } from 'react-native';
import { ProvincePicker } from '../maps/ProvincePicker';
import { distance, type Province } from '../maps/geography';
import { usePreferences } from '../../core/ui/preferences';

export default function CompareScreen() {
  const colors = usePreferences();
  const [first, setFirst] = useState<Province>();
  const [second, setSecond] = useState<Province>();
  const [moving, setMoving] = useState(false);
  const same = first && first === second;
  return (
    <ScrollView
      scrollEnabled={!moving}
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: 16, gap: 14 }}
    >
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {[first, second].map((p, i) => (
          <View key={i} style={{ flex: 1, gap: 10 }}>
            <ProvincePicker
              label={i ? 'İkinci il' : 'Birinci il'}
              onPick={i ? setSecond : setFirst}
            />
            {p && (
              <View
                style={{
                  backgroundColor: colors.card,
                  padding: 12,
                  gap: 10,
                  borderRadius: 12,
                }}
              >
                <Text
                  style={{ color: colors.ink, fontWeight: '700', fontSize: 20 }}
                >
                  {p.name}
                </Text>
                {[
                  p.region,
                  `Plaka · ${p.plateCode}`,
                  `Nüfus (${p.populationYear}) · ${p.population.toLocaleString('tr-TR')}`,
                  `Alan · ${p.areaKm2.toLocaleString('tr-TR')} km²`,
                  `Rakım · ${p.altitudeM + ' m'}`,
                ].map((line) => (
                  <Text key={line} style={{ color: colors.ink }}>
                    {line}
                  </Text>
                ))}
              </View>
            )}
          </View>
        ))}
      </View>
      {first && second && (
        <Text style={{ color: colors.ink }}>
          {same
            ? 'Karşılaştırmak için farklı iki il seçin.'
            : `Kuş uçuşu · ${Math.round(distance(first, second))} km`}
        </Text>
      )}
      {first && second && !same && (
        <>
          <Text style={{ color: colors.ink }}>
            Turuncu: {first.name} · Yeşil: {second.name}. Alan oranı{' '}
            {(first.areaKm2 / second.areaKm2).toLocaleString('tr-TR', {
              maximumFractionDigits: 2,
            })}
            . Turuncu ili sürükle.
          </Text>
          <ProvinceOverlay
            first={first}
            second={second}
            onGesture={setMoving}
          />
        </>
      )}
    </ScrollView>
  );
}
