import { useState } from 'react';
import { Text, View } from 'react-native';
import { Circle, G } from 'react-native-svg';
import { center, provinces, type Province } from '../maps/geography';
import { ToolMap } from '../maps/ToolMap';
import { Action } from '../../core/ui/Action';
import { usePreferences } from '../../core/ui/preferences';
const modes = ['Yoğunluk', 'Rakım', 'Alan', 'Kartogram'] as const;
const palette = ['#e1efdb', '#abd3b7', '#65b59e', '#33888a', '#225c75'];
export default function ThematicScreen() {
  const c = usePreferences(),
    [mode, choose] = useState<(typeof modes)[number]>('Yoğunluk'),
    [selected, pick] = useState<Province>();
  const limits =
    mode === 'Yoğunluk'
      ? [30, 70, 150, 400]
      : mode === 'Rakım'
        ? [200, 600, 1000, 1500]
        : [4000, 8000, 12000, 18000];
  const unit =
    mode === 'Yoğunluk'
      ? 'kişi/km²'
      : mode === 'Rakım'
        ? 'm'
        : mode === 'Alan'
          ? 'km²'
          : 'kişi';
  const value = (p: Province) =>
    mode === 'Yoğunluk'
      ? Math.round(p.population / p.areaKm2)
      : mode === 'Rakım'
        ? p.altitudeM
        : mode === 'Alan'
          ? p.areaKm2
          : p.population;
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <View style={{ padding: 12, gap: 8 }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
          {modes.map((m) => (
            <Action
              key={m}
              label={m}
              selected={mode === m}
              onPress={() => choose(m)}
            />
          ))}
        </View>
        <Text style={{ color: c.ink }}>
          {mode === 'Kartogram'
            ? 'Daire alanı il nüfusuyla orantılı · 2025'
            : mode === 'Rakım'
              ? 'İl merkezi rakımı · KGM'
              : 'İl verileri · 2025'}
        </Text>
        {mode !== 'Kartogram' && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {palette.map((bg, i) => (
              <Text
                key={bg}
                style={{
                  backgroundColor: bg,
                  color: i > 2 ? 'white' : '#172a30',
                  padding: 4,
                }}
              >
                {i === 4
                  ? '≥ ' + limits[3]
                  : (i ? limits[i - 1] : 0) + '–' + (limits[i] - 1)}
              </Text>
            ))}
            <Text style={{ color: c.ink }}>{unit}</Text>
          </View>
        )}
        {selected && (
          <Text style={{ color: c.ink, fontWeight: '700' }}>
            {selected.name} · {value(selected).toLocaleString('tr-TR')} {unit}
          </Text>
        )}
      </View>
      <ToolMap
        onPick={pick}
        provinceFill={(p) =>
          mode === 'Kartogram'
            ? '#415865'
            : palette[limits.filter((n) => value(p) >= n).length]
        }
        overlay={() =>
          mode === 'Kartogram' ? (
            <G>
              {provinces.map((p) => {
                const { x, y } = center(p);
                return (
                  <Circle
                    key={p.plateCode}
                    cx={x}
                    cy={y}
                    r={Math.sqrt(p.population) / 118}
                    fill="#f4bd79"
                    fillOpacity={0.75}
                    stroke="#50382c"
                    strokeWidth={0.6}
                  />
                );
              })}
            </G>
          ) : null
        }
      />
    </View>
  );
}
