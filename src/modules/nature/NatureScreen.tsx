import { useState } from 'react';
import { Text, View } from 'react-native';
import { Circle, G, Path, Text as Label } from 'react-native-svg';
import data from '../../data/nature.json';
import { Action } from '../../core/ui/Action';
import { usePreferences } from '../../core/ui/preferences';
import { ToolMap } from '../maps/ToolMap';

const layers = ['Dağlar', 'Göller', 'Nehirler'];
export default function NatureScreen() {
  const colors = usePreferences();
  const [enabled, setEnabled] = useState(layers);
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ padding: 12, gap: 8 }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {layers.map((layer) => (
            <Action
              key={layer}
              label={layer}
              selected={enabled.includes(layer)}
              onPress={() =>
                setEnabled((prev) =>
                  prev.includes(layer)
                    ? prev.filter((s) => s !== layer)
                    : [...prev, layer],
                )
              }
            />
          ))}
        </View>
        <Text style={{ color: colors.ink }}>
          Seçili doğal oluşumlar · Natural Earth 1:10m
        </Text>
      </View>
      <ToolMap
        overlay={(scale) =>
          data.features
            .filter((f) => enabled.includes(f.layer))
            .map((f) => {
              const [x, y] = f.anchor;
              return (
                <G key={f.label}>
                  {f.path ? (
                    <Path
                      d={f.path}
                      stroke="#1278aa"
                      strokeWidth={2 / scale}
                      fill={f.layer === 'Göller' ? '#71d5fa' : 'none'}
                    />
                  ) : (
                    <Circle
                      cx={x}
                      cy={y}
                      r={4 / scale}
                      fill="#ffa152"
                      stroke="#51351e"
                      strokeWidth={1 / scale}
                    />
                  )}
                  <Label
                    x={x}
                    y={y - 6 / scale}
                    textAnchor="middle"
                    fontSize={11 / scale}
                    fontWeight="bold"
                    fill={colors.dark ? 'white' : '#132b40'}
                  >
                    {f.label}
                  </Label>
                </G>
              );
            })
        }
      />
    </View>
  );
}
